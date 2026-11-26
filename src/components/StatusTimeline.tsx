import React from "react";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { REPORT_STATUSES, REPORT_STATUS_LABELS, type ReportStatus } from "@/lib/constants";

export interface ReportUpdateEntry {
  id: string;
  statusFrom: string | null;
  statusTo: string | null;
  publicNote: string | null;
  internalNote?: string | null;
  isInternal?: boolean;
  createdAt: string | Date;
  author?: { fullName: string; role: string } | null;
}

export function StatusTimeline({
  currentStatus,
  updates,
}: {
  currentStatus: string;
  updates: ReportUpdateEntry[];
}) {
  const currentIdx = REPORT_STATUSES.indexOf(currentStatus as ReportStatus);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {REPORT_STATUSES.map((step, index) => {
          const isReached = currentIdx >= index;
          const isCurrent = currentStatus === step;
          return (
            <div
              key={step}
              className={`rounded-xl border p-2.5 text-xs ${
                isCurrent
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold"
                  : isReached
                    ? "border-emerald-500/40 bg-[var(--ok-soft)]"
                    : "border-[var(--border)] bg-[var(--soft)] text-[var(--muted)]"
              }`}
            >
              <div className="mb-1 flex items-center gap-1.5">
                {isCurrent ? (
                  <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
                ) : isReached ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Circle className="h-3.5 w-3.5" />
                )}
                <span className="truncate">Step {index + 1}</span>
              </div>
              <div className="leading-snug">{REPORT_STATUS_LABELS[step]}</div>
            </div>
          );
        })}
      </div>

      {updates.length > 0 && (
        <div className="space-y-2 border-l-2 border-[var(--border)] pl-4">
          {updates.map((u) => (
            <div key={u.id} className="text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--text)]">
                  {u.statusTo
                    ? REPORT_STATUS_LABELS[u.statusTo as ReportStatus] || u.statusTo
                    : "Note"}
                </span>
                <span className="text-[var(--muted)]">
                  {new Date(u.createdAt).toLocaleString()}
                </span>
                {u.author && (
                  <span className="rounded bg-[var(--soft)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
                    {u.author.fullName}
                  </span>
                )}
              </div>
              {u.publicNote && (
                <p className="mt-0.5 text-[var(--muted)]">{u.publicNote}</p>
              )}
              {u.internalNote && (
                <p className="mt-0.5 rounded bg-amber-500/10 px-2 py-1 text-amber-800 dark:text-amber-200">
                  Internal Admin Note: {u.internalNote}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
