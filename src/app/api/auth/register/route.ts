import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  createSession,
  generateOpaqueToken,
  getClientContext,
  hashPassword,
} from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Validation failed",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { fullName, email, password, role, studentId, phone } = parsed.data;

  // Enforce: public registration can never select ADMIN or SUPER_ADMIN
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);
  const emailVerificationToken = generateOpaqueToken();
  const verificationStatus = role === "STUDENT" ? "PENDING" : "UNVERIFIED";

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash,
      role,
      studentId: role === "STUDENT" ? studentId || null : null,
      phone: phone || null,
      verificationStatus,
      accountStatus: "ACTIVE",
      emailVerificationToken,
      verificationNotes:
        role === "STUDENT"
          ? "Submitted Student ID awaiting administrative verification. Email domain alone does not verify identity."
          : "Account created; administrative verification optional.",
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      verificationStatus: true,
      studentId: true,
    },
  });

  const ctx = await getClientContext();
  await createSession(user.id, {
    rememberMe: false,
    userAgent: ctx.userAgent,
    ipAddress: ctx.ipAddress,
  });

  await createNotification({
    userId: user.id,
    type: "ACCOUNT",
    title: "Welcome to Help at 2 A.M.",
    message:
      role === "STUDENT"
        ? "Your account is created and marked Pending Verification until an authorized administrator reviews your student details."
        : "Your account is active. Emergency contacts remain accessible anytime without login.",
  });

  await recordAuditLog({
    actorId: user.id,
    action: "USER_REGISTERED",
    targetType: "User",
    targetId: user.id,
    summary: `Registered ${role} account (${email}) with verification status ${verificationStatus}.`,
    ipAddress: ctx.ipAddress,
  });

  return NextResponse.json({ user }, { status: 201 });
}
