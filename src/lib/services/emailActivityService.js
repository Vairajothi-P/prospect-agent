import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import { and, eq } from "drizzle-orm";
import { getDb } from "../../db/index.js";
import { emailLogs, marketingStageHistory, marketingStageLeads, prospects } from "../../db/schema.js";
import { ensureDatabaseSeeded } from "../../db/seed.js";

function normalizeMessageId(id) {
  return String(id || "").trim().toLowerCase();
}

function parseEmailAddresses(raw = "") {
  return String(raw || "")
    .split(/[;,]/)
    .map((part) => {
      const angleMatch = part.match(/<([^>]+)>/);
      return (angleMatch ? angleMatch[1] : part).trim().toLowerCase();
    })
    .filter((addr) => addr && addr.includes("@") && !addr.includes("***"));
}

function stripHtml(html = "") {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractCleanReplyText(parsed) {
  const rawText = (parsed?.text && String(parsed.text).trim())
    ? String(parsed.text)
    : stripHtml(parsed?.html || "");

  if (!rawText) return "";

  // Strip single-line or wrapped Gmail/Outlook "On ... wrote:" quote block
  const withoutQuoteBlock = rawText
    .replace(/\r\n/g, "\n")
    .replace(/\n\s*On\s+(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun|\d{1,2})[\s\S]{0,240}?wrote:\s*[\s\S]*$/i, "");

  const lines = withoutQuoteBlock.split("\n");
  const cleanLines = [];
  for (const line of lines) {
    if (/^On .+wrote:\s*$/i.test(line.trim()) || /^-{2,}\s*Original Message\s*-{2,}$/i.test(line.trim())) {
      break;
    }
    if (line.trim().startsWith(">")) {
      continue;
    }
    cleanLines.push(line);
  }

  const trimmed = cleanLines.join("\n").trim() || withoutQuoteBlock.trim() || rawText.trim();
  return trimmed.slice(0, 4000);
}

export function getImapConfig() {
  const smtpHost = process.env.SMTP_HOST || "";
  let host = process.env.IMAP_HOST || "";

  if (!host && smtpHost) {
    host = smtpHost.toLowerCase() === "smtp.gmail.com"
      ? "imap.gmail.com"
      : smtpHost.replace(/^smtp\./i, "imap.");
  }

  const port = parseInt(process.env.IMAP_PORT || "993", 10);
  const secure =
    process.env.IMAP_SECURE !== undefined
      ? process.env.IMAP_SECURE === "true"
      : port === 993;
  const user = process.env.IMAP_USER || process.env.SMTP_USER || "";
  const pass = process.env.IMAP_PASS || process.env.SMTP_PASS || "";

  return {
    host,
    port,
    secure,
    user,
    pass,
    isConfigured: Boolean(host && user && pass)
  };
}

const inFlightSyncs = new Map();

export async function syncCallbackRepliesForLead(leadId) {
  if (inFlightSyncs.has(leadId)) {
    return inFlightSyncs.get(leadId);
  }
  const syncPromise = performSyncCallbackReplies(leadId).finally(() => {
    inFlightSyncs.delete(leadId);
  });
  inFlightSyncs.set(leadId, syncPromise);
  return syncPromise;
}

async function performSyncCallbackReplies(leadId) {
  await ensureDatabaseSeeded();
  const db = getDb();

  const leadRows = await db
    .select()
    .from(marketingStageLeads)
    .where(eq(marketingStageLeads.id, leadId))
    .limit(1);

  if (leadRows.length === 0) {
    return { success: false, error: "Lead not found." };
  }

  const lead = leadRows[0];
  if (lead.stage !== "callback") {
    return {
      success: true,
      skipped: true,
      newRepliesCount: 0,
      reason: "Email reply tracking is enabled only for Callback stage."
    };
  }

  let linkedProspect = null;
  if (lead.prospectId) {
    const pRows = await db
      .select({
        id: prospects.id,
        isUnlocked: prospects.isUnlocked,
        workEmail: prospects.workEmail
      })
      .from(prospects)
      .where(eq(prospects.id, lead.prospectId))
      .limit(1);
    linkedProspect = pRows[0] || null;
  }

  const existingLogs = await db
    .select()
    .from(emailLogs)
    .where(eq(emailLogs.leadId, lead.id));

  const sentLogs = existingLogs.filter((row) => (row.direction || "sent") === "sent");
  const candidateEmails = new Set();

  // Include all recipients we previously emailed for this lead
  for (const s of sentLogs) {
    for (const addr of parseEmailAddresses(s.toEmail)) {
      candidateEmails.add(addr);
    }
  }

  // Include unlocked or manually edited lead email
  const isUnlocked = Boolean(lead.isUnlocked || linkedProspect?.isUnlocked);
  if (isUnlocked || (!lead.prospectId && !linkedProspect)) {
    for (const addr of parseEmailAddresses(lead.email || linkedProspect?.workEmail)) {
      candidateEmails.add(addr);
    }
  }

  const sentMessageIds = new Set(
    sentLogs.map((row) => normalizeMessageId(row.messageId)).filter(Boolean)
  );

  if (candidateEmails.size === 0 && sentMessageIds.size === 0) {
    return {
      success: true,
      skipped: true,
      newRepliesCount: 0,
      reason: "Send an email or unlock the contact email first to track replies."
    };
  }

  const imapConfig = getImapConfig();
  if (!imapConfig.isConfigured) {
    return {
      success: false,
      configured: false,
      newRepliesCount: 0,
      error: "IMAP/SMTP inbox credentials are not configured in .env."
    };
  }

  const existingMessageIds = new Set(
    existingLogs.map((row) => normalizeMessageId(row.messageId)).filter(Boolean)
  );
  const existingSignatures = new Set(
    existingLogs.map((row) => {
      const ts = row.sentAt ? new Date(row.sentAt).toISOString().slice(0, 16) : "";
      return `${row.direction}|${(row.fromEmail || "").toLowerCase()}|${(row.subject || "").toLowerCase()}|${ts}`;
    })
  );

  const client = new ImapFlow({
    host: imapConfig.host,
    port: imapConfig.port,
    secure: imapConfig.secure,
    auth: {
      user: imapConfig.user,
      pass: imapConfig.pass
    },
    logger: false,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });

  let newRepliesCount = 0;
  let checkedCount = 0;

  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");

    try {
      const earliestSentTime = sentLogs.reduce((min, s) => {
        const t = s.sentAt ? new Date(s.sentAt).getTime() : Infinity;
        return t < min ? t : min;
      }, Infinity);

      const leadCreatedTime = lead.createdAt ? new Date(lead.createdAt).getTime() : Date.now() - 30 * 24 * 60 * 60 * 1000;
      const minTimestamp = Number.isFinite(earliestSentTime)
        ? earliestSentTime - 5 * 60 * 1000
        : leadCreatedTime - 5 * 60 * 1000;

      const sinceDate = new Date(
        Math.max(minTimestamp, Date.now() - 30 * 24 * 60 * 60 * 1000)
      );

      const uidSet = new Set();

      // 1. Search by any sent-to email or lead email
      for (const emailAddr of candidateEmails) {
        const uids = await client
          .search({ since: sinceDate, from: emailAddr }, { uid: true })
          .catch(() => []);
        if (Array.isArray(uids)) {
          for (const u of uids) uidSet.add(u);
        }
      }

      // 2. Search thread replies matching In-Reply-To header of sent emails
      for (const sentId of Array.from(sentMessageIds).slice(0, 10)) {
        const uids = await client
          .search({ since: sinceDate, header: { "in-reply-to": sentId } }, { uid: true })
          .catch(() => []);
        if (Array.isArray(uids)) {
          for (const u of uids) uidSet.add(u);
        }
      }

      const recentUids = Array.from(uidSet)
        .sort((a, b) => a - b)
        .slice(-30);
      checkedCount = recentUids.length;

      if (recentUids.length > 0) {
        for await (const msg of client.fetch(
          recentUids,
          { uid: true, envelope: true, source: true },
          { uid: true }
        )) {
          const parsed = await simpleParser(msg.source);
          const fromAddrs = (parsed.from?.value || [])
            .map((v) => String(v.address || "").trim().toLowerCase())
            .filter(Boolean);

          const rawMsgId = String(parsed.messageId || msg.envelope?.messageId || `imap-${msg.uid}`).trim();
          const normMsgId = normalizeMessageId(rawMsgId);
          if (existingMessageIds.has(normMsgId)) {
            continue;
          }

          const inReplyToNorm = normalizeMessageId(parsed.inReplyTo);
          const refNorms = (
            Array.isArray(parsed.references)
              ? parsed.references
              : parsed.references
                ? [parsed.references]
                : []
          ).map(normalizeMessageId);

          const matchedFrom = fromAddrs.find((addr) => candidateEmails.has(addr));
          const matchedThread =
            sentMessageIds.has(inReplyToNorm) ||
            refNorms.some((refId) => sentMessageIds.has(refId));

          if (!matchedFrom && !matchedThread) {
            continue;
          }

          const senderEmail = matchedFrom || fromAddrs[0] || "";
          const msgDate = parsed.date || msg.envelope?.date || new Date();

          if (
            senderEmail === imapConfig.user.toLowerCase() &&
            !matchedThread &&
            new Date(msgDate).getTime() < minTimestamp
          ) {
            continue;
          }

          const subject = String(parsed.subject || "(No Subject)").trim();
          const signature = `received|${senderEmail}|${subject.toLowerCase()}|${new Date(msgDate).toISOString().slice(0, 16)}`;

          if (existingSignatures.has(signature)) {
            continue;
          }

          const bodyText = extractCleanReplyText(parsed);

          await db.insert(emailLogs).values({
            leadId: lead.id,
            direction: "received",
            stage: "callback",
            fromEmail: senderEmail,
            toEmail: imapConfig.user,
            subject,
            body: bodyText,
            messageId: rawMsgId,
            status: "received",
            isRead: false,
            sentAt: msgDate
          });

          await db.insert(marketingStageHistory).values({
            leadId: lead.id,
            stage: "callback",
            note: `Email received: ${subject}`,
            createdAt: msgDate
          });

          existingMessageIds.add(normMsgId);
          existingSignatures.add(signature);
          newRepliesCount += 1;
        }
      }
    } finally {
      lock.release();
    }
  } finally {
    await client.logout().catch(() => {});
  }

  return {
    success: true,
    configured: true,
    newRepliesCount,
    checkedCount
  };
}

export async function markCallbackRepliesRead({ leadId, emailLogId = null }) {
  await ensureDatabaseSeeded();
  const db = getDb();

  if (emailLogId) {
    await db
      .update(emailLogs)
      .set({ isRead: true })
      .where(and(eq(emailLogs.id, Number(emailLogId)), eq(emailLogs.leadId, leadId)));
  } else {
    await db
      .update(emailLogs)
      .set({ isRead: true })
      .where(
        and(
          eq(emailLogs.leadId, leadId),
          eq(emailLogs.direction, "received"),
          eq(emailLogs.stage, "callback")
        )
      );
  }

  return { success: true };
}
