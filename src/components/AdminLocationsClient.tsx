"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CheckCircle2, AlertTriangle, Edit3, Trash2 } from "lucide-react";
import { LOCATION_TYPES } from "@/lib/constants";
import { useToast } from "./ToastProvider";
import { ConfirmDialog } from "./ConfirmDialog";

interface AdminLocationItem {
  id: string;
  name: string;
  type: string;
  areaName: string;
  buildingCode: string | null;
  description: string | null;
  nearbyLandmarks: string | null;
  mapUrl: string | null;
  verificationStatus: string;
  verificationNotes: string | null;
}

export function AdminLocationsClient({
  initialLocations,
}: {
  initialLocations: AdminLocationItem[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [locations, setLocations] = useState(initialLocations);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [type, setType] = useState("BUILDING");
  const [areaName, setAreaName] = useState("");
  const [buildingCode, setBuildingCode] = useState("");
  const [description, setDescription] = useState("");
  const [nearbyLandmarks, setNearbyLandmarks] = useState("");
  const [mapUrl, setMapUrl] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<
    "AWAITING_VERIFICATION" | "VERIFIED"
  >("AWAITING_VERIFICATION");
  const [verificationNotes, setVerificationNotes] = useState("");
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setName("");
    setType("BUILDING");
    setAreaName("");
    setBuildingCode("");
    setDescription("");
    setNearbyLandmarks("");
    setMapUrl("");
    setVerificationStatus("AWAITING_VERIFICATION");
    setVerificationNotes("");
  }

  function startEdit(l: AdminLocationItem) {
    setEditingId(l.id);
    setName(l.name);
    setType(l.type);
    setAreaName(l.areaName);
    setBuildingCode(l.buildingCode || "");
    setDescription(l.description || "");
    setNearbyLandmarks(l.nearbyLandmarks || "");
    setMapUrl(l.mapUrl || "");
    setVerificationStatus(
      l.verificationStatus === "VERIFIED" ? "VERIFIED" : "AWAITING_VERIFICATION"
    );
    setVerificationNotes(l.verificationNotes || "");
  }

  async function refresh() {
    const res = await fetch("/api/locations");
    const data = await res.json();
    if (res.ok && data.locations) setLocations(data.locations);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        type,
        areaName,
        buildingCode,
        description,
        nearbyLandmarks,
        mapUrl,
        verificationStatus,
        verificationNotes,
      };
      const res = await fetch(
        editingId ? `/api/locations/${editingId}` : "/api/locations",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast("Save failed", data.error, "error");
        return;
      }
      showToast(editingId ? "Location updated" : "Location added", name, "success");
      resetForm();
      await refresh();
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const res = await fetch(`/api/locations/${deleteId}`, { method: "DELETE" });
    setDeleteId(null);
    if (res.ok) {
      showToast("Location deleted", undefined, "info");
      await refresh();
      router.refresh();
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form onSubmit={handleSubmit} className="app-card h-fit space-y-3.5 p-5 lg:col-span-2">
        <h2 className="text-lg font-bold">
          {editingId ? "Edit / Verify Location" : "Add Campus Location"}
        </h2>
        <input
          required
          placeholder="Building, hostel, or landmark name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        >
          {LOCATION_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Campus area / zone *"
          value={areaName}
          onChange={(e) => setAreaName(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
        <input
          placeholder="Building / Block code (optional)"
          value={buildingCode}
          onChange={(e) => setBuildingCode(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
        <textarea
          rows={2}
          placeholder="Location description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
        <input
          placeholder="Nearby landmarks"
          value={nearbyLandmarks}
          onChange={(e) => setNearbyLandmarks(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
        <input
          type="url"
          placeholder="Official campus map URL (optional)"
          value={mapUrl}
          onChange={(e) => setMapUrl(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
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
          <option value="VERIFIED">Verified Location</option>
        </select>
        <input
          placeholder="Verification notes"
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
            {editingId ? "Save Changes" : "Add Location"}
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
        {locations.map((l) => (
          <div key={l.id} className="app-card flex flex-wrap items-start justify-between gap-3 p-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold">{l.name}</h3>
                {l.verificationStatus === "VERIFIED" ? (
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
                {l.type} · {l.areaName} {l.buildingCode ? `· ${l.buildingCode}` : ""}
              </p>
              {l.description && (
                <p className="mt-1 text-xs text-[var(--muted)]">{l.description}</p>
              )}
            </div>

            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => startEdit(l)}
                className="btn-pill border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent)]"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(l.id)}
                aria-label={`Delete ${l.name}`}
                className="btn-pill border border-[var(--border)] px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Campus Location?"
        description="This removes the location from the directory. Associated contacts will be unlinked."
        confirmLabel="Delete Location"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
