import { NextResponse } from "next/server";
import { MarketingStageService } from "@/lib/services/marketingStageService";

export async function GET() {
  try {
    const leads = await MarketingStageService.listLeads();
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
