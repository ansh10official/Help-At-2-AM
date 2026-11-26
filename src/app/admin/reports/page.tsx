import React from "react";
import { prisma } from "@/lib/db";
import { AdminReportsClient } from "@/components/AdminReportsClient";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const [reports, staffUsers] = await Promise.all([
    prisma.incidentReport.findMany({
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
            studentId: true,
            verificationStatus: true,
          },
        },
        assignedTo: { select: { id: true, fullName: true } },
        attachments: {
          select: { id: true, originalName: true, sizeBytes: true },
        },
        updates: {
          orderBy: { createdAt: "asc" },
          include: {
            author: { select: { fullName: true, role: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: { in: ["STAFF", "ADMIN", "SUPER_ADMIN"] } },
      select: { id: true, fullName: true, role: true },
      orderBy: { fullName: "asc" },
    }),
  ]);

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Report Management</h1>
        <p className="text-sm text-[var(--muted)]">
          Review submitted reports, assign coordinators, record internal/public notes, and
          update statuses.
        </p>
      </div>
      <AdminReportsClient initialReports={reports} staffUsers={staffUsers} />
    </main>
  );
}
