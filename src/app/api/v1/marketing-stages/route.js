import { NextResponse } from "next/server";
import { MarketingStageService } from "@/lib/services/marketingStageService";
import { ROLES, getSessionUser } from "@/lib/rbac";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const boardParam = searchParams.get("board");
    const board =
      boardParam === "sales" ? "sales" : boardParam === "deals" ? "deals" : "marketing";

    const currentUser = await getSessionUser();
    if (currentUser) {
      if (currentUser.role === ROLES.MARKETING_ADMIN && board !== "marketing") {
        return NextResponse.json(
          { success: false, error: "Marketing Team Admin cannot view Sales leads." },
          { status: 403 }
        );
      }
      if (currentUser.role === ROLES.SALES_ADMIN && board === "marketing") {
        return NextResponse.json(
          { success: false, error: "Sales Team Admin cannot view Marketing leads." },
          { status: 403 }
        );
      }
      if (currentUser.role === ROLES.MARKETING_MEMBER && board !== "marketing") {
        return NextResponse.json(
          { success: false, error: "Marketing Member can only view own Marketing leads." },
          { status: 403 }
        );
      }
      if (currentUser.role === ROLES.SALES_MEMBER && board === "marketing") {
        return NextResponse.json(
          { success: false, error: "Sales Member can only view own Sales leads." },
          { status: 403 }
        );
      }
    }

    let leads = await MarketingStageService.listLeads(board);
    if (
      currentUser &&
      (currentUser.role === ROLES.MARKETING_MEMBER || currentUser.role === ROLES.SALES_MEMBER)
    ) {
      leads = leads.filter((l) => l.assignedTo === currentUser.id);
    }

    return NextResponse.json({ success: true, leads });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load marketing stage leads" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const currentUser = await getSessionUser();
    if (currentUser && currentUser.role === ROLES.SUPER_ADMIN) {
      return NextResponse.json(
        { success: false, error: "Super Admin cannot create or modify day-to-day leads." },
        { status: 403 }
      );
    }
    const body = await request.json().catch(() => ({}));
    const result = await MarketingStageService.createLead(body);
    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status || 400 }
      );
    }
    return NextResponse.json({ success: true, lead: result.lead });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create lead" },
      { status: 500 }
    );
  }
}
