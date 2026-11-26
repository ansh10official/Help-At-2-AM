import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSession, getClientContext, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials" },
      { status: 400 }
    );
  }

  const { email, password, rememberMe } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    await recordAuditLog({
      action: "LOGIN_FAILED",
      targetType: "User",
      summary: `Failed login attempt for ${email}.`,
      ipAddress: ip,
    });
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  if (user.accountStatus === "SUSPENDED") {
    return NextResponse.json(
      { error: "This account is suspended. Contact an administrator." },
      { status: 403 }
    );
  }

  const ctx = await getClientContext();
  await createSession(user.id, {
    rememberMe,
    userAgent: ctx.userAgent,
    ipAddress: ctx.ipAddress,
  });

  await recordAuditLog({
    actorId: user.id,
    action: "LOGIN_SUCCESS",
    targetType: "User",
    targetId: user.id,
    summary: `User ${user.email} signed in (${user.role}).`,
    ipAddress: ctx.ipAddress,
  });

  return NextResponse.json({
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      verificationStatus: user.verificationStatus,
      accountStatus: user.accountStatus,
    },
  });
}
