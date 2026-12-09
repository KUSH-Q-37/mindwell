import { afterEach, describe, expect, it } from "vitest";
import { buildOtpEmailContent, getGmailSmtpConfig } from "../mailer";
import { generateSixDigitOtp, hashOtpCode, verifyOtpCodeHash } from "../otpCrypto";

describe("Gmail SMTP & OTP Security Helpers", () => {
  const originalUser = process.env.GMAIL_USER;
  const originalPass = process.env.GMAIL_APP_PASSWORD;

  afterEach(() => {
    process.env.GMAIL_USER = originalUser;
    process.env.GMAIL_APP_PASSWORD = originalPass;
  });

  it("strips spaces from Google App Passwords when reading SMTP config", () => {
    process.env.GMAIL_USER = "wellness@gmail.com";
    process.env.GMAIL_APP_PASSWORD = "abcd efgh ijkl mnop";

    const cfg = getGmailSmtpConfig();
    expect(cfg?.user).toBe("wellness@gmail.com");
    expect(cfg?.appPassword).toBe("abcdefghijklmnop");
  });

  it("generates 6-digit numeric OTPs and verifies constant-time HMAC hashes", () => {
    const code = generateSixDigitOtp();
    expect(code).toMatch(/^\d{6}$/);

    const hash = hashOtpCode("Alex@Example.com", "register", code);
    expect(verifyOtpCodeHash("alex@example.com", "register", code, hash)).toBe(true);
    expect(verifyOtpCodeHash("alex@example.com", "register", "000000", hash)).toBe(
      code === "000000"
    );
    expect(verifyOtpCodeHash("alex@example.com", "reset-password", code, hash)).toBe(false);
  });

  it("formats verification and password-reset emails safely with escaped HTML", () => {
    const mail = buildOtpEmailContent({
      code: "482910",
      purpose: "register",
      name: "Alex <script>",
    });
    expect(mail.subject).toContain("Verify Your Email");
    expect(mail.text).toContain("482910");
    expect(mail.html).toContain("482910");
    expect(mail.html).not.toContain("<script>");
  });
});
