"use client";

import React, { useMemo, useState } from "react";
import { Search, ShieldCheck, AlertTriangle } from "lucide-react";
import { ContactCard, type ContactRecord } from "./ContactCard";
import { CONTACT_CATEGORIES } from "@/lib/constants";

export function ContactsDirectoryClient({
  initialContacts,
  initialCategory = "ALL",
  initialQuery = "",
}: {
  initialContacts: ContactRecord[];
  initialCategory?: string;
  initialQuery?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialContacts.filter((c) => {
      if (category !== "ALL" && c.category !== category) return false;
      if (verifiedOnly && c.verificationStatus !== "VERIFIED") return false;
      if (!q) return true;
      return (
        c.departmentName.toLowerCase().includes(q) ||
        (c.locationText?.toLowerCase().includes(q) ?? false) ||
        (c.contactPerson?.toLowerCase().includes(q) ?? false) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [initialContacts, category, query, verifiedOnly]);

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="app-card p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search department, hostel warden, control room, or location..."
              aria-label="Search emergency contacts"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-sm"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--soft)] px-3.5 py-2.5 text-sm font-medium">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>Verified contacts only</span>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory("ALL")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              category === "ALL"
                ? "bg-[var(--accent)] text-white"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--accent)]"
            }`}
          >
            All Categories
          </button>
          {CONTACT_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategory(cat.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === cat.value
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--accent)]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="app-card p-10 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-amber-500" />
          <h3 className="mt-3 text-lg font-bold">No matching contacts</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Try clearing your filter or unchecking &ldquo;Verified contacts only&rdquo; to see
            records awaiting administrative verification.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((contact) => (
            <ContactCard key={contact.id} contact={contact} />
          ))}
        </div>
      )}
    </div>
  );
}
