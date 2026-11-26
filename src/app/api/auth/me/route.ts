import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({ user });
}

const profilePatchSchema = z.object({
  action: z.enum(["UPDATE_PROFILE", "CHANGE_PASSWORD", "REQUEST_DELETION", "VERIFY_EMAIL_SIM"]),
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(24).optional().or(z.literal("")),
  studentId: z.string().trim().max(40).optional().or(z.literal("")),
  notifyInApp: z.boolean().optional(),
  notifyEmail: z.boolean().optional(),
  currentPassword: z.string().optional(),
  newPassword: z
    .string()
    .min(8)
    .max(128)
    .regex(/[A-Za-z]/)
    .regex(/[0-9]/)
    .optional(),
});

export async function PATCH(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = profilePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const ip = getClientIp(request);

  if (data.action === "UPDATE_PROFILE") {
    const updated = await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        fullName: data.fullName ?? currentUser.fullName,
        phone: data.phone === undefined ? currentUser.phone : data.phone || null,
        studentId:
          data.studentId === undefined ? currentUser.studentId : data.studentId || null,
        notifyInApp: data.notifyInApp ?? currentUser.notifyInApp,
        notifyEmail: data.notifyEmail ?? currentUser.notifyEmail,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        studentId: true,
        phone: true,
        verificationStatus: true,
        accountStatus: true,
        notifyInApp: true,
        notifyEmail: true,
      },
    });

    return NextResponse.json({ user: updated });
  }

  if (data.action === "CHANGE_PASSWORD") {
    if (!data.currentPassword || !data.newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required." },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({ where: { id: currentUser.id } });
    if (!dbUser || !(await verifyPassword(data.currentPassword, dbUser.passwordHash))) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(data.newPassword);
    await prisma.user.update({
      where: { id: currentUser.id },
      data: { passwordHash: newHash },
    });

    await recordAuditLog({
      actorId: currentUser.id,
      action: "PASSWORD_CHANGED",
      targetType: "User",
      targetId: currentUser.id,
      summary: "User changed account password.",
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true, message: "Password updated successfully." });
  }

  if (data.action === "REQUEST_DELETION") {
    await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        accountStatus: "DELETION_REQUESTED",
        deletionRequestedAt: new Date(),
      },
    });

    await recordAuditLog({
      actorId: currentUser.id,
      action: "ACCOUNT_DELETION_REQUESTED",
      targetType: "User",
      targetId: currentUser.id,
      summary: `User ${currentUser.email} requested account deletion.`,
      ipAddress: ip,
    });

    return NextResponse.json({
      ok: true,
      message:
        "Account deletion request recorded. An administrator will review retention requirements.",
    });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
