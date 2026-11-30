import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GMAIL_COOKIES, getGoogleOAuthConfig } from "@/lib/services/gmailService";

export async function GET(request) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(GMAIL_COOKIES.ACCESS_TOKEN)?.value;
  const refreshToken = cookieStore.get(GMAIL_COOKIES.REFRESH_TOKEN)?.value;
  const email = cookieStore.get(GMAIL_COOKIES.USER_EMAIL)?.value || null;
  const oauth = getGoogleOAuthConfig(request.url);

  return NextResponse.json({
    success: true,
    configured: oauth.isConfigured,
    redirectUri: oauth.redirectUri,
    connected: Boolean(accessToken || refreshToken),
    email
  });
}
