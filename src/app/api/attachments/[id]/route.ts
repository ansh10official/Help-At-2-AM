import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const attachment = await prisma.reportAttachment.findUnique({
    where: { id },
    include: {
      report: { select: { id: true, userId: true, referenceCode: true } },
    },
  });

  if (!attachment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const admin = isAdminRole(user.role);
  if (!admin && attachment.report.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let fileBuffer: Buffer | null = attachment.fileData
    ? Buffer.from(attachment.fileData)
    : null;

  if (!fileBuffer && attachment.storageKey) {
    try {
      const filePath = path.join(
        process.cwd(),
        "storage",
        "uploads",
        path.basename(attachment.storageKey)
      );
      fileBuffer = await fs.readFile(filePath);
    } catch {
      fileBuffer = null;
    }
  }

  if (!fileBuffer) {
    return NextResponse.json({ error: "Attachment file not found" }, { status: 404 });
  }

  if (admin) {
    await recordAuditLog({
      actorId: user.id,
      action: "ATTACHMENT_DOWNLOADED",
      targetType: "ReportAttachment",
      targetId: attachment.id,
      summary: `Admin downloaded attachment "${attachment.originalName}" for ${attachment.report.referenceCode}.`,
      ipAddress: getClientIp(request),
    });
  }

  return new NextResponse(new Uint8Array(fileBuffer), {
    status: 200,
    headers: {
      "Content-Type": attachment.mimeType,
      "Content-Disposition": `attachment; filename="${attachment.originalName.replace(/[^a-zA-Z0-9._-]/g, "_")}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
