import { describe, it, expect, beforeEach } from "vitest";
import {
  registerSchema,
  loginSchema,
  reportCreateSchema,
  contactUpsertSchema,
} from "@/lib/validation";
import { checkRateLimit, clearRateLimitBucketsForTest } from "@/lib/rate-limit";
import { hasValidFileMagicBytes } from "@/lib/security";
import { hashPassword, verifyPassword } from "@/lib/auth";

describe("Validation & RBAC guardrails", () => {
  it("rejects ADMIN or SUPER_ADMIN during public registration", () => {
    const res = registerSchema.safeParse({
      fullName: "Test User",
      email: "test@example.edu",
      password: "Password123",
      confirmPassword: "Password123",
      role: "ADMIN",
      termsAccepted: true,
    });
    expect(res.success).toBe(false);
  });

  it("requires studentId when registering as STUDENT", () => {
    const res = registerSchema.safeParse({
      fullName: "Test Student",
      email: "student@example.edu",
      password: "Password123",
      confirmPassword: "Password123",
      role: "STUDENT",
      studentId: "",
      termsAccepted: true,
    });
    expect(res.success).toBe(false);
  });

  it("accepts valid VISITOR registration without studentId", () => {
    const res = registerSchema.safeParse({
      fullName: "Campus Visitor",
      email: "visitor@example.com",
      password: "Password123",
      confirmPassword: "Password123",
      role: "VISITOR",
      termsAccepted: true,
    });
    expect(res.success).toBe(true);
  });

  it("validates login schema", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "secret" }).success
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "invalid", password: "" }).success
    ).toBe(false);
  });

  it("requires privacyAcknowledgement on incident reports", () => {
    const res = reportCreateSchema.safeParse({
      category: "SAFETY",
      description: "Streetlight out near hostel gate at 2 AM",
      privacyAcknowledged: false,
    });
    expect(res.success).toBe(false);
  });

  it("validates emergency contact upsert schema", () => {
    const res = contactUpsertSchema.safeParse({
      departmentName: "Campus Security Control Room",
      category: "CONTROL_ROOM",
      verificationStatus: "AWAITING_VERIFICATION",
      priorityOrder: 10,
    });
    expect(res.success).toBe(true);
  });
});

describe("Security helpers", () => {
  beforeEach(() => {
    clearRateLimitBucketsForTest();
  });

  it("enforces sliding-window rate limits", () => {
    expect(checkRateLimit("test-key", 2, 60000).allowed).toBe(true);
    expect(checkRateLimit("test-key", 2, 60000).allowed).toBe(true);
    expect(checkRateLimit("test-key", 2, 60000).allowed).toBe(false);
  });

  it("verifies PNG, JPEG, and PDF magic bytes and rejects spoofed files", () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
    const pdf = Buffer.from("%PDF-1.7");
    const html = Buffer.from("<script>alert(1)</script>");

    expect(hasValidFileMagicBytes(png, "image/png")).toBe(true);
    expect(hasValidFileMagicBytes(jpg, "image/jpeg")).toBe(true);
    expect(hasValidFileMagicBytes(pdf, "application/pdf")).toBe(true);
    expect(hasValidFileMagicBytes(html, "image/png")).toBe(false);
    expect(hasValidFileMagicBytes(html, "application/pdf")).toBe(false);
  });

  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("SecurePass2026!");
    expect(hash).not.toBe("SecurePass2026!");
    expect(await verifyPassword("SecurePass2026!", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword1!", hash)).toBe(false);
  });
});
