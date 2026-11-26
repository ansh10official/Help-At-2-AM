"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Copy, ArrowRight, Compass } from "lucide-react";
import { useToast } from "./ToastProvider";

export interface LocationOption {
  id: string;
  name: string;
  type: string;
  areaName: string;
  buildingCode: string | null;
  nearbyLandmarks: string | null;
  verificationStatus: string;
}

export function LocationSelector({ locations }: { locations: LocationOption[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  const areas = useMemo(() => {
    return Array.from(new Set(locations.map((l) => l.areaName)));
  }, [locations]);

  const [campusArea, setCampusArea] = useState("");
  const [buildingOrHostel, setBuildingOrHostel] = useState("");
  const [floorRoom, setFloorRoom] = useState("");
  const [gpsText, setGpsText] = useState<string | null>(null);

  const summary = useMemo(() => {
    return [
      campusArea && `Area: ${campusArea}`,
      buildingOrHostel && `Place: ${buildingOrHostel}`,
      floorRoom && `Floor/Room: ${floorRoom}`,
      gpsText && `GPS: ${gpsText}`,
    ]
      .filter(Boolean)
      .join(" · ");
  }, [campusArea, buildingOrHostel, floorRoom, gpsText]);

  async function copySummary() {
    if (!summary) {
      showToast("Pick a location first", "Choose an area or type where you are.", "info");
      return;
    }
    try {
      await navigator.clipboard.writeText(summary);
      showToast("Location copied", "Ready to share on a call or message.", "success");
    } catch {
      showToast("Copy failed", "Please read the summary shown below.", "error");
    }
  }

  function sendToReport() {
    const params = new URLSearchParams();
    if (campusArea) params.set("campusArea", campusArea);
    if (buildingOrHostel) params.set("building", buildingOrHostel);
    if (floorRoom) params.set("floor", floorRoom);
    router.push(`/report?${params.toString()}`);
  }

  function shareDeviceGps() {
    if (!("geolocation" in navigator)) {
      showToast("GPS unavailable", "Enter your campus area manually.", "error");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsText(
          `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`
        );
        showToast("Coordinates ready", "Shown below for you to copy or include.", "success");
      },
      () => {
        showToast("Permission denied", "Use the dropdowns above instead.", "info");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <section
      aria-labelledby="where-are-you-heading"
      className="app-card p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="where-are-you-heading" className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <MapPin className="h-5 w-5 text-[var(--accent)]" />
            Where are you right now?
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Quickly build a clear location note to read on a call or attach to a report.
          </p>
        </div>

        <button
          type="button"
          onClick={shareDeviceGps}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--accent)]"
        >
          <Compass className="h-4 w-4" />
          Use device GPS (optional)
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="loc-area" className="mb-1.5 block text-xs font-semibold text-[var(--muted)]">
            Campus Area
          </label>
          <select
            id="loc-area"
            value={campusArea}
            onChange={(e) => setCampusArea(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          >
            <option value="">Choose area...</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="loc-place" className="mb-1.5 block text-xs font-semibold text-[var(--muted)]">
            Building, Hostel, or Landmark
          </label>
          <input
            id="loc-place"
            list="campus-place-list"
            value={buildingOrHostel}
            onChange={(e) => setBuildingOrHostel(e.target.value)}
            placeholder="e.g., BH-2, Block 03, Uni-Mall"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />
          <datalist id="campus-place-list">
            {locations.map((l) => (
              <option key={l.id} value={l.name} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="loc-floor-room" className="mb-1.5 block text-xs font-semibold text-[var(--muted)]">
            Floor / Room (Optional)
          </label>
          <input
            id="loc-floor-room"
            type="text"
            placeholder="e.g., 2nd floor, near stairs"
            value={floorRoom}
            onChange={(e) => setFloorRoom(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      {summary && (
        <div className="mt-4 rounded-xl bg-[var(--accent-soft)] px-4 py-3 text-sm font-medium text-[var(--text)]">
          {summary}
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={copySummary}
          className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
        >
          <Copy className="h-4 w-4" />
          Copy Location
        </button>
        <button
          type="button"
          onClick={sendToReport}
          className="btn-pill btn-accent px-5 py-2.5 text-sm"
        >
          Report from Here
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
