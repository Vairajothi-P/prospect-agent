import { NextResponse } from "next/server";
import { sendEmailViaSmtp } from "@/lib/services/smtpService";

export async function POST(request) {
  try {
    const bodyJson = await request.json().catch(() => ({}));
    const { to, subject, body, styles, attachment, leadId } = bodyJson;

    if (!to || !String(to).includes("@") || String(to).includes("***")) {
      return NextResponse.json(
        {
          success: false,
          error: "Please enter a valid recipient email address (unlock contact first if masked)."
        },
        { status: 400 }
      );
    }

    const result = await sendEmailViaSmtp({
      to: String(to).trim(),
      subject: subject || "",
      body: body || "",
      styles,
      attachment,
      leadId: leadId || null
    });

    return NextResponse.json({
      success: true,
      messageId: result.messageId,
      from: result.from,
      loggedLeadId: result.loggedLeadId
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to send email via SMTP." },
      { status: 500 }
    );
  }
}
