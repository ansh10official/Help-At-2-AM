import React from "react";
import { prisma } from "@/lib/db";
import { AdminLocationsClient } from "@/components/AdminLocationsClient";

export const dynamic = "force-dynamic";

export default async function AdminLocationsPage() {
  const locations = await prisma.location.findMany({
    orderBy: [{ areaName: "asc" }, { name: "asc" }],
  });

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Location Management</h1>
        <p className="text-sm text-[var(--muted)]">
          Manage campus areas, buildings, hostels, landmarks, and official verification
          status.
        </p>
      </div>
      <AdminLocationsClient initialLocations={locations} />
    </main>
  );
}
