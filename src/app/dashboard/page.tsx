import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  PhoneCall,
  HeartPulse,
  Shield,
  FileWarning,
  Bell,
  User,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FileText,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { REPORT_STATUS_LABELS, type ReportStatus } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [reports, unreadCount, contacts] = await Promise.all([
    prisma.incidentReport.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.notification.count({
      where: { userId: user.id, isRead: false },
    }),
    prisma.emergencyContact.findMany({
      orderBy: [{ priorityOrder: "asc" }],
      take: 4,
    }),
  ]);

  return (
    <main className="mx-auto max-w-[1180px] space-y-8 px-4 py-10 sm:px-5">
      {/* Header / Welcome */}
      <section className="app-card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--soft)] px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
              {user.role}
            </span>
            {user.verificationStatus === "VERIFIED" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ok-soft)] px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Account Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-soft)] px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
                <AlertTriangle className="h-3.5 w-3.5" />
                {user.verificationStatus === "PENDING"
                  ? "Student Verification Pending"
                  : "Unverified Account"}
              </span>
            )}
            {user.isDemoSample && (
              <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-xs font-semibold text-purple-700 dark:text-purple-300">
                Demo Sample Account
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Welcome, {user.fullName}
          </h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {user.email}
            {user.studentId ? ` · ID: ${user.studentId}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/notifications"
            className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
          >
            <Bell className="h-3.5 w-3.5" />
            Notifications ({unreadCount})
          </Link>
          <Link
            href="/dashboard/profile"
            className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
          >
            <User className="h-3.5 w-3.5" />
            Profile &amp; Settings
          </Link>
        </div>
      </section>

      {/* Quick Emergency Access */}
      <section aria-labelledby="dash-quick-heading">
        <h2 id="dash-quick-heading" className="mb-3 text-lg font-bold">
          Quick Emergency Access
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/contacts" className="app-card flex items-center gap-3 p-4 hover:border-[var(--accent)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
              <PhoneCall className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Emergency Contacts</div>
              <div className="text-xs text-[var(--muted)]">Call or copy numbers</div>
            </div>
          </Link>
          <Link href="/medical" className="app-card flex items-center gap-3 p-4 hover:border-[var(--accent)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Medical Support</div>
              <div className="text-xs text-[var(--muted)]">Health centre &amp; guide</div>
            </div>
          </Link>
          <Link href="/security" className="app-card flex items-center gap-3 p-4 hover:border-[var(--accent)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/15 text-blue-600">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Security Support</div>
              <div className="text-xs text-[var(--muted)]">Control room &amp; wardens</div>
            </div>
          </Link>
          <Link href="/report" className="app-card flex items-center gap-3 p-4 hover:border-[var(--accent)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/15 text-purple-600">
              <FileWarning className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Report an Incident</div>
              <div className="text-xs text-[var(--muted)]">New report or simulation</div>
            </div>
          </Link>
        </div>
      </section>

      {/* Recent Reports & Support Contacts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="app-card p-6 lg:col-span-2" aria-labelledby="dash-reports-heading">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="dash-reports-heading" className="text-lg font-bold">
              My Reports &amp; Updates
            </h2>
            <Link
              href="/dashboard/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {reports.length === 0 ? (
            <div className="rounded-xl bg-[var(--soft)] p-6 text-center text-sm text-[var(--muted)]">
              <FileText className="mx-auto mb-2 h-6 w-6" />
              You have not submitted any identified reports yet.
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <Link
                  key={r.id}
                  href={`/dashboard/reports#${r.id}`}
                  className="block rounded-xl border border-[var(--border)] p-4 transition-colors hover:border-[var(--accent)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{r.referenceCode}</span>
                      <span className="rounded-full bg-[var(--soft)] px-2 py-0.5 text-[11px] font-semibold">
                        {r.category}
                      </span>
                      {r.isSimulation && (
                        <span className="rounded-full bg-purple-500/15 px-2 py-0.5 text-[11px] font-semibold text-purple-700 dark:text-purple-300">
                          SIMULATION
                        </span>
                      )}
                    </div>
                    <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                      {REPORT_STATUS_LABELS[r.status as ReportStatus] ?? r.status}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[var(--muted)]">
                    {r.description}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="app-card p-6" aria-labelledby="dash-contacts-heading">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="dash-contacts-heading" className="text-lg font-bold">
              Key Support Contacts
            </h2>
            <Link
              href="/contacts"
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              All
            </Link>
          </div>
          <div className="space-y-2.5">
            {contacts.map((c) => (
              <div key={c.id} className="rounded-xl border border-[var(--border)] bg-[var(--soft)] p-3 text-xs">
                <div className="font-bold">{c.departmentName}</div>
                <div className="mt-0.5 text-[var(--muted)]">
                  {c.phone && c.verificationStatus === "VERIFIED"
                    ? c.phone
                    : "Contact information awaiting verification."}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
