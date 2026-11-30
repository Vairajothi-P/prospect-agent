import { NextResponse } from "next/server";
import {
  GMAIL_COOKIES,
  exchangeCodeForTokens,
  fetchGoogleUserEmail,
  getGoogleOAuthConfig
} from "@/lib/services/gmailService";

function renderPopupHtml({ success, email, error }) {
  const payload = JSON.stringify({
    type: success ? "GMAIL_OAUTH_SUCCESS" : "GMAIL_OAUTH_ERROR",
    email: email || null,
    error: error || null
  });

  return `<!DOCTYPE html>
<html>
  <head><title>Gmail Connection</title></head>
  <body style="font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #f8fafc; color: #0f172a;">
    <div style="text-align: center; padding: 24px;">
      <p style="font-weight: 600;">${success ? "Gmail connected successfully!" : "Gmail connection failed."}</p>
      <p style="font-size: 13px; color: #64748b;">${success ? "You can close this window." : (error || "Please try again.")}</p>
    </div>
    <script>
      (function() {
        var msg = ${payload};
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = "/?view=marketing_stage";
        }
      })();
    </script>
  </body>
</html>`;
}

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const oauthError = url.searchParams.get("error");
  const state = url.searchParams.get("state") || "popup";
  const oauth = getGoogleOAuthConfig(request.url);

  if (oauthError || !code) {
    if (state === "popup") {
      return new NextResponse(
        renderPopupHtml({ success: false, error: oauthError || "Authorization cancelled." }),
        { headers: { "Content-Type": "text/html" } }
      );
    }
    return NextResponse.redirect(`${url.origin}/?view=marketing_stage&gmail=error`);
  }

  try {
    const tokens = await exchangeCodeForTokens({
      code,
      clientId: oauth.clientId,
      clientSecret: oauth.clientSecret,
      redirectUri: oauth.redirectUri
    });

    const userEmail = await fetchGoogleUserEmail(tokens.access_token);

    const response =
      state === "popup"
        ? new NextResponse(renderPopupHtml({ success: true, email: userEmail }), {
            headers: { "Content-Type": "text/html" }
          })
        : NextResponse.redirect(`${url.origin}/?view=marketing_stage&gmail=connected`);

    const cookieOptions = {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: url.protocol === "https:",
      maxAge: 60 * 60 * 24 * 30
    };

    if (tokens.access_token) {
      response.cookies.set(GMAIL_COOKIES.ACCESS_TOKEN, tokens.access_token, {
        ...cookieOptions,
        maxAge: tokens.expires_in || 3600
      });
    }
    if (tokens.refresh_token) {
      response.cookies.set(GMAIL_COOKIES.REFRESH_TOKEN, tokens.refresh_token, cookieOptions);
    }
    if (userEmail) {
      response.cookies.set(GMAIL_COOKIES.USER_EMAIL, userEmail, cookieOptions);
    }

    return response;
  } catch (err) {
    if (state === "popup") {
      return new NextResponse(
        renderPopupHtml({ success: false, error: err.message }),
        { headers: { "Content-Type": "text/html" } }
      );
    }
    return NextResponse.redirect(`${url.origin}/?view=marketing_stage&gmail=error`);
  }
}
