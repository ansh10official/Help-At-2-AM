import { z } from "zod";
import { REPORT_STATUSES } from "./constants";

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
    email: z.string().trim().email("Enter a valid email address").toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include at least one letter")
      .regex(/[0-9]/, "Password must include at least one number"),
    confirmPassword: z.string(),
    role: z.enum(["STUDENT", "STAFF", "VISITOR"]),
    studentId: z.string().trim().max(40).optional().or(z.literal("")),
    phone: z.string().trim().max(24).optional().or(z.literal("")),
    termsAccepted: z.literal(true, {
      errorMap: () => ({ message: "You must acknowledge the privacy policy and terms" }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine(
    (data) =>
      data.role !== "STUDENT" || (data.studentId && data.studentId.trim().length >= 4),
    {
      message: "Student ID / Registration Number is required for student accounts",
      path: ["studentId"],
    }
  );

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10, "Reset token is required"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include at least one letter")
      .regex(/[0-9]/, "Password must include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const reportCreateSchema = z.object({
  category: z.enum(["MEDICAL", "SAFETY", "ACCIDENT", "HARASSMENT", "HOSTEL", "OTHER"]),
  description: z
    .string()
    .trim()
    .min(10, "Please describe the concern in at least 10 characters")
    .max(4000),
  campusArea: z.string().trim().max(120).optional().or(z.literal("")),
  building: z.string().trim().max(120).optional().or(z.literal("")),
  hostel: z.string().trim().max(120).optional().or(z.literal("")),
  floor: z.string().trim().max(40).optional().or(z.literal("")),
  room: z.string().trim().max(40).optional().or(z.literal("")),
  landmark: z.string().trim().max(200).optional().or(z.literal("")),
  locationNotes: z.string().trim().max(400).optional().or(z.literal("")),
  locationId: z.string().trim().optional().or(z.literal("")),
  incidentOccurredAt: z.string().trim().optional().or(z.literal("")),
  assistanceNeededNow: z.boolean().default(false),
  preferredContactMethod: z.enum(["NONE", "PHONE", "EMAIL", "IN_APP"]).default("IN_APP"),
  contactDetails: z.string().trim().max(160).optional().or(z.literal("")),
  isAnonymous: z.boolean().default(false),
  isSimulation: z.boolean().default(false),
  privacyAcknowledged: z.literal(true, {
    errorMap: () => ({ message: "Please acknowledge the privacy and limitation notice" }),
  }),
});

export const reportAdminUpdateSchema = z.object({
  status: z.enum(REPORT_STATUSES).optional(),
  publicNote: z.string().trim().max(2000).optional().or(z.literal("")),
  internalNote: z.string().trim().max(2000).optional().or(z.literal("")),
  resolutionNotes: z.string().trim().max(2000).optional().or(z.literal("")),
  assignedToId: z.string().trim().nullable().optional(),
});

export const contactUpsertSchema = z.object({
  departmentName: z.string().trim().min(2).max(160),
  category: z.enum([
    "CAMPUS_SECURITY",
    "CONTROL_ROOM",
    "HOSTEL_WARDEN",
    "MEDICAL_CENTRE",
    "AMBULANCE",
    "STUDENT_SUPPORT",
    "GRIEVANCE_OFFICE",
    "OTHER",
  ]),
  contactPerson: z.string().trim().max(120).optional().or(z.literal("")),
  phone: z.string().trim().max(60).optional().or(z.literal("")),
  email: z.string().trim().email().optional().or(z.literal("")),
  availability: z.string().trim().max(160).optional().or(z.literal("")),
  locationText: z.string().trim().max(200).optional().or(z.literal("")),
  locationId: z.string().trim().optional().or(z.literal("")),
  verificationStatus: z.enum(["AWAITING_VERIFICATION", "VERIFIED"]).default("AWAITING_VERIFICATION"),
  verificationNotes: z.string().trim().max(500).optional().or(z.literal("")),
  priorityOrder: z.number().int().min(1).max(999).default(100),
});

export const locationUpsertSchema = z.object({
  name: z.string().trim().min(2).max(160),
  type: z.enum(["AREA", "BUILDING", "HOSTEL", "LANDMARK"]),
  areaName: z.string().trim().min(2).max(120),
  buildingCode: z.string().trim().max(40).optional().or(z.literal("")),
  description: z.string().trim().max(800).optional().or(z.literal("")),
  nearbyLandmarks: z.string().trim().max(400).optional().or(z.literal("")),
  mapUrl: z.string().trim().url().optional().or(z.literal("")),
  verificationStatus: z.enum(["AWAITING_VERIFICATION", "VERIFIED"]).default("AWAITING_VERIFICATION"),
  verificationNotes: z.string().trim().max(500).optional().or(z.literal("")),
});

export const feedbackSchema = z.object({
  reviewerLabel: z.string().trim().min(2).max(80),
  scenarioName: z.string().trim().min(2).max(140),
  easyToFindSupport: z.number().int().min(1).max(5),
  locationClear: z.number().int().min(1).max(5),
  reportingClear: z.number().int().min(1).max(5),
  instructionsClear: z.number().int().min(1).max(5),
  understoodNextSteps: z.number().int().min(1).max(5),
  whatWasConfusing: z.string().trim().max(1000).optional().or(z.literal("")),
  suggestedImprovement: z.string().trim().max(1000).optional().or(z.literal("")),
});
