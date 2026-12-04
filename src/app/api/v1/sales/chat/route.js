import { NextResponse } from "next/server";

function getOllamaBaseUrl() {
  return (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/+$/, "");
}

function getDefaultOllamaModel() {
  return process.env.OLLAMA_MODEL || "llama3.2";
}

function buildDealSystemPrompt(lead = {}) {
  const historyLines = Array.isArray(lead.history)
    ? lead.history
        .slice(0, 6)
        .map((h) => `- [${h.stage}] ${h.note || "Stage update"}`)
        .join("\n")
    : "";

  const emailLines = Array.isArray(lead.emailActivities)
    ? lead.emailActivities
        .slice(0, 5)
        .map((e) => `- (${e.direction || "sent"}) ${e.subject || "(No Subject)"}`)
        .join("\n")
    : "";

  return [
    "You are Prospect AI Deal Copilot — a sharp, concise B2B sales strategist helping an AE/SDR convert a Warm Up deal into Conversion.",
    "Always tailor your advice, pitch ideas, objection responses, and next steps specifically to the deal context below. Keep responses practical, structured, and crisp.",
    "",
    "DEAL CONTEXT:",
    `- Contact: ${lead.fullName || "Unknown"} (${lead.title || "Decision Maker"})`,
    `- Company: ${lead.companyName || "Unknown"} (${lead.industry || "General"})`,
    `- Current Stage: Warm Up`,
    `- ICP Score: ${lead.icpScore ?? "N/A"}%`,
    `- Lead Source: ${lead.leadSource || "PiBi Prospect AI"}`,
    lead.quoteAmount ? `- Pricing / Quote: ${lead.quoteAmount}` : null,
    lead.note ? `- Latest Note: ${lead.note}` : null,
    historyLines ? `\nRecent Stage History:\n${historyLines}` : null,
    emailLines ? `\nRecent Email Activity:\n${emailLines}` : null
  ]
    .filter(Boolean)
    .join("\n");
}

function buildOfflineDealReply(messages = [], lead = {}) {
  const lastUserMsg = [...messages]
    .reverse()
    .find((m) => m?.role === "user")?.content
    ?.trim() || "";
  const q = lastUserMsg.toLowerCase();

  const name = lead.fullName || "this lead";
  const title = lead.title || "Decision Maker";
  const company = lead.companyName || "the account";
  const industry = lead.industry || "B2B";
  const icp = lead.icpScore ?? 85;
  const note = lead.note ? `Latest note: "${lead.note}".` : "";
  const history = Array.isArray(lead.history) ? lead.history : [];
  const emails = Array.isArray(lead.emailActivities) ? lead.emailActivities : [];

  const stageLabels = {
    sales_new_leads: "1. New Leads",
    sales_follow_ups: "2. Follow Ups",
    sales_warm_up: "3. Warm Up",
    sales_conversion: "4. Conversion"
  };

  const completedSteps = history.length
    ? history
        .slice(0, 5)
        .map((h) => `• ${stageLabels[h.stage] || h.stage}: ${h.note || "Updated"}`)
        .join("\n")
    : "• 1. New Leads → 2. Follow Ups → 3. Warm Up (Current)";

  let body = "";

  if (q.includes("step") || q.includes("stage") || q.includes("pipeline")) {
    body = [
      `Sales Pipeline Steps for ${name} (${company}):`,
      `1. New Leads — Initial prospect capture & CRM push`,
      `2. Follow Ups — First outreach email/call & qualification`,
      `3. Warm Up (Current) — Value nurturing, discovery & objection handling`,
      `4. Conversion — Pricing proposal, commercial close & handoff`,
      "",
      `Recorded Deal Timeline:`,
      completedSteps
    ].join("\n");
  } else if (q.includes("pitch") || q.includes("draft") || q.includes("email") || q.includes("mail")) {
    body = [
      `Warm-Up Pitch Idea for ${name} (${title} at ${company}):`,
      `Subject: Quick idea for ${company}'s ${industry} workflow`,
      "",
      `Hi ${name},\n\nFollowing up on our earlier touchpoints — teams in ${industry} typically see faster pipeline conversion once lead enrichment and follow-ups are automated.\n\nWould you be open to a quick 15-minute walkthrough tailored for ${company} this week?\n\nBest regards,\nProspect AI Team`
    ].join("\n");
  } else if (q.includes("objection") || q.includes("pricing") || q.includes("price")) {
    body = [
      `Pricing & Objection Handling for ${company} (${industry}):`,
      `• ROI Angle: Highlight time saved on manual SDR research and faster lead-to-conversion cycles.`,
      `• Low-Risk Pilot: Offer a focused pilot with ${title} / RevOps stakeholders before full rollout.`,
      `• Next Action: Confirm budget timeline & decision criteria, then move ${name} to Conversion.`
    ].join("\n");
  } else if (q.includes("conversion") || q.includes("move") || q.includes("next")) {
    body = [
      `How to move ${name} (${company}) from Warm Up → Conversion:`,
      `1. Unlock & verify direct contact details if still masked.`,
      `2. Send a tailored Warm-Up value email using "Send Mail" referencing ${company}'s ${industry} goals.`,
      `3. Confirm decision timeline and share a clear pricing/ROI summary.`,
      `4. Click "4. Conversion" in the Lead Pipeline bar below to advance the deal.`
    ].join("\n");
  } else {
    body = [
      `Deal Summary — ${name} (${title}, ${company}):`,
      `• Industry: ${industry} | ICP Match: ${icp}% | Current Stage: Warm Up`,
      note ? `• ${note}` : null,
      `• Emails Logged: ${emails.length} | History Events: ${history.length}`,
      "",
      `Recommended Next Steps:`,
      `1. Send a personalized Warm-Up email via "Send Mail" addressing ${company}'s key pain points.`,
      `2. Align on scope/timeline with ${name} and advance to "4. Conversion" once qualified.`
    ]
      .filter(Boolean)
      .join("\n");
  }

  return `${body}\n\n_(Offline Deal Copilot — Ollama is not running on ${getOllamaBaseUrl()}. Install & run "ollama serve" + "ollama pull ${getDefaultOllamaModel()}" for live AI chat.)_`;
}

