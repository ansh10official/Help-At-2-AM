import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--soft)] pb-24 pt-10 md:pb-10">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-5">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="text-lg font-extrabold tracking-tight">
              Help at <span className="text-[var(--accent)]">2 A.M.</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
              Fast access to LPU campus emergency contacts, medical guidance, and incident
              reporting.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Support
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-sm">
              <li>
                <Link href="/contacts" className="hover:text-[var(--accent)]">
                  Emergency Contacts
                </Link>
              </li>
              <li>
                <Link href="/medical" className="hover:text-[var(--accent)]">
                  Medical Help
                </Link>
              </li>
              <li>
                <Link href="/security" className="hover:text-[var(--accent)]">
                  Safety &amp; Security
                </Link>
              </li>
              <li>
                <Link href="/report" className="hover:text-[var(--accent)]">
                  Report an Incident
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Campus Info
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-sm">
              <li>
                <Link href="/guidelines" className="hover:text-[var(--accent)]">
                  Emergency Guidelines
                </Link>
              </li>
              <li>
                <Link href="/locations" className="hover:text-[var(--accent)]">
                  Campus Locations
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--accent)]">
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Policies
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-sm">
              <li>
                <Link href="/privacy" className="hover:text-[var(--accent)]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--accent)]">
                  Terms &amp; Limitations
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5 text-xs text-[var(--muted)]">
          <p>
            This platform assists with campus information and reporting — for immediate
            emergencies in India, always dial <strong>112</strong>.
          </p>
          <p>Lovely Professional University (LPU) · Phagwara, Punjab</p>
        </div>
      </div>
    </footer>
  );
}
