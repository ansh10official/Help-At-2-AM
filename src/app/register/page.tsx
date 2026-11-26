"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, AlertCircle } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"STUDENT" | "STAFF" | "VISITOR">("STUDENT");
  const [studentId, setStudentId] = useState("");
  const [phone, setPhone] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          confirmPassword,
          role,
          studentId,
          phone,
          termsAccepted,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }
      showToast("Account created", "Signed in to your dashboard.", "success");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while registering.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <div className="app-card p-6 sm:p-8">
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            <UserPlus className="h-3.5 w-3.5" />
            Create Account
          </span>
          <h1 className="mt-3 text-2xl font-extrabold">Register for Help at 2 A.M.</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Accounts let you track submitted incident reports and manage notification
            preferences. Administrator roles cannot be selected here.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
              Full Name *
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                Email Address *
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-role" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                Account Type *
              </label>
              <select
                id="reg-role"
                value={role}
                onChange={(e) => setRole(e.target.value as "STUDENT" | "STAFF" | "VISITOR")}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
              >
                <option value="STUDENT">Student</option>
                <option value="STAFF">University Staff / Authorized Personnel</option>
                <option value="VISITOR">Visitor / Guest</option>
              </select>
            </div>
          </div>

          {role === "STUDENT" && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--soft)] p-3.5">
              <label htmlFor="reg-student-id" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                Student ID / Registration Number *
              </label>
              <input
                id="reg-student-id"
                type="text"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g., 122XXXXX"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm"
              />
              <p className="mt-2 flex items-start gap-1.5 text-[11px] text-[var(--muted)]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span>
                  Student accounts start as <strong>Pending Verification</strong> until reviewed
                  by an authorized administrator. An email domain alone does not prove student
                  identity.
                </span>
              </p>
            </div>
          )}

          <div>
            <label htmlFor="reg-phone" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
              Phone Number (Optional — used only if you request callback)
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-pw" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                Password * (8+ chars, letter + number)
              </label>
              <input
                id="reg-pw"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="reg-pw2" className="mb-1 block text-xs font-semibold text-[var(--muted)]">
                Confirm Password *
              </label>
              <input
                id="reg-pw2"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[var(--muted)]">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
            />
            <span>
              I acknowledge the{" "}
              <Link href="/privacy" className="font-semibold text-[var(--accent)] underline">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="font-semibold text-[var(--accent)] underline">
                Terms &amp; Limitations
              </Link>
              .
            </span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] p-3 text-xs font-semibold text-[var(--accent)]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-pill btn-accent w-full py-3 text-sm disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[var(--muted)]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[var(--accent)] underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
