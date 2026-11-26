"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  X,
  HeartPulse,
  Shield,
  FileWarning,
  PhoneCall,
  BookOpen,
  Compass,
  Home as HomeIcon,
  ArrowRight,
} from "lucide-react";
import { LocationSelector, type LocationOption } from "./LocationSelector";

const SEARCH_ROUTES: {
  pattern: RegExp;
  message: string;
  href: string;
  cta: string;
}[] = [
  {
    pattern: /med|sick|fever|faint|breath|pain|doctor|hospital|ambulance|bleed|injury|accident/i,
    message: "Medical help: Call Uni Health Centre (01824-501227) or 112 for urgent care.",
    href: "/medical",
    cta: "Open Medical Help",
  },
  {
    pattern: /unsafe|follow|stalk|security|guard|threat|danger|night|alone|scared/i,
    message: "Move to a lit, staffed space and call Security Control Room (01824-444501) or 112.",
    href: "/security",
    cta: "Open Safety & Security",
  },
  {
    pattern: /hostel|warden|room|lock|fire|smoke|electric|water/i,
    message: "View Hostel Warden contacts or report a hostel issue.",
    href: "/contacts?category=HOSTEL_WARDEN",
    cta: "Hostel Contacts",
  },
  {
    pattern: /harass|misconduct|bully|ragging|abuse|inappropriate/i,
    message: "You can submit a confidential incident report or contact Student Welfare.",
    href: "/report?category=HARASSMENT",
    cta: "Report Confidentially",
  },
  {
    pattern: /lost|where|map|building|gate|block|locate|location/i,
    message: "Find campus landmarks, blocks, and hostels in the Campus Directory.",
    href: "/locations",
    cta: "Browse Locations",
  },
];

const QUICK_CHIPS = [
  "Medical help",
  "I feel unsafe",
  "Hostel issue",
  "Lost on campus",
];

export function HomeClient({ locations }: { locations: LocationOption[] }) {
  const [query, setQuery] = useState("");

  const activeRoute = query.trim()
    ? SEARCH_ROUTES.find((r) => r.pattern.test(query))
    : undefined;

  return (
    <div>
      {/* Calm, focused Hero */}
      <section className="hero-gradient-1 text-white">
        <div className="mx-auto max-w-[1180px] px-4 pb-20 pt-12 sm:px-6 md:pb-24 md:pt-16">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
              Help at <span className="text-[var(--accent)]">2 A.M.</span>
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#E7E9F7] sm:text-xl">
              Find verified LPU emergency contacts, medical support, and simple incident
              reporting — fast and calm, even late at night.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/contacts" className="btn-pill btn-accent px-6 py-3 text-sm shadow-lg">
                <PhoneCall className="h-4 w-4" />
                Emergency Contacts
              </Link>
              <Link
                href="/report"
                className="btn-pill border border-white/30 bg-white/10 px-6 py-3 text-sm text-white hover:border-[var(--accent)] hover:bg-white/15"
              >
                <FileWarning className="h-4 w-4" />
                Report an Incident
              </Link>
            </div>

            <p className="mt-5 text-xs text-[#C9CEE6]">
              For immediate danger in India, dial <strong className="text-white">112</strong>{" "}
              or LPU Security Control Room (<strong className="text-white">01824-444501</strong>).
            </p>
          </div>
        </div>
      </section>

      {/* Floating Search Bar */}
      <div className="relative z-10 mx-auto -mt-10 max-w-[700px] px-4">
        <div className="relative flex items-center">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-5 h-5 w-5 text-[var(--muted)]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tell us briefly what you need..."
            aria-label="Describe what help you need"
            className="h-[60px] w-full rounded-full border-2 border-transparent bg-[var(--surface)] pl-13 pr-24 text-sm text-[var(--text)] shadow-2xl focus:border-[var(--accent)] focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-20 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--soft)] text-[var(--muted)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <Link
            href={activeRoute ? activeRoute.href : `/contacts?q=${encodeURIComponent(query)}`}
            className="btn-pill btn-accent absolute right-2 h-[44px] px-5 text-sm"
          >
            Go
          </Link>
        </div>

        <div className="mt-3.5 flex flex-wrap justify-center gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setQuery(chip)}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--text)]"
            >
              {chip}
            </button>
          ))}
        </div>

        {activeRoute && (
          <div
            role="status"
            className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-4 py-3 text-sm"
          >
            <p className="font-medium text-[var(--text)]">{activeRoute.message}</p>
            <Link href={activeRoute.href} className="btn-pill btn-accent px-4 py-2 text-xs">
              {activeRoute.cta}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-[1180px] space-y-12 px-4 pt-12 sm:px-5">
        {/* 4 Clear Primary Actions */}
        <section aria-labelledby="how-help-heading">
          <h2 id="how-help-heading" className="mb-5 text-2xl font-bold tracking-tight">
            How can we help?
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Medical Help",
                desc: "Uni Health Centre (24×7), pharmacy, and quick medical steps.",
                href: "/medical",
                Icon: HeartPulse,
                iconClass: "bg-[var(--accent-soft)] text-[var(--accent)]",
              },
              {
                title: "Safety & Security",
                desc: "Security Control Room, campus safety tips, and support desks.",
                href: "/security",
                Icon: Shield,
                iconClass: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
              },
              {
                title: "Emergency Contacts",
                desc: "Call or copy verified LPU numbers and 112 in one tap.",
                href: "/contacts",
                Icon: PhoneCall,
                iconClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
              },
              {
                title: "Report an Incident",
                desc: "Log a medical, hostel, or safety concern in under a minute.",
                href: "/report",
                Icon: FileWarning,
                iconClass: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
              },
            ].map(({ title, desc, href, Icon, iconClass }) => (
              <Link
                key={title}
                href={href}
                className="app-card group flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
              >
                <div>
                  <div
                    className={`mb-3 flex h-11 w-11 items-center justify-center rounded-full ${iconClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)]">
                  <span>Open</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>

          {/* Secondary Quick Links */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/contacts?category=HOSTEL_WARDEN"
              className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
            >
              <HomeIcon className="h-3.5 w-3.5 text-amber-500" />
              Hostel Wardens
            </Link>
            <Link
              href="/guidelines"
              className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
            >
              <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
              Emergency Guidelines
            </Link>
            <Link
              href="/locations"
              className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
            >
              <Compass className="h-3.5 w-3.5 text-emerald-500" />
              Campus Locations
            </Link>
          </div>
        </section>

        {/* Simple Location Selector */}
        <LocationSelector locations={locations} />

        {/* Urgent Call Banner */}
        <section
          aria-label="Direct emergency call"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[var(--nav)] p-6 text-white"
        >
          <div>
            <h2 className="text-lg font-bold">Need urgent help right now?</h2>
            <p className="mt-0.5 text-sm text-[#C9CEE6]">
              Call Uni Health Centre (01824-501227), Security Control (01824-444501), or 112.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a href="tel:112" className="btn-pill btn-accent px-5 py-2.5 text-sm">
              <PhoneCall className="h-4 w-4" />
              Call 112
            </a>
            <a
              href="tel:01824501227"
              className="btn-pill border border-white/25 bg-white/10 px-5 py-2.5 text-sm text-white hover:bg-white/20"
            >
              Call Uni Health Centre
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
