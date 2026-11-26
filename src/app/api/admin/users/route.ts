import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const verificationStatus = searchParams.get("verificationStatus");

  const users = await prisma.user.findMany({
    where: {
      ...(verificationStatus && verificationStatus !== "ALL"
        ? { verificationStatus }
        : {}),
      ...(q
        ? {
            OR: [
              { fullName: { contains: q } },
              { email: { contains: q } },
              { studentId: { contains: q } },
            ],
          }
        : {}),
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      studentId: true,
      phone: true,
      verificationStatus: true,
      verificationNotes: true,
      accountStatus: true,
      emailVerifiedAt: true,
      isDemoSample: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ users });
}

const adminUserPatchSchema = z.object({
  userId: z.string(),
  verificationStatus: z.enum(["UNVERIFIED", "PENDING", "VERIFIED", "REJECTED"]).optional(),
  verificationNotes: z.string().trim().max(500).optional(),
  accountStatus: z.enum(["ACTIVE", "SUSPENDED", "DELETION_REQUESTED"]).optional(),
  role: z.enum(["STUDENT", "STAFF", "VISITOR", "ADMIN", "SUPER_ADMIN"]).optional(),
});

export async function PATCH(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const actor = await getCurrentUser();
  if (!actor || !isAdminRole(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = adminUserPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const target = await prisma.user.findUnique({ where: { id: d.userId } });
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (d.accountStatus === "SUSPENDED" && target.id === actor.id) {
    return NextResponse.json(
      { error: "Administrators cannot suspend their own account." },
      { status: 400 }
    );
  }

  if (d.role && d.role !== target.role) {
    const involvesAdminRole =
      ["ADMIN", "SUPER_ADMIN"].includes(d.role) ||
      ["ADMIN", "SUPER_ADMIN"].includes(target.role);
    if (involvesAdminRole && actor.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Only Super Administrators can assign or modify administrator roles." },
        { status: 403 }
      );
    }
  }

  const updated = await prisma.user.update({
    where: { id: target.id },
    data: {
      verificationStatus: d.verificationStatus ?? target.verificationStatus,
      verificationNotes:
        d.verificationNotes === undefined
          ? target.verificationNotes
          : d.verificationNotes,
      accountStatus: d.accountStatus ?? target.accountStatus,
      role: d.role ?? target.role,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      studentId: true,
      verificationStatus: true,
      verificationNotes: true,
      accountStatus: true,
    },
  });

  if (d.accountStatus === "SUSPENDED") {
    await prisma.session.deleteMany({ where: { userId: target.id } });
  }

  if (d.verificationStatus && d.verificationStatus !== target.verificationStatus) {
    await createNotification({
      userId: target.id,
      type: "ACCOUNT",
      title: `Account verification status: ${d.verificationStatus}`,
      message:
        d.verificationNotes ||
        `An administrator updated your account verification status to ${d.verificationStatus}.`,
    });
  }

  await recordAuditLog({
    actorId: actor.id,
    action: "USER_ADMIN_UPDATED",
    targetType: "User",
    targetId: target.id,
    summary: `Updated user ${target.email} (role=${updated.role}, verification=${updated.verificationStatus}, status=${updated.accountStatus}).`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ user: updated });
}
