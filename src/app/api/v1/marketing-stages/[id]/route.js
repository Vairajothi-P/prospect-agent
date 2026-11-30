import { NextResponse } from "next/server";
import { MarketingStageService } from "@/lib/services/marketingStageService";

export async function PATCH(request, context) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));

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

    return NextResponse.json({ success: true, lead: result.lead });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update lead" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, context) {
  try {
    const { id } = await context.params;
    const result = await MarketingStageService.deleteLead(id);
    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status || 404 }
      );
    }
    return NextResponse.json({ success: true, deletedId: result.deletedId });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete lead" },
      { status: 500 }
    );
  }
}
