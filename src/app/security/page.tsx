import React from "react";
import Link from "next/link";
import { Shield, PhoneCall } from "lucide-react";
import { prisma } from "@/lib/db";
import { ContactCard } from "@/components/ContactCard";
import { FALLBACK_CONTACTS } from "@/lib/fallback-data";

export const dynamic = "force-dynamic";

export default async function SecurityPage() {
  let securityContacts = FALLBACK_CONTACTS.filter((c) =>
    [
      "CONTROL_ROOM",
      "CAMPUS_SECURITY",
      "HOSTEL_WARDEN",
      "STUDENT_SUPPORT",
      "GRIEVANCE_OFFICE",
      "OTHER",
    ].includes(c.category)
  );

  try {
    const dbContacts = await prisma.emergencyContact.findMany({
      where: {
        category: {
          in: [
            "CONTROL_ROOM",
            "CAMPUS_SECURITY",
            "HOSTEL_WARDEN",
            "STUDENT_SUPPORT",
            "GRIEVANCE_OFFICE",
            "OTHER",
          ],
        },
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
      securityContacts = dbContacts;
    }
  } catch {
    // Use fallback security contacts if DB is unreachable
  }

  return (
    <main className="mx-auto max-w-[1180px] space-y-10 px-4 py-10 sm:px-5">
      <section className="rounded-2xl bg-[var(--nav)] p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500 px-3 py-1 text-xs font-semibold">
              <Shield className="h-3.5 w-3.5" />
              Campus Safety
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Safety &amp; Security
            </h1>
            <p className="mt-2 text-sm text-[#E7E9F7] sm:text-base">
              Reach the LPU Security Control Room, hostel wardens, or student support desks.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a href="tel:01824444501" className="btn-pill btn-accent px-5 py-3 text-sm">
              <PhoneCall className="h-4 w-4" />
              Security Control (01824-444501)
            </a>
            <Link
              href="/report?category=SAFETY"
              className="btn-pill border border-white/25 bg-white/10 px-5 py-3 text-sm text-white hover:bg-white/20"
            >
              Report a Concern
            </Link>
          </div>
        </div>
      </section>

      <section className="app-card p-6">
        <h2 className="text-lg font-bold">If you feel unsafe right now</h2>
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-[var(--soft)] p-3.5">
            <strong>1. Move to light &amp; staff</strong>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Go to the nearest hostel reception, security booth, or open lobby.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--soft)] p-3.5">
            <strong>2. Call directly</strong>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Dial <strong>01824-444501</strong> (Security HQ) or <strong>112</strong>.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--soft)] p-3.5">
            <strong>3. Name a landmark</strong>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Check{" "}
              <Link href="/locations" className="font-semibold text-[var(--accent)] underline">
                Campus Locations
              </Link>{" "}
              to read your nearest block or gate.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="sec-contacts-heading">
        <h2 id="sec-contacts-heading" className="mb-4 text-xl font-bold">
          Security, Wardens &amp; Student Support
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {securityContacts.map((c) => (
            <ContactCard key={c.id} contact={c} />
          ))}
        </div>
      </section>
    </main>
  );
}
