import { NextResponse } from "next/server";
import { MarketingStageService } from "@/lib/services/marketingStageService";
import { ROLES, canAccessStageLead, getSessionUser } from "@/lib/rbac";
import { logAuditEvent } from "@/lib/audit";

export async function PATCH(request, context) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const currentUser = await getSessionUser();

    const existing = await MarketingStageService.getLeadRowById(id);
    if (!existing) {
      return NextResponse.json({ success: false, error: "Lead not found" }, { status: 404 });
    }

    if (currentUser) {
      if (!canAccessStageLead(currentUser, existing)) {
        return NextResponse.json(
          { success: false, error: "Forbidden: You do not have permission to update this lead." },
          { status: 403 }
        );
      }
      if (
        currentUser.role === ROLES.MARKETING_MEMBER &&
        (body.stage === "deals_won" || body.stage === "sales_lost")
      ) {
        return NextResponse.json(
          { success: false, error: "Marketing Members cannot close deals directly." },
          { status: 403 }
        );
      }
    }

    const isMove = body.action === "move_stage" || (body.stage !== undefined && body.action !== "edit");
    const result = isMove
      ? await MarketingStageService.moveLeadStage(id, {
          stage: body.stage,
          note: body.note,
          description: body.description
        })
      : await MarketingStageService.updateLeadDetails(id, body);

    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status || 400 }
      );
    }

    if (currentUser) {
      const actionName =
        body.stage === "deals_won"
          ? "deal_won"
          : body.stage === "sales_lost"
            ? "deal_lost"
            : isMove
              ? "stage_move"
              : "lead_update";
      await logAuditEvent({
        user: currentUser,
        action: actionName,
        entity: "lead",
        entityId: id,
        oldValue: { stage: existing.stage },
        newValue: { stage: result.lead?.stage || existing.stage },
        request
      });
    }

    return NextResponse.json({ success: true, lead: result.lead });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update lead" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  try {
    const { id } = await context.params;
    const currentUser = await getSessionUser();
    const existing = await MarketingStageService.getLeadRowById(id);

    if (currentUser) {
      if (
        currentUser.role === ROLES.SUPER_ADMIN ||
        currentUser.role === ROLES.MARKETING_MEMBER ||
        currentUser.role === ROLES.SALES_MEMBER
      ) {
        return NextResponse.json(
          { success: false, error: "Forbidden: You cannot delete leads." },
          { status: 403 }
        );
      }
      if (existing && !canAccessStageLead(currentUser, existing)) {
        return NextResponse.json(
          { success: false, error: "Forbidden: Lead belongs to another team." },
          { status: 403 }
        );
      }
    }

    const result = await MarketingStageService.deleteLead(id);
    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status || 404 }
      );
    }

    if (currentUser) {
      await logAuditEvent({
        user: currentUser,
        action: "lead_delete",
        entity: "lead",
        entityId: id,
        oldValue: existing ? { fullName: existing.fullName, stage: existing.stage } : null,
        request
      });
    }

    return NextResponse.json({ success: true, deletedId: result.deletedId });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete lead" },
      { status: 500 }
    );
  }
}
