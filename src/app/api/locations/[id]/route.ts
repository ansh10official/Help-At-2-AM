import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { locationUpsertSchema } from "@/lib/validation";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const existing = await prisma.location.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Location not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = locationUpsertSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const nextStatus = d.verificationStatus ?? existing.verificationStatus;

  const updated = await prisma.location.update({
    where: { id },
    data: {
      name: d.name ?? existing.name,
      type: d.type ?? existing.type,
      areaName: d.areaName ?? existing.areaName,
      buildingCode:
        d.buildingCode === undefined ? existing.buildingCode : d.buildingCode || null,
      description:
        d.description === undefined ? existing.description : d.description || null,
      nearbyLandmarks:
        d.nearbyLandmarks === undefined
          ? existing.nearbyLandmarks
          : d.nearbyLandmarks || null,
      mapUrl: d.mapUrl === undefined ? existing.mapUrl : d.mapUrl || null,
      verificationStatus: nextStatus,
      verificationNotes:
        d.verificationNotes === undefined
          ? existing.verificationNotes
          : d.verificationNotes || null,
      verifiedById: nextStatus === "VERIFIED" ? user.id : existing.verifiedById,
      verifiedAt: nextStatus === "VERIFIED" ? new Date() : existing.verifiedAt,
      isDemoSample: nextStatus === "VERIFIED" ? false : existing.isDemoSample,
    },
  });

  await recordAuditLog({
    actorId: user.id,
    action: "LOCATION_UPDATED",
    targetType: "Location",
    targetId: id,
    summary: `Updated location "${updated.name}" (${nextStatus}).`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ location: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const existing = await prisma.location.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Location not found" }, { status: 404 });
  }

  await prisma.location.delete({ where: { id } });

  await recordAuditLog({
    actorId: user.id,
    action: "LOCATION_DELETED",
    targetType: "Location",
    targetId: id,
    summary: `Deleted location "${existing.name}".`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ ok: true });
}
