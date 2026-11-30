import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  GMAIL_COOKIES,
  buildMimeMessage,
  getGoogleOAuthConfig,
  refreshGmailAccessToken,
  sendViaGmailApi
} from "@/lib/services/gmailService";

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    let accessToken = cookieStore.get(GMAIL_COOKIES.ACCESS_TOKEN)?.value || "";
    const refreshToken = cookieStore.get(GMAIL_COOKIES.REFRESH_TOKEN)?.value || "";
    const userEmail = cookieStore.get(GMAIL_COOKIES.USER_EMAIL)?.value || "";

    if (!accessToken && !refreshToken) {
      return NextResponse.json(
        { success: false, error: "Gmail is not connected. Please click Connect Gmail first." },
        { status: 401 }
      );
    }

    const bodyJson = await request.json().catch(() => ({}));
    const { to, subject, body, textSize, styles, attachment } = bodyJson;

    if (!to || !String(to).includes("@") || String(to).includes("***")) {
      return NextResponse.json(
        {
          success: false,
          error: "Please enter a valid recipient email address (unlock contact first if masked)."
        },
        { status: 400 }
      );
    }

    const oauth = getGoogleOAuthConfig(request.url);
    let refreshedAccessToken = null;

    if (!accessToken && refreshToken) {
      if (!oauth.isConfigured) {
        return NextResponse.json(
          { success: false, error: "Google OAuth credentials are missing in .env.local." },
          { status: 400 }
        );
      }
      const refreshed = await refreshGmailAccessToken({
        refreshToken,
        clientId: oauth.clientId,
        clientSecret: oauth.clientSecret
      });
      accessToken = refreshed.access_token;
      refreshedAccessToken = refreshed.access_token;
    }

    const rawMessage = buildMimeMessage({
      from: userEmail,
      to: String(to).trim(),
      subject: subject || "",
      body: body || "",
      textSize,
      styles,
      attachment
    });

    let sendResult = await sendViaGmailApi({ accessToken, rawMessage });

    // Retry once with refresh token if access token expired
    if (sendResult.status === 401 && refreshToken && oauth.isConfigured) {
      const refreshed = await refreshGmailAccessToken({
        refreshToken,
        clientId: oauth.clientId,
        clientSecret: oauth.clientSecret
      });
      accessToken = refreshed.access_token;
      refreshedAccessToken = refreshed.access_token;
      sendResult = await sendViaGmailApi({ accessToken, rawMessage });
    }

    if (!sendResult.ok) {
      const apiMsg = sendResult.data?.error?.message || "Failed to send email via Gmail.";
      return NextResponse.json({ success: false, error: apiMsg }, { status: sendResult.status || 500 });
    }

    const response = NextResponse.json({
      success: true,
      messageId: sendResult.data.id,
      threadId: sendResult.data.threadId,
      from: userEmail || "Connected Gmail"
    });

    if (refreshedAccessToken) {
      const url = new URL(request.url);
      response.cookies.set(GMAIL_COOKIES.ACCESS_TOKEN, refreshedAccessToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: url.protocol === "https:",
        maxAge: 3600
      });
    }

    return response;
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
