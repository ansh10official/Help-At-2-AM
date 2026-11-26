import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { reportCreateSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  assertSameOrigin,
  getClientIp,
  hasValidFileMagicBytes,
  validateAttachmentFile,
} from "@/lib/security";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");
  const status = searchParams.get("status");
  const category = searchParams.get("category");
  const simulation = searchParams.get("simulation");
  const q = searchParams.get("q")?.trim();

  const adminAccess = scope === "admin" && isAdminRole(user.role);

  const reports = await prisma.incidentReport.findMany({
    where: {
      ...(adminAccess ? {} : { userId: user.id }),
      ...(status && status !== "ALL" ? { status } : {}),
      ...(category && category !== "ALL" ? { category } : {}),
      ...(simulation === "true"
        ? { isSimulation: true }
        : simulation === "false"
          ? { isSimulation: false }
          : {}),
      ...(q
        ? {
            OR: [
              { referenceCode: { contains: q } },
              { description: { contains: q } },
              { campusArea: { contains: q } },
              { building: { contains: q } },
              { hostel: { contains: q } },
            ],
          }
        : {}),
    },
    include: {
      user: adminAccess
        ? { select: { id: true, fullName: true, email: true, studentId: true, verificationStatus: true } }
        : false,
      assignedTo: { select: { id: true, fullName: true } },
      attachments: {
        select: { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true },
      },
      updates: {
        where: adminAccess ? {} : { isInternal: false },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          statusFrom: true,
          statusTo: true,
          publicNote: true,
          ...(adminAccess ? { internalNote: true, isInternal: true } : {}),
          createdAt: true,
          author: { select: { fullName: true, role: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ reports });
}

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`report:${ip}`, 12, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions in a short period. Please wait before submitting again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const user = await getCurrentUser();
  const contentType = request.headers.get("content-type") || "";

  let rawData: Record<string, unknown> = {};
  let attachmentFile: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    rawData = {
      category: formData.get("category"),
      description: formData.get("description"),
      campusArea: formData.get("campusArea") ?? "",
      building: formData.get("building") ?? "",
      hostel: formData.get("hostel") ?? "",
      floor: formData.get("floor") ?? "",
      room: formData.get("room") ?? "",
      landmark: formData.get("landmark") ?? "",
      locationNotes: formData.get("locationNotes") ?? "",
      locationId: formData.get("locationId") ?? "",
      incidentOccurredAt: formData.get("incidentOccurredAt") ?? "",
      assistanceNeededNow: formData.get("assistanceNeededNow") === "true",
      preferredContactMethod: formData.get("preferredContactMethod") ?? "IN_APP",
      contactDetails: formData.get("contactDetails") ?? "",
      isAnonymous: formData.get("isAnonymous") === "true",
      isSimulation: formData.get("isSimulation") === "true",
      privacyAcknowledged: formData.get("privacyAcknowledged") === "true",
    };
    const maybeFile = formData.get("attachment");
    if (maybeFile instanceof File && maybeFile.size > 0) {
      attachmentFile = maybeFile;
    }
  } else {
    try {
      rawData = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
  }

  const parsed = reportCreateSchema.safeParse(rawData);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Validation failed",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Check system config for anonymous reporting
  const anonConfig = await prisma.systemConfig.findUnique({
    where: { key: "anonymousReportingEnabled" },
  });
  const anonymousAllowed =
    anonConfig?.value === "true" || process.env.ALLOW_ANONYMOUS_REPORTS === "true";

  if (data.isAnonymous && !anonymousAllowed) {
    return NextResponse.json(
      { error: "Anonymous reporting is currently disabled by administrator configuration." },
      { status: 403 }
    );
  }

  if (!user && !data.isAnonymous && !data.isSimulation) {
    return NextResponse.json(
      { error: "Sign in to submit an identified report, or enable anonymous reporting if available." },
      { status: 401 }
    );
  }

  // Validate attachment before writing anything
  let preparedAttachment: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    storageKey: string;
  } | null = null;

  if (attachmentFile) {
    const fileError = validateAttachmentFile(attachmentFile);
    if (fileError) {
      return NextResponse.json({ error: fileError }, { status: 400 });
    }
    const arrayBuffer = await attachmentFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (!hasValidFileMagicBytes(buffer, attachmentFile.type)) {
      return NextResponse.json(
        { error: "Attachment file content does not match its declared file type." },
        { status: 400 }
      );
    }
    const ext =
      attachmentFile.type === "image/png"
        ? "png"
        : attachmentFile.type === "image/jpeg"
          ? "jpg"
          : "pdf";
    preparedAttachment = {
      buffer,
      originalName: attachmentFile.name.slice(0, 120),
      mimeType: attachmentFile.type,
      sizeBytes: buffer.length,
      storageKey: `${crypto.randomUUID()}.${ext}`,
    };
  }

  const prefix = data.isSimulation ? "SIM" : "H2A";
  const year = new Date().getFullYear();
  const shortRand = crypto.randomBytes(3).toString("hex").toUpperCase();
  const referenceCode = `${prefix}-${year}-${shortRand}`;

  let occurredDate: Date | null = null;
  if (data.incidentOccurredAt) {
    const parsedDate = new Date(data.incidentOccurredAt);
    if (!Number.isNaN(parsedDate.getTime())) {
      occurredDate = parsedDate;
    }
  }

  const report = await prisma.incidentReport.create({
    data: {
      referenceCode,
      userId: data.isAnonymous ? null : user?.id ?? null,
      isAnonymous: data.isAnonymous,
      isSimulation: data.isSimulation,
      isDemoSample: data.isSimulation,
      category: data.category,
      description: data.description,
      campusArea: data.campusArea || null,
      building: data.building || null,
      hostel: data.hostel || null,
      floor: data.floor || null,
      room: data.room || null,
      landmark: data.landmark || null,
      locationNotes: data.locationNotes || null,
      locationId: data.locationId || null,
      incidentOccurredAt: occurredDate,
      assistanceNeededNow: data.assistanceNeededNow,
      preferredContactMethod: data.preferredContactMethod,
      contactDetails: data.contactDetails || null,
      privacyAcknowledged: true,
      status: "SUBMITTED",
    },
  });

  if (preparedAttachment) {
    const uploadDir = path.join(process.cwd(), "storage", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(
      path.join(uploadDir, preparedAttachment.storageKey),
      preparedAttachment.buffer
    );

    await prisma.reportAttachment.create({
      data: {
        reportId: report.id,
        originalName: preparedAttachment.originalName,
        storageKey: preparedAttachment.storageKey,
        mimeType: preparedAttachment.mimeType,
        sizeBytes: preparedAttachment.sizeBytes,
        uploadedById: user?.id ?? null,
      },
    });
  }

  await prisma.reportUpdate.create({
    data: {
      reportId: report.id,
      authorId: data.isAnonymous ? null : user?.id ?? null,
      statusFrom: null,
      statusTo: "SUBMITTED",
      publicNote: data.isSimulation
        ? "SIMULATION — Recorded for prototype testing. No real emergency response was requested."
        : "Report recorded in platform database. Note: submission does not automatically dispatch campus security or medical personnel.",
      isInternal: false,
    },
  });

  if (user && !data.isAnonymous) {
    await createNotification({
      userId: user.id,
      type: "REPORT_CONFIRMATION",
      relatedReportId: report.id,
      title: `${data.isSimulation ? "[Simulation] " : ""}Report Recorded (${report.referenceCode})`,
      message: data.isSimulation
        ? "Your simulation report was recorded for testing. No real emergency response is requested."
        : "Your report has been recorded and is visible in your dashboard.",
    });
  }

  await recordAuditLog({
    actorId: data.isAnonymous ? null : user?.id ?? null,
    action: data.isSimulation ? "SIMULATION_REPORT_SUBMITTED" : "INCIDENT_REPORT_SUBMITTED",
    targetType: "IncidentReport",
    targetId: report.id,
    summary: `Report ${report.referenceCode} (${report.category}) submitted${data.isAnonymous ? " anonymously" : ""}.`,
    ipAddress: ip,
  });

  return NextResponse.json(
    {
      report: {
        id: report.id,
        referenceCode: report.referenceCode,
        status: report.status,
        isSimulation: report.isSimulation,
        isAnonymous: report.isAnonymous,
        createdAt: report.createdAt,
      },
    },
    { status: 201 }
  );
}
