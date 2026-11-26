import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();

// Load .env locally if DATABASE_URL isn't already set in environment
if (!process.env.DATABASE_URL && !process.env.NETLIFY_DATABASE_URL) {
  const envPath = path.join(root, ".env");
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*"?(.*?)"?\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2];
      }
    }
  }
}

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.NETLIFY_DATABASE_URL ||
  "";

const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

const sourceSchema = path.join(
  root,
  "prisma",
  isPostgres ? "schema.postgresql.prisma" : "schema.sqlite.prisma"
);
const targetSchema = path.join(root, "prisma", "schema.prisma");

if (fs.existsSync(sourceSchema)) {
  fs.copyFileSync(sourceSchema, targetSchema);
  console.log(
    `[prepare-prisma] Selected ${isPostgres ? "PostgreSQL" : "SQLite"} Prisma schema.`
  );
}

// Normalize NETLIFY_DATABASE_URL -> DATABASE_URL for Prisma CLI commands
const childEnv = {
  ...process.env,
  ...(dbUrl && !process.env.DATABASE_URL ? { DATABASE_URL: dbUrl } : {}),
};

if (process.env.NETLIFY === "true" && !isPostgres) {
  console.warn(
    "[prepare-prisma] WARNING: Running on Netlify without a PostgreSQL DATABASE_URL. SQLite files do not persist across serverless functions. Connect a PostgreSQL database (e.g., Neon / Supabase / Netlify DB) and set DATABASE_URL in Netlify Environment Variables."
  );
}

execSync("npx prisma generate", { stdio: "inherit", env: childEnv });

// On Netlify with PostgreSQL configured, automatically ensure schema & initial seed exist
if (process.env.NETLIFY === "true" && isPostgres) {
  console.log("[prepare-prisma] Syncing PostgreSQL schema and ensuring seed data...");
  execSync("npx prisma db push --skip-generate", { stdio: "inherit", env: childEnv });
  execSync("npx tsx prisma/seed.ts", { stdio: "inherit", env: childEnv });
}
