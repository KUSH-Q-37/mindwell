import { describe, expect, it } from "vitest";
import { getDatabaseUrlHint, normalizeDatabaseUrl } from "../dbUrl";

describe("DATABASE_URL normalization & diagnostics", () => {
  it("keeps standard Supabase pooler URLs unchanged", () => {
    const valid =
      "postgresql://postgres.abcdef:SimplePass123@aws-0-ap-south-1.pooler.supabase.com:6543/postgres";
    expect(normalizeDatabaseUrl(valid)).toBe(valid);
    expect(getDatabaseUrlHint(valid)).toBeNull();
  });

  it("repairs unencoded special characters (@, #, /, ?) in database passwords", () => {
    const broken =
      '"postgresql://postgres.abcdef:P@ss#w/ord?99@aws-0-ap-south-1.pooler.supabase.com:6543/postgres"';
    const fixed = normalizeDatabaseUrl(broken);
    expect(() => new URL(fixed)).not.toThrow();
    expect(fixed).toBe(
      "postgresql://postgres.abcdef:P%40ss%23w%2Ford%3F99@aws-0-ap-south-1.pooler.supabase.com:6543/postgres"
    );
    expect(normalizeDatabaseUrl(fixed)).toBe(fixed);
  });

  it("flags IPv6-only Supabase direct hosts clearly", () => {
    const direct = "postgresql://postgres:Pass123@db.abcdefg.supabase.co:5432/postgres";
    expect(getDatabaseUrlHint(direct)).toContain("pooler.supabase.com");
  });
});
