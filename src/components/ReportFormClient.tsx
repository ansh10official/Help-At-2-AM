"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileWarning,
  CheckCircle2,
  Paperclip,
  PhoneCall,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Lock,
} from "lucide-react";
import { REPORT_CATEGORIES } from "@/lib/constants";
import { useToast } from "./ToastProvider";

interface ReportConfirmation {
  id: string;
  referenceCode: string;
  status: string;
  isAnonymous: boolean;
}

export function ReportFormClient({
  isAuthenticated,
  userEmail,
  userPhone,
  anonymousAllowed,
  officialDispatchIntegrated,
  locations,
  initialCategory,
  initialCampusArea,
  initialBuilding,
  initialHostel,
  initialFloor,
  initialRoom,
  initialLandmark,
  initialLocationNotes,
}: {
  isAuthenticated: boolean;
  userEmail?: string | null;
  userPhone?: string | null;
  anonymousAllowed: boolean;
  officialDispatchIntegrated: boolean;
  locations: { id: string; name: string; type: string; areaName: string }[];
  initialCategory?: string;
  initialCampusArea?: string;
  initialBuilding?: string;
  initialHostel?: string;
  initialFloor?: string;
  initialRoom?: string;
  initialLandmark?: string;
  initialLocationNotes?: string;
}) {
  const { showToast } = useToast();

  const [category, setCategory] = useState(initialCategory || "SAFETY");
  const [description, setDescription] = useState("");
  const [campusArea, setCampusArea] = useState(initialCampusArea || "");
  const [building, setBuilding] = useState(initialBuilding || "");
  const [hostel, setHostel] = useState(initialHostel || "");
  const [floor, setFloor] = useState(initialFloor || "");
  const [room, setRoom] = useState(initialRoom || "");
  const [landmark, setLandmark] = useState(initialLandmark || "");
  const [locationNotes, setLocationNotes] = useState(initialLocationNotes || "");
  const [incidentOccurredAt, setIncidentOccurredAt] = useState("");
  const [assistanceNeededNow, setAssistanceNeededNow] = useState(false);
  const [preferredContactMethod, setPreferredContactMethod] = useState<
    "NONE" | "PHONE" | "EMAIL" | "IN_APP"
  >(isAuthenticated ? "IN_APP" : "PHONE");
  const [contactDetails, setContactDetails] = useState(userPhone || userEmail || "");
  const [isAnonymous, setIsAnonymous] = useState(!isAuthenticated && anonymousAllowed);
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [showMoreDetails, setShowMoreDetails] = useState(
    Boolean(initialFloor || initialRoom || initialLandmark || initialLocationNotes)
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ReportConfirmation | null>(null);

  const areas = Array.from(new Set(locations.map((l) => l.areaName)));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!privacyAcknowledged) {
      setError("Please check the confirmation box before submitting.");
      return;
    }

    if (!isAuthenticated && !isAnonymous) {
      setError("Please sign in or choose anonymous reporting to submit.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.set("category", category);
      formData.set("description", description);
      formData.set("campusArea", campusArea);
      formData.set("building", building);
      formData.set("hostel", hostel);
      formData.set("floor", floor);
      formData.set("room", room);
      formData.set("landmark", landmark);
      formData.set("locationNotes", locationNotes);
      formData.set("incidentOccurredAt", incidentOccurredAt);
      formData.set("assistanceNeededNow", String(assistanceNeededNow));
      formData.set("preferredContactMethod", isAnonymous ? "NONE" : preferredContactMethod);
      formData.set("contactDetails", isAnonymous ? "" : contactDetails);
      formData.set("isAnonymous", String(isAnonymous));
      formData.set("isSimulation", "false");
      formData.set("privacyAcknowledged", String(privacyAcknowledged));
      if (attachment) {
        formData.set("attachment", attachment);
      }

      const res = await fetch("/api/reports", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit report.");
        showToast("Could not submit", data.error || "Please check your details.", "error");
        return;
      }

      setConfirmation(data.report);
      showToast("Report submitted", `Reference: ${data.report.referenceCode}`, "success");
    } catch {
      setError("Network error while submitting report.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div className="app-card p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-emerald-500" />
          <div>
            <h2 className="text-2xl font-extrabold">
              Report Submitted ·{" "}
              <span className="text-[var(--accent)]">{confirmation.referenceCode}</span>
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Save this reference number. Current status:{" "}
              <strong className="text-[var(--text)]">Submitted</strong>.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-[var(--soft)] p-4 text-sm">
          <p className="font-bold">What happens next</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--muted)]">
            {!officialDispatchIntegrated && (
              <li>
                Online reports are reviewed by support administrators and do{" "}
                <strong>not</strong> automatically dispatch security or medical staff. If
                you need immediate help, call <strong>01824-444501</strong> (Security),{" "}
                <strong>01824-501227</strong> (Medical), or <strong>112</strong>.
              </li>
            )}
            {isAuthenticated && !confirmation.isAnonymous ? (
              <li>
                Track updates anytime under{" "}
                <Link href="/dashboard/reports" className="font-semibold text-[var(--accent)] underline">
                  My Reports
                </Link>
                .
              </li>
            ) : (
              <li>
                Anonymous reports are logged securely without linking your personal account.
              </li>
            )}
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/contacts" className="btn-pill btn-accent px-5 py-2.5 text-sm">
            <PhoneCall className="h-4 w-4" />
            Emergency Contacts
          </Link>
          {isAuthenticated && !confirmation.isAnonymous && (
            <Link
              href="/dashboard/reports"
              className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
            >
              View My Reports
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {!isAuthenticated && (
        <div className="app-card flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
          <div className="flex items-center gap-2 text-[var(--muted)]">
            <Lock className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <span>
              {anonymousAllowed
                ? "You can submit anonymously, or sign in to track status updates."
                : "Sign in to submit and track your report."}
            </span>
          </div>
          <Link href="/login" className="btn-pill btn-accent px-4 py-1.5 text-xs">
            Sign in
          </Link>
        </div>
      )}

      {/* Step 1: What happened */}
      <section className="app-card space-y-4 p-6">
        <h2 className="text-lg font-bold">1. What happened?</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rep-category" className="mb-1.5 block text-xs font-semibold text-[var(--muted)]">
              Type of concern
            </label>
            <select
              id="rep-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            >
              {REPORT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--soft)] px-3.5 py-2.5 text-sm">
              <input
                type="checkbox"
                checked={assistanceNeededNow}
                onChange={(e) => setAssistanceNeededNow(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span className="font-medium">Help is needed right now</span>
            </label>
          </div>
        </div>

        {assistanceNeededNow && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--accent-soft)] p-3.5 text-xs">
            <span className="font-semibold text-[var(--text)]">
              For immediate help, please also call directly while submitting:
            </span>
            <div className="flex flex-wrap gap-2">
              <a href="tel:112" className="btn-pill btn-accent px-3.5 py-1.5 text-xs">
                Call 112
              </a>
              <a
                href="tel:01824444501"
                className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold"
              >
                Security (01824-444501)
              </a>
              <a
                href="tel:01824501227"
                className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold"
              >
                Medical (01824-501227)
              </a>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="rep-desc" className="mb-1.5 block text-xs font-semibold text-[var(--muted)]">
            Tell us briefly what happened *
          </label>
          <textarea
            id="rep-desc"
            required
            minLength={10}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the situation in your own words..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />
        </div>
      </section>

      {/* Step 2: Where are you */}
      <section className="app-card space-y-4 p-6">
        <h2 className="text-lg font-bold">2. Where on campus? (Optional)</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rep-area" className="mb-1.5 block text-xs font-semibold text-[var(--muted)]">
              Campus Area
            </label>
            <input
              id="rep-area"
              list="campus-area-list"
              value={campusArea}
              onChange={(e) => setCampusArea(e.target.value)}
              placeholder="e.g., Central Campus, Boys Hostel Zone"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
            <datalist id="campus-area-list">
              {areas.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="rep-building" className="mb-1.5 block text-xs font-semibold text-[var(--muted)]">
              Building or Hostel
            </label>
            <input
              id="rep-building"
              value={building || hostel}
              onChange={(e) => {
                setBuilding(e.target.value);
                setHostel("");
              }}
              placeholder="e.g., Block 32, BH-2, Uni-Mall"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowMoreDetails((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]"
        >
          {showMoreDetails ? (
            <>
              <ChevronUp className="h-4 w-4" /> Hide extra details
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" /> Add floor, room, time, or file (optional)
            </>
          )}
        </button>

        {showMoreDetails && (
          <div className="space-y-4 border-t border-[var(--border)] pt-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                placeholder="Floor (optional)"
                aria-label="Floor"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
              />
              <input
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="Room (optional)"
                aria-label="Room"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
              />
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Nearby landmark"
                aria-label="Nearby landmark"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
              />
              <input
                type="datetime-local"
                value={incidentOccurredAt}
                onChange={(e) => setIncidentOccurredAt(e.target.value)}
                aria-label="Date and time of incident"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
              />
            </div>

            <input
              value={locationNotes}
              onChange={(e) => setLocationNotes(e.target.value)}
              placeholder="Extra location note (e.g., near ATM or main stairs)"
              aria-label="Extra location note"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm"
            />

            <div className="rounded-xl border border-[var(--border)] bg-[var(--soft)] p-3.5">
              <label htmlFor="rep-file" className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)]">
                <Paperclip className="h-3.5 w-3.5" />
                Attachment (JPG, PNG, or PDF · up to 5 MB)
              </label>
              <input
                id="rep-file"
                type="file"
                accept="image/png,image/jpeg,application/pdf"
                onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                className="mt-2 block w-full text-xs text-[var(--muted)]"
              />
            </div>
          </div>
        )}
      </section>

      {/* Step 3: Follow-up & Submit */}
      <section className="app-card space-y-4 p-6">
        <h2 className="text-lg font-bold">3. Follow-up &amp; Submit</h2>

        {anonymousAllowed && (
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-[var(--soft)] p-3.5 text-sm">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
            />
            <span>
              <strong>Submit anonymously</strong>
              <span className="mt-0.5 block text-xs text-[var(--muted)]">
                Your name and account will not be attached to this report.
              </span>
            </span>
          </label>
        )}

        {!isAnonymous && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="rep-contact-method" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                Preferred way to reach you
              </label>
              <select
                id="rep-contact-method"
                value={preferredContactMethod}
                onChange={(e) =>
                  setPreferredContactMethod(
                    e.target.value as "NONE" | "PHONE" | "EMAIL" | "IN_APP"
                  )
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
              >
                <option value="IN_APP">Dashboard updates</option>
                <option value="PHONE">Phone call / SMS</option>
                <option value="EMAIL">Email</option>
                <option value="NONE">Do not contact me</option>
              </select>
            </div>
            <div>
              <label htmlFor="rep-contact-details" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                Phone or email (if you want a reply)
              </label>
              <input
                id="rep-contact-details"
                value={contactDetails}
                onChange={(e) => setContactDetails(e.target.value)}
                placeholder="Phone number or email"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[var(--muted)]">
          <input
            type="checkbox"
            checked={privacyAcknowledged}
            onChange={(e) => setPrivacyAcknowledged(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
          />
          <span>
            I understand this records my report for review and does not automatically dispatch
            responders. (
            <Link href="/privacy" className="font-semibold text-[var(--accent)] underline">
              Privacy Policy
            </Link>
            )
          </span>
        </label>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] p-3 text-sm font-semibold text-[var(--accent)]"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-pill btn-accent px-7 py-3 text-sm disabled:opacity-60"
        >
          <FileWarning className="h-4 w-4" />
          {submitting ? "Submitting..." : "Submit Report"}
        </button>
      </section>
    </form>
  );
}
