import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSessionUser } from "@/lib/rbac";
import { getSmtpConfig, sendEmailViaSmtp } from "@/lib/services/smtpService";

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const TIME_RE = /\b(\d{1,2}(?::\d{2})?\s?(?:am|pm))\b/i;
const DATE_RE =
  /\b(today|tomorrow|day after tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)\b/i;

function formatReadableDateTime(date) {
  return (
    date.toLocaleString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata"
    }) + " IST"
  );
}

function toIcsUtc(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function buildStartEndFromDateAndTime(dateStr, timeStr, startIso, durationMinutes = 30) {
  if (startIso) {
    const parsed = new Date(startIso);
    if (!Number.isNaN(parsed.getTime())) {
      return {
        start: parsed,
        end: new Date(parsed.getTime() + durationMinutes * 60 * 1000)
      };
    }
  }

  const start = new Date();
  if (dateStr && /tomorrow/i.test(dateStr)) {
    start.setDate(start.getDate() + 1);
  } else if (dateStr && /day after tomorrow/i.test(dateStr)) {
    start.setDate(start.getDate() + 2);
  }

  const tMatch = String(timeStr || "").match(TIME_RE);
  if (tMatch) {
    const parts = tMatch[1].match(/(\d{1,2})(?::(\d{2}))?\s?(am|pm)/i);
    if (parts) {
      let hour = parseInt(parts[1], 10);
      const minute = parts[2] ? parseInt(parts[2], 10) : 0;
      const meridiem = parts[3].toLowerCase();
      if (meridiem === "pm" && hour < 12) hour += 12;
      if (meridiem === "am" && hour === 12) hour = 0;
      start.setHours(hour, minute, 0, 0);
    }
  } else {
    start.setHours(11, 0, 0, 0);
  }

  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  return { start, end };
}

function buildIcsAttachment({ topic, start, end, attendeeEmail, hostEmail, meetLink }) {
  const uid = `${crypto.randomBytes(8).toString("hex")}@prospectai`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Prospect AI//Meeting Scheduler//EN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toIcsUtc(new Date())}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${topic}`,
    `DESCRIPTION:Google Meet Link: ${meetLink}`,
    `LOCATION:${meetLink}`,
    hostEmail ? `ORGANIZER:mailto:${hostEmail}` : "",
    attendeeEmail ? `ATTENDEE;RSVP=TRUE:mailto:${attendeeEmail}` : "",
    "END:VEVENT",
    "END:VCALENDAR"
  ]
    .filter(Boolean)
    .join("\r\n");

  return {
    name: "google-meet-invite.ics",
    type: "text/calendar; method=REQUEST",
    base64: Buffer.from(lines, "utf8").toString("base64")
  };
}

function extractFallbackDetails(message = "", history = []) {
  const userTexts = [
    ...history.filter((m) => m.sender === "user").map((m) => m.text || ""),
    message
  ];
  const combined = userTexts.join("\n");

  const emailMatch = combined.match(EMAIL_RE);
  const attendeeEmail = emailMatch ? emailMatch[0].toLowerCase() : null;

  const dateMatch = combined.match(DATE_RE);
  const dateStr = dateMatch ? dateMatch[1].trim() : null;

  const timeMatch = combined.match(TIME_RE);
  const timeStr = timeMatch ? timeMatch[1].trim() : null;

  let topic = null;
  const topicMatch = combined.match(
    /(?:topic|subject|agenda|about|for|regarding)\s*[:\-]?\s*([^\n,.!]+)/i
  );
  if (topicMatch?.[1]) {
    const candidate = topicMatch[1].trim();
    if (!EMAIL_RE.test(candidate) && candidate.length >= 3) {
      topic = candidate;
    }
  } else {
    // Check if the latest message looks like a direct answer to a topic prompt
    const lastBotMsg = [...history].reverse().find((m) => m.sender === "bot")?.text || "";
    if (
      /topic/i.test(lastBotMsg) &&
      !EMAIL_RE.test(message) &&
      !TIME_RE.test(message) &&
      message.trim().length >= 3
    ) {
      topic = message.trim();
    }
  }

  const missing = [];
  if (!attendeeEmail) missing.push("attendee email ID");
  if (!dateStr) missing.push("date");
  if (!timeStr) missing.push("time");
  if (!topic) missing.push("meeting topic");

  if (missing.length > 0) {
    return {
      intent: "ask_details",
      attendeeEmail,
      dateStr,
      timeStr,
      topic,
      startIso: null,
      dateTime: null,
      reply: `Sure! To schedule the Google Meet, please share the ${missing.join(", ")}.`
    };
  }

  const { start } = buildStartEndFromDateAndTime(dateStr, timeStr);
  const readable = `${dateStr}, ${timeStr}`;

  return {
    intent: "schedule_meeting",
    attendeeEmail,
    dateStr,
    timeStr,
    topic,
    startIso: start.toISOString(),
    dateTime: readable,
    reply: `Got it! I've scheduled "${topic}" with ${attendeeEmail} on ${readable}.`
  };
}

