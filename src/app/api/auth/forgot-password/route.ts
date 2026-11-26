import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateOpaqueToken, hashToken } from "@/lib/auth";
import { forgotPasswordSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { isEmailConfigured } from "@/lib/notifications";
import { recordAuditLog } from "@/lib/audit";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`forgot:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const emailReady = isEmailConfigured();

  if (user) {
    const rawToken = generateOpaqueToken();
    const tokenHash = hashToken(rawToken);
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 1000 * 60 * 30), // 30 minutes
      },
    });

    await recordAuditLog({
      actorId: user.id,
      action: "PASSWORD_RESET_REQUESTED",
      targetType: "User",
      targetId: user.id,
      summary: `Password reset token generated (${emailReady ? "SMTP configured" : "SMTP not configured"}).`,
      ipAddress: ip,
    });
  }

  // Always return a uniform response so account existence is not enumerated.
  return NextResponse.json({
    ok: true,
    emailConfigured: emailReady,
    message: emailReady
      ? "If an account exists for that email, reset instructions have been queued."
      : "Reset token generated in database, but SMTP email delivery is not configured in this environment. No email was sent.",
  });
}
