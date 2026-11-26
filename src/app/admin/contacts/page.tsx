import React from "react";
import { prisma } from "@/lib/db";
import { AdminContactsClient } from "@/components/AdminContactsClient";

export const dynamic = "force-dynamic";

export default async function AdminContactsPage() {
  const [contacts, locations] = await Promise.all([
    prisma.emergencyContact.findMany({
      include: {
        verificationHistory: {
          orderBy: { createdAt: "desc" },
          take: 3,
          include: { reviewer: { select: { fullName: true } } },
        },
      },
      orderBy: [{ priorityOrder: "asc" }, { departmentName: "asc" }],
    }),
    prisma.location.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Contact Management &amp; Verification</h1>
        <p className="text-sm text-[var(--muted)]">
          Add, edit, verify, or remove emergency contacts. Every verification status change is
          recorded in verification history and audit logs.
        </p>
      </div>
      <AdminContactsClient initialContacts={contacts} locations={locations} />
    </main>
  );
}
