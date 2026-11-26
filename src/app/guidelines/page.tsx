import React from "react";
import { prisma } from "@/lib/db";
import { GuidelinesClient, type GuidelineItem } from "@/components/GuidelinesClient";
import { FALLBACK_GUIDELINES } from "@/lib/fallback-data";

export const dynamic = "force-dynamic";

export default async function GuidelinesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  let guidelines: GuidelineItem[] = FALLBACK_GUIDELINES;

  try {
    const dbGuidelines = await prisma.guideline.findMany({
      include: {
        approvedBy: { select: { fullName: true } },
      },
      orderBy: [{ category: "asc" }, { title: "asc" }],
    });
    if (dbGuidelines.length > 0) {
      guidelines = dbGuidelines;
    }
  } catch {
    // Use fallback guidelines if DB is unreachable
  }

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-10 sm:px-5">
      <div className="mb-7 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Emergency Guidelines
        </h1>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          Short step-by-step checklists for urgent situations. Always call 112 or verified
          university numbers when immediate danger is present.
        </p>
      </div>

      <GuidelinesClient
        guidelines={guidelines}
        initialCategory={sp.category || "ALL"}
      />
    </main>
  );
}
