import { prisma } from "./db";

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM
  );
}

export async function createNotification(input: {
  userId: string;
  title: string;
  message: string;
  type:
    | "ACCOUNT"
    | "REPORT_CONFIRMATION"
    | "REPORT_UPDATE"
    | "INFO_REQUEST"
    | "ADMIN_ALERT";
  relatedReportId?: string | null;
}) {
  const user = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { notifyInApp: true, notifyEmail: true, email: true },
  });

  if (!user || !user.notifyInApp) {
    return null;
  }

  let emailAttemptStatus = "NOT_CONFIGURED";
  if (!user.notifyEmail) {
    emailAttemptStatus = "SKIPPED_PREF";
  } else if (isEmailConfigured()) {
    // Email provider adapter hook: only mark SENT when an actual SMTP library confirms delivery.
    emailAttemptStatus = "NOT_CONFIGURED";
  }

  return prisma.notification.create({
    data: {
      userId: input.userId,
      title: input.title,
      message: input.message,
      type: input.type,
      relatedReportId: input.relatedReportId ?? null,
      emailAttemptStatus,
    },
  });
}
