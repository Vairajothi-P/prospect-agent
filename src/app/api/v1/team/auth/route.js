import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const requestedTeam = String(body.team || "").trim().toLowerCase();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Please enter both email and password." },
        { status: 400 }
      );
    }

    const adminEmail = String(process.env.ADMIN_LOGIN_EMAIL || "").trim().toLowerCase();
    const adminPassword = String(process.env.ADMIN_LOGIN_PASSWORD || "");
    const marketingEmail = String(process.env.MARKETING_TEAM_EMAIL || "").trim().toLowerCase();
    const marketingPassword = String(process.env.MARKETING_TEAM_PASSWORD || "");
    const salesEmail = String(process.env.SALES_TEAM_EMAIL || "").trim().toLowerCase();
    const salesPassword = String(process.env.SALES_TEAM_PASSWORD || "");

    if (
      !adminEmail ||
      !adminPassword ||
      !marketingEmail ||
      !marketingPassword ||
      !salesEmail ||
      !salesPassword
    ) {
      return NextResponse.json(
        { success: false, error: "Login credentials are not configured in .env." },
        { status: 500 }
      );
    }

    if (
      (!requestedTeam || requestedTeam === "admin") &&
      email === adminEmail &&
      password === adminPassword
    ) {
      return NextResponse.json({
        success: true,
        team: "admin"
      });
    }

    if (
      (!requestedTeam || requestedTeam === "marketing") &&
      email === marketingEmail &&
      password === marketingPassword
    ) {
      return NextResponse.json({
        success: true,
        team: "marketing"
      });
    }

    if (
      (!requestedTeam || requestedTeam === "sales") &&
      email === salesEmail &&
      password === salesPassword
    ) {
      return NextResponse.json({
        success: true,
        team: "sales"
      });
    }

    return NextResponse.json(
      { success: false, error: "Invalid email or password." },
      { status: 401 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Team login failed." },
      { status: 500 }
    );
  }
}
