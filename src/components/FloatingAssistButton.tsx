"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LifeBuoy, PhoneCall, HeartPulse, Shield, FileWarning, X } from "lucide-react";

export function FloatingAssistButton() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-20 left-4 z-30 md:bottom-6 md:left-6">
      {open && (
        <div
          role="dialog"
          aria-label="Quick help options"
          className="app-card mb-3 w-72 p-4 shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-bold">Quick Help</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close quick help"
              className="rounded-full p-1 text-[var(--muted)] hover:bg-[var(--soft)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <a href="tel:112" className="btn-pill btn-accent w-full py-2 text-xs">
              <PhoneCall className="h-3.5 w-3.5" />
              Call 112 (Emergency)
            </a>
            <a
              href="tel:01824501227"
              className="btn-pill border border-[var(--border)] bg-[var(--soft)] py-2 text-xs font-semibold hover:border-[var(--accent)]"
            >
              <HeartPulse className="h-3.5 w-3.5 text-[var(--accent)]" />
              Uni Health (01824-501227)
            </a>
            <a
              href="tel:01824444501"
              className="btn-pill border border-[var(--border)] bg-[var(--soft)] py-2 text-xs font-semibold hover:border-[var(--accent)]"
            >
              <Shield className="h-3.5 w-3.5 text-blue-500" />
              Security HQ (01824-444501)
            </a>
            <Link
              href="/report"
              onClick={() => setOpen(false)}
              className="btn-pill border border-[var(--border)] bg-[var(--soft)] py-2 text-xs font-semibold hover:border-[var(--accent)]"
            >
              <FileWarning className="h-3.5 w-3.5 text-amber-500" />
              Report an Incident
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Toggle quick help"
        className="btn-pill btn-accent px-4 py-3 text-sm shadow-lg"
      >
        <LifeBuoy className="h-4 w-4" />
        <span className="hidden sm:inline">Quick Help</span>
        <span className="sm:hidden">Help</span>
      </button>
    </div>
  );
}
