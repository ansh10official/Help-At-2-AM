import React from "react";
import { AlertTriangle } from "lucide-react";

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-[860px] space-y-6 px-4 py-10 sm:px-5">
      <div className="app-card space-y-5 p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--amber-soft)] px-3 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200">
          <AlertTriangle className="h-3.5 w-3.5" />
          Terms &amp; Safety Limitations
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Terms of Use &amp; Safety Limitations
        </h1>

        <section className="space-y-2 text-sm leading-relaxed text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--text)]">1. Not an Automated Dispatch Service</h2>
          <p>
            Unless integrated with university dispatch systems, submitting an incident report on
            this website records your report for administrative review and does not
            automatically notify security guards, ambulances, or medical staff. In an
            emergency, call <strong>112</strong>, Uni Health Centre (<strong>01824-501227</strong>),
            or LPU Security Control (<strong>01824-444501</strong>) directly.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--text)]">2. Verification Labels</h2>
          <p>
            Contacts, locations, and guidelines clearly display their verification status.
            Contact details are sourced from official university publications and updated by
            authorized administrators.
          </p>
        </section>
      </div>
    </main>
  );
}
