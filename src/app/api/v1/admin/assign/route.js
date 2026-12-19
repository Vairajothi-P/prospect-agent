import { NextResponse } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/index";
import { marketingStageHistory, marketingStageLeads, prospects } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";
import { ProspectService } from "@/lib/services/prospectService";
import { ROLES, getSessionUser } from "@/lib/rbac";
import { logAuditEvent } from "@/lib/audit";

const MARKETING_STAGES = new Set(["new_leads", "callback", "interest", "pricing"]);
const SALES_STAGES = new Set([
  "sales_new_leads",
  "sales_follow_ups",
  "sales_warm_up",
  "sales_conversion"
]);

const STAGE_LABEL_MAP = {
  new_leads: "New Leads",
  callback: "Callback",
  interest: "Interest",
  pricing: "Pricing",
  sales_new_leads: "New Leads",
  sales_follow_ups: "Follow-ups",
  sales_warm_up: "Warm-up",
  sales_conversion: "Conversion",
  deals_won: "Won",
  sales_lost: "Lost"
};

function buildAssignmentPayload(prospectRows, stageLeadRows) {
  const byProspectId = new Map();

  for (const row of stageLeadRows) {
    if (!row.prospectId) continue;
    if (!byProspectId.has(row.prospectId)) {
      byProspectId.set(row.prospectId, { marketing: null, sales: null, deal: null });
    }
    const entry = byProspectId.get(row.prospectId);
    if (MARKETING_STAGES.has(row.stage) && !entry.marketing) {
      entry.marketing = {
        id: row.id,
        stage: row.stage,
        levelStatus: STAGE_LABEL_MAP[row.stage] || "New Leads"
      };
    } else if (SALES_STAGES.has(row.stage) && !entry.sales) {
      entry.sales = {
        id: row.id,
        stage: row.stage,
        levelStatus: STAGE_LABEL_MAP[row.stage] || "New Leads"
      };
    } else if ((row.stage === "deals_won" || row.stage === "sales_lost") && !entry.deal) {
      const convertedFrom = String(row.id || "").startsWith("sales_") ? "sales" : "marketing";
      entry.deal = {
        id: row.id,
        stage: row.stage,
        convertedFrom,
        levelStatus: row.stage === "sales_lost" ? "Lost" : "Won"
      };
    }
  }

  return prospectRows.map((p) => {
    const assigned = byProspectId.get(p.id) || { marketing: null, sales: null, deal: null };
    return {
      id: p.id,
      fullName: p.fullName,
      title: p.title,
      companyName: p.companyName,
      industry: p.companyIndustry || "",
      location: p.location || p.city || "",
      workEmail: p.isUnlocked ? p.workEmail : ProspectService.maskEmail(p.workEmail),
      phone: p.isUnlocked ? p.phone : ProspectService.maskPhone(p.phone),
      isUnlocked: Boolean(p.isUnlocked),
      isSynced: Boolean(p.isSynced),
      deliverabilityScore: Number(p.deliverabilityScore ?? 90),
      intentSignal: p.intentSignal || "",
      leadSource: p.leadSource || "PiBi Prospect AI",
      marketingAssignment: assigned.marketing,
      salesAssignment: assigned.sales,
      dealAssignment: assigned.deal
    };
  });
}

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const db = getDb();

    const [prospectRows, stageLeadRows] = await Promise.all([
      db.select().from(prospects).orderBy(desc(prospects.deliverabilityScore), prospects.fullName),
      db.select().from(marketingStageLeads)
    ]);

    const items = buildAssignmentPayload(prospectRows, stageLeadRows);
    return NextResponse.json({ success: true, items });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load admin prospect assignments." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await ensureDatabaseSeeded();
    const currentUser = await getSessionUser();
    if (currentUser && currentUser.role !== ROLES.ADMIN) {
      return NextResponse.json(
        { success: false, error: "Only Admin can assign or remove prospects." },
        { status: 403 }
      );
    }
    const db = getDb();
    const body = await request.json().catch(() => ({}));

    const prospectIds = Array.isArray(body.prospectIds)
      ? body.prospectIds.map(String).filter(Boolean)
      : body.prospectId
        ? [String(body.prospectId)]
        : [];

    const target = body.target; // "marketing" | "sales" | "both"
    const action = body.action || "assign"; // "assign" | "unassign" | "switch" | "remove"
    const exclusive = Boolean(body.exclusive) || action === "switch";
    const assignedTo = body.assignedTo ? String(body.assignedTo).trim() : null;

    if (prospectIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "Select at least one prospect company." },
        { status: 400 }
      );
    }

    if (action !== "remove" && !["marketing", "sales", "both"].includes(target)) {
      return NextResponse.json(
        { success: false, error: "Target must be 'marketing', 'sales', or 'both'." },
        { status: 400 }
      );
    }

    const selectedProspects = await db
      .select()
      .from(prospects)
      .where(inArray(prospects.id, prospectIds));

    if (selectedProspects.length === 0) {
      return NextResponse.json(
        { success: false, error: "No matching prospects found." },
        { status: 404 }
      );
    }

    const existingLeads = await db
      .select()
      .from(marketingStageLeads)
      .where(inArray(marketingStageLeads.prospectId, prospectIds));

    const assignToBoard = async (p, board) => {
      const validSet = board === "sales" ? SALES_STAGES : MARKETING_STAGES;
      const targetStage = board === "sales" ? "sales_new_leads" : "new_leads";
      const existing = existingLeads.find(
        (row) => row.prospectId === p.id && validSet.has(row.stage)
      );

      if (action === "unassign") {
        if (existing) {
          await db.delete(marketingStageLeads).where(eq(marketingStageLeads.id, existing.id));
        }
        return;
      }

      if (existing) return;

      const baseId = board === "sales" ? `sales_${p.id}` : p.id;
      const idClash = await db
        .select({ id: marketingStageLeads.id })
        .from(marketingStageLeads)
        .where(eq(marketingStageLeads.id, baseId))
        .limit(1);

      const newId =
        idClash.length > 0
          ? `${board === "sales" ? "sales" : "mkt"}_${p.id}_${Date.now().toString().slice(-4)}`
          : baseId;

      await db.insert(marketingStageLeads).values({
        id: newId,
        prospectId: p.id,
        fullName: p.fullName,
        title: p.title || "Decision Maker",
        companyName: p.companyName,
        industry: p.companyIndustry || "",
        leadSource: p.leadSource || "PiBi Prospect AI",
        phone: p.phone || "",
        email: p.workEmail || "",
        isUnlocked: Boolean(p.isUnlocked),
        icpScore: Number(p.deliverabilityScore) || 90,
        stage: targetStage,
        assignedTeam: board,
        assignedTo: assignedTo || null,
        note: p.intentSignal || `Assigned to ${board === "sales" ? "Sales" : "Marketing"} by Admin`,
        quoteAmount: "",
        callbackAt: ""
      });

      await db
        .update(prospects)
        .set({
          assignedTeam: board,
          assignedTo: assignedTo || null,
          updatedAt: new Date()
        })
        .where(eq(prospects.id, p.id));

      await db.insert(marketingStageHistory).values({
        leadId: newId,
        stage: targetStage,
        note: `Assigned to ${board === "sales" ? "Sales Stage" : "Marketing Stage"} New Leads by Admin`
      });
    };

    for (const p of selectedProspects) {
      if (action === "remove") {
        const rowsToDelete = existingLeads.filter((row) => row.prospectId === p.id);
        for (const row of rowsToDelete) {
          await db.delete(marketingStageLeads).where(eq(marketingStageLeads.id, row.id));
        }
        await db
          .update(prospects)
          .set({ isSynced: false, syncedLeadId: null, syncedAt: null, updatedAt: new Date() })
          .where(eq(prospects.id, p.id));
        continue;
      }

      if (exclusive && (target === "marketing" || target === "sales")) {
        const oppositeBoardSet = target === "marketing" ? SALES_STAGES : MARKETING_STAGES;
        const rowsToRemove = existingLeads.filter(
          (row) =>
            row.prospectId === p.id &&
            (oppositeBoardSet.has(row.stage) || row.stage === "deals_won" || row.stage === "sales_lost")
        );
        for (const row of rowsToRemove) {
          await db.delete(marketingStageLeads).where(eq(marketingStageLeads.id, row.id));
        }
      }

      if (target === "marketing" || target === "both") {
        await assignToBoard(p, "marketing");
      }
      if (target === "sales" || target === "both") {
        await assignToBoard(p, "sales");
      }
    }

    const [prospectRows, stageLeadRows] = await Promise.all([
      db.select().from(prospects).orderBy(desc(prospects.deliverabilityScore), prospects.fullName),
      db.select().from(marketingStageLeads)
    ]);

    if (currentUser) {
      const isBulkRemove = action === "remove" && prospectIds.length >= 3;
      await logAuditEvent({
        user: currentUser,
        action: isBulkRemove ? "bulk_remove" : action === "remove" ? "lead_remove" : "assign_team",
        entity: "lead",
        entityId: prospectIds.join(","),
        newValue: { action, target, count: prospectIds.length },
        request,
        isSuspicious: isBulkRemove
      });
    }

    return NextResponse.json({
      success: true,
      items: buildAssignmentPayload(prospectRows, stageLeadRows)
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update admin assignment." },
      { status: 500 }
    );
  }
}
