"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CheckCircle2, AlertTriangle, Trash2, Edit3 } from "lucide-react";
import { CONTACT_CATEGORIES } from "@/lib/constants";
import { useToast } from "./ToastProvider";
import { ConfirmDialog } from "./ConfirmDialog";

interface AdminContactItem {
  id: string;
  departmentName: string;
  category: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  availability: string | null;
  locationText: string | null;
  locationId: string | null;
  verificationStatus: string;
  verificationNotes: string | null;
  priorityOrder: number;
  verificationHistory: {
    id: string;
    previousStatus: string;
    newStatus: string;
    notes: string | null;
    createdAt: string | Date;
    reviewer: { fullName: string } | null;
  }[];
}

export function AdminContactsClient({
  initialContacts,
  locations,
}: {
  initialContacts: AdminContactItem[];
  locations: { id: string; name: string }[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [contacts, setContacts] = useState(initialContacts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [departmentName, setDepartmentName] = useState("");
  const [category, setCategory] = useState("CAMPUS_SECURITY");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [availability, setAvailability] = useState("");
  const [locationText, setLocationText] = useState("");
  const [locationId, setLocationId] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<
    "AWAITING_VERIFICATION" | "VERIFIED"
  >("AWAITING_VERIFICATION");
  const [verificationNotes, setVerificationNotes] = useState("");
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setDepartmentName("");
    setCategory("CAMPUS_SECURITY");
    setContactPerson("");
    setPhone("");
    setEmail("");
    setAvailability("");
    setLocationText("");
    setLocationId("");
    setVerificationStatus("AWAITING_VERIFICATION");
    setVerificationNotes("");
  }

  function startEdit(c: AdminContactItem) {
    setEditingId(c.id);
    setDepartmentName(c.departmentName);
    setCategory(c.category);
    setContactPerson(c.contactPerson || "");
    setPhone(c.phone || "");
    setEmail(c.email || "");
    setAvailability(c.availability || "");
    setLocationText(c.locationText || "");
    setLocationId(c.locationId || "");
    setVerificationStatus(
      c.verificationStatus === "VERIFIED" ? "VERIFIED" : "AWAITING_VERIFICATION"
    );
    setVerificationNotes(c.verificationNotes || "");
  }

  async function refreshContacts() {
    const res = await fetch("/api/contacts");
    const data = await res.json();
    if (res.ok && data.contacts) setContacts(data.contacts);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        departmentName,
        category,
        contactPerson,
        phone,
        email,
        availability,
        locationText,
        locationId,
        verificationStatus,
        verificationNotes,
      };
      const url = editingId ? `/api/contacts/${editingId}` : "/api/contacts";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Save failed", data.error, "error");
        return;
      }
      showToast(
        editingId ? "Contact updated" : "Contact added",
        departmentName,
        "success"
      );
      resetForm();
      await refreshContacts();
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const res = await fetch(`/api/contacts/${deleteId}`, { method: "DELETE" });
    setDeleteId(null);
    if (res.ok) {
      showToast("Contact deleted", undefined, "info");
      await refreshContacts();
      router.refresh();
    } else {
      showToast("Delete failed", undefined, "error");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form onSubmit={handleSubmit} className="app-card h-fit space-y-3.5 p-5 lg:col-span-2">
        <h2 className="text-lg font-bold">
          {editingId ? "Edit / Verify Contact" : "Add Emergency Contact"}
        </h2>

        <input
          required
          placeholder="Department or service name *"
          value={departmentName}
          onChange={(e) => setDepartmentName(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        >
          {CONTACT_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>

        <input
          placeholder="Verified contact person (optional)"
          value={contactPerson}
          onChange={(e) => setContactPerson(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
        <input
          placeholder="Verified phone number (leave blank if unverified)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
        <input
          type="email"
          placeholder="Official email (optional)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
        <input
          placeholder="Availability (e.g., 24/7 or 9 AM - 6 PM)"
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
        <input
          placeholder="Office location text"
          value={locationText}
          onChange={(e) => setLocationText(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />

        <select
          value={locationId}
          onChange={(e) => setLocationId(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        >
          <option value="">Linked Campus Location (optional)</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>

        <select
          value={verificationStatus}
          onChange={(e) =>
            setVerificationStatus(
              e.target.value as "AWAITING_VERIFICATION" | "VERIFIED"
            )
          }
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold"
        >
          <option value="AWAITING_VERIFICATION">Awaiting verification</option>
          <option value="VERIFIED">Verified by Administrator</option>
        </select>

        <textarea
          rows={2}
          placeholder="Verification notes / audit source..."
          value={verificationNotes}
          onChange={(e) => setVerificationNotes(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-pill btn-accent flex-1 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" />
            {editingId ? "Save Changes" : "Add Contact"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="btn-pill border border-[var(--border)] px-4 py-2.5 text-sm"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3 lg:col-span-3">
        {contacts.map((c) => (
          <div key={c.id} className="app-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold">{c.departmentName}</h3>
                  {c.verificationStatus === "VERIFIED" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ok-soft)] px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-soft)] px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
                      <AlertTriangle className="h-3 w-3" /> Awaiting verification
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {c.category} · Phone: {c.phone || "Awaiting verification"} ·{" "}
                  {c.availability || "Hours unverified"}
                </p>
                {c.verificationNotes && (
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Note: {c.verificationNotes}
                  </p>
                )}
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  className="btn-pill border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent)]"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit / Verify
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(c.id)}
                  aria-label={`Delete ${c.departmentName}`}
                  className="btn-pill border border-[var(--border)] px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {c.verificationHistory?.length > 0 && (
              <div className="mt-3 border-t border-[var(--border)] pt-2 text-[11px] text-[var(--muted)]">
                Latest verification record:{" "}
                {c.verificationHistory[0].newStatus} (
                {new Date(c.verificationHistory[0].createdAt).toLocaleDateString()}
                {c.verificationHistory[0].reviewer
                  ? ` by ${c.verificationHistory[0].reviewer.fullName}`
                  : ""}
                )
              </div>
            )}
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Emergency Contact?"
        description="This permanently removes the contact from the directory and logs the action in audit history."
        confirmLabel="Delete Contact"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
