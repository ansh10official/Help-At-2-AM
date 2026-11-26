import React from "react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ReportFormClient } from "@/components/ReportFormClient";
import { FALLBACK_LOCATION_OPTIONS } from "@/lib/fallback-data";

export const dynamic = "force-dynamic";

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    campusArea?: string;
    building?: string;
    hostel?: string;
    floor?: string;
    room?: string;
    landmark?: string;
    locationNotes?: string;
  }>;
}) {
  const sp = await searchParams;
  let user = null;
  let locations: { id: string; name: string; type: string; areaName: string }[] =
    FALLBACK_LOCATION_OPTIONS;
  let anonymousAllowed = process.env.ALLOW_ANONYMOUS_REPORTS !== "false";
  let officialDispatchIntegrated = false;

  try {
    user = await getCurrentUser();
    const [dbLocations, anonCfg, dispatchCfg] = await Promise.all([
      prisma.location.findMany({
        select: { id: true, name: true, type: true, areaName: true },
        orderBy: { areaName: "asc" },
      }),
      prisma.systemConfig.findUnique({ where: { key: "anonymousReportingEnabled" } }),
      prisma.systemConfig.findUnique({ where: { key: "officialDispatchIntegrated" } }),
    ]);

    if (dbLocations.length > 0) {
      locations = dbLocations;
    }
    anonymousAllowed =
      anonCfg?.value === "true" || process.env.ALLOW_ANONYMOUS_REPORTS === "true";
    officialDispatchIntegrated = dispatchCfg?.value === "true";
  } catch {
    // Allow page to render gracefully even if DB connection is unavailable
  }

  return (
    <main className="mx-auto max-w-[820px] px-4 py-10 sm:px-5">
      <div className="mb-7">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Report an Incident
        </h1>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          Share only what you know right now — most fields are optional.
        </p>
      </div>

      <ReportFormClient
        isAuthenticated={Boolean(user)}
        userEmail={user?.email}
        userPhone={user?.phone}
        anonymousAllowed={anonymousAllowed}
        officialDispatchIntegrated={officialDispatchIntegrated}
        locations={locations}
        initialCategory={sp.category}
        initialCampusArea={sp.campusArea}
        initialBuilding={sp.building}
        initialHostel={sp.hostel}
        initialFloor={sp.floor}
        initialRoom={sp.room}
        initialLandmark={sp.landmark}
        initialLocationNotes={sp.locationNotes}
      />
    </main>
  );
}
