import { desc, eq, inArray } from "drizzle-orm";
import { getDb } from "../../db/index.js";
import { emailLogs, marketingStageHistory, marketingStageLeads, prospects } from "../../db/schema.js";
import { ensureDatabaseSeeded } from "../../db/seed.js";
import { ProspectService } from "./prospectService.js";

const BOARD_STAGE_MAP = {
  marketing: ["new_leads", "callback", "interest", "pricing"],
  sales: ["sales_new_leads", "sales_follow_ups", "sales_warm_up", "sales_conversion"],
  deals: ["deals_won", "sales_lost"]
};

const VALID_STAGES = new Set([
  ...BOARD_STAGE_MAP.marketing,
  ...BOARD_STAGE_MAP.sales,
  ...BOARD_STAGE_MAP.deals,
  "sales_lost"
]);

function toIsoString(val) {
  if (!val) return new Date().toISOString();
  return val instanceof Date ? val.toISOString() : String(val);
}

function formatLead(row, historyRows = [], linkedProspect = null, emailRows = []) {
  const effectiveUnlocked = Boolean(row.isUnlocked || linkedProspect?.isUnlocked);
  const rawEmail = row.email || linkedProspect?.workEmail || "";
  const rawPhone = row.phone || linkedProspect?.phone || "";
  const hasLinkedProspect = Boolean(row.prospectId || linkedProspect);
  const emailWasEdited = Boolean(
    row.email && linkedProspect?.workEmail && row.email !== linkedProspect.workEmail
  );
  const phoneWasEdited = Boolean(
    row.phone && linkedProspect?.phone && row.phone !== linkedProspect.phone
  );

  const displayEmail =
    hasLinkedProspect && !effectiveUnlocked && !emailWasEdited
      ? ProspectService.maskEmail(rawEmail) || ""
      : rawEmail;

  const displayPhone =
    hasLinkedProspect && !effectiveUnlocked && !phoneWasEdited
      ? ProspectService.maskPhone(rawPhone) || "Not available"
      : rawPhone || "Not provided";

  const history = (historyRows || []).map((h) => ({
    id: h.id,
    stage: h.stage,
    at: toIsoString(h.createdAt),
    note: h.note || ""
  }));

  const seenEmailKeys = new Set();
  const emailActivities = [];
  for (const e of emailRows || []) {
    const st = String(e.stage || "");
    if (e.stage !== "callback" && !st.startsWith("sales_") && !st.startsWith("deals_")) continue;
    const direction = e.direction || "sent";
    const normMsgId = String(e.messageId || "").trim().toLowerCase();
    const tsMinute = e.sentAt ? toIsoString(e.sentAt).slice(0, 16) : "";
    const dedupeKey = normMsgId
      ? `${direction}|id|${normMsgId}`
      : `${direction}|${(e.fromEmail || "").toLowerCase()}|${(e.subject || "").toLowerCase()}|${tsMinute}`;
    if (seenEmailKeys.has(dedupeKey)) continue;
    seenEmailKeys.add(dedupeKey);
    emailActivities.push({
      id: e.id,
      direction,
      stage: e.stage || "callback",
      fromEmail: e.fromEmail || "",
      toEmail: e.toEmail || "",
      subject: e.subject || "(No Subject)",
      body: e.body || "",
      status: e.status || "sent",
      isRead: Boolean(e.isRead),
      messageId: e.messageId || "",
      sentAt: toIsoString(e.sentAt)
    });
  }

  return {
    id: row.id,
    prospectId: row.prospectId || null,
    fullName: row.fullName,
    title: row.title || "Decision Maker",
    companyName: row.companyName,
    industry: row.industry || "",
    leadSource: row.leadSource || "PiBi Prospect AI",
    phone: displayPhone,
    email: displayEmail,
    isUnlocked: effectiveUnlocked,
    icpScore: Number(row.icpScore ?? 85),
    stage: row.stage || "new_leads",
    note: row.note || "",
    quoteAmount: row.quoteAmount || "",
    callbackAt: row.callbackAt || "",
    assignedTeam: row.assignedTeam || null,
    assignedTo: row.assignedTo || null,
    handoffStatus: row.handoffStatus || "none",
    handoffRequestedBy: row.handoffRequestedBy || null,
    handoffNote: row.handoffNote || "",
    updatedAt: toIsoString(row.updatedAt),
    createdAt: toIsoString(row.createdAt),
    history,
    emailActivities
  };
}

export class MarketingStageService {
  static async getLeadRowById(id) {
    await ensureDatabaseSeeded();
    const db = getDb();
    const rows = await db
      .select()
      .from(marketingStageLeads)
      .where(eq(marketingStageLeads.id, String(id)))
      .limit(1);
    return rows[0] || null;
  }

