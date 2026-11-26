"use client";

import React from "react";
import Link from "next/link";
import {
  PhoneCall,
  Copy,
  MapPin,
  Clock,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Navigation,
} from "lucide-react";
import { useToast } from "./ToastProvider";

export interface ContactRecord {
  id: string;
  departmentName: string;
  category: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  availability: string | null;
  locationText: string | null;
  verificationStatus: string;
  verificationNotes: string | null;
  isDemoSample: boolean;
  verifiedAt?: string | Date | null;
  location?: {
    id: string;
    name: string;
    areaName: string;
    mapUrl: string | null;
    verificationStatus: string;
  } | null;
}

export function ContactCard({ contact }: { contact: ContactRecord }) {
  const { showToast } = useToast();
  const isVerified = contact.verificationStatus === "VERIFIED";

  async function copyContact() {
    const parts = [
      contact.departmentName,
      contact.phone ? `Phone: ${contact.phone}` : "Contact information awaiting verification.",
      contact.email ? `Email: ${contact.email}` : null,
      contact.locationText || contact.location?.name || null,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(parts.join(" | "));
      showToast("Copied", contact.departmentName, "success");
    } catch {
      showToast("Copy failed", "Please copy the number manually.", "error");
    }
  }

  return (
    <article className="app-card flex flex-col justify-between p-5 transition-colors hover:border-[var(--accent)]">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[var(--soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
            {contact.category.replace(/_/g, " ")}
          </span>
          {isVerified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ok-soft)] px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-soft)] px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
              <AlertTriangle className="h-3.5 w-3.5" />
              Awaiting verification
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold leading-snug text-[var(--text)]">
          {contact.departmentName}
        </h3>

        <dl className="mt-3 space-y-2 text-sm text-[var(--muted)]">
          <div className="flex items-start gap-2">
            <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            <dd className="font-semibold text-[var(--text)]">
              {contact.phone ? (
                contact.phone
              ) : (
                <span className="font-normal text-[var(--muted)]">
                  Contact information awaiting verification.
                </span>
              )}
            </dd>
          </div>

          {contact.availability && (
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" />
              <dd>{contact.availability}</dd>
            </div>
          )}

          {contact.email && (
            <div className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0" />
              <dd className="break-all">{contact.email}</dd>
            </div>
          )}

          {(contact.locationText || contact.location?.name) && (
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <dd>{contact.locationText || contact.location?.name}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
        {contact.phone ? (
          <a
            href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}
            className="btn-pill btn-accent flex-1 px-4 py-2.5 text-xs"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Call
          </a>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="btn-pill flex-1 cursor-not-allowed border border-[var(--border)] bg-[var(--soft)] px-4 py-2.5 text-xs text-[var(--muted)]"
          >
            Unverified
          </button>
        )}

        <button
          type="button"
          onClick={copyContact}
          className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs font-semibold hover:border-[var(--accent)]"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy
        </button>

        {contact.location &&
          contact.location.verificationStatus === "VERIFIED" &&
          contact.location.mapUrl && (
            <a
              href={contact.location.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs font-semibold hover:border-[var(--accent)]"
            >
              <Navigation className="h-3.5 w-3.5" />
              Map
            </a>
          )}

        {contact.location && !contact.location.mapUrl && (
          <Link
            href={`/locations?q=${encodeURIComponent(contact.location.name)}`}
            className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs font-semibold hover:border-[var(--accent)]"
          >
            <MapPin className="h-3.5 w-3.5" />
            Location
          </Link>
        )}
      </div>
    </article>
  );
}
