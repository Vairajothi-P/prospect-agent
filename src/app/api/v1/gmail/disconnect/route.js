import { NextResponse } from "next/server";
import { GMAIL_COOKIES } from "@/lib/services/gmailService";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(GMAIL_COOKIES.ACCESS_TOKEN);
  response.cookies.delete(GMAIL_COOKIES.REFRESH_TOKEN);
  response.cookies.delete(GMAIL_COOKIES.USER_EMAIL);
  return response;
}
