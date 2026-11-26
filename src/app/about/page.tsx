import React from "react";
import Link from "next/link";
import { ShieldCheck, PhoneCall, FileWarning } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-[920px] space-y-8 px-4 py-10 sm:px-5">
      <section className="rounded-2xl bg-[var(--nav)] p-6 text-white sm:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          About Help at <span className="text-[var(--accent)]">2 A.M.</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E7E9F7] sm:text-base">
          Help at 2 A.M. brings Lovely Professional University (LPU) emergency contacts,
          medical support, campus locations, and incident reporting together in one calm,
          mobile-friendly place.
        </p>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <div className="app-card p-6">
          <h2 className="text-lg font-bold">Why it exists</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Late at night, finding the right helpline or explaining where you are on a large
            campus should never require searching old messages or complicated portals. Help at
            2 A.M. keeps essential phone numbers, location helpers, and simple checklists one
            tap away.
          </p>
        </div>

        <div className="app-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            Verified &amp; Transparent
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Every contact and campus location shows whether it has been verified by campus
            administrators. Help at 2 A.M. complements existing university security, medical,
            and hostel support — for immediate emergencies in India, always call{" "}
            <strong>112</strong>.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/contacts" className="btn-pill btn-accent px-5 py-2.5 text-sm">
          <PhoneCall className="h-4 w-4" />
          Browse Emergency Contacts
        </Link>
        <Link
          href="/report"
          className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
        >
          <FileWarning className="h-4 w-4" />
          Report an Incident
        </Link>
      </div>
    </main>
  );
}
