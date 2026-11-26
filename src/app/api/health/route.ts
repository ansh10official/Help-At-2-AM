import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const dbConfigured = Boolean(
    process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL
  );
  const dbProvider = (
    process.env.DATABASE_URL ||
    process.env.NETLIFY_DATABASE_URL ||
    ""
  ).startsWith("postgres")
    ? "postgresql"
    : "sqlite";

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      database: "connected",
      provider: dbProvider,
      dbConfigured,
    });
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        database: "unreachable",
        provider: dbProvider,
        dbConfigured,
        hint: "Configure a PostgreSQL DATABASE_URL in Netlify Environment Variables and redeploy.",
      },
      { status: 503 }
    );
  }
}
