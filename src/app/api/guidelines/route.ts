import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  const guidelines = await prisma.guideline.findMany({
    where: {
      ...(category && category !== "ALL" ? { category } : {}),
    },
    include: {
      approvedBy: { select: { fullName: true } },
    },
    orderBy: [{ category: "asc" }, { title: "asc" }],
  });

  return NextResponse.json({ guidelines });
}

const patchGuidelineSchema = z.object({
  id: z.string(),
  approvalStatus: z.enum(["DRAFT", "APPROVED"]),
  isOfficialPolicy: z.boolean().optional(),
});

export async function PATCH(request: NextRequest) {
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

  const parsed = patchGuidelineSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid guideline update" }, { status: 400 });
  }

  const updated = await prisma.guideline.update({
    where: { id: parsed.data.id },
    data: {
      approvalStatus: parsed.data.approvalStatus,
      isOfficialPolicy:
        parsed.data.approvalStatus === "APPROVED"
          ? Boolean(parsed.data.isOfficialPolicy)
          : false,
      approvedById: parsed.data.approvalStatus === "APPROVED" ? user.id : null,
      approvedAt: parsed.data.approvalStatus === "APPROVED" ? new Date() : null,
    },
  });

  await recordAuditLog({
    actorId: user.id,
    action: "GUIDELINE_APPROVAL_UPDATED",
    targetType: "Guideline",
    targetId: updated.id,
    summary: `Guideline "${updated.title}" marked ${updated.approvalStatus}.`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ guideline: updated });
}
