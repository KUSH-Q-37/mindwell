import { NextResponse } from "next/server";
import { isGmailSmtpConfigured } from "@/lib/mailer";

export async function GET() {
  return NextResponse.json({
    configured: isGmailSmtpConfigured(),
    provider: "gmail-smtp",
  });
}
