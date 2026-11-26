import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { AdminUsersClient } from "@/components/AdminUsersClient";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const actor = await getCurrentUser();
  if (!actor) redirect("/login");

  const users = await prisma.user.findMany({
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      studentId: true,
      phone: true,
      verificationStatus: true,
      verificationNotes: true,
      accountStatus: true,
      isDemoSample: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">User &amp; Student Verification Management</h1>
        <p className="text-sm text-[var(--muted)]">
          Review student verification requests, suspend compromised accounts, and manage roles
          (admin role changes require Super Administrator privileges).
        </p>
      </div>
      <AdminUsersClient
        initialUsers={users}
        actorRole={actor.role}
        actorId={actor.id}
      />
    </main>
  );
}
