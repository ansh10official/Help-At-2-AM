import React from "react";
import { prisma } from "@/lib/db";
import { HomeClient } from "@/components/HomeClient";
import { FALLBACK_LOCATION_OPTIONS } from "@/lib/fallback-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let locations = FALLBACK_LOCATION_OPTIONS;

  try {
    const dbLocations = await prisma.location.findMany({
      select: {
        id: true,
        name: true,
        type: true,
        areaName: true,
        buildingCode: true,
        nearbyLandmarks: true,
        verificationStatus: true,
      },
      orderBy: [{ areaName: "asc" }, { name: "asc" }],
    });
    if (dbLocations.length > 0) {
      locations = dbLocations;
    }
  } catch {
    // Fall back gracefully when DB is not yet configured
  }

  return <HomeClient locations={locations} />;
}
