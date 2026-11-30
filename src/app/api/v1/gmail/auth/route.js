import { NextResponse } from "next/server";
import { buildGoogleAuthUrl, getGoogleOAuthConfig } from "@/lib/services/gmailService";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode") || "popup";
  const oauth = getGoogleOAuthConfig(request.url);

  if (!oauth.isConfigured) {
    return NextResponse.json(
      {
        success: false,
        error: "Google OAuth is not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local.",
        redirectUri: oauth.redirectUri
      },
      { status: 400 }
    );
  }

  const authUrl = buildGoogleAuthUrl({
    clientId: oauth.clientId,
    redirectUri: oauth.redirectUri,
    state: mode
  });

  return NextResponse.redirect(authUrl);
}
