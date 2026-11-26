import React from "react";
import Link from "next/link";
import { HeartPulse, PhoneCall, ClipboardList } from "lucide-react";
import { prisma } from "@/lib/db";
import { ContactCard } from "@/components/ContactCard";
import { FALLBACK_CONTACTS } from "@/lib/fallback-data";

export const dynamic = "force-dynamic";

export default async function MedicalHelpPage() {
  let medicalContacts = FALLBACK_CONTACTS.filter((c) =>
    ["MEDICAL_CENTRE", "AMBULANCE", "OTHER"].includes(c.category)
  );

  try {
    const dbContacts = await prisma.emergencyContact.findMany({
      where: {
        category: { in: ["MEDICAL_CENTRE", "AMBULANCE", "OTHER"] },
      },
      include: {
        location: {
          select: {
            id: true,
            name: true,
            areaName: true,
            mapUrl: true,
            verificationStatus: true,
          },
        },
      },
      orderBy: [{ priorityOrder: "asc" }],
    });
    if (dbContacts.length > 0) {
      medicalContacts = dbContacts;
    }
  } catch {
    // Use fallback medical contacts if DB is unreachable
  }

  return (
    <main className="mx-auto max-w-[1180px] space-y-10 px-4 py-10 sm:px-5">
      <section className="rounded-2xl bg-[var(--nav)] p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold">
              <HeartPulse className="h-3.5 w-3.5" />
              24×7 Medical Support
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Medical Help
            </h1>
            <p className="mt-2 text-sm text-[#E7E9F7] sm:text-base">
              Reach LPU&apos;s Uni Health Centre (Block 03) or national emergency services
              immediately.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a href="tel:01824501227" className="btn-pill btn-accent px-5 py-3 text-sm">
              <PhoneCall className="h-4 w-4" />
              Call Uni Health Centre (01824-501227)
            </a>
            <a
              href="tel:112"
              className="btn-pill border border-white/25 bg-white/10 px-5 py-3 text-sm text-white hover:bg-white/20"
            >
              Call 112
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="med-contacts-heading">
        <h2 id="med-contacts-heading" className="mb-4 text-xl font-bold">
          Medical Contacts
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {medicalContacts.map((c) => (
            <ContactCard key={c.id} contact={c} />
          ))}
        </div>
      </section>

      <section className="app-card p-6" aria-labelledby="med-info-share">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-[var(--accent)]" />
          <h2 id="med-info-share" className="text-lg font-bold">
            What to tell the medical desk
          </h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {
              title: "1. Your exact spot",
              detail: "Hostel block or building name, floor, room, and nearest gate.",
            },
            {
              title: "2. Main symptoms",
              detail: "Is the person conscious, breathing normally, or bleeding?",
            },
            {
              title: "3. Meet at the entrance",
              detail: "Ask a friend or guard to guide responders from the gate.",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-xl bg-[var(--soft)] p-4">
              <h3 className="text-sm font-bold">{item.title}</h3>
              <p className="mt-1 text-xs text-[var(--muted)]">{item.detail}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-3 text-xs">
          <Link href="/guidelines?category=MEDICAL" className="font-semibold text-[var(--accent)] hover:underline">
            Read medical guidelines →
          </Link>
          <Link href="/report?category=MEDICAL" className="font-semibold text-[var(--accent)] hover:underline">
            Log a medical report →
          </Link>
        </div>
      </section>
    </main>
  );
}
