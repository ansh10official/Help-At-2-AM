"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { User, KeyRound, Trash2, CheckCircle2, AlertTriangle } from "lucide-react";
import { useToast } from "./ToastProvider";
import { ConfirmDialog } from "./ConfirmDialog";

export function ProfileClient({
  user,
}: {
  user: {
    id: string;
    fullName: string;
    email: string;
    role: string;
    studentId: string | null;
    phone: string | null;
    verificationStatus: string;
    accountStatus: string;
    notifyInApp: boolean;
    notifyEmail: boolean;
  };
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone || "");
  const [studentId, setStudentId] = useState(user.studentId || "");
  const [notifyInApp, setNotifyInApp] = useState(user.notifyInApp);
  const [notifyEmail, setNotifyEmail] = useState(user.notifyEmail);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_PROFILE",
          fullName,
          phone,
          studentId,
          notifyInApp,
          notifyEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Update failed", data.error || "Check fields", "error");
      } else {
        showToast("Profile updated", "Your settings have been saved.", "success");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CHANGE_PASSWORD",
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Password update failed", data.error, "error");
      } else {
        showToast("Password updated", "Use your new password next time you sign in.", "success");
        setCurrentPassword("");
        setNewPassword("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function requestDeletion() {
    setDeleteDialogOpen(false);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REQUEST_DELETION" }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("Deletion requested", data.message, "info");
      router.refresh();
    } else {
      showToast("Request failed", data.error, "error");
    }
  }

  return (
    <div className="space-y-6">
      {/* Verification Status Card */}
      <div className="app-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Account &amp; Verification Status</h2>
            <p className="text-xs text-[var(--muted)]">
              Email: {user.email} · Role: {user.role}
            </p>
          </div>
          {user.verificationStatus === "VERIFIED" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ok-soft)] px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--amber-soft)] px-3 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4" />
              {user.verificationStatus}
            </span>
          )}
        </div>
        {user.accountStatus === "DELETION_REQUESTED" && (
          <p className="mt-3 rounded-lg bg-[var(--accent-soft)] p-3 text-xs font-semibold text-[var(--accent)]">
            An account deletion request is pending administrative review.
          </p>
        )}
      </div>

      {/* Profile & Preferences */}
      <form onSubmit={saveProfile} className="app-card space-y-4 p-6">
        <div className="flex items-center gap-2 text-lg font-bold">
          <User className="h-5 w-5 text-[var(--accent)]" />
          Profile &amp; Notification Preferences
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-name" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
              Full Name
            </label>
            <input
              id="prof-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
              Phone Number
            </label>
            <input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {user.role === "STUDENT" && (
          <div>
            <label htmlFor="prof-sid" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
              Student ID / Registration Number
            </label>
            <input
              id="prof-sid"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>
        )}

        <div className="space-y-2 border-t border-[var(--border)] pt-4 text-sm">
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={notifyInApp}
              onChange={(e) => setNotifyInApp(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Receive in-app notifications for report updates</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={notifyEmail}
              onChange={(e) => setNotifyEmail(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>
              Email notifications (requires SMTP provider configuration by administrator)
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-pill btn-accent px-6 py-2.5 text-sm"
        >
          Save Profile
        </button>
      </form>

      {/* Change Password */}
      <form onSubmit={changePassword} className="app-card space-y-4 p-6">
        <div className="flex items-center gap-2 text-lg font-bold">
          <KeyRound className="h-5 w-5 text-[var(--accent)]" />
          Change Password
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="password"
            required
            placeholder="Current password"
            aria-label="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="New password (8+ chars, letter + number)"
            aria-label="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="btn-pill border border-[var(--border)] bg-[var(--soft)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
        >
          Update Password
        </button>
      </form>

      {/* Account Deletion Request */}
      <div className="app-card border-red-500/30 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">Request Account Deletion</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Submit a deletion request. An administrator will process it according to campus
              incident-record retention policies.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDeleteDialogOpen(true)}
            className="btn-pill border border-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Request Deletion
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Request Account Deletion?"
        description="Your account will be flagged for deletion review. Safety audit logs and anonymized records may be retained per policy."
        confirmLabel="Submit Request"
        onConfirm={requestDeletion}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
