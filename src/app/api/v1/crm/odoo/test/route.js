import { NextResponse } from "next/server";
import { OdooCrmService } from "@/lib/services/odooCrmService";

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      odooUrl = process.env.ODOO_URL || "https://abc-tech11.odoo.com",
      db = process.env.ODOO_DB || "abc-tech11",
      login = "",
      apiKey = process.env.ODOO_API_KEY || "7eda760a815a6f8cad52f100143e5847b0aaf105_oak"
    } = body;

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: "Odoo API Key is required."
      }, { status: 400 });
    }

    const auth = await OdooCrmService.authenticate({
      odooUrl,
      db,
      login,
      apiKey
    });

    return NextResponse.json(auth);
  } catch (err) {
    return NextResponse.json({
      success: false,
      error: err.message
    }, { status: 500 });
  }
}
