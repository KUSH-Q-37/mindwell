import nodemailer from "nodemailer";

export type OtpPurpose = "register" | "reset-password";

export interface GmailSmtpConfig {
  user: string;
  appPassword: string;
  fromName: string;
}

export function getGmailSmtpConfig(): GmailSmtpConfig | null {
  const user = process.env.GMAIL_USER?.trim() ?? "";
  const rawPass = process.env.GMAIL_APP_PASSWORD?.trim() ?? "";
  const appPassword = rawPass.replace(/\s+/g, "");
  if (!user || !appPassword) return null;

  return {
    user,
    appPassword,
    fromName: process.env.GMAIL_FROM_NAME?.trim() || "MindTrack Wellness",
  };
}

export function isGmailSmtpConfigured(): boolean {
  return getGmailSmtpConfig() !== null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildOtpEmailContent(params: {
  code: string;
  purpose: OtpPurpose;
  name?: string;
}): { subject: string; text: string; html: string } {
  const greetingName = params.name?.trim() ? ` ${escapeHtml(params.name.trim())}` : "";
  const isReset = params.purpose === "reset-password";

  const subject = isReset
    ? "MindTrack — Your Password Reset Verification Code"
    : "MindTrack — Verify Your Email Address";

  const actionLine = isReset
    ? "Use this 6-digit verification code to reset your MindTrack password:"
    : "Use this 6-digit verification code to complete your MindTrack sign-up:";

  const text = [
    `Hello${params.name?.trim() ? ` ${params.name.trim()}` : ""},`,
    "",
    actionLine,
    "",
    `    ${params.code}`,
    "",
    "This code expires in 10 minutes. If you did not request this, you can safely ignore this email.",
    "",
    "— MindTrack Wellness",
  ].join("\n");

  const html = `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#eef4ff; padding:32px 16px; color:#0f172a;">
    <div style="max-width:480px; margin:0 auto; background:#ffffff; border:1px solid #bfdbfe; border-radius:20px; padding:32px; box-shadow:0 8px 24px rgba(37,99,235,0.08);">
      <div style="font-size:20px; font-weight:800; color:#2563eb; margin-bottom:12px;">MindTrack Wellness</div>
      <p style="font-size:15px; line-height:1.6; margin:0 0 12px;">Hello${greetingName},</p>
      <p style="font-size:15px; line-height:1.6; margin:0 0 24px; color:#475569;">${escapeHtml(actionLine)}</p>
      <div style="background:#f4f8ff; border:1px dashed #93c5fd; border-radius:14px; padding:18px; text-align:center; margin-bottom:24px;">
        <span style="font-size:32px; font-weight:800; letter-spacing:8px; color:#1d4ed8;">${escapeHtml(params.code)}</span>
      </div>
      <p style="font-size:13px; line-height:1.5; color:#64748b; margin:0;">
        This code expires in <strong>10 minutes</strong>. Never share your verification code with anyone.
      </p>
    </div>
  </div>`;

  return { subject, text, html };
}

export async function sendOtpEmail(params: {
  to: string;
  code: string;
  purpose: OtpPurpose;
  name?: string;
}): Promise<void> {
  const cfg = getGmailSmtpConfig();
  if (!cfg) {
    throw new Error(
      "Gmail SMTP is not configured. Add GMAIL_USER and GMAIL_APP_PASSWORD in .env."
    );
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: cfg.user,
      pass: cfg.appPassword,
    },
  });

  const { subject, text, html } = buildOtpEmailContent({
    code: params.code,
    purpose: params.purpose,
    name: params.name,
  });

  await transporter.sendMail({
    from: `"${cfg.fromName}" <${cfg.user}>`,
    to: params.to,
    subject,
    text,
    html,
  });
}
