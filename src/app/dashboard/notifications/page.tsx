import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NotificationsClient } from "@/components/NotificationsClient";

export const dynamic = "force-dynamic";

export default async function DashboardNotificationsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <main className="mx-auto max-w-[860px] px-4 py-10 sm:px-5">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Notifications</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          In-app notifications avoid exposing sensitive report contents in previews.
        </p>
      </div>
      <NotificationsClient initialItems={notifications} />
    </main>
  );
}
