"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function requestReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Request failed");
      } else {
        setStatusMessage(data.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function submitReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResetMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Reset failed");
      } else {
        setResetMessage(data.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md space-y-6 px-4 py-12">
      <div className="app-card p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
          <KeyRound className="h-3.5 w-3.5" />
          Password Recovery
        </span>
        <h1 className="mt-3 text-2xl font-extrabold">Forgot Password</h1>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Enter your registered email address to request a password reset token.
        </p>

        <form onSubmit={requestReset} className="mt-4 space-y-4">
          <div>
            <label htmlFor="fp-email" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
              Email Address
            </label>
            <input
              id="fp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-pill btn-accent w-full py-2.5 text-sm"
          >
            Request Password Reset
          </button>
        </form>

        {statusMessage && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-[var(--amber-soft)] p-3 text-xs">
            {statusMessage}
          </div>
        )}
      </div>

      <div className="app-card p-6 sm:p-8">
        <h2 className="text-lg font-bold">Have a Reset Token?</h2>
        <form onSubmit={submitReset} className="mt-4 space-y-3">
          <input
            type="text"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste reset token"
            aria-label="Reset token"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (8+ chars, letter + number)"
            aria-label="New password"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            aria-label="Confirm new password"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="btn-pill border border-[var(--border)] bg-[var(--soft)] w-full py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
          >
            Reset Password
          </button>
        </form>

        {error && (
          <p className="mt-3 text-xs font-semibold text-[var(--accent)]">{error}</p>
        )}
        {resetMessage && (
          <p className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {resetMessage}{" "}
            <Link href="/login" className="underline">
              Sign in now
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
