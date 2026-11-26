import { NextRequest, NextResponse } from "next/server";
import { destroyCurrentSession, getCurrentUser } from "@/lib/auth";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const user = await getCurrentUser();
  await destroyCurrentSession();

  if (user) {
    await recordAuditLog({
      actorId: user.id,
      action: "LOGOUT",
      targetType: "User",
      targetId: user.id,
      summary: `User ${user.email} signed out.`,
      ipAddress: getClientIp(request),
    });
  }

  return NextResponse.json({ ok: true });
}