  static async listLeads(board = "marketing") {
    await ensureDatabaseSeeded();
    const db = getDb();
    const allowedStages = new Set(BOARD_STAGE_MAP[board] || BOARD_STAGE_MAP.marketing);

    const [allLeadRows, historyRows, emailRows] = await Promise.all([
      db
        .select()
        .from(marketingStageLeads)
        .orderBy(desc(marketingStageLeads.updatedAt), desc(marketingStageLeads.createdAt)),
      db
        .select()
        .from(marketingStageHistory)
        .orderBy(desc(marketingStageHistory.createdAt), desc(marketingStageHistory.id)),
      db
        .select()
        .from(emailLogs)
        .orderBy(desc(emailLogs.sentAt), desc(emailLogs.id))
    ]);

    const leadRows = allLeadRows.filter((row) => allowedStages.has(row.stage || "new_leads"));

    const prospectIds = Array.from(
      new Set(leadRows.map((l) => l.prospectId).filter(Boolean))
    );

    const linkedMap = new Map();
    if (prospectIds.length > 0) {
      const pRows = await db
        .select({
          id: prospects.id,
          isUnlocked: prospects.isUnlocked,
          workEmail: prospects.workEmail,
          phone: prospects.phone
        })
        .from(prospects)
        .where(inArray(prospects.id, prospectIds));
      for (const p of pRows) {
        linkedMap.set(p.id, p);
      }
    }

    const historyByLead = new Map();
    for (const h of historyRows) {
      if (!historyByLead.has(h.leadId)) {
        historyByLead.set(h.leadId, []);
      }
      historyByLead.get(h.leadId).push(h);
    }

    const emailByLead = new Map();
    for (const e of emailRows) {
      if (!e.leadId) continue;
      if (!emailByLead.has(e.leadId)) {
        emailByLead.set(e.leadId, []);
      }
      emailByLead.get(e.leadId).push(e);
    }

    return leadRows.map((row) =>
      formatLead(
        row,
        historyByLead.get(row.id) || [],
        linkedMap.get(row.prospectId) || null,
        emailByLead.get(row.id) || []
      )
    );
  }

  static async getLeadById(id) {
    await ensureDatabaseSeeded();
    const db = getDb();

    const rows = await db
      .select()
      .from(marketingStageLeads)
      .where(eq(marketingStageLeads.id, id))
      .limit(1);

    if (rows.length === 0) return null;
    const row = rows[0];

    const [historyRows, linkedRows, emailRows] = await Promise.all([
      db
        .select()
        .from(marketingStageHistory)
        .where(eq(marketingStageHistory.leadId, id))
        .orderBy(desc(marketingStageHistory.createdAt), desc(marketingStageHistory.id)),
      row.prospectId
        ? db
            .select({
              id: prospects.id,
              isUnlocked: prospects.isUnlocked,
              workEmail: prospects.workEmail,
              phone: prospects.phone
            })
            .from(prospects)
            .where(eq(prospects.id, row.prospectId))
            .limit(1)
        : Promise.resolve([]),
      db
        .select()
        .from(emailLogs)
        .where(eq(emailLogs.leadId, id))
        .orderBy(desc(emailLogs.sentAt), desc(emailLogs.id))
    ]);

    return formatLead(row, historyRows, linkedRows[0] || null, emailRows);
  }

  static async createLead(payload = {}) {
    await ensureDatabaseSeeded();
    const db = getDb();

    const fullName = String(payload.fullName || "").trim();
    const companyName = String(payload.companyName || "").trim();
    if (!fullName || !companyName) {
      return { error: "Full name and company name are required.", status: 400 };
    }

    const isSalesBoard = payload.board === "sales" || String(payload.stage || "").startsWith("sales_");
    const defaultStage = isSalesBoard ? "sales_new_leads" : "new_leads";
    const stage = VALID_STAGES.has(payload.stage) ? payload.stage : defaultStage;
    const id = String(payload.id || `${isSalesBoard ? "sales" : "mkt"}_${Date.now()}`);
    const note = String(payload.note || "").trim();

    await db.insert(marketingStageLeads).values({
      id,
      prospectId: payload.prospectId || null,
      fullName,
      title: String(payload.title || "").trim() || "Prospect Lead",
      companyName,
      industry: String(payload.industry || "").trim(),
      leadSource: String(payload.leadSource || "PiBi Prospect AI").trim() || "PiBi Prospect AI",
      phone: String(payload.phone || "").trim(),
      email: String(payload.email || "").trim(),
      isUnlocked: true,
      icpScore: Number(payload.icpScore) || 90,
      stage,
      note,
      quoteAmount: String(payload.quoteAmount || "").trim(),
      callbackAt: String(payload.callbackAt || "").trim()
    });

    await db.insert(marketingStageHistory).values({
      leadId: id,
      stage,
      note: isSalesBoard ? "Created in Sales Stage" : "Created in Marketing Stage"
    });

    const lead = await this.getLeadById(id);
    return { lead };
  }

