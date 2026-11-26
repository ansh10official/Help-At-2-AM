export const ROLES = {
  STUDENT: "STUDENT",
  STAFF: "STAFF",
  VISITOR: "VISITOR",
  ADMIN: "ADMIN",
  SUPER_ADMIN: "SUPER_ADMIN",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const ADMIN_ROLES: UserRole[] = [ROLES.ADMIN, ROLES.SUPER_ADMIN];
export const PUBLIC_REGISTER_ROLES: UserRole[] = [
  ROLES.STUDENT,
  ROLES.STAFF,
  ROLES.VISITOR,
];

export const REPORT_STATUSES = [
  "SUBMITTED",
  "RECEIVED_BY_STAFF",
  "UNDER_REVIEW",
  "ADDITIONAL_INFO_REQUIRED",
  "RESOLVED",
  "CLOSED",
] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  SUBMITTED: "Submitted",
  RECEIVED_BY_STAFF: "Received by authorized staff",
  UNDER_REVIEW: "Under review",
  ADDITIONAL_INFO_REQUIRED: "Additional information required",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export const REPORT_CATEGORIES = [
  { value: "MEDICAL", label: "Medical concern" },
  { value: "SAFETY", label: "Safety concern" },
  { value: "ACCIDENT", label: "Accident or injury" },
  { value: "HARASSMENT", label: "Harassment or misconduct" },
  { value: "HOSTEL", label: "Hostel concern" },
  { value: "OTHER", label: "Other" },
] as const;

export const CONTACT_CATEGORIES = [
  { value: "CAMPUS_SECURITY", label: "Campus Security" },
  { value: "CONTROL_ROOM", label: "Security Control Room" },
  { value: "HOSTEL_WARDEN", label: "Hostel Wardens" },
  { value: "MEDICAL_CENTRE", label: "Medical Centre" },
  { value: "AMBULANCE", label: "Ambulance / Medical Transport" },
  { value: "STUDENT_SUPPORT", label: "Student Support" },
  { value: "GRIEVANCE_OFFICE", label: "Grievance & Reporting Offices" },
  { value: "OTHER", label: "Other Verified Channels" },
] as const;

export const GUIDELINE_CATEGORIES = [
  { value: "MEDICAL", label: "Medical emergencies" },
  { value: "ACCIDENT", label: "Accidents" },
  { value: "PERSONAL_SAFETY", label: "Personal safety concerns" },
  { value: "HARASSMENT", label: "Harassment or misconduct" },
  { value: "HOSTEL_SAFETY", label: "Hostel safety concerns" },
  { value: "OTHER", label: "Other emergency situations" },
] as const;

export const LOCATION_TYPES = [
  { value: "AREA", label: "Campus Area / Block Zone" },
  { value: "BUILDING", label: "Academic / Admin Building" },
  { value: "HOSTEL", label: "Hostel" },
  { value: "LANDMARK", label: "Campus Landmark / Gate" },
] as const;

export const SAFETY_DISCLAIMERS = {
  notEmergencyDispatch:
    "Help at 2 A.M. is a campus emergency-awareness, communication, and incident-reporting assistance platform — NOT an official emergency dispatch service and NOT a substitute for official emergency services (India National Emergency: 112).",
  awaitingVerification: "Contact information awaiting verification.",
  simulationBanner:
    "SIMULATION — NO REAL EMERGENCY RESPONSE IS BEING REQUESTED.",
  noAutoDispatchReport:
    "Submitting this form records your report in this platform's database for review by configured staff. It does NOT automatically dispatch university security, ambulance, or medical personnel.",
  emailNotProofOfIdentity:
    "An email domain alone does not prove student identity. Student verification requires administrative review or official university verification.",
  locationNotAutomatic:
    "Your campus location is never automatically detected or shared. Any browser geolocation or manual location details are entered or permitted explicitly by you.",
} as const;
