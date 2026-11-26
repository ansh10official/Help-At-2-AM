"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Paperclip, Save } from "lucide-react";
import {
  REPORT_CATEGORIES,
  REPORT_STATUSES,
  REPORT_STATUS_LABELS,
  type ReportStatus,
} from "@/lib/constants";
import { StatusTimeline, type ReportUpdateEntry } from "./StatusTimeline";
import { useToast } from "./ToastProvider";

interface AdminReportRow {
  id: string;
  referenceCode: string;
  category: string;
  description: string;
  campusArea: string | null;
  building: string | null;
  hostel: string | null;
  floor: string | null;
  room: string | null;
  landmark: string | null;
  isAnonymous: boolean;
  assistanceNeededNow: boolean;
  preferredContactMethod: string;
  contactDetails: string | null;
  status: string;
  assignedToId: string | null;
  resolutionNotes: string | null;
  createdAt: string | Date;
  user?: {
    fullName: string;
    email: string;
    studentId: string | null;
    verificationStatus: string;
  } | null;
  assignedTo?: { id: string; fullName: string } | null;
  attachments: { id: string; originalName: string; sizeBytes: number }[];
  updates: ReportUpdateEntry[];
}

export function AdminReportsClient({
  initialReports,
  staffUsers,
}: {
  initialReports: AdminReportRow[];
  staffUsers: { id: string; fullName: string; role: string }[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [reports, setReports] = useState(initialReports);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialReports[0]?.id ?? null
  );

  const selected = reports.find((r) => r.id === selectedId) ?? null;

  const [editStatus, setEditStatus] = useState(selected?.status || "SUBMITTED");
  const [assignedToId, setAssignedToId] = useState(selected?.assignedToId || "");
  const [publicNote, setPublicNote] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState(selected?.resolutionNotes || "");
  const [saving, setSaving] = useState(false);

  function selectReport(r: AdminReportRow) {
    setSelectedId(r.id);
    setEditStatus(r.status);
    setAssignedToId(r.assignedToId || "");
    setResolutionNotes(r.resolutionNotes || "");
    setPublicNote("");
    setInternalNote("");
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.referenceCode.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.campusArea?.toLowerCase().includes(q) ?? false) ||
        (r.user?.email.toLowerCase().includes(q) ?? false)
      );
    });
  }, [reports, query, statusFilter]);

  async function saveUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/reports/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          assignedToId: assignedToId || null,
          publicNote,
          internalNote,
          resolutionNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Update failed", data.error, "error");
        return;
      }

      const refreshed = await fetch(`/api/reports/${selected.id}`);
      const refreshedJson = await refreshed.json();
      if (refreshed.ok && refreshedJson.report) {
        setReports((prev) =>
          prev.map((r) => (r.id === selected.id ? refreshedJson.report : r))
        );
      }
      setPublicNote("");
      setInternalNote("");
      showToast("Report updated", `Saved ${selected.referenceCode}`, "success");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="app-card grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reference code, description, location, or email..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2 pl-9 pr-3 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        >
          <option value="ALL">All Statuses</option>
          {REPORT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {REPORT_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-2.5 lg:col-span-2">
          {filtered.length === 0 ? (
            <div className="app-card p-6 text-center text-sm text-[var(--muted)]">
              No matching reports.
            </div>
          ) : (
            filtered.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => selectReport(r)}
                className={`app-card w-full p-4 text-left transition-colors ${
                  selectedId === r.id ? "border-[var(--accent)] bg-[var(--accent-soft)]/30" : ""
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-extrabold">{r.referenceCode}</span>
                  <span className="rounded-full bg-[var(--soft)] px-2 py-0.5 text-[11px] font-semibold">
                    {REPORT_STATUS_LABELS[r.status as ReportStatus] ?? r.status}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="font-semibold text-[var(--accent)]">
                    {REPORT_CATEGORIES.find((c) => c.value === r.category)?.label ?? r.category}
                  </span>
                  {r.assistanceNeededNow && (
                    <span className="rounded bg-red-500/15 px-1.5 font-semibold text-red-600">
                      URGENT
                    </span>
                  )}
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-[var(--muted)]">{r.description}</p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-3">
          {!selected ? (
            <div className="app-card p-8 text-center text-sm text-[var(--muted)]">
              Select a report to view details and update status.
            </div>
          ) : (
            <div className="app-card space-y-5 p-6">
              <div className="border-b border-[var(--border)] pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold">{selected.referenceCode}</h2>
                  <span className="text-xs text-[var(--muted)]">
                    {new Date(selected.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed">{selected.description}</p>

                <div className="mt-3 grid gap-2 rounded-xl bg-[var(--soft)] p-3 text-xs sm:grid-cols-2">
                  <div>
                    <strong>Submitter: </strong>
                    {selected.isAnonymous
                      ? "Anonymous"
                      : selected.user
                        ? `${selected.user.fullName} (${selected.user.email})`
                        : "Guest"}
                  </div>
                  <div>
                    <strong>Contact Pref: </strong>
                    {selected.preferredContactMethod}
                    {selected.contactDetails ? ` (${selected.contactDetails})` : ""}
                  </div>
                  <div className="sm:col-span-2">
                    <strong>Location: </strong>
                    {[
                      selected.campusArea,
                      selected.building,
                      selected.hostel,
                      selected.floor,
                      selected.room,
                      selected.landmark,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Not specified"}
                  </div>
                </div>

                {selected.attachments.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selected.attachments.map((att) => (
                      <a
                        key={att.id}
                        href={`/api/attachments/${att.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1 text-xs font-semibold hover:border-[var(--accent)]"
                      >
                        <Paperclip className="h-3.5 w-3.5" />
                        {att.originalName}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={saveUpdate} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                      Report Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    >
                      {REPORT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {REPORT_STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                      Assign to Staff / Admin
                    </label>
                    <select
                      value={assignedToId}
                      onChange={(e) => setAssignedToId(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                    >
                      <option value="">Unassigned</option>
                      {staffUsers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.fullName} ({u.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                    Public Update (visible to submitter)
                  </label>
                  <textarea
                    rows={2}
                    value={publicNote}
                    onChange={(e) => setPublicNote(e.target.value)}
                    placeholder="Add status update or request details..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                    Internal Admin Note (private)
                  </label>
                  <textarea
                    rows={2}
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    placeholder="Internal review notes..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                    Resolution Summary
                  </label>
                  <input
                    type="text"
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    placeholder="Summary when resolved or closed..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn-pill btn-accent px-5 py-2.5 text-sm"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Report Update"}
                </button>
              </form>

              <div className="border-t border-[var(--border)] pt-4">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                  Status Timeline
                </h3>
                <StatusTimeline currentStatus={selected.status} updates={selected.updates} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
