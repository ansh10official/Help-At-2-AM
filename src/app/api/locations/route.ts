import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { locationUpsertSchema } from "@/lib/validation";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const area = searchParams.get("area")?.trim();
  const q = searchParams.get("q")?.trim();

  const locations = await prisma.location.findMany({
    where: {
      ...(type && type !== "ALL" ? { type } : {}),
      ...(area && area !== "ALL" ? { areaName: area } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { areaName: { contains: q } },
              { buildingCode: { contains: q } },
              { nearbyLandmarks: { contains: q } },
            ],
          }
        : {}),
    },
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

  return NextResponse.json({ locations });
}

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = locationUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const isVerified = d.verificationStatus === "VERIFIED";

  const created = await prisma.location.create({
    data: {
      name: d.name,
      type: d.type,
      areaName: d.areaName,
      buildingCode: d.buildingCode || null,
      description: d.description || null,
      nearbyLandmarks: d.nearbyLandmarks || null,
      mapUrl: d.mapUrl || null,
      verificationStatus: d.verificationStatus,
      verificationNotes: d.verificationNotes || null,
      verifiedById: isVerified ? user.id : null,
      verifiedAt: isVerified ? new Date() : null,
      isDemoSample: false,
    },
  });

  await recordAuditLog({
    actorId: user.id,
    action: "LOCATION_CREATED",
    targetType: "Location",
    targetId: created.id,
    summary: `Created location "${created.name}" (${created.verificationStatus}).`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ location: created }, { status: 201 });
}
