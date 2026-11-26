"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  PhoneCall,
  Navigation,
  FileWarning,
} from "lucide-react";
import { LOCATION_TYPES } from "@/lib/constants";

export interface DirectoryLocation {
  id: string;
  name: string;
  type: string;
  areaName: string;
  buildingCode: string | null;
  description: string | null;
  nearbyLandmarks: string | null;
  mapUrl: string | null;
  verificationStatus: string;
  isDemoSample: boolean;
  contacts: {
    id: string;
    departmentName: string;
    category: string;
    phone: string | null;
    verificationStatus: string;
  }[];
}

export function LocationsClient({
  locations,
  initialQuery = "",
}: {
  locations: DirectoryLocation[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [areaFilter, setAreaFilter] = useState("ALL");

  const areas = useMemo(() => {
    return Array.from(new Set(locations.map((l) => l.areaName)));
  }, [locations]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return locations.filter((l) => {
      if (typeFilter !== "ALL" && l.type !== typeFilter) return false;
      if (areaFilter !== "ALL" && l.areaName !== areaFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.areaName.toLowerCase().includes(q) ||
        (l.buildingCode?.toLowerCase().includes(q) ?? false) ||
        (l.nearbyLandmarks?.toLowerCase().includes(q) ?? false) ||
        (l.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [locations, query, typeFilter, areaFilter]);

  return (
    <div className="space-y-6">
      <div className="app-card p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search buildings, hostels, landmarks, or block codes..."
              aria-label="Search campus locations"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-sm"
            />
          </div>

          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            aria-label="Filter by campus area"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          >
            <option value="ALL">All Campus Areas</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTypeFilter("ALL")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              typeFilter === "ALL"
                ? "bg-[var(--accent)] text-white"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--accent)]"
            }`}
          >
            All Types
          </button>
          {LOCATION_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTypeFilter(t.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                typeFilter === t.value
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--accent)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="app-card p-10 text-center">
          <MapPin className="mx-auto h-8 w-8 text-[var(--muted)]" />
          <h3 className="mt-3 text-lg font-bold">No matching campus locations</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Try clearing search filters. Administrators can add verified LPU blocks and hostels
            from the admin portal.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((loc) => (
            <article key={loc.id} className="app-card flex flex-col justify-between p-5">
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                    {loc.type} · {loc.areaName}
                  </span>
                  {loc.verificationStatus === "VERIFIED" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ok-soft)] px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified Location
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-soft)] px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Awaiting verification
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-bold">{loc.name}</h2>
                {loc.buildingCode && (
                  <p className="mt-0.5 text-xs font-semibold text-[var(--muted)]">
                    Code: {loc.buildingCode}
                  </p>
                )}
                {loc.description && (
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {loc.description}
                  </p>
                )}
                {loc.nearbyLandmarks && (
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    <strong className="text-[var(--text)]">Nearby landmarks: </strong>
                    {loc.nearbyLandmarks}
                  </p>
                )}

                {loc.contacts.length > 0 && (
                  <div className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3">
                    <div className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                      Associated Support Contacts
                    </div>
                    {loc.contacts.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--soft)] px-3 py-2 text-xs"
                      >
                        <span className="font-semibold">{c.departmentName}</span>
                        <span className="text-[var(--muted)]">
                          {c.phone && c.verificationStatus === "VERIFIED"
                            ? c.phone
                            : "Awaiting verification"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
                <Link
                  href={`/report?campusArea=${encodeURIComponent(loc.areaName)}&building=${encodeURIComponent(loc.name)}`}
                  className="btn-pill btn-accent px-4 py-2 text-xs"
                >
                  <FileWarning className="h-3.5 w-3.5" />
                  Report at this Location
                </Link>
                {loc.mapUrl && loc.verificationStatus === "VERIFIED" ? (
                  <a
                    href={loc.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Official Map Link
                  </a>
                ) : (
                  <Link
                    href="/contacts"
                    className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    Contacts
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