async function analyzeWithGemini({ message, history = [], hostName, hostEmail }) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  if (!apiKey) {
    return {
      ...extractFallbackDetails(message, history),
      modelUsed: `${model} (local fallback)`
    };
  }

  const nowIso = new Date().toISOString();
  const systemPrompt = `You are Prospect AI's Gemini Google Meet Scheduler assistant for a sales/marketing team member (${hostName}, ${hostEmail}).
Current UTC timestamp: ${nowIso}. Default timezone: Asia/Kolkata (IST, +05:30).
You must collect ALL FOUR required details from the conversation before booking a meeting:
1. attendeeEmail (valid email address of the attendee)
2. dateStr (the meeting date, e.g. "Today", "Tomorrow", "30 Dec 2026")
3. timeStr (the meeting time, e.g. "3:00 PM", "11:30 AM")
4. topic (the meeting topic/agenda, e.g. "Product Demo", "Pricing Discussion")

Look at the ENTIRE conversation history + latest user message to gather any details already provided.
Return ONLY a valid JSON object with these exact keys:
{
  "intent": "ask_details" | "schedule_meeting",
  "attendeeEmail": string | null,
  "dateStr": string | null,
  "timeStr": string | null,
  "topic": string | null,
  "startIso": string | null,
  "dateTime": string | null,
  "reply": string
}
Rules:
- NEVER invent or assume missing date, time, topic, or email.
- If ANY of the 4 fields (attendeeEmail, dateStr, timeStr, topic) is still missing, set "intent" to "ask_details" and in "reply" politely ask the user specifically for the missing field(s) (in a friendly, concise 1-2 sentence message).
- ONLY when ALL 4 fields are known, set "intent" to "schedule_meeting", compute "startIso" (valid ISO-8601 in IST +05:30), set "dateTime" (e.g. "Tue, 29 Dec, 3:00 PM IST"), and set "reply" confirming the scheduled meeting.`;

  const formattedHistory = history.slice(-8).map((m) => ({
    role: m.sender === "user" ? "user" : "model",
    parts: [{ text: m.text || "" }]
  }));

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [
            ...formattedHistory,
            { role: "user", parts: [{ text: message }] }
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
            thinkingConfig: { thinkingBudget: 0 }
          }
        }),
        signal: AbortSignal.timeout(8000)
      }
    );

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);

    const hasAllFour =
      Boolean(parsed.attendeeEmail) &&
      Boolean(parsed.dateStr) &&
      Boolean(parsed.timeStr) &&
      Boolean(parsed.topic);

    if (parsed.intent !== "schedule_meeting" || !hasAllFour) {
      return {
        intent: "ask_details",
        attendeeEmail: parsed.attendeeEmail || null,
        dateStr: parsed.dateStr || null,
        timeStr: parsed.timeStr || null,
        topic: parsed.topic || null,
        startIso: null,
        dateTime: null,
        reply:
          parsed.reply ||
          "Please share the attendee email, date, time, and meeting topic so I can book your Google Meet.",
        modelUsed: model
      };
    }

    return {
      intent: "schedule_meeting",
      attendeeEmail: parsed.attendeeEmail,
      dateStr: parsed.dateStr,
      timeStr: parsed.timeStr,
      topic: parsed.topic,
      startIso: parsed.startIso || null,
      dateTime: parsed.dateTime || `${parsed.dateStr}, ${parsed.timeStr}`,
      reply:
        parsed.reply ||
        `Scheduled "${parsed.topic}" with ${parsed.attendeeEmail} for ${parsed.dateStr} at ${parsed.timeStr}.`,
      modelUsed: model
    };
  } catch {
    return {
      ...extractFallbackDetails(message, history),
      modelUsed: `${model} (fallback)`
    };
  }
}

