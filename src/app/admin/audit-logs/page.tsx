import React from "react";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const logs = await prisma.auditLog.findMany({
    include: {
      actor: { select: { fullName: true, email: true, role: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Administrative Audit Logs</h1>
        <p className="text-sm text-[var(--muted)]">
          Immutable log of sensitive administrative actions, contact verifications, user
          permission updates, and report status changes.
        </p>
      </div>

      <div className="app-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--soft)] uppercase tracking-wide text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-[var(--soft)]/60">
                <td className="whitespace-nowrap px-4 py-3 text-[var(--muted)]">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-bold">{log.action}</td>
                <td className="px-4 py-3">
                  {log.actor ? `${log.actor.fullName} (${log.actor.role})` : "System / Guest"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[var(--muted)]">
                  {log.targetType}
                </td>
                <td className="px-4 py-3">{log.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
