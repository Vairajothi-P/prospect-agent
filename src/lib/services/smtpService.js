import nodemailer from "nodemailer";
import { eq } from "drizzle-orm";
import { getDb } from "../../db/index.js";
import { emailLogs, marketingStageHistory, marketingStageLeads } from "../../db/schema.js";
import { ensureDatabaseSeeded } from "../../db/seed.js";

export function getSmtpConfig() {
  const host = process.env.SMTP_HOST || "";
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;
  const user = process.env.SMTP_USER || "";
  const pass = process.env.SMTP_PASS || "";
  const from = process.env.SMTP_FROM || user;

  return {
    host,
    port,
    secure,
    user,
    pass,
    from,
    isConfigured: Boolean(host && user && pass)
  };
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildHtmlEmail({ body, styles = {} }) {
  const fontWeight = styles.bold ? "700" : "400";
  const fontStyle = styles.italic ? "italic" : "normal";
  const textDecoration = styles.underline ? "underline" : "none";
  const safeHtml = escapeHtml(body || "").replace(/\r?\n/g, "<br/>");

  return `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; font-weight: ${fontWeight}; font-style: ${fontStyle}; text-decoration: ${textDecoration}; color: #0f172a; line-height: 1.6;">${safeHtml}</div>`;
}

export async function sendEmailViaSmtp({ to, subject, body, styles, attachment, leadId = null }) {
  const config = getSmtpConfig();

  if (!config.isConfigured) {
    throw new Error(
      "SMTP is not configured. Please add SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS to your .env file and restart the server."
    );
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass
    }
  });

  const attachments = [];
  if (attachment && attachment.base64 && attachment.name) {
    attachments.push({
      filename: attachment.name,
      content: Buffer.from(attachment.base64, "base64"),
      contentType: attachment.type || "application/octet-stream"
    });
  }

  const resolvedSubject = subject || "(No Subject)";
  const info = await transporter.sendMail({
    from: config.from,
    to,
    subject: resolvedSubject,
    text: body || "",
    html: buildHtmlEmail({ body, styles }),
    attachments
  });

  // Persist email log & optional marketing stage history to Supabase
  let validLead = null;
  try {
    await ensureDatabaseSeeded();
    const db = getDb();

    if (leadId) {
      const foundLeads = await db
        .select()
        .from(marketingStageLeads)
        .where(eq(marketingStageLeads.id, leadId))
        .limit(1);
      if (foundLeads.length > 0) {
        validLead = foundLeads[0];
      }
    }

    await db.insert(emailLogs).values({
      leadId: validLead ? validLead.id : null,
      direction: "sent",
      stage: validLead?.stage || "callback",
      toEmail: to,
      fromEmail: config.from || "",
      subject: resolvedSubject,
      body: body || "",
      messageId: info.messageId || "",
      status: "sent",
      isRead: true
    });

    // Track email activity in Stage History for Callback and Sales Stage leads
    if (validLead && (validLead.stage === "callback" || String(validLead.stage || "").startsWith("sales_"))) {
      await db.insert(marketingStageHistory).values({
        leadId: validLead.id,
        stage: validLead.stage,
        note: `Sent email: ${resolvedSubject}`
      });
    }
  } catch (dbErr) {
    console.warn("Failed to log sent email to database:", dbErr?.message || dbErr);
  }

  return {
    messageId: info.messageId,
    from: config.from,
    accepted: info.accepted,
    loggedLeadId: validLead?.id || null
  };
}
