import { NextResponse } from "next/server";
import { markCallbackRepliesRead, syncCallbackRepliesForLead } from "@/lib/services/emailActivityService";
import { MarketingStageService } from "@/lib/services/marketingStageService";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const leadId = String(body.leadId || "").trim();

    if (!leadId) {
      return NextResponse.json(
        { success: false, error: "leadId is required." },
        { status: 400 }
      );
    }

    const syncResult = await syncCallbackRepliesForLead(leadId);
    const updatedLead = await MarketingStageService.getLeadById(leadId);

    return NextResponse.json({
      success: syncResult.success !== false,
      newRepliesCount: syncResult.newRepliesCount || 0,
      checkedCount: syncResult.checkedCount || 0,
      skipped: Boolean(syncResult.skipped),
      reason: syncResult.reason || null,
      error: syncResult.error || null,
      lead: updatedLead
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to sync email replies." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const leadId = String(body.leadId || "").trim();
    const emailLogId = body.emailLogId ?? null;

    if (!leadId) {
      return NextResponse.json(
        { success: false, error: "leadId is required." },
        { status: 400 }
      );
    }

    await markCallbackRepliesRead({ leadId, emailLogId });
    const updatedLead = await MarketingStageService.getLeadById(leadId);

    return NextResponse.json({
      success: true,
      lead: updatedLead
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to mark email notifications as read." },
      { status: 500 }
    );
  }
}
