import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db, ensureDatabaseReady, isUsingRemotePostgres } from "@/db";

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
    return NextResponse.json(
      { status: "error", error: "Database connection failed" },
      { status: 500 }
    );
  }
}
