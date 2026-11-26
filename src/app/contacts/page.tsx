import React from "react";
import { PhoneCall } from "lucide-react";
import { prisma } from "@/lib/db";
import { ContactsDirectoryClient } from "@/components/ContactsDirectoryClient";

export const dynamic = "force-dynamic";

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const contacts = await prisma.emergencyContact.findMany({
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
    orderBy: [{ priorityOrder: "asc" }, { departmentName: "asc" }],
  });

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-10 sm:px-5">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Emergency Contacts
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            Tap any verified number below to call directly or copy it to your clipboard.
          </p>
        </div>
        <a href="tel:112" className="btn-pill btn-accent px-5 py-3 text-sm">
          <PhoneCall className="h-4 w-4" />
          Call 112 (Emergency)
        </a>
      </div>

      <ContactsDirectoryClient
        initialContacts={contacts}
        initialCategory={sp.category || "ALL"}
        initialQuery={sp.q || ""}
      />
    </main>
  );
}
