import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { contactUpsertSchema } from "@/lib/validation";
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
  const existing = await prisma.emergencyContact.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = contactUpsertSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const nextStatus = d.verificationStatus ?? existing.verificationStatus;
  const statusChanged = nextStatus !== existing.verificationStatus;

  const updated = await prisma.emergencyContact.update({
    where: { id },
    data: {
      departmentName: d.departmentName ?? existing.departmentName,
      category: d.category ?? existing.category,
      contactPerson:
        d.contactPerson === undefined ? existing.contactPerson : d.contactPerson || null,
      phone: d.phone === undefined ? existing.phone : d.phone || null,
      email: d.email === undefined ? existing.email : d.email || null,
      availability:
        d.availability === undefined ? existing.availability : d.availability || null,
      locationText:
        d.locationText === undefined ? existing.locationText : d.locationText || null,
      locationId: d.locationId === undefined ? existing.locationId : d.locationId || null,
      verificationStatus: nextStatus,
      verificationNotes:
        d.verificationNotes === undefined
          ? existing.verificationNotes
          : d.verificationNotes || null,
      priorityOrder: d.priorityOrder ?? existing.priorityOrder,
      verifiedById:
        nextStatus === "VERIFIED" ? user.id : statusChanged ? null : existing.verifiedById,
      verifiedAt:
        nextStatus === "VERIFIED"
          ? new Date()
          : statusChanged
            ? null
            : existing.verifiedAt,
      isDemoSample: d.verificationStatus === "VERIFIED" ? false : existing.isDemoSample,
    },
  });

  if (statusChanged || d.verificationNotes) {
    await prisma.contactVerificationRecord.create({
      data: {
        contactId: id,
        reviewerId: user.id,
        previousStatus: existing.verificationStatus,
        newStatus: nextStatus,
        notes: d.verificationNotes || "Updated via admin contact management.",
      },
    });
  }

  await recordAuditLog({
    actorId: user.id,
    action: "CONTACT_UPDATED",
    targetType: "EmergencyContact",
    targetId: id,
    summary: `Updated contact "${updated.departmentName}" (${existing.verificationStatus} -> ${nextStatus}).`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ contact: updated });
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
  const existing = await prisma.emergencyContact.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  await prisma.emergencyContact.delete({ where: { id } });

  await recordAuditLog({
    actorId: user.id,
    action: "CONTACT_DELETED",
    targetType: "EmergencyContact",
    targetId: id,
    summary: `Deleted contact "${existing.departmentName}".`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ ok: true });
}
