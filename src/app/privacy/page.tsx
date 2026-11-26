import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[860px] space-y-6 px-4 py-10 sm:px-5">
      <div className="app-card space-y-5 p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
          <Lock className="h-3.5 w-3.5" />
          Privacy &amp; Data Protection
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">Privacy Policy</h1>

        <section className="space-y-2 text-sm leading-relaxed text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--text)]">1. Data Minimization</h2>
          <p>
            Help at 2 A.M. collects only the information needed to operate account
            authentication, campus incident reporting, and administrative review. Emergency
            contacts, medical awareness info, and safety guidelines require no account or
            personal data.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--text)]">2. Location Information</h2>
          <p>
            We do not silently collect or track your GPS location. Campus location fields on
            the homepage and report form are entered manually by you. The optional device
            coordinate button runs only when explicitly clicked and permitted by your browser.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--text)]">3. Sensitive Report Access</h2>
          <p>
            Submitted incident reports and attachments are visible only to the authenticated
            submitter and authorized platform administrators. Administrative access to
            sensitive reports is recorded in the audit log.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--text)]">
            4. Retention &amp; Account Deletion Requests
          </h2>
          <p>
            Registered users can request account deletion anytime from{" "}
            <Link href="/dashboard/profile" className="font-semibold text-[var(--accent)] underline">
              Profile &amp; Settings
            </Link>
            . Safety and audit records may be retained or anonymized as required by university
            governance once deployed institutionally.
          </p>
        </section>
      </div>
    </main>
  );
}
