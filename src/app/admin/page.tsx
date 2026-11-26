import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { REPORT_STATUS_LABELS, type ReportStatus } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [
    totalReports,
    newReports,
    requiringReview,
    underReview,
    resolvedReports,
    verifiedContacts,
    unverifiedContacts,
    pendingStudents,
    recentLogs,
    statusGroups,
  ] = await Promise.all([
    prisma.incidentReport.count(),
    prisma.incidentReport.count({ where: { status: "SUBMITTED" } }),
    prisma.incidentReport.count({
      where: { status: { in: ["SUBMITTED", "ADDITIONAL_INFO_REQUIRED"] } },
    }),
    prisma.incidentReport.count({ where: { status: "UNDER_REVIEW" } }),
    prisma.incidentReport.count({ where: { status: { in: ["RESOLVED", "CLOSED"] } } }),
    prisma.emergencyContact.count({ where: { verificationStatus: "VERIFIED" } }),
    prisma.emergencyContact.count({ where: { verificationStatus: "AWAITING_VERIFICATION" } }),
    prisma.user.count({ where: { role: "STUDENT", verificationStatus: "PENDING" } }),
    prisma.auditLog.findMany({
      include: { actor: { select: { fullName: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.incidentReport.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const stats = [
    { label: "Total Reports", value: totalReports, sub: "All submitted records" },
    { label: "New (Submitted)", value: newReports, sub: "Awaiting triage" },
    { label: "Requiring Review", value: requiringReview, sub: "Submitted or info requested" },
    { label: "Under Review", value: underReview, sub: "Actively assigned" },
    { label: "Resolved / Closed", value: resolvedReports, sub: "Completed cases" },
    { label: "Verified Contacts", value: verifiedContacts, sub: `${unverifiedContacts} awaiting verification` },
  ];

  const maxStatusCount = Math.max(1, ...statusGroups.map((g) => g._count._all));

  return (
    <main className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Admin Overview</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Live database metrics for reports, verified contacts, and recent activity.
          </p>
        </div>
        {pendingStudents > 0 && (
          <Link href="/admin/users" className="btn-pill btn-accent px-4 py-2 text-xs">
            Review {pendingStudents} Student Verification{pendingStudents > 1 ? "s" : ""}
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="app-card p-5">
            <div className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
              {s.label}
            </div>
            <div className="mt-2 text-3xl font-extrabold">{s.value}</div>
            <div className="mt-1 text-xs text-[var(--muted)]">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="app-card p-6">
          <h2 className="text-lg font-bold">Report Status Breakdown</h2>
          <div className="mt-4 space-y-3">
            {statusGroups.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">No reports submitted yet.</p>
            ) : (
              statusGroups.map((g) => {
                const pct = Math.round((g._count._all / maxStatusCount) * 100);
                return (
                  <div key={g.status}>
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span>{REPORT_STATUS_LABELS[g.status as ReportStatus] ?? g.status}</span>
                      <span>{g._count._all}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--soft)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="app-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent Audit Activity</h2>
            <Link
              href="/admin/audit-logs"
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              View all logs
            </Link>
          </div>
          {recentLogs.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No audit events logged yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--soft)] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{log.action}</span>
                    <span className="text-[var(--muted)]">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-[var(--muted)]">{log.summary}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
