import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Help at 2 A.M. database from official LPU sources...");

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@help2am.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin2AM#2026!";
  const adminHash = await bcrypt.hash(adminPassword, 12);

  const configs = [
    { key: "demoModeEnabled", value: "false" },
    { key: "anonymousReportingEnabled", value: "true" },
    { key: "officialDispatchIntegrated", value: "false" },
  ];
  for (const cfg of configs) {
    await prisma.systemConfig.upsert({
      where: { key: cfg.key },
      update: { value: cfg.value },
      create: cfg,
    });
  }

  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      fullName: "Campus Support Administrator",
      email: adminEmail,
      passwordHash: adminHash,
      role: "SUPER_ADMIN",
      verificationStatus: "VERIFIED",
      accountStatus: "ACTIVE",
      emailVerifiedAt: new Date(),
      isDemoSample: false,
      verificationNotes: "System administrator account.",
    },
  });

  // 1. Verified Campus Locations (Source: lpu.in)
  const locationDefs = [
    {
      name: "Main Gate (Gate 1 & Gate 2)",
      type: "LANDMARK",
      areaName: "Campus Highway Entry",
      buildingCode: "Gate-1 / Gate-2",
      description:
        "Primary LPU campus entry gates along Jalandhar–Delhi G.T. Road, Phagwara, Punjab (144411).",
      nearbyLandmarks: "Main security reception, campus shuttle stop",
      verificationNotes: "Source: Official LPU campus information (lpu.in).",
    },
    {
      name: "Uni Health Centre / Uni Hospital (Block 03)",
      type: "BUILDING",
      areaName: "Central Campus",
      buildingCode: "Block 03",
      description:
        "24×7 university medical centre with emergency care, male/female indoor wards, pathology lab, and 24×7 chemist.",
      nearbyLandmarks: "Central academic promenade",
      verificationNotes: "Source: Official LPU Uni Health Centre listing (lpu.in).",
    },
    {
      name: "Uni-Mall (Central Student Hub)",
      type: "LANDMARK",
      areaName: "Central Campus",
      buildingCode: "Uni-Mall",
      description:
        "Multi-story campus commercial complex and central meeting landmark.",
      nearbyLandmarks: "Food courts, retail stores, central campus plaza",
      verificationNotes: "Source: Official LPU campus landmark listing (lpu.in).",
    },
    {
      name: "Boys Hostels (BH-1 to BH-6 & Apartments)",
      type: "HOSTEL",
      areaName: "Boys Hostel Zone",
      buildingCode: "BH Blocks",
      description:
        "Residential boys hostel blocks with reception desks, mess halls, and security posts (warden support also via UMS / LPU Touch RMS).",
      nearbyLandmarks: "Hostel mess complexes, security posts",
      verificationNotes: "Source: Official LPU residential facilities (lpu.in).",
    },
    {
      name: "Girls Hostels (GH-1 to GH-6)",
      type: "HOSTEL",
      areaName: "Girls Hostel Zone",
      buildingCode: "GH Blocks",
      description:
        "Residential girls hostel blocks with dedicated reception desks and warden offices (warden support also via UMS / LPU Touch RMS).",
      nearbyLandmarks: "Girls hostel reception, residential park",
      verificationNotes: "Source: Official LPU residential facilities (lpu.in).",
    },
    {
      name: "Academic Blocks & Central Library (Blocks 02, 03, 32+)",
      type: "AREA",
      areaName: "Central Academic Area",
      buildingCode: "Blocks 02–34",
      description:
        "Main academic lecture theatres, departmental offices, laboratories, and library plaza.",
      nearbyLandmarks: "Central Library, Uni-Mall",
      verificationNotes: "Source: Official LPU academic zone info (lpu.in).",
    },
  ];

  const locationMap = new Map<string, string>();
  for (const loc of locationDefs) {
    const existing = await prisma.location.findFirst({
      where: { name: loc.name },
    });
    if (existing) {
      const updated = await prisma.location.update({
        where: { id: existing.id },
        data: {
          ...loc,
          verificationStatus: "VERIFIED",
          verifiedById: superAdmin.id,
          verifiedAt: existing.verifiedAt ?? new Date(),
          isDemoSample: false,
        },
      });
      locationMap.set(loc.name, updated.id);
    } else {
      const created = await prisma.location.create({
        data: {
          ...loc,
          verificationStatus: "VERIFIED",
          verifiedById: superAdmin.id,
          verifiedAt: new Date(),
          isDemoSample: false,
        },
      });
      locationMap.set(loc.name, created.id);
    }
  }

  // Clean up any legacy or superseded rows
  await prisma.emergencyContact.deleteMany({
    where: {
      departmentName: {
        in: [
          "Campus Ambulance Direct Dispatch",
          "Boys Hostel Duty Warden (Block-Specific)",
          "Girls Hostel Duty Warden (Block-Specific)",
          "Uni Hospital Medical Helpline & Reception",
          "LPU Main University Exchange",
          "Student Grievance / Nodal Officer",
        ],
      },
    },
  });
  await prisma.guideline.deleteMany({
    where: { title: "Harassment or Misconduct" },
  });

  // 2. Verified Emergency & Campus Support Contacts (Source: lpu.in & official helplines)
  const contactDefs = [
    {
      departmentName: "National Emergency Services (India — 112)",
      category: "OTHER",
      contactPerson: null,
      phone: "112",
      email: null,
      availability: "24×7 Police, Fire & Medical Emergency",
      locationText: "India National Emergency Helpline",
      locationId: null,
      priorityOrder: 1,
      verificationNotes: "Official national emergency helpline (ERSS India).",
    },
    {
      departmentName: "LPU Uni Health Centre — 24×7 Emergency",
      category: "MEDICAL_CENTRE",
      contactPerson: null,
      phone: "01824-501227",
      email: null,
      availability: "24×7 Medical Emergency (Alt: +91-97800-36453 / 01824-444079)",
      locationText: "Block 03, Uni Health Centre, LPU Campus",
      locationId: locationMap.get("Uni Health Centre / Uni Hospital (Block 03)") ?? null,
      priorityOrder: 10,
      verificationNotes: "Source: Official LPU Uni Health Centre page (lpu.in).",
    },
    {
      departmentName: "Campus Ambulance Service (Uni Health Centre)",
      category: "AMBULANCE",
      contactPerson: null,
      phone: "+91-97800-36453",
      email: null,
      availability: "24×7 Ambulance & Specialist Transfer (Alt: +91-75081-82840 / 01824-501227)",
      locationText: "Block 03, Uni Health Centre, LPU Campus",
      locationId: locationMap.get("Uni Health Centre / Uni Hospital (Block 03)") ?? null,
      priorityOrder: 12,
      verificationNotes: "Source: Official LPU Uni Health Centre 24×7 Ambulance & Helpline (lpu.in).",
    },
    {
      departmentName: "Uni Hospital Reception & Indoor Wards",
      category: "MEDICAL_CENTRE",
      contactPerson: null,
      phone: "01824-444079",
      email: null,
      availability: "24×7 Reception (+91-98784-26880 · Male Ward: 01824-444066 · Female Ward: 01824-444067)",
      locationText: "Block 03, Uni Health Centre, LPU Campus",
      locationId: locationMap.get("Uni Health Centre / Uni Hospital (Block 03)") ?? null,
      priorityOrder: 15,
      verificationNotes: "Source: Official LPU Uni Hospital contacts (lpu.in).",
    },
    {
      departmentName: "Uni Hospital 24×7 Medical Store (Chemist)",
      category: "MEDICAL_CENTRE",
      contactPerson: null,
      phone: "01824-444068",
      email: null,
      availability: "24×7 Pharmacy (Pathology Lab: 01824-444069)",
      locationText: "Block 03, Uni Health Centre, LPU Campus",
      locationId: locationMap.get("Uni Health Centre / Uni Hospital (Block 03)") ?? null,
      priorityOrder: 18,
      verificationNotes: "Source: Official LPU Uni Hospital pharmacy listing.",
    },
    {
      departmentName: "LPU Security Control Room HQ",
      category: "CONTROL_ROOM",
      contactPerson: null,
      phone: "01824-444501",
      email: null,
      availability: "24×7 Campus Security Control",
      locationText: "Main Gate & Security HQ, LPU Campus",
      locationId: locationMap.get("Main Gate (Gate 1 & Gate 2)") ?? null,
      priorityOrder: 20,
      verificationNotes: "Source: LPU Security Control Room listing.",
    },
    {
      departmentName: "LPU CCTV & Campus Surveillance Room",
      category: "CAMPUS_SECURITY",
      contactPerson: null,
      phone: "01824-444549",
      email: null,
      availability: "Campus Security Monitoring",
      locationText: "Security Operations, LPU Campus",
      locationId: locationMap.get("Main Gate (Gate 1 & Gate 2)") ?? null,
      priorityOrder: 25,
      verificationNotes: "Source: Official LPU campus security directory (lpu.in).",
    },
    {
      departmentName: "LPU Anti-Ragging Committee & Helpline",
      category: "CAMPUS_SECURITY",
      contactPerson: null,
      phone: "98766-44331",
      email: "helpline@antiragging.in",
      availability: "24×7 Campus (Alt: 98784-26874 · National Toll-Free: 1800-180-5522)",
      locationText: "LPU Anti-Ragging Cell",
      locationId: locationMap.get("Academic Blocks & Central Library (Blocks 02, 03, 32+)") ?? null,
      priorityOrder: 28,
      verificationNotes: "Source: LPU Anti-Ragging Committee & UGC National Helpline.",
    },
    {
      departmentName: "Division of Student Welfare (DSW)",
      category: "STUDENT_SUPPORT",
      contactPerson: null,
      phone: "01824-444234",
      email: "headdsa.office@lpu.co.in",
      availability: "University Hours (Alt: 01824-444500 / 01824-444236)",
      locationText: "Student Welfare Office, LPU Campus",
      locationId: locationMap.get("Academic Blocks & Central Library (Blocks 02, 03, 32+)") ?? null,
      priorityOrder: 30,
      verificationNotes: "Source: Official LPU Division of Student Welfare (lpu.in).",
    },
    {
      departmentName: "Boys Hostel & Residential Support (DSW / UMS RMS)",
      category: "HOSTEL_WARDEN",
      contactPerson: null,
      phone: "01824-444234",
      email: "headdsa.office@lpu.co.in",
      availability: "24×7 Block Reception Desk & UMS / LPU Touch RMS · DSW: 01824-444234",
      locationText: "Boys Hostel Zone (BH-1 to BH-6), LPU Campus",
      locationId: locationMap.get("Boys Hostels (BH-1 to BH-6 & Apartments)") ?? null,
      priorityOrder: 35,
      verificationNotes: "Source: lpu.in (Residential & Student Welfare; block wardens routed via UMS RMS & reception).",
    },
    {
      departmentName: "Girls Hostel & Women Safety Support (ICC / UMS RMS)",
      category: "HOSTEL_WARDEN",
      contactPerson: "Dr. Neeta Raj (Presiding Officer, ICC)",
      phone: "01824-520150",
      email: "icc@lpu.co.in",
      availability: "24×7 Block Reception Desk & UMS RMS · ICC / Nodal Officer (neeta.raj@lpu.co.in)",
      locationText: "Girls Hostel Zone (GH-1 to GH-6), LPU Campus",
      locationId: locationMap.get("Girls Hostels (GH-1 to GH-6)") ?? null,
      priorityOrder: 38,
      verificationNotes: "Source: lpu.in (Internal Complaints Committee & Residential Support).",
    },
    {
      departmentName: "Nodal Officer — Student Well-Being & Crisis Response",
      category: "GRIEVANCE_OFFICE",
      contactPerson: "Dr. Vishal Sharma",
      phone: "01824-520150",
      email: "dsr@lpu.co.in",
      availability: "Crisis Response & Grievance Redressal",
      locationText: "Division of Student Relationship (DSR), LPU Campus",
      locationId: locationMap.get("Academic Blocks & Central Library (Blocks 02, 03, 32+)") ?? null,
      priorityOrder: 45,
      verificationNotes: "Source: Official LPU Student Well-Being & Crisis Response listing (lpu.in).",
    },
    {
      departmentName: "LPU Main University Exchange & Support",
      category: "STUDENT_SUPPORT",
      contactPerson: null,
      phone: "01824-517000",
      email: "info@lpu.co.in",
      availability: "General Helpline (Alt: 01824-404404 · WhatsApp: +91-98525-69000)",
      locationText: "Jalandhar–Delhi G.T. Road, Phagwara, Punjab 144411",
      locationId: locationMap.get("Uni-Mall (Central Student Hub)") ?? null,
      priorityOrder: 50,
      verificationNotes: "Source: Official LPU contact page (lpu.in).",
    },
  ];

  for (const c of contactDefs) {
    const existing = await prisma.emergencyContact.findFirst({
      where: { departmentName: c.departmentName },
    });
    if (existing) {
      await prisma.emergencyContact.update({
        where: { id: existing.id },
        data: {
          ...c,
          verificationStatus: "VERIFIED",
          isDemoSample: false,
          verifiedById: superAdmin.id,
          verifiedAt: existing.verifiedAt ?? new Date(),
        },
      });
    } else {
      const created = await prisma.emergencyContact.create({
        data: {
          ...c,
          verificationStatus: "VERIFIED",
          isDemoSample: false,
          verifiedById: superAdmin.id,
          verifiedAt: new Date(),
        },
      });
      await prisma.contactVerificationRecord.create({
        data: {
          contactId: created.id,
          reviewerId: superAdmin.id,
          previousStatus: "NEW",
          newStatus: "VERIFIED",
          notes: c.verificationNotes,
        },
      });
    }
  }

  // 3. Verified Guidelines
  const guidelines = [
    {
      category: "MEDICAL",
      title: "Sudden Illness or Fainting",
      summary: "Clear first steps while reaching Uni Health Centre or 112.",
      steps: [
        "Check if the person is awake and breathing normally.",
        "Call 01824-501227 (Uni Health Centre), +91-97800-36453 (Ambulance), or 112 if symptoms are severe.",
        "Do not give food or water if the person is drowsy or unconscious.",
        "Ask a friend or guard to meet responders at your hostel or block entrance.",
      ],
      urgentAction: "Call 01824-501227 or 112 immediately for severe pain, breathing trouble, or fainting.",
      whenToCallOfficial: "Call Uni Health Centre (01824-501227) or 112 immediately.",
    },
    {
      category: "ACCIDENT",
      title: "Fall, Injury, or Campus Accident",
      summary: "Keep everyone safe and avoid worsening injuries.",
      steps: [
        "Move away from traffic or hazards if it is safe to do so.",
        "Avoid moving someone with a suspected head, neck, or back injury.",
        "Apply clean, gentle pressure if there is active bleeding.",
        "Tell responders your exact block, hostel, or nearest gate.",
      ],
      urgentAction: "Do not move anyone with suspected head or spine injury.",
      whenToCallOfficial: "Call 01824-501227 (Medical), 01824-444501 (Security), or 112.",
    },
    {
      category: "PERSONAL_SAFETY",
      title: "Feeling Unsafe at Night",
      summary: "Get to a bright, staffed place right away.",
      steps: [
        "Walk toward a lit hostel reception, security guard post, or Uni-Mall area.",
        "Call 01824-444501 (Security Control Room) or 112 and stay on the line.",
        "Share your building, hostel block, or nearest gate clearly.",
      ],
      urgentAction: "Go straight to the nearest staffed guard desk or hostel reception.",
      whenToCallOfficial: "Call Security Control Room (01824-444501) or 112 immediately.",
    },
    {
      category: "HARASSMENT",
      title: "Harassment, Ragging, or Misconduct",
      summary: "Prioritize safety first, then reach ICC, Anti-Ragging, or DSR.",
      steps: [
        "Move to a safe room or staffed office.",
        "Call 112 or Security Control Room (01824-444501) if you are in immediate danger.",
        "For ragging concerns call 98766-44331 or 1800-180-5522; for harassment contact ICC (icc@lpu.co.in) or Nodal Officer (01824-520150).",
        "Save screenshots, messages, dates, and witness names if safe.",
      ],
      urgentAction: "Call 112 or Security Control Room (01824-444501) first if you feel unsafe.",
      whenToCallOfficial: "Contact ICC (icc@lpu.co.in), Anti-Ragging (98766-44331), DSR (01824-520150), or 112.",
    },
    {
      category: "HOSTEL_SAFETY",
      title: "Hostel Smoke, Fire, or Electrical Hazard",
      summary: "Leave the area quickly and alert neighbors.",
      steps: [
        "Exit the room immediately and alert nearby residents.",
        "Use stairs only — never use elevators during smoke or fire.",
        "Alert your hostel reception desk or call Security Control Room (01824-444501).",
      ],
      urgentAction: "Evacuate immediately if you see smoke, sparks, or smell gas.",
      whenToCallOfficial: "Alert Hostel Reception, Security (01824-444501), or 112.",
    },
    {
      category: "OTHER",
      title: "Lost or Unsure Who to Call",
      summary: "Easy steps when you feel overwhelmed or lost.",
      steps: [
        "Look for the nearest building board, hostel block number, or guard post.",
        "Check Emergency Contacts or Campus Locations on this site.",
        "Call Security Control Room (01824-444501) or Main Helpline (01824-517000) anytime.",
      ],
      urgentAction: "Find the nearest lit guard desk or hostel reception.",
      whenToCallOfficial: "Call Security Control Room (01824-444501) or DSW (01824-444234).",
    },
  ];

  for (const g of guidelines) {
    const existing = await prisma.guideline.findFirst({
      where: { title: g.title },
    });
    if (existing) {
      await prisma.guideline.update({
        where: { id: existing.id },
        data: {
          category: g.category,
          summary: g.summary,
          stepsJson: JSON.stringify(g.steps),
          urgentAction: g.urgentAction,
          whenToCallOfficial: g.whenToCallOfficial,
          approvalStatus: "APPROVED",
          isOfficialPolicy: true,
          isDemoSample: false,
          approvedById: superAdmin.id,
          approvedAt: existing.approvedAt ?? new Date(),
        },
      });
    } else {
      await prisma.guideline.create({
        data: {
          category: g.category,
          title: g.title,
          summary: g.summary,
          stepsJson: JSON.stringify(g.steps),
          urgentAction: g.urgentAction,
          whenToCallOfficial: g.whenToCallOfficial,
          approvalStatus: "APPROVED",
          isOfficialPolicy: true,
          isDemoSample: false,
          approvedById: superAdmin.id,
          approvedAt: new Date(),
        },
      });
    }
  }

  console.log("Seeded all official LPU contacts, locations, and guidelines cleanly.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
