const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo";
const GMAIL_SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";

export const GMAIL_COOKIES = {
  ACCESS_TOKEN: "pibi_gmail_access_token",
  REFRESH_TOKEN: "pibi_gmail_refresh_token",
  USER_EMAIL: "pibi_gmail_user_email"
};

export function getGoogleOAuthConfig(requestUrl) {
  const clientId = process.env.GOOGLE_CLIENT_ID || "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
  let redirectUri = process.env.GOOGLE_REDIRECT_URI || "";

  if (!redirectUri && requestUrl) {
    const url = new URL(requestUrl);
    redirectUri = `${url.origin}/api/v1/gmail/callback`;
  }

  return {
    clientId,
    clientSecret,
    redirectUri,
    isConfigured: Boolean(clientId && clientSecret)
  };
}

export function buildGoogleAuthUrl({ clientId, redirectUri, state = "popup" }) {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: [
      "https://www.googleapis.com/auth/gmail.send",
      "https://www.googleapis.com/auth/userinfo.email"
    ].join(" "),
    access_type: "offline",
    prompt: "consent",
    state
  });

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

export async function exchangeCodeForTokens({ code, clientId, clientSecret, redirectUri }) {
  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: "authorization_code"
  });

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString()
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.error || "Failed to exchange OAuth code.");
  }
  return data;
}

export async function refreshGmailAccessToken({ refreshToken, clientId, clientSecret }) {
  const body = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "refresh_token"
  });

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString()
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.error || "Failed to refresh Gmail token.");
  }
  return data;
}

export async function fetchGoogleUserEmail(accessToken) {
  const res = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.email || null;
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function encodeBase64Url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function buildHtmlBody({ body, textSize = "Normal", styles = {} }) {
  const fontSize =
    textSize === "Small" ? "12px" : textSize === "Large" ? "16px" : "14px";
  const fontWeight = styles.bold ? "700" : "400";
  const fontStyle = styles.italic ? "italic" : "normal";
  const textDecoration = styles.underline ? "underline" : "none";
  const safeHtml = escapeHtml(body || "").replace(/\r?\n/g, "<br/>");

  return `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: ${fontSize}; font-weight: ${fontWeight}; font-style: ${fontStyle}; text-decoration: ${textDecoration}; color: #0f172a; line-height: 1.6;">${safeHtml}</div>`;
}

export function buildMimeMessage({
  from,
  to,
  subject,
  body,
  textSize,
  styles,
  attachment
}) {
  const encodedSubject = `=?UTF-8?B?${Buffer.from(subject || "(No Subject)", "utf-8").toString("base64")}?=`;
  const htmlContent = buildHtmlBody({ body, textSize, styles });

  if (attachment && attachment.base64 && attachment.name) {
    const boundary = `pibi_boundary_${Date.now()}`;
    const mimeType = attachment.type || "application/octet-stream";
    const lines = [
      ...(from ? [`From: ${from}`] : []),
      `To: ${to}`,
      `Subject: ${encodedSubject}`,
      "MIME-Version: 1.0",
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      Buffer.from(htmlContent, "utf-8").toString("base64"),
      "",
      `--${boundary}`,
      `Content-Type: ${mimeType}; name="${attachment.name}"`,
      "Content-Transfer-Encoding: base64",
      `Content-Disposition: attachment; filename="${attachment.name}"`,
      "",
      attachment.base64,
      "",
      `--${boundary}--`
    ];
    return encodeBase64Url(lines.join("\r\n"));
  }

  const lines = [
    ...(from ? [`From: ${from}`] : []),
    `To: ${to}`,
    `Subject: ${encodedSubject}`,
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(htmlContent, "utf-8").toString("base64")
  ];

  return encodeBase64Url(lines.join("\r\n"));
}

export async function sendViaGmailApi({ accessToken, rawMessage }) {
  const res = await fetch(GMAIL_SEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ raw: rawMessage })
  });

  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}
