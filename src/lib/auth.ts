import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { prisma } from "./db";
import { ADMIN_ROLES, type UserRole } from "./constants";

export const SESSION_COOKIE_NAME = "h2a_session";
const SHORT_SESSION_MS = 1000 * 60 * 60 * 12; // 12 hours
const REMEMBER_SESSION_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function hashToken(rawToken: string): string {
  const secret = process.env.AUTH_SECRET || "dev-fallback-secret";
  return crypto
    .createHmac("sha256", secret)
    .update(rawToken)
    .digest("hex");
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  studentId: string | null;
  phone: string | null;
  verificationStatus: string;
  accountStatus: string;
  emailVerifiedAt: Date | null;
  isDemoSample: boolean;
  notifyInApp: boolean;
  notifyEmail: boolean;
}

export async function createSession(
  userId: string,
  options: { rememberMe?: boolean; userAgent?: string | null; ipAddress?: string | null } = {}
) {
  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const rememberMe = Boolean(options.rememberMe);
  const expiresAt = new Date(
    Date.now() + (rememberMe ? REMEMBER_SESSION_MS : SHORT_SESSION_MS)
  );

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      rememberMe,
      userAgent: options.userAgent ?? null,
      ipAddress: options.ipAddress ?? null,
      expiresAt,
    },
  });

  const h = await headers();
  const forwardedProto = h.get("x-forwarded-proto");
  const isHttps =
    forwardedProto === "https" ||
    process.env.NETLIFY === "true" ||
    (process.env.URL?.startsWith("https://") ?? false) ||
    (process.env.APP_URL?.startsWith("https://") ?? false) ||
    process.env.COOKIE_SECURE === "true";

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    expires: rememberMe ? expiresAt : undefined,
  });

  return { expiresAt };
}

export async function destroyCurrentSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await prisma.session.deleteMany({ where: { tokenHash } });
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          studentId: true,
          phone: true,
          verificationStatus: true,
          accountStatus: true,
          emailVerifiedAt: true,
          isDemoSample: true,
          notifyInApp: true,
          notifyEmail: true,
        },
      },
    },
  });

  if (!session || session.expiresAt <= new Date()) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    }
    return null;
  }

  if (session.user.accountStatus === "SUSPENDED") {
    return null;
  }

  return {
    ...session.user,
    role: session.user.role as UserRole,
  };
}

export function isAdminRole(role: string): boolean {
  return (ADMIN_ROLES as string[]).includes(role);
}

export async function getClientContext() {
  const h = await headers();
  const netlifyIp = h.get("x-nf-client-connection-ip");
  const forwarded = h.get("x-forwarded-for");
  const ipAddress = netlifyIp
    ? netlifyIp.trim()
    : forwarded
      ? forwarded.split(",")[0].trim()
      : "local";
  const userAgent = h.get("user-agent") ?? null;
  return { ipAddress, userAgent };
}
