import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { contactUpsertSchema } from "@/lib/validation";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const verifiedOnly = searchParams.get("verifiedOnly") === "true";
  const q = searchParams.get("q")?.trim();

  const contacts = await prisma.emergencyContact.findMany({
    where: {
      ...(category && category !== "ALL" ? { category } : {}),
      ...(verifiedOnly ? { verificationStatus: "VERIFIED" } : {}),
      ...(q
        ? {
            OR: [
              { departmentName: { contains: q } },
              { locationText: { contains: q } },
              { contactPerson: { contains: q } },
            ],
          }
        : {}),
    },
    include: {
      location: {
        select: {
          id: true,
          name: true,
          areaName: true,
          mapUrl: true,
          verificationStatus: true,
        },
      },
      verifiedBy: {
        select: { fullName: true },
      },
      verificationHistory: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          reviewer: { select: { fullName: true } },
        },
      },
    },
    orderBy: [{ priorityOrder: "asc" }, { departmentName: "asc" }],
  });

  return NextResponse.json({ contacts });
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

  const parsed = contactUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const isVerified = d.verificationStatus === "VERIFIED";

  const created = await prisma.emergencyContact.create({
    data: {
      departmentName: d.departmentName,
      category: d.category,
      contactPerson: d.contactPerson || null,
      phone: d.phone || null,
      email: d.email || null,
      availability: d.availability || null,
      locationText: d.locationText || null,
      locationId: d.locationId || null,
      verificationStatus: d.verificationStatus,
      verificationNotes: d.verificationNotes || null,
      priorityOrder: d.priorityOrder,
      isDemoSample: false,
      verifiedById: isVerified ? user.id : null,
      verifiedAt: isVerified ? new Date() : null,
    },
  });

  await prisma.contactVerificationRecord.create({
    data: {
      contactId: created.id,
      reviewerId: user.id,
      previousStatus: "NEW",
      newStatus: d.verificationStatus,
      notes: d.verificationNotes || "Contact created via admin panel.",
    },
  });

  await recordAuditLog({
    actorId: user.id,
    action: "CONTACT_CREATED",
    targetType: "EmergencyContact",
    targetId: created.id,
    summary: `Created contact "${created.departmentName}" (${created.verificationStatus}).`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ contact: created }, { status: 201 });
}
