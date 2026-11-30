import { desc, eq, inArray } from "drizzle-orm";
import { getDb } from "../../db/index.js";
import { marketingStageHistory, marketingStageLeads, prospects } from "../../db/schema.js";
import { ensureDatabaseSeeded } from "../../db/seed.js";
import { ProspectService } from "./prospectService.js";

const VALID_STAGES = new Set(["new_leads", "callback", "interest", "pricing"]);

function toIsoString(val) {
  if (!val) return new Date().toISOString();
  return val instanceof Date ? val.toISOString() : String(val);
}

function formatLead(row, historyRows = [], linkedProspect = null) {
  const effectiveUnlocked = Boolean(row.isUnlocked || linkedProspect?.isUnlocked);
  const rawEmail = row.email || linkedProspect?.workEmail || "";
  const rawPhone = row.phone || linkedProspect?.phone || "";
  const hasLinkedProspect = Boolean(row.prospectId || linkedProspect);

  const displayEmail =
    hasLinkedProspect && !effectiveUnlocked
      ? ProspectService.maskEmail(rawEmail) || ""
      : rawEmail;

  const displayPhone =
    hasLinkedProspect && !effectiveUnlocked
      ? ProspectService.maskPhone(rawPhone) || "Not available"
      : rawPhone || "Not provided";

  const history = (historyRows || []).map((h) => ({
    id: h.id,
    stage: h.stage,
    at: toIsoString(h.createdAt),
    note: h.note || ""
  }));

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
    updatedAt: toIsoString(row.updatedAt),
    createdAt: toIsoString(row.createdAt),
    history
  };
}

export class MarketingStageService {
  static async listLeads() {
    await ensureDatabaseSeeded();
    const db = getDb();

    const [leadRows, historyRows] = await Promise.all([
      db
        .select()
        .from(marketingStageLeads)
        .orderBy(desc(marketingStageLeads.updatedAt), desc(marketingStageLeads.createdAt)),
      db
        .select()
        .from(marketingStageHistory)
        .orderBy(desc(marketingStageHistory.createdAt), desc(marketingStageHistory.id))
    ]);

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

    return leadRows.map((row) =>
      formatLead(row, historyByLead.get(row.id) || [], linkedMap.get(row.prospectId) || null)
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

    const [historyRows, linkedRows] = await Promise.all([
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
        : Promise.resolve([])
    ]);

    return formatLead(row, historyRows, linkedRows[0] || null);
  }

  static async createLead(payload = {}) {
    await ensureDatabaseSeeded();
    const db = getDb();

    const fullName = String(payload.fullName || "").trim();
    const companyName = String(payload.companyName || "").trim();
    if (!fullName || !companyName) {
      return { error: "Full name and company name are required.", status: 400 };
    }

    const stage = VALID_STAGES.has(payload.stage) ? payload.stage : "new_leads";
    const id = String(payload.id || `mkt_${Date.now()}`);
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
      note: "Created in Marketing Stage"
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
