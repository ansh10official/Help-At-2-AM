"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, CheckCircle2, Ban } from "lucide-react";
import { useToast } from "./ToastProvider";

interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  role: string;
  studentId: string | null;
  phone: string | null;
  verificationStatus: string;
  verificationNotes: string | null;
  accountStatus: string;
  isDemoSample: boolean;
  createdAt: string | Date;
}

export function AdminUsersClient({
  initialUsers,
  actorRole,
  actorId,
}: {
  initialUsers: AdminUserRow[];
  actorRole: string;
  actorId: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [users, setUsers] = useState(initialUsers);
  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (filterStatus !== "ALL" && u.verificationStatus !== filterStatus) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.studentId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [users, query, filterStatus]);

  async function updateUser(
    userId: string,
    patch: {
      verificationStatus?: string;
      accountStatus?: string;
      role?: string;
      verificationNotes?: string;
    }
  ) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("Update failed", data.error, "error");
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...data.user } : u)));
    showToast("User updated", data.user.email, "success");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="app-card grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or student ID..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          aria-label="Filter verification status"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        >
          <option value="ALL">All Verification Statuses</option>
          <option value="PENDING">Pending Verification</option>
          <option value="VERIFIED">Verified</option>
          <option value="UNVERIFIED">Unverified</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((u) => (
          <div key={u.id} className="app-card flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold">{u.fullName}</span>
                <span className="rounded-full bg-[var(--soft)] px-2 py-0.5 text-[11px] font-semibold">
                  {u.role}
                </span>
                <span className="rounded-full bg-[var(--amber-soft)] px-2 py-0.5 text-[11px] font-semibold">
                  {u.verificationStatus}
                </span>
                {u.accountStatus !== "ACTIVE" && (
                  <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-bold text-red-600">
                    {u.accountStatus}
                  </span>
                )}
                {u.isDemoSample && (
                  <span className="rounded-full bg-purple-500/15 px-2 py-0.5 text-[11px] font-semibold text-purple-700 dark:text-purple-300">
                    DEMO SAMPLE
                  </span>
                )}
              </div>
              <div className="text-xs text-[var(--muted)]">
                {u.email}
                {u.studentId ? ` · Student ID: ${u.studentId}` : ""}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {u.verificationStatus !== "VERIFIED" && (
                <button
                  type="button"
                  onClick={() =>
                    updateUser(u.id, {
                      verificationStatus: "VERIFIED",
                      verificationNotes: "Verified by administrator review.",
                    })
                  }
                  className="btn-pill bg-emerald-600 px-3 py-1.5 text-xs text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verify Account
                </button>
              )}

              {u.verificationStatus === "PENDING" && (
                <button
                  type="button"
                  onClick={() =>
                    updateUser(u.id, {
                      verificationStatus: "REJECTED",
                      verificationNotes: "Student verification rejected — check ID details.",
                    })
                  }
                  className="btn-pill border border-[var(--border)] px-3 py-1.5 text-xs font-semibold"
                >
                  Reject
                </button>
              )}

              {actorRole === "SUPER_ADMIN" && u.id !== actorId && (
                <select
                  aria-label={`Role for ${u.email}`}
                  value={u.role}
                  onChange={(e) => updateUser(u.id, { role: e.target.value })}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="STUDENT">STUDENT</option>
                  <option value="STAFF">STAFF</option>
                  <option value="VISITOR">VISITOR</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              )}

              {u.id !== actorId && (
                <button
                  type="button"
                  onClick={() =>
                    updateUser(u.id, {
                      accountStatus:
                        u.accountStatus === "SUSPENDED" ? "ACTIVE" : "SUSPENDED",
                    })
                  }
                  className="btn-pill border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/10"
                >
                  <Ban className="h-3.5 w-3.5" />
                  {u.accountStatus === "SUSPENDED" ? "Reactivate" : "Suspend"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