  static async moveLeadStage(id, { stage, note, description }) {
    await ensureDatabaseSeeded();
    const db = getDb();

    if (!VALID_STAGES.has(stage)) {
      return { error: "Invalid target marketing stage.", status: 400 };
    }

    const moveNote = String(note ?? description ?? "").trim();
    if (!moveNote) {
      return { error: "Description is required to move a lead between stages.", status: 400 };
    }

    const existing = await db
      .select()
      .from(marketingStageLeads)
      .where(eq(marketingStageLeads.id, id))
      .limit(1);

    if (existing.length === 0) {
      return { error: "Lead not found.", status: 404 };
    }

    if (existing[0].stage !== stage) {
      await db
        .update(marketingStageLeads)
        .set({
          stage,
          note: moveNote,
          updatedAt: new Date()
        })
        .where(eq(marketingStageLeads.id, id));

      await db.insert(marketingStageHistory).values({
        leadId: id,
        stage,
        note: moveNote
      });
    }

    const lead = await this.getLeadById(id);
    return { lead };
  }

  static async updateLeadDetails(id, payload = {}) {
    await ensureDatabaseSeeded();
    const db = getDb();

    const rows = await db
      .select()
      .from(marketingStageLeads)
      .where(eq(marketingStageLeads.id, id))
      .limit(1);

    if (rows.length === 0) {
      return { error: "Lead not found.", status: 404 };
    }
    const existing = rows[0];

    const incomingEmail = payload.email !== undefined ? String(payload.email).trim() : null;
    const incomingPhone = payload.phone !== undefined ? String(payload.phone).trim() : null;

    // Never overwrite real unmasked DB contact values with masked strings
    const hasEditedValidEmail =
      incomingEmail !== null &&
      incomingEmail !== "" &&
      !incomingEmail.includes("***") &&
      incomingEmail.includes("@") &&
      incomingEmail !== existing.email;

    const nextEmail =
      incomingEmail !== null && !incomingEmail.includes("***")
        ? incomingEmail
        : existing.email;

    const nextPhone =
      incomingPhone !== null &&
      !incomingPhone.includes("*****") &&
      incomingPhone !== "Not available" &&
      incomingPhone !== "Not provided"
        ? incomingPhone
        : existing.phone;

    await db
      .update(marketingStageLeads)
      .set({
        fullName:
          payload.fullName !== undefined && String(payload.fullName).trim()
            ? String(payload.fullName).trim()
            : existing.fullName,
        title:
          payload.title !== undefined
            ? String(payload.title).trim()
            : existing.title,
        email: nextEmail,
        phone: nextPhone,
        isUnlocked: existing.isUnlocked || hasEditedValidEmail,
        companyName:
          payload.companyName !== undefined && String(payload.companyName).trim()
            ? String(payload.companyName).trim()
            : existing.companyName,
        industry:
          payload.industry !== undefined
            ? String(payload.industry).trim()
            : existing.industry,
        leadSource:
          payload.leadSource !== undefined && String(payload.leadSource).trim()
            ? String(payload.leadSource).trim()
            : existing.leadSource,
        callbackAt:
          payload.callbackAt !== undefined
            ? String(payload.callbackAt).trim()
            : existing.callbackAt,
        quoteAmount:
          payload.quoteAmount !== undefined
            ? String(payload.quoteAmount).trim()
            : existing.quoteAmount,
        note:
          payload.note !== undefined
            ? String(payload.note).trim()
            : existing.note,
        updatedAt: new Date()
      })
      .where(eq(marketingStageLeads.id, id));

    await db.insert(marketingStageHistory).values({
      leadId: id,
      stage: existing.stage,
      note: "Updated lead details"
    });

    const lead = await this.getLeadById(id);
    return { lead };
  }

  static async deleteLead(id) {
    await ensureDatabaseSeeded();
    const db = getDb();

    const deleted = await db
      .delete(marketingStageLeads)
      .where(eq(marketingStageLeads.id, id))
      .returning({ id: marketingStageLeads.id });

    if (deleted.length === 0) {
      return { error: "Lead not found.", status: 404 };
    }

    return { deletedId: id };
  }
}
