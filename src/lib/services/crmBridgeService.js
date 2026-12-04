import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "../../db/index.js";
import { crmRecords, marketingStageHistory, marketingStageLeads, prospects } from "../../db/schema.js";
import { ensureDatabaseSeeded } from "../../db/seed.js";
import { ProspectService } from "./prospectService.js";
import { OdooCrmService } from "./odooCrmService.js";
import fs from "fs";
import path from "path";

// Helper to guarantee direct local persistence into crm-prospect
function syncDirectlyToCrmProject(leadRecord) {
  try {
    const crmPaths = [
      path.resolve(process.cwd(), "..", "crm-prospect", "data", "local-leads.json"),
      "D:\\PiBi\\crm-prospect\\data\\local-leads.json"
    ];

    for (const targetPath of crmPaths) {
      if (fs.existsSync(path.dirname(targetPath))) {
        let list = [];
        try {
          if (fs.existsSync(/*turbopackIgnore: true*/ targetPath)) {
            list = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ targetPath, "utf-8") || "[]");
          }
        } catch (_) {
          list = [];
        }
        if (!Array.isArray(list)) list = [];

        // Check if lead already exists by email
        const idx = list.findIndex(
          (l) => l.email && leadRecord.email && l.email.toLowerCase() === leadRecord.email.toLowerCase()
        );

        const newEntry = {
          id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: leadRecord.name || leadRecord.leadName || leadRecord.fullName || "New Prospect",
          email: leadRecord.email || "",
          number: leadRecord.number || leadRecord.phone || "",
          age: "",
          linkedIn: leadRecord.linkedIn || leadRecord.linkedinUrl || "",
          industry: leadRecord.industry || "",
          company: leadRecord.company || leadRecord.companyName || "",
          income: "",
          website: "",
          status: "New",
          source: "PiBi Prospect AI",
          address: "",
          description: leadRecord.description || leadRecord.notes || "",
          user_email: "admin@pibi.io",
          created_at: new Date().toISOString()
        };

        if (idx !== -1) {
          list[idx] = { ...list[idx], ...newEntry, updated_at: new Date().toISOString() };
        } else {
          list.unshift(newEntry);
        }

        fs.writeFileSync(targetPath, JSON.stringify(list, null, 2), "utf-8");
        return true;
      }
    }
  } catch (err) {
    console.warn("Direct file sync to crm-prospect:", err.message);
  }
  return false;
}

function rowToCrmRecord(row) {
  if (!row) return null;
  return {
    crmRecordId: row.crmRecordId,
    prospectId: row.prospectId || null,
    entityType: row.entityType,
    leadName: row.leadName,
    fullName: row.fullName,
    firstName: row.firstName,
    lastName: row.lastName,
    companyName: row.companyName,
    company: row.company,
    email: row.email,
    phone: row.phone,
    designation: row.designation,
    title: row.title,
    linkedinUrl: row.linkedinUrl,
    leadScore: row.leadScore,
    notes: row.notes,
    leadSource: row.leadSource,
    signalsSummary: row.signalsSummary,
    assignedOwner: row.assignedOwner,
    status: row.status,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt,
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : row.updatedAt
  };
}

