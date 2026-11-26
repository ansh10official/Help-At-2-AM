import React from "react";
import { prisma } from "@/lib/db";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const locations = await prisma.location.findMany({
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

  return <HomeClient locations={locations} />;
}
