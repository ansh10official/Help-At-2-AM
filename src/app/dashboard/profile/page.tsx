import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ProfileClient } from "@/components/ProfileClient";

export const dynamic = "force-dynamic";

export default async function DashboardProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-[860px] px-4 py-10 sm:px-5">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Profile &amp; Settings</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Manage your personal details, notification preferences, and account security.
        </p>
      </div>
      <ProfileClient user={user} />
    </main>
  );
}