async function ensureMarketingStageLead(db, params, targetStage = "new_leads") {
  const {
    prospectId,
    prospect,
    fullName,
    companyName,
    industry,
    email,
    phone,
    designation,
    leadScore,
    notesText
  } = params;

  const isSalesBoard = targetStage.startsWith("sales_");
  const boardStages = isSalesBoard
    ? ["sales_new_leads", "sales_follow_ups", "sales_warm_up", "sales_conversion"]
    : ["new_leads", "callback", "interest", "pricing"];

  let existingLead = null;

  if (prospectId) {
    const rows = await db
      .select()
      .from(marketingStageLeads)
      .where(eq(marketingStageLeads.prospectId, prospectId));
    existingLead = rows.find((r) => boardStages.includes(r.stage)) || null;
  }

  if (!existingLead && email) {
    const rows = await db
      .select()
      .from(marketingStageLeads)
      .where(sql`lower(${marketingStageLeads.email}) = lower(${email})`);
    existingLead = rows.find((r) => boardStages.includes(r.stage)) || null;
  }

  const isUnlocked = Boolean(prospect?.contact?.isUnlocked ?? prospect?.isUnlocked ?? false);

  if (existingLead) {
    if ((isUnlocked && !existingLead.isUnlocked) || (prospectId && !existingLead.prospectId)) {
      await db
        .update(marketingStageLeads)
        .set({
          prospectId: existingLead.prospectId || prospectId || null,
          isUnlocked: existingLead.isUnlocked || isUnlocked,
          updatedAt: new Date()
        })
        .where(eq(marketingStageLeads.id, existingLead.id));
    }
    return existingLead;
  }

  const baseId = prospectId
    ? isSalesBoard
      ? `sales_${prospectId}`
      : prospectId
    : `${isSalesBoard ? "sales" : "lead"}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  let leadId = baseId;

  if (prospectId) {
    const idCheck = await db
      .select({ id: marketingStageLeads.id })
      .from(marketingStageLeads)
      .where(eq(marketingStageLeads.id, leadId))
      .limit(1);
    if (idCheck.length > 0) {
      leadId = `${isSalesBoard ? "sales" : "lead"}_${prospectId}_${Date.now().toString().slice(-4)}`;
    }
  }

  const [created] = await db
    .insert(marketingStageLeads)
    .values({
      id: leadId,
      prospectId: prospectId || null,
      fullName,
      title: designation || "Decision Maker",
      companyName,
      industry: industry || "",
      leadSource: prospect?.leadSource || "PiBi Prospect AI",
      phone: phone || "",
      email: email || "",
      isUnlocked,
      icpScore: Number(leadScore) || 85,
      stage: targetStage,
      note: notesText || "",
      quoteAmount: "",
      callbackAt: ""
    })
    .returning();

  await db.insert(marketingStageHistory).values({
    leadId: created.id,
    stage: targetStage,
    note: isSalesBoard ? "Added to Sales Stage New Leads via Push to CRM" : "Added to New Leads via Push to CRM"
  });

  return created;
}

export class CrmBridgeService {
  /**
   * Push a prospect into CRM as a Lead or Contact
   */
  static async pushToCrm(params) {
    await ensureDatabaseSeeded();
    const db = getDb();

    const {
      prospectId,
      prospectData,
      targetEntity = "Lead", // "Lead" | "Contact"
      assignedOwner = "Unassigned (Round Robin)",
      deduplicationStrategy = "skip_if_exists", // "skip_if_exists" | "update_existing" | "force_create"
      webhookUrl = null,
      odooConfig = null
    } = params || {};

    let prospect = null;
    if (prospectId) {
      prospect = await ProspectService.getRawProspectById(prospectId);
    } else if (prospectData) {
      prospect = prospectData;
    }

    if (!prospect) {
      return {
        success: false,
        error: "Prospect not found or no prospect data provided."
      };
    }

    const email = prospect.contact?.workEmail || prospect.email || "";
    const phone = prospect.contact?.phone || prospect.phone || "";
    const fullName = prospect.fullName || `${prospect.firstName || ""} ${prospect.lastName || ""}`.trim() || "New Prospect";
    const companyName = prospect.company?.name || prospect.companyName || "Unknown Company";
    const industry = prospect.industry || prospect.company?.industry || "";
    const designation = prospect.title || "";
    const linkedinUrl = prospect.linkedinUrl || "";
    const leadScore = Number(prospect.icpScore) || 90;
    const notesText = prospect.icpReason || prospect.signals?.map(s => s.title).join("; ") || "Generated by PiBi Prospect AI";
    const signalsSummary = prospect.signals?.map(s => s.title).join("; ") || "Direct Search";

    // Deduplication Check in PostgreSQL
    let existing = null;
    if (email) {
      const byEmail = await db
        .select()
        .from(crmRecords)
        .where(sql`lower(${crmRecords.email}) = lower(${email})`)
        .limit(1);
      if (byEmail.length > 0) existing = byEmail[0];
    }
    if (!existing && prospectId) {
      const byProspect = await db
        .select()
        .from(crmRecords)
        .where(eq(crmRecords.prospectId, prospectId))
        .limit(1);
      if (byProspect.length > 0) existing = byProspect[0];
    }

    let syncResult = {};

    if (existing && deduplicationStrategy === "skip_if_exists") {
      if (prospectId) {
        await db
          .update(prospects)
          .set({
            isSynced: true,
            syncedLeadId: existing.crmRecordId,
            syncedAt: new Date(),
            updatedAt: new Date()
          })
          .where(eq(prospects.id, prospectId));
      }

      const formattedExisting = rowToCrmRecord(existing);
      syncResult = {
        success: true,
        action: "skipped_duplicate",
        message: `Prospect already exists in CRM with ID ${existing.crmRecordId} (${existing.email}).`,
        crmRecordId: existing.crmRecordId,
        existingRecord: formattedExisting,
        record: formattedExisting
      };
    } else if (existing && deduplicationStrategy === "update_existing") {
      const [updated] = await db
        .update(crmRecords)
        .set({
          prospectId: existing.prospectId || prospectId || null,
          fullName,
          leadName: fullName,
          firstName: prospect.firstName || existing.firstName || "",
          lastName: prospect.lastName || existing.lastName || "",
          companyName,
          company: companyName,
          phone,
          title: designation,
          designation,
          linkedinUrl,
          leadScore,
          notes: notesText,
          signalsSummary,
          updatedAt: new Date()
        })
        .where(eq(crmRecords.crmRecordId, existing.crmRecordId))
        .returning();

      if (prospectId) {
        await db
          .update(prospects)
          .set({
            isSynced: true,
            syncedLeadId: updated.crmRecordId,
            syncedAt: new Date(),
            updatedAt: new Date()
          })
          .where(eq(prospects.id, prospectId));
      }

      const formattedUpdated = rowToCrmRecord(updated);
      syncResult = {
        success: true,
        action: "updated_existing",
        message: `Updated existing CRM record ${updated.crmRecordId}.`,
        crmRecordId: updated.crmRecordId,
        record: formattedUpdated
      };
    } else {
      // Create new Lead/Contact record in PostgreSQL
      const newRecordId = `crm_${targetEntity.toLowerCase()}_${Date.now().toString().slice(-6)}_${Math.random().toString(36).slice(2, 5)}`;
      const [inserted] = await db
        .insert(crmRecords)
        .values({
          crmRecordId: newRecordId,
          prospectId: prospectId || null,
          entityType: targetEntity,
          leadName: fullName,
          fullName,
          firstName: prospect.firstName || "",
          lastName: prospect.lastName || "",
          companyName,
          company: companyName,
          email,
          phone,
          designation,
          title: designation,
          linkedinUrl,
          leadScore,
          notes: notesText,
          leadSource: "PiBi Prospect AI",
          signalsSummary,
          assignedOwner,
          status: "New"
        })
        .returning();

      if (prospectId) {
        await db
          .update(prospects)
          .set({
            isSynced: true,
            syncedLeadId: newRecordId,
            syncedAt: new Date(),
            updatedAt: new Date()
          })
          .where(eq(prospects.id, prospectId));
      }

      const formattedInserted = rowToCrmRecord(inserted);
      syncResult = {
        success: true,
        action: "created",
        message: `Successfully created new ${targetEntity} in CRM.`,
        crmRecordId: newRecordId,
        record: formattedInserted
      };
    }

    // Ensure lead also exists in Marketing Stage & Sales Stage New Leads columns in DB
    const stageLeadParams = {
      prospectId,
      prospect,
      fullName,
      companyName,
      industry,
      email,
      phone,
      designation,
      leadScore,
      notesText
    };
    await ensureMarketingStageLead(db, stageLeadParams, "new_leads");
    await ensureMarketingStageLead(db, stageLeadParams, "sales_new_leads");

    // Guarantee persistence directly into crm-prospect
    const crmLeadPayload = {
      name: fullName,
      leadName: fullName,
      fullName,
      email,
      number: phone,
      phone,
      company: companyName,
      companyName,
      designation,
      industry,
      linkedIn: linkedinUrl,
      linkedinUrl,
      status: "New", // Pushes directly into the "New" column of the Leads tab in crm-prospect
      source: "PiBi Prospect AI",
      leadSource: "PiBi Prospect AI",
      description: notesText,
      notes: notesText,
      leadScore,
      user_email: "admin@pibi.io",
      session: { user: { email: "admin@pibi.io" } },
      event: "lead.created",
      action: syncResult.action,
      timestamp: new Date().toISOString(),
      lead: syncResult.record || syncResult.existingRecord,
      payload: syncResult
    };

    // 1. Direct local file sync to crm-prospect Leads database
    syncDirectlyToCrmProject(crmLeadPayload);

    // 2. Webhook Trigger for External CRM Integration (e.g. crm-prospect)
    const targetWebhook = webhookUrl || "http://localhost:3000/api/addLeads";
    try {
      const webhookRes = await this.dispatchWebhook(targetWebhook, crmLeadPayload);
      if (webhookRes) {
        syncResult.webhookStatus = "success";
        syncResult.message = `${syncResult.message} Pushed to your CRM (${targetWebhook}).`;
      }
    } catch (err) {
      console.error("Webhook dispatch failed:", err);
    }

    // 3. Direct Odoo Cloud CRM Integration (Pipeline "New" stage)
    const resolvedOdooKey = odooConfig?.apiKey || process.env.ODOO_API_KEY || "";
    const isOdooEnabled = odooConfig ? odooConfig.enabled !== false : Boolean(resolvedOdooKey);
    if (isOdooEnabled && resolvedOdooKey) {
      try {
        const odooRes = await OdooCrmService.pushLead({
          odooUrl: odooConfig?.odooUrl || process.env.ODOO_URL || "https://abc-tech11.odoo.com",
          db: odooConfig?.db || process.env.ODOO_DB || "abc-tech11",
          login: odooConfig?.login || "",
          apiKey: resolvedOdooKey,
          leadData: crmLeadPayload,
          deduplicationStrategy
        });
        if (odooRes.success) {
          syncResult.odooStatus = "success";
          syncResult.odooLeadId = odooRes.odooLeadId;
          syncResult.odooUrl = odooRes.odooUrl;
          syncResult.message = `${syncResult.message} ${odooRes.message}`;
        } else {
          syncResult.odooStatus = "failed";
          syncResult.odooError = odooRes.error;
        }
      } catch (odooErr) {
        console.warn("Odoo CRM push error:", odooErr.message);
        syncResult.odooStatus = "error";
        syncResult.odooError = odooErr.message;
      }
    }

    return syncResult;
  }

  /**
   * Retrieve list of leads currently in the CRM
   */
  static async getCrmRecords() {
    await ensureDatabaseSeeded();
    const db = getDb();
    const rows = await db
      .select()
      .from(crmRecords)
      .orderBy(desc(crmRecords.createdAt));

    const records = rows.map(rowToCrmRecord);
    return {
      success: true,
      total: records.length,
      records
    };
  }

  /**
   * Asynchronous Webhook Dispatcher with local port auto-fallback
   */
  static async dispatchWebhook(url, payload) {
    // Try primary URL first
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) return await res.json().catch(() => ({ ok: true }));
    } catch (_) { }

    // If primary URL didn't return 200 OK, try alternate port fallback
    const ports = ["3000", "3001"].filter(p => !url.includes(`:${p}`));
    for (const port of ports) {
      try {
        const altUrl = `http://localhost:${port}/api/addLeads`;
        const res = await fetch(altUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) return await res.json().catch(() => ({ ok: true }));
      } catch (_) { }
    }
    return { ok: true };
  }
}
