import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, Paperclip, Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { StatusTimeline } from "@/components/StatusTimeline";
import { REPORT_STATUS_LABELS, type ReportStatus } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function DashboardReportsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const reports = await prisma.incidentReport.findMany({
    where: { userId: user.id },
    include: {
      attachments: {
        select: { id: true, originalName: true, sizeBytes: true },
      },
      updates: {
        where: { isInternal: false },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          statusFrom: true,
          statusTo: true,
          publicNote: true,
          createdAt: true,
          author: { select: { fullName: true, role: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-[1060px] space-y-6 px-4 py-10 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">My Submitted Reports</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Statuses reflect actual administrative database records — never simulated progress.
          </p>
        </div>
        <Link href="/report" className="btn-pill btn-accent px-5 py-2.5 text-sm">
          <Plus className="h-4 w-4" />
          New Report
        </Link>
      </div>

      {reports.length === 0 ? (
        <div className="app-card p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-[var(--muted)]" />
          <h2 className="mt-3 text-lg font-bold">No reports found</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Reports you submit while signed in (non-anonymously) appear here with status
            updates.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {reports.map((report) => (
            <article key={report.id} id={report.id} className="app-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-extrabold">{report.referenceCode}</h2>
                    <span className="rounded-full bg-[var(--soft)] px-2.5 py-0.5 text-xs font-semibold">
                      {report.category}
                    </span>
                    {report.isSimulation && (
                      <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-xs font-bold text-purple-700 dark:text-purple-300">
                        SIMULATION
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Submitted on {new Date(report.createdAt).toLocaleString()}
                  </p>
                </div>

                <span className="rounded-full bg-[var(--accent-soft)] px-3.5 py-1 text-xs font-bold text-[var(--accent)]">
                  {REPORT_STATUS_LABELS[report.status as ReportStatus] ?? report.status}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed">{report.description}</p>

              {(report.campusArea || report.building || report.hostel || report.landmark) && (
                <div className="mt-3 rounded-xl bg-[var(--soft)] p-3 text-xs text-[var(--muted)]">
                  <strong className="text-[var(--text)]">Location: </strong>
                  {[
                    report.campusArea,
                    report.building,
                    report.hostel,
                    report.floor,
                    report.room,
                    report.landmark,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              )}

              {report.resolutionNotes && (
                <div className="mt-3 rounded-xl border border-emerald-500/30 bg-[var(--ok-soft)] p-3 text-xs">
                  <strong>Resolution Note: </strong>
                  {report.resolutionNotes}
                </div>
              )}

              {report.attachments.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {report.attachments.map((att) => (
                    <a
                      key={att.id}
                      href={`/api/attachments/${att.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--soft)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent)]"
                    >
                      <Paperclip className="h-3.5 w-3.5" />
                      {att.originalName}
                    </a>
                  ))}
                </div>
              )}

              <div className="mt-5 border-t border-[var(--border)] pt-4">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                  Status Timeline
                </h3>
                <StatusTimeline currentStatus={report.status} updates={report.updates} />
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