export async function GET() {
  const baseUrl = getOllamaBaseUrl();
  const defaultModel = getDefaultOllamaModel();

  try {
    const res = await fetch(`${baseUrl}/api/tags`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000)
    });

    if (!res.ok) {
      return NextResponse.json({
        success: true,
        connected: false,
        baseUrl,
        defaultModel,
        models: [],
        error: `Ollama returned HTTP ${res.status}`
      });
    }

    const data = await res.json();
    const models = Array.isArray(data?.models)
      ? data.models.map((m) => m.name).filter(Boolean)
      : [];

    return NextResponse.json({
      success: true,
      connected: true,
      baseUrl,
      defaultModel: models.includes(defaultModel) ? defaultModel : models[0] || defaultModel,
      models
    });
  } catch (err) {
    return NextResponse.json({
      success: true,
      connected: false,
      baseUrl,
      defaultModel,
      models: [],
      error: err?.message || "Ollama server is not reachable."
    });
  }
}

export async function POST(request) {
  let parsedBody = {};
  try {
    parsedBody = await request.json().catch(() => ({}));
    const { messages = [], model, lead = {} } = parsedBody;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { success: false, error: "Please enter a message to start the deal conversation." },
        { status: 400 }
      );
    }

    const baseUrl = getOllamaBaseUrl();
    const selectedModel = String(model || getDefaultOllamaModel()).trim();
    const systemPrompt = buildDealSystemPrompt(lead);

    const ollamaMessages = [
      { role: "system", content: systemPrompt },
      ...messages
        .filter((m) => m && (m.role === "user" || m.role === "assistant") && String(m.content || "").trim())
        .map((m) => ({
          role: m.role,
          content: String(m.content)
        }))
    ];

    const res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: selectedModel,
        messages: ollamaMessages,
        stream: false
      }),
      signal: AbortSignal.timeout(60000)
    });

    if (!res.ok) {
      const offlineReply = buildOfflineDealReply(messages, lead);
      return NextResponse.json({
        success: true,
        reply: offlineReply,
        model: `${selectedModel} (offline fallback)`,
        fallback: true
      });
    }

    const data = await res.json();
    const reply = data?.message?.content || data?.response || "";

    if (!reply) {
      return NextResponse.json(
        { success: false, error: "Ollama returned an empty response." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      reply,
      model: data?.model || selectedModel
    });
  } catch (err) {
    const isConnErr =
      err?.cause?.code === "ECONNREFUSED" ||
      String(err?.message || "").toLowerCase().includes("fetch failed");

    if (isConnErr) {
      return NextResponse.json({
        success: true,
        reply: buildOfflineDealReply(parsedBody?.messages || [], parsedBody?.lead || {}),
        model: `${getDefaultOllamaModel()} (offline fallback)`,
        fallback: true
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Failed to talk to Ollama."
      },
      { status: 503 }
    );
  }
}