async function createGoogleMeetEvent({
  topic,
  start,
  end,
  attendeeEmail,
  hostEmail,
  hostName
}) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  const calendarId = process.env.GOOGLE_CALENDAR_ID || "primary";

  if (!clientId || !clientSecret || !refreshToken) {
    return { created: false, reason: "Google Calendar OAuth not configured" };
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token"
      })
    });

    if (!tokenRes.ok) {
      return { created: false, reason: `Google OAuth error (${tokenRes.status})` };
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;
    if (!accessToken) {
      return { created: false, reason: "Missing Google access token" };
    }

    const attendees = [{ email: attendeeEmail }];
    if (hostEmail && hostEmail !== attendeeEmail) {
      attendees.push({ email: hostEmail });
    }

    const eventRes = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
        calendarId
      )}/events?conferenceDataVersion=1&sendUpdates=all`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          summary: topic,
          description: `Scheduled via Prospect AI by ${hostName} (${hostEmail}).`,
          start: { dateTime: start.toISOString(), timeZone: "Asia/Kolkata" },
          end: { dateTime: end.toISOString(), timeZone: "Asia/Kolkata" },
          attendees,
          conferenceData: {
            createRequest: {
              requestId: crypto.randomBytes(12).toString("hex"),
              conferenceSolutionKey: { type: "hangoutsMeet" }
            }
          }
        })
      }
    );

    if (!eventRes.ok) {
      return { created: false, reason: `Google Calendar error (${eventRes.status})` };
    }

    const eventData = await eventRes.json();
    const meetLink =
      eventData.hangoutLink ||
      eventData.conferenceData?.entryPoints?.find((e) => e.entryPointType === "video")
        ?.uri;

    if (!meetLink) {
      return { created: false, reason: "Google Calendar did not return a Meet link" };
    }

    return {
      created: true,
      meetLink,
      calendarLink: eventData.htmlLink || null
    };
  } catch (err) {
    return { created: false, reason: err.message };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const message = String(body?.message || "").trim();
    const history = Array.isArray(body?.history) ? body.history : [];

    if (!message) {
      return NextResponse.json(
        { success: false, error: "Message is required." },
        { status: 400 }
      );
    }

    const session = await getSessionUser({ cookiePriority: "team" });
    const smtp = getSmtpConfig();

    const hostName =
      session?.name || body?.sessionUser?.name || "Team Member";
    const hostEmail = (
      session?.email ||
      body?.sessionUser?.email ||
      smtp.user ||
      ""
    )
      .trim()
      .toLowerCase();

    const ai = await analyzeWithGemini({
      message,
      history,
      hostName,
      hostEmail
    });

    if (ai.intent !== "schedule_meeting" || !ai.attendeeEmail) {
      return NextResponse.json({
        success: true,
        reply: ai.reply,
        meeting: null,
        modelUsed: ai.modelUsed
      });
    }

    const attendeeEmail = ai.attendeeEmail.trim().toLowerCase();
    const topic = ai.topic;
    const { start, end } = buildStartEndFromDateAndTime(
      ai.dateStr,
      ai.timeStr,
      ai.startIso
    );
    const dateTime = ai.dateTime || formatReadableDateTime(start);

    const gcal = await createGoogleMeetEvent({
      topic,
      start,
      end,
      attendeeEmail,
      hostEmail,
      hostName
    });

    const configuredRoom =
      process.env.GOOGLE_MEET_LINK || process.env.AUDITOR_MEET_LINK || "";
    const hasValidStaticRoom =
      /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}/i.test(
        configuredRoom.trim()
      );

    if (!gcal.created && !hasValidStaticRoom) {
      return NextResponse.json({
        success: true,
        reply: `Unable to generate a shared Google Meet link because Google Calendar OAuth failed (${gcal.reason || "invalid_grant"}). Please update GOOGLE_REFRESH_TOKEN in .env (or set a valid https://meet.google.com/xxx-xxxx-xxx room in AUDITOR_MEET_LINK) and restart the server.`,
        meeting: null,
        modelUsed: ai.modelUsed
      });
    }

    const meetLink = gcal.created ? gcal.meetLink : configuredRoom.trim();
    const isDirectGoogleMeet = true;

    const icsAttachment = buildIcsAttachment({
      topic,
      start,
      end,
      attendeeEmail,
      hostEmail,
      meetLink
    });

    const attendeeBody = [
      `Hi,`,
      ``,
      `${hostName} (${hostEmail || "Prospect AI Team"}) has scheduled a Google Meet with you.`,
      ``,
      `Topic: ${topic}`,
      `Date & Time: ${dateTime}`,
      `Google Meet Link: ${meetLink}`,
      ``,
      `Click the Google Meet link above at the scheduled time so both of us join the same meeting.`,
      ``,
      `Best regards,`,
      `Prospect AI`
    ].join("\n");

    const hostBody = [
      `Hi ${hostName},`,
      ``,
      `Your Google Meet has been scheduled and shared with ${attendeeEmail}.`,
      ``,
      `Topic: ${topic}`,
      `Date & Time: ${dateTime}`,
      `Attendee: ${attendeeEmail}`,
      `Google Meet Link: ${meetLink}`,
      ``,
      `Best regards,`,
      `Prospect AI Scheduler`
    ].join("\n");

    let attendeeSent = false;
    let hostSent = false;
    let emailError = null;

    if (smtp.isConfigured) {
      const emailTasks = [
        sendEmailViaSmtp({
          to: attendeeEmail,
          subject: `Google Meet Invite: ${topic} (${dateTime})`,
          body: attendeeBody,
          attachment: icsAttachment
        })
          .then(() => {
            attendeeSent = true;
          })
          .catch((err) => {
            emailError = err.message;
          })
      ];

      if (hostEmail && hostEmail !== attendeeEmail) {
        emailTasks.push(
          sendEmailViaSmtp({
            to: hostEmail,
            subject: `Google Meet Confirmed: ${topic} with ${attendeeEmail}`,
            body: hostBody,
            attachment: icsAttachment
          })
            .then(() => {
              hostSent = true;
            })
            .catch((err) => {
              emailError = emailError || err.message;
            })
        );
      } else if (hostEmail === attendeeEmail) {
        hostSent = true;
      }

      await Promise.all(emailTasks);
    }

    const deliveryNote =
      attendeeSent && hostSent
        ? `Google Meet link sent to both ${attendeeEmail} and ${hostEmail}.`
        : attendeeSent
          ? `Google Meet link sent to ${attendeeEmail}.`
          : smtp.isConfigured
            ? `Meeting created (${emailError || "email delivery pending"}).`
            : "Meeting created (configure SMTP to send emails).";

    return NextResponse.json({
      success: true,
      reply: `${ai.reply} ${deliveryNote}`.trim(),
      meeting: {
        attendeeEmail,
        hostEmail: hostEmail || smtp.user || "Host",
        topic,
        dateTime,
        meetLink,
        isDirectGoogleMeet,
        emailStatus: {
          attendeeSent,
          hostSent
        }
      },
      modelUsed: ai.modelUsed
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to process request." },
      { status: 500 }
    );
  }
}
