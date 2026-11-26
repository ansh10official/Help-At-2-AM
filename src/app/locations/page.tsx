import React from "react";
import { prisma } from "@/lib/db";
import { LocationsClient, type DirectoryLocation } from "@/components/LocationsClient";
import { FALLBACK_LOCATIONS } from "@/lib/fallback-data";

export const dynamic = "force-dynamic";

export default async function LocationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  let locations: DirectoryLocation[] = FALLBACK_LOCATIONS;

  try {
    const dbLocations = await prisma.location.findMany({
      include: {
        contacts: {
          select: {
            id: true,
            departmentName: true,
            category: true,
            phone: true,
            verificationStatus: true,
          },
        },
      },
      orderBy: [{ areaName: "asc" }, { name: "asc" }],
    });
    if (dbLocations.length > 0) {
      locations = dbLocations;
    }
  } catch {
    // Use fallback locations if DB is unreachable
  }

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-10 sm:px-5">
      <div className="mb-7 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Campus Locations
        </h1>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          Search LPU buildings, hostels, gates, and landmarks along with their linked support
          contacts.
        </p>
      </div>

      <LocationsClient locations={locations} initialQuery={sp.q || ""} />
    </main>
  );
}
