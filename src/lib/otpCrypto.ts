import crypto from "crypto";
import type { OtpPurpose } from "./mailer";

function getOtpHmacSecret(): string {
  return (
    process.env.JWT_SECRET?.trim() ||
    "mindwell-local-otp-hmac-fallback-secret"
  );
}

export function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(
  email: string,
  purpose: OtpPurpose,
  code: string
): string {
  return crypto
    .createHmac("sha256", getOtpHmacSecret())
    .update(`${email.toLowerCase().trim()}:${purpose}:${code.trim()}`)
    .digest("hex");
}

export function verifyOtpCodeHash(
  email: string,
  purpose: OtpPurpose,
  code: string,
  expectedHash: string
): boolean {
  const actual = Buffer.from(hashOtpCode(email, purpose, code), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  if (actual.length !== expected.length || actual.length === 0) return false;
  return crypto.timingSafeEqual(actual, expected);
}
