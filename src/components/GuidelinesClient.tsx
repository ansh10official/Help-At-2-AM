"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, AlertTriangle, CheckCircle2, PhoneCall, FileWarning } from "lucide-react";
import { GUIDELINE_CATEGORIES } from "@/lib/constants";

export interface GuidelineItem {
  id: string;
  category: string;
  title: string;
  summary: string;
  stepsJson: string;
  urgentAction: string | null;
  whenToCallOfficial: string;
  approvalStatus: string;
  isOfficialPolicy: boolean;
  isDemoSample: boolean;
  approvedBy?: { fullName: string } | null;
}

export function GuidelinesClient({
  guidelines,
  initialCategory = "ALL",
}: {
  guidelines: GuidelineItem[];
  initialCategory?: string;
}) {
  const [category, setCategory] = useState(initialCategory);

  const filtered = useMemo(() => {
    if (category === "ALL") return guidelines;
    return guidelines.filter((g) => g.category === category);
  }, [guidelines, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("ALL")}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            category === "ALL"
              ? "bg-[var(--accent)] text-white"
              : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--accent)]"
          }`}
        >
          All Categories
        </button>
        {GUIDELINE_CATEGORIES.map((c) => (
          <button
            key={c.value}
            type="button"
            onClick={() => setCategory(c.value)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
              category === c.value
                ? "bg-[var(--accent)] text-white"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--accent)]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="app-card p-10 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-[var(--muted)]" />
          <h3 className="mt-3 text-lg font-bold">No guidelines in this category</h3>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((g) => {
            let steps: string[] = [];
            try {
              steps = JSON.parse(g.stepsJson);
            } catch {
              steps = [];
            }

            return (
              <article key={g.id} className="app-card flex flex-col justify-between p-6">
                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                      {g.category.replace(/_/g, " ")}
                    </span>
                    {g.approvalStatus === "APPROVED" && g.isOfficialPolicy ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ok-soft)] px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approved Official Guideline
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-soft)] px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        General Awareness (Awaiting Institutional Approval)
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-bold leading-snug">{g.title}</h2>
                  <p className="mt-1.5 text-sm text-[var(--muted)]">{g.summary}</p>

                  {g.urgentAction && (
                    <div className="mt-4 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3 text-xs font-semibold text-[var(--accent)]">
                      Key Action: {g.urgentAction}
                    </div>
                  )}

                  <ol className="mt-4 space-y-2 text-sm">
                    {steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--nav)] text-[11px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-4 rounded-xl bg-[var(--soft)] p-3 text-xs text-[var(--muted)]">
                    <strong className="text-[var(--text)]">When to call official support: </strong>
                    {g.whenToCallOfficial}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
                  <Link
                    href="/contacts"
                    className="btn-pill btn-accent px-4 py-2 text-xs"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    Emergency Contacts
                  </Link>
                  <Link
                    href="/report"
                    className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
                  >
                    <FileWarning className="h-3.5 w-3.5" />
                    Report Concern
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
