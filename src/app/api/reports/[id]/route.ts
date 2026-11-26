import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { reportAdminUpdateSchema } from "@/lib/validation";
import { assertSameOrigin, getClientIp } from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { REPORT_STATUS_LABELS, type ReportStatus } from "@/lib/constants";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const admin = isAdminRole(user.role);

  const report = await prisma.incidentReport.findUnique({
    where: { id },
    include: {
      user: admin
        ? { select: { id: true, fullName: true, email: true, studentId: true, verificationStatus: true } }
        : false,
      assignedTo: { select: { id: true, fullName: true } },
      attachments: {
        select: { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true },
      },
      updates: {
        where: admin ? {} : { isInternal: false },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          statusFrom: true,
          statusTo: true,
          publicNote: true,
          ...(admin ? { internalNote: true, isInternal: true } : {}),
          createdAt: true,
          author: { select: { fullName: true, role: true } },
        },
      },
    },
  });

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  if (!admin && report.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (admin) {
    await recordAuditLog({
      actorId: user.id,
      action: "SENSITIVE_REPORT_ACCESSED",
      targetType: "IncidentReport",
      targetId: report.id,
      summary: `Admin viewed report ${report.referenceCode}.`,
      ipAddress: getClientIp(request),
    });
  }

  return NextResponse.json({ report });
}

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
  const existing = await prisma.incidentReport.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = reportAdminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const nextStatus = d.status ?? existing.status;

  const updated = await prisma.incidentReport.update({
    where: { id },
    data: {
      status: nextStatus,
      assignedToId:
        d.assignedToId === undefined ? existing.assignedToId : d.assignedToId,
      resolutionNotes:
        d.resolutionNotes === undefined
          ? existing.resolutionNotes
          : d.resolutionNotes || null,
    },
  });

  if (d.status || d.publicNote || d.internalNote) {
    await prisma.reportUpdate.create({
      data: {
        reportId: id,
        authorId: user.id,
        statusFrom: existing.status,
        statusTo: nextStatus,
        publicNote: d.publicNote || null,
        internalNote: d.internalNote || null,
        isInternal: Boolean(d.internalNote && !d.publicNote && !d.status),
      },
    });
  }

  if (existing.userId && (d.status || d.publicNote)) {
    const label = REPORT_STATUS_LABELS[nextStatus as ReportStatus] ?? nextStatus;
    await createNotification({
      userId: existing.userId,
      type: nextStatus === "ADDITIONAL_INFO_REQUIRED" ? "INFO_REQUEST" : "REPORT_UPDATE",
      relatedReportId: id,
      title: `Report ${existing.referenceCode}: ${label}`,
      message:
        d.publicNote ||
        `Your report status was updated to ${label}. Open your dashboard for details.`,
    });
  }

  await recordAuditLog({
    actorId: user.id,
    action: "REPORT_STATUS_UPDATED",
    targetType: "IncidentReport",
    targetId: id,
    summary: `Report ${existing.referenceCode} updated (${existing.status} -> ${nextStatus}).`,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ report: updated });
}
