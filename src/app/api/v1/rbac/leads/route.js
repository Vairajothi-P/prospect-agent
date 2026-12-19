import { NextResponse } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/index";
import {
  adminUsers,
  leadAssignmentHistory,
  marketingStageHistory,
  marketingStageLeads,
  prospects
} from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";
import { ROLES, getSessionUser } from "@/lib/rbac";
import { logAuditEvent } from "@/lib/audit";
import { ProspectService } from "@/lib/services/prospectService";

const MARKETING_STAGES = new Set(["new_leads", "callback", "interest", "pricing"]);
const SALES_STAGES = new Set([
  "sales_new_leads",
  "sales_follow_ups",
  "sales_warm_up",
  "sales_conversion"
]);

export async function GET(request) {
  try {
    await ensureDatabaseSeeded();
    const scope = request?.nextUrl?.searchParams?.get("scope");
    const currentUser = await getSessionUser({
      cookiePriority: scope === "team" ? "teamOnly" : "admin"
    });
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    const [allProspects, allLeads, allUsers, historyRows] = await Promise.all([
      db.select().from(prospects).orderBy(desc(prospects.deliverabilityScore)),
      db.select().from(marketingStageLeads).orderBy(desc(marketingStageLeads.updatedAt)),
      db
        .select({
          id: adminUsers.id,
          name: adminUsers.name,
          email: adminUsers.email,
          role: adminUsers.role,
          team: adminUsers.team,
          isActive: adminUsers.isActive
        })
        .from(adminUsers),
      db.select().from(leadAssignmentHistory).orderBy(desc(leadAssignmentHistory.createdAt)).limit(100)
    ]);

    const userMap = new Map(allUsers.map((u) => [u.id, u]));
    const assignedProspectIds = new Set(allLeads.map((l) => l.prospectId).filter(Boolean));

    const formatLead = (l) => ({
      ...l,
      assignedToName: l.assignedTo ? userMap.get(l.assignedTo)?.name || "Unknown" : null,
      assignedTeam:
        l.assignedTeam ||
        (SALES_STAGES.has(l.stage) || l.stage === "deals_won" || l.stage === "sales_lost"
          ? "sales"
          : "marketing")
    });

    const formattedLeads = allLeads.map(formatLead);

    let visibleLeads = [];
    if (currentUser.role === ROLES.SUPER_ADMIN || currentUser.role === ROLES.ADMIN) {
      visibleLeads = formattedLeads;
    } else if (currentUser.role === ROLES.MARKETING_ADMIN) {
      visibleLeads = formattedLeads.filter(
        (l) => l.assignedTeam === "marketing" || MARKETING_STAGES.has(l.stage)
      );
    } else if (currentUser.role === ROLES.SALES_ADMIN) {
      visibleLeads = formattedLeads.filter(
        (l) =>
          l.assignedTeam === "sales" ||
          SALES_STAGES.has(l.stage) ||
          l.stage === "deals_won" ||
          l.stage === "sales_lost"
      );
    } else if (currentUser.role === ROLES.MARKETING_MEMBER) {
      visibleLeads = formattedLeads.filter(
        (l) => l.assignedTo === currentUser.id && MARKETING_STAGES.has(l.stage)
      );
    } else if (currentUser.role === ROLES.SALES_MEMBER) {
      visibleLeads = formattedLeads.filter(
        (l) =>
          l.assignedTo === currentUser.id &&
          (SALES_STAGES.has(l.stage) || l.stage === "deals_won" || l.stage === "sales_lost")
      );
    }

    const unassignedPool =
      currentUser.role === ROLES.SUPER_ADMIN || currentUser.role === ROLES.ADMIN
        ? allProspects
            .filter((p) => !assignedProspectIds.has(p.id))
            .map((p) => ({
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
              intentSignal: p.intentSignal || ""
            }))
        : [];

    const teamMembers = allUsers.filter((u) => {
      if (!u.isActive) return false;
      if (currentUser.role === ROLES.MARKETING_ADMIN) return u.role === ROLES.MARKETING_MEMBER;
      if (currentUser.role === ROLES.SALES_ADMIN) return u.role === ROLES.SALES_MEMBER;
      if (currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.SUPER_ADMIN) {
        return u.role === ROLES.MARKETING_MEMBER || u.role === ROLES.SALES_MEMBER;
      }
      return false;
    });

    const handoffRequests =
      currentUser.role === ROLES.ADMIN ||
      currentUser.role === ROLES.SUPER_ADMIN ||
      currentUser.role === ROLES.MARKETING_ADMIN
        ? formattedLeads.filter((l) => l.handoffStatus === "requested")
        : [];

    // Role-scoped stage analytics
    const stageCounts = {};
    for (const l of visibleLeads) {
      stageCounts[l.stage] = (stageCounts[l.stage] || 0) + 1;
    }

    return NextResponse.json({
      success: true,
      currentUser,
      unassignedPool,
      leads: visibleLeads,
      teamMembers,
      handoffRequests,
      assignmentHistory: historyRows,
      analytics: {
        totalVisibleLeads: visibleLeads.length,
        unassignedCount: unassignedPool.length,
        assignedToMembersCount: visibleLeads.filter((l) => Boolean(l.assignedTo)).length,
        unassignedToMemberCount: visibleLeads.filter((l) => !l.assignedTo).length,
        handoffPendingCount: handoffRequests.length,
        stageCounts
      }
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load RBAC leads" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await ensureDatabaseSeeded();
    const currentUser = await getSessionUser();
    if (!currentUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    if (currentUser.role === ROLES.SUPER_ADMIN) {
      return NextResponse.json(
        { success: false, error: "Super Admin is read-only for lead operations." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const action = String(body.action || "").trim();
    const db = getDb();

    // 1. Admin assigns unassigned prospect(s) to Marketing or Sales team
    if (action === "assign_team") {
      if (currentUser.role !== ROLES.ADMIN) {
        return NextResponse.json(
          { success: false, error: "Only Admin can assign leads to Marketing or Sales team." },
          { status: 403 }
        );
      }

      const prospectIds = Array.isArray(body.prospectIds)
        ? body.prospectIds.map(String).filter(Boolean)
        : body.prospectId
          ? [String(body.prospectId)]
          : [];
      const targetTeam = body.targetTeam === "sales" ? "sales" : "marketing";

      if (prospectIds.length === 0) {
        return NextResponse.json({ success: false, error: "No prospects selected." }, { status: 400 });
      }

      const selected = await db
        .select()
        .from(prospects)
        .where(inArray(prospects.id, prospectIds));

      for (const p of selected) {
        const targetStage = targetTeam === "sales" ? "sales_new_leads" : "new_leads";
        const leadId = targetTeam === "sales" ? `sales_${p.id}` : p.id;
        const existing = await db
          .select()
          .from(marketingStageLeads)
          .where(eq(marketingStageLeads.id, leadId))
          .limit(1);

        if (existing.length === 0) {
          await db.insert(marketingStageLeads).values({
            id: leadId,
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
            assignedTeam: targetTeam,
            assignedTo: null,
            note: p.intentSignal || `Assigned to ${targetTeam} team by ${currentUser.name}`
          });

          await db.insert(marketingStageHistory).values({
            leadId,
            stage: targetStage,
            note: `Assigned to ${targetTeam} team by ${currentUser.name}`
          });
        } else {
          await db
            .update(marketingStageLeads)
            .set({ assignedTeam: targetTeam, updatedAt: new Date() })
            .where(eq(marketingStageLeads.id, leadId));
        }

        await db
          .update(prospects)
          .set({ assignedTeam: targetTeam, updatedAt: new Date() })
          .where(eq(prospects.id, p.id));

        await db.insert(leadAssignmentHistory).values({
          leadId,
          prospectId: p.id,
          assignedBy: currentUser.id,
          assignedByName: currentUser.name,
          fromTeam: p.assignedTeam || null,
          fromUser: p.assignedTo || null,
          toTeam: targetTeam,
          toUser: null,
          note: `Assigned to ${targetTeam} team`
        });

        await logAuditEvent({
          user: currentUser,
          action: "assign_team",
          entity: "lead",
          entityId: leadId,
          oldValue: { assignedTeam: p.assignedTeam || null },
          newValue: { assignedTeam: targetTeam },
          request
        });
      }

      return NextResponse.json({ success: true, count: selected.length });
    }

    // 2. Team Admin (or Admin) assigns lead(s) to a specific team member
    if (action === "assign_member") {
      if (
        ![ROLES.ADMIN, ROLES.MARKETING_ADMIN, ROLES.SALES_ADMIN].includes(currentUser.role)
      ) {
        return NextResponse.json(
          { success: false, error: "Only Admin or Team Admin can assign leads to members." },
          { status: 403 }
        );
      }

      const leadIds = Array.isArray(body.leadIds)
        ? body.leadIds.map(String).filter(Boolean)
        : body.leadId
          ? [String(body.leadId)]
          : [];
      const memberId = String(body.memberId || "").trim();

      if (leadIds.length === 0 || !memberId) {
        return NextResponse.json(
          { success: false, error: "leadIds and memberId are required." },
          { status: 400 }
        );
      }

      const memberRows = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.id, memberId))
        .limit(1);
      if (memberRows.length === 0 || !memberRows[0].isActive) {
        return NextResponse.json({ success: false, error: "Active member not found." }, { status: 404 });
      }
      const member = memberRows[0];

      if (
        currentUser.role === ROLES.MARKETING_ADMIN &&
        member.role !== ROLES.MARKETING_MEMBER
      ) {
        return NextResponse.json(
          { success: false, error: "Marketing Admin can only assign to Marketing Members." },
          { status: 403 }
        );
      }
      if (
        currentUser.role === ROLES.SALES_ADMIN &&
        member.role !== ROLES.SALES_MEMBER
      ) {
        return NextResponse.json(
          { success: false, error: "Sales Admin can only assign to Sales Members." },
          { status: 403 }
        );
      }

      const targetLeads = await db
        .select()
        .from(marketingStageLeads)
        .where(inArray(marketingStageLeads.id, leadIds));

      for (const lead of targetLeads) {
        const leadTeam =
          lead.assignedTeam || (SALES_STAGES.has(lead.stage) ? "sales" : "marketing");
        if (currentUser.role === ROLES.MARKETING_ADMIN && leadTeam !== "marketing") {
          return NextResponse.json(
            { success: false, error: "Cannot access Sales team leads." },
            { status: 403 }
          );
        }
        if (currentUser.role === ROLES.SALES_ADMIN && leadTeam !== "sales") {
          return NextResponse.json(
            { success: false, error: "Cannot access Marketing team leads." },
            { status: 403 }
          );
        }

        await db
          .update(marketingStageLeads)
          .set({
            assignedTo: member.id,
            assignedTeam: member.team || leadTeam,
            updatedAt: new Date()
          })
          .where(eq(marketingStageLeads.id, lead.id));

        if (lead.prospectId) {
          await db
            .update(prospects)
            .set({ assignedTo: member.id, assignedTeam: member.team || leadTeam, updatedAt: new Date() })
            .where(eq(prospects.id, lead.prospectId));
        }

        await db.insert(leadAssignmentHistory).values({
          leadId: lead.id,
          prospectId: lead.prospectId || "",
          assignedBy: currentUser.id,
          assignedByName: currentUser.name,
          fromTeam: leadTeam,
          fromUser: lead.assignedTo || null,
          toTeam: member.team || leadTeam,
          toUser: member.id,
          note: `Assigned to ${member.name}`
        });

        await logAuditEvent({
          user: currentUser,
          action: "assign_member",
          entity: "lead",
          entityId: lead.id,
          oldValue: { assignedTo: lead.assignedTo || null },
          newValue: { assignedTo: member.id, assignedToName: member.name },
          request
        });
      }

      return NextResponse.json({ success: true, count: targetLeads.length });
    }

    // 3. Marketing Team Admin requests Sales handoff
    if (action === "request_handoff") {
      if (currentUser.role !== ROLES.MARKETING_ADMIN && currentUser.role !== ROLES.ADMIN) {
        return NextResponse.json(
          { success: false, error: "Only Marketing Team Admin can request Sales handoff." },
          { status: 403 }
        );
      }

      const leadId = String(body.leadId || "").trim();
      const note = String(body.note || "").trim();
      if (!leadId) {
        return NextResponse.json({ success: false, error: "leadId is required." }, { status: 400 });
      }

      const [updated] = await db
        .update(marketingStageLeads)
        .set({
          handoffStatus: "requested",
          handoffRequestedBy: currentUser.id,
          handoffNote: note || "Qualified by Marketing — ready for Sales",
          updatedAt: new Date()
        })
        .where(eq(marketingStageLeads.id, leadId))
        .returning();

      if (!updated) {
        return NextResponse.json({ success: false, error: "Lead not found." }, { status: 404 });
      }

      await logAuditEvent({
        user: currentUser,
        action: "handoff_request",
        entity: "lead",
        entityId: leadId,
        newValue: { handoffStatus: "requested", note },
        request
      });

      return NextResponse.json({ success: true, lead: updated });
    }

    // 4. Admin approves or rejects Sales handoff
    if (action === "approve_handoff" || action === "reject_handoff") {
      if (currentUser.role !== ROLES.ADMIN) {
        return NextResponse.json(
          { success: false, error: "Only Admin can approve or reject Sales handoff requests." },
          { status: 403 }
        );
      }

      const leadId = String(body.leadId || "").trim();
      if (!leadId) {
        return NextResponse.json({ success: false, error: "leadId is required." }, { status: 400 });
      }

      const rows = await db
        .select()
        .from(marketingStageLeads)
        .where(eq(marketingStageLeads.id, leadId))
        .limit(1);
      if (rows.length === 0) {
        return NextResponse.json({ success: false, error: "Lead not found." }, { status: 404 });
      }
      const lead = rows[0];

      if (action === "reject_handoff") {
        await db
          .update(marketingStageLeads)
          .set({ handoffStatus: "rejected", updatedAt: new Date() })
          .where(eq(marketingStageLeads.id, leadId));

        await logAuditEvent({
          user: currentUser,
          action: "handoff_reject",
          entity: "lead",
          entityId: leadId,
          oldValue: { handoffStatus: lead.handoffStatus },
          newValue: { handoffStatus: "rejected" },
          request
        });

        return NextResponse.json({ success: true, status: "rejected" });
      }

      // Approved: transfer to Sales New Leads & clear member assignment so Sales Team Admin can assign
      await db
        .update(marketingStageLeads)
        .set({
          stage: "sales_new_leads",
          assignedTeam: "sales",
          assignedTo: null,
          handoffStatus: "approved",
          updatedAt: new Date()
        })
        .where(eq(marketingStageLeads.id, leadId));

      await db.insert(marketingStageHistory).values({
        leadId,
        stage: "sales_new_leads",
        note: `Sales handoff approved by ${currentUser.name}`
      });

      if (lead.prospectId) {
        await db
          .update(prospects)
          .set({ assignedTeam: "sales", assignedTo: null, updatedAt: new Date() })
          .where(eq(prospects.id, lead.prospectId));
      }

      await db.insert(leadAssignmentHistory).values({
        leadId,
        prospectId: lead.prospectId || "",
        assignedBy: currentUser.id,
        assignedByName: currentUser.name,
        fromTeam: "marketing",
        fromUser: lead.assignedTo || null,
        toTeam: "sales",
        toUser: null,
        note: "Sales handoff approved by Admin"
      });

      await logAuditEvent({
        user: currentUser,
        action: "handoff_approve",
        entity: "lead",
        entityId: leadId,
        oldValue: { stage: lead.stage, assignedTeam: "marketing" },
        newValue: { stage: "sales_new_leads", assignedTeam: "sales" },
        request
      });

      return NextResponse.json({ success: true, status: "approved" });
    }

    return NextResponse.json({ success: false, error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to process lead action" },
      { status: 500 }
    );
  }
}
