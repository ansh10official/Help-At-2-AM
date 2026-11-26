import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Help at 2 A.M. production database...");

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
      verificationNotes: "Initial system administrator account.",
    },
  });

  // Cleanly re-seed locations and contacts when empty
  const existingLocations = await prisma.location.count();
  let locMainGate, locHospital, locBoysHostel, locGirlsHostel, locUniMall, locAcademic;

  if (existingLocations === 0) {
    locMainGate = await prisma.location.create({
      data: {
        name: "Main Gate (Gate 1 & Gate 2)",
        type: "LANDMARK",
        areaName: "Campus Highway Entry",
        buildingCode: "Gate-1 / Gate-2",
        description:
          "Primary LPU campus entry gates along Jalandhar–Delhi G.T. Road, Phagwara (144411).",
        nearbyLandmarks: "Main security reception, campus shuttle stop",
        verificationStatus: "VERIFIED",
        verificationNotes: "Publicly listed LPU campus entry.",
        verifiedById: superAdmin.id,
        verifiedAt: new Date(),
      },
    });

    locHospital = await prisma.location.create({
      data: {
        name: "Uni Health Centre / Uni Hospital (Block 03)",
        type: "BUILDING",
        areaName: "Central Campus",
        buildingCode: "Block 03",
        description:
          "24×7 university medical centre with emergency care, indoor wards, pathology lab, and pharmacy.",
        nearbyLandmarks: "Central academic promenade",
        verificationStatus: "VERIFIED",
        verificationNotes: "Publicly listed on lpu.in (Block 03).",
        verifiedById: superAdmin.id,
        verifiedAt: new Date(),
      },
    });

    locUniMall = await prisma.location.create({
      data: {
        name: "Uni-Mall (Central Student Hub)",
        type: "LANDMARK",
        areaName: "Central Campus",
        buildingCode: "Uni-Mall",
        description:
          "Multi-story campus commercial complex and well-known central meeting landmark.",
        nearbyLandmarks: "Food courts, grocery stores, central campus plaza",
        verificationStatus: "VERIFIED",
        verificationNotes: "Publicly listed LPU landmark.",
        verifiedById: superAdmin.id,
        verifiedAt: new Date(),
      },
    });

    locBoysHostel = await prisma.location.create({
      data: {
        name: "Boys Hostels (BH-1 to BH-6 & Apartments)",
        type: "HOSTEL",
        areaName: "Boys Hostel Zone",
        buildingCode: "BH Blocks",
        description:
          "Residential boys hostel blocks with reception desks, mess halls, and night guard posts.",
        nearbyLandmarks: "Hostel mess complexes, security posts",
        verificationStatus: "VERIFIED",
        verificationNotes: "Publicly listed LPU residential zone.",
        verifiedById: superAdmin.id,
        verifiedAt: new Date(),
      },
    });

    locGirlsHostel = await prisma.location.create({
      data: {
        name: "Girls Hostels (GH-1 to GH-6)",
        type: "HOSTEL",
        areaName: "Girls Hostel Zone",
        buildingCode: "GH Blocks",
        description:
          "Residential girls hostel blocks with dedicated reception desks and warden offices.",
        nearbyLandmarks: "Girls hostel reception, residential park",
        verificationStatus: "VERIFIED",
        verificationNotes: "Publicly listed LPU residential zone.",
        verifiedById: superAdmin.id,
        verifiedAt: new Date(),
      },
    });

    locAcademic = await prisma.location.create({
      data: {
        name: "Academic Blocks & Central Library (Blocks 02, 03, 32+)",
        type: "AREA",
        areaName: "Central Academic Area",
        buildingCode: "Blocks 02–34",
        description:
          "Main academic lecture theatres, departmental offices, laboratories, and library plaza.",
        nearbyLandmarks: "Central Library, Uni-Mall",
        verificationStatus: "VERIFIED",
        verificationNotes: "Publicly listed LPU academic zone.",
        verifiedById: superAdmin.id,
        verifiedAt: new Date(),
      },
    });
  } else {
    const first = await prisma.location.findFirst();
    locMainGate = first!;
    locHospital = first!;
    locUniMall = first!;
    locBoysHostel = first!;
    locGirlsHostel = first!;
    locAcademic = first!;
  }

  const existingContacts = await prisma.emergencyContact.count();
  if (existingContacts === 0) {
    const verifiedContacts = [
      {
        departmentName: "National Emergency Services (India — 112)",
        category: "OTHER",
        phone: "112",
        availability: "24×7 Police, Fire & Ambulance",
        locationText: "India National Emergency Helpline",
        locationId: null,
        priorityOrder: 1,
        verificationNotes: "Official national emergency helpline.",
      },
      {
        departmentName: "LPU Uni Health Centre — 24×7 Emergency",
        category: "MEDICAL_CENTRE",
        phone: "01824-501227",
        availability: "24×7 Emergency Medical Helpline (Also: +91-97800-36453)",
        locationText: "Block 03, LPU Campus, Phagwara",
        locationId: locHospital.id,
        priorityOrder: 10,
        verificationNotes: "Publicly published on lpu.in (Uni Health Centre).",
      },
      {
        departmentName: "Uni Hospital Medical Helpline & Reception",
        category: "MEDICAL_CENTRE",
        phone: "01824-444079",
        availability: "24×7 Medical Desk (Mobile: +91-75081-82840 / +91-98784-26880)",
        locationText: "Block 03, Uni Health Centre, LPU",
        locationId: locHospital.id,
        priorityOrder: 15,
        verificationNotes: "Publicly published Uni Hospital contact.",
      },
      {
        departmentName: "Uni Hospital 24×7 Medical Store (Chemist)",
        category: "MEDICAL_CENTRE",
        phone: "01824-444068",
        availability: "24×7 Pharmacy",
        locationText: "Block 03, Uni Health Centre, LPU",
        locationId: locHospital.id,
        priorityOrder: 18,
        verificationNotes: "Publicly published Uni Hospital pharmacy line.",
      },
      {
        departmentName: "LPU Security Control Room HQ",
        category: "CONTROL_ROOM",
        phone: "01824-444501",
        availability: "24×7 Campus Security Control",
        locationText: "Main Gate & Security HQ, LPU Campus",
        locationId: locMainGate.id,
        priorityOrder: 20,
        verificationNotes: "Publicly published LPU Security Control Room number.",
      },
      {
        departmentName: "LPU CCTV & Campus Surveillance Room",
        category: "CAMPUS_SECURITY",
        phone: "01824-444549",
        availability: "Campus Security Monitoring",
        locationText: "Security Operations, LPU Campus",
        locationId: locMainGate.id,
        priorityOrder: 25,
        verificationNotes: "Publicly published on lpu.in.",
      },
      {
        departmentName: "Division of Student Welfare (DSW)",
        category: "STUDENT_SUPPORT",
        phone: "01824-444234",
        availability: "University Working Hours (Alt: 01824-444500)",
        locationText: "Student Welfare Office, LPU Campus",
        locationId: locAcademic.id,
        priorityOrder: 30,
        verificationNotes: "Publicly published on lpu.in.",
      },
      {
        departmentName: "LPU Main University Exchange",
        category: "STUDENT_SUPPORT",
        phone: "01824-517000",
        email: "info@lpu.co.in",
        availability: "General University Helpline (Alt: 01824-404404)",
        locationText: "Jalandhar–Delhi G.T. Road, Phagwara, Punjab 144411",
        locationId: locUniMall.id,
        priorityOrder: 40,
        verificationNotes: "Publicly published on lpu.in.",
      },
      {
        departmentName: "Student Grievance / Nodal Officer",
        category: "GRIEVANCE_OFFICE",
        phone: "01824-520150",
        email: "dsr@lpu.co.in",
        availability: "University Working Hours / UMS RMS",
        locationText: "Grievance Redressal Office, LPU Campus",
        locationId: locAcademic.id,
        priorityOrder: 50,
        verificationNotes: "Publicly listed grievance nodal officer contact.",
      },
    ];

    for (const c of verifiedContacts) {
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

    // Contacts where direct public mobile numbers are block-specific or via UMS RMS
    const awaitingContacts = [
      {
        departmentName: "Campus Ambulance Direct Dispatch",
        category: "AMBULANCE",
        availability: "Call Uni Health Centre (01824-501227) for campus ambulance",
        locationText: "Block 03, Uni Health Centre, LPU",
        locationId: locHospital.id,
        priorityOrder: 19,
        verificationNotes:
          "Dedicated direct ambulance extension awaiting admin confirmation; call 01824-501227 or 112.",
      },
      {
        departmentName: "Boys Hostel Duty Warden (Block-Specific)",
        category: "HOSTEL_WARDEN",
        availability: "Via Hostel Reception Desk / UMS RMS",
        locationText: "Boys Hostel Residential Zone (BH-1 to BH-6)",
        locationId: locBoysHostel.id,
        priorityOrder: 60,
        verificationNotes:
          "Direct warden phone numbers vary by block — awaiting admin entry per block.",
      },
      {
        departmentName: "Girls Hostel Duty Warden (Block-Specific)",
        category: "HOSTEL_WARDEN",
        availability: "Via Hostel Reception Desk / UMS RMS",
        locationText: "Girls Hostel Residential Zone (GH-1 to GH-6)",
        locationId: locGirlsHostel.id,
        priorityOrder: 65,
        verificationNotes:
          "Direct warden phone numbers vary by block — awaiting admin entry per block.",
      },
    ];

    for (const c of awaitingContacts) {
      await prisma.emergencyContact.create({
        data: {
          ...c,
          verificationStatus: "AWAITING_VERIFICATION",
          isDemoSample: false,
        },
      });
    }
  }

  const existingGuidelines = await prisma.guideline.count();
  if (existingGuidelines === 0) {
    const guidelines = [
      {
        category: "MEDICAL",
        title: "Sudden Illness or Fainting",
        summary: "Clear first steps while reaching Uni Health Centre or 112.",
        steps: [
          "Check if the person is awake and breathing normally.",
          "Call 01824-501227 (Uni Health Centre) or 112 if symptoms are severe.",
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
        title: "Harassment or Misconduct",
        summary: "Prioritize safety first, then report when ready.",
        steps: [
          "Move to a safe room or staffed office.",
          "Call 112 or Security Control Room (01824-444501) if you are in immediate danger.",
          "Save screenshots, messages, dates, and witness names if safe.",
          "Submit a confidential report or contact Grievance Redressal (01824-520150).",
        ],
        urgentAction: "Call 112 or Security Control Room first if you feel unsafe.",
        whenToCallOfficial: "Contact Student Welfare, Grievance Redressal (dsr@lpu.co.in), or 112.",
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
          "Call Security Control Room (01824-444501) or 112 if urgent.",
        ],
        urgentAction: "Find the nearest lit guard desk or hostel reception.",
        whenToCallOfficial: "Call Security Control Room (01824-444501) or DSW (01824-444234).",
      },
    ];

    for (const g of guidelines) {
      await prisma.guideline.create({
        data: {
          category: g.category,
          title: g.title,
          summary: g.summary,
          stepsJson: JSON.stringify(g.steps),
          urgentAction: g.urgentAction,
          whenToCallOfficial: g.whenToCallOfficial,
          approvalStatus: "APPROVED",
          isOfficialPolicy: false,
          isDemoSample: false,
          approvedById: superAdmin.id,
          approvedAt: new Date(),
        },
      });
    }
  }

  console.log("Production seed completed cleanly.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
