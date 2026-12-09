import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import {
  db,
  ensureDatabaseReady,
  getDatabaseDiagnosticHint,
  isUsingRemotePostgres,
} from "@/db";

export async function GET() {
  try {
    await ensureDatabaseReady();
    await db.execute(sql`SELECT 1`);
    return NextResponse.json({
      status: "ok",
      database: isUsingRemotePostgres() ? "postgresql" : "pglite-embedded",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Health check error:", err);
    const errCode =
      err && typeof err === "object" && "code" in err
        ? String((err as { code?: unknown }).code ?? "")
        : undefined;
    const hint =
      getDatabaseDiagnosticHint() ??
      (errCode === "ERR_INVALID_URL"
        ? "DATABASE_URL is malformed; check Vercel Environment Variables for spaces, brackets, or invalid characters."
        : errCode === "28P01"
        ? "Database password authentication failed; verify your Supabase password."
        : errCode === "ENETUNREACH" || errCode === "EAI_AGAIN"
        ? "Database host unreachable from serverless runtime; use Supabase Session/Transaction Pooler (pooler.supabase.com)."
        : undefined);

    return NextResponse.json(
      {
        status: "error",
        error: "Database connection failed",
        code: errCode || undefined,
        hint,
      },
      { status: 500 }
    );
  }
}
