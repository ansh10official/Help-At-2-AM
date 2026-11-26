"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  relatedReportId: string | null;
  isRead: boolean;
  emailAttemptStatus: string;
  createdAt: string | Date;
}

export function NotificationsClient({
  initialItems,
}: {
  initialItems: NotificationItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);

  async function markRead(id?: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : { markAll: true }),
    });
    setItems((prev) =>
      prev.map((n) => (!id || n.id === id ? { ...n, isRead: true } : n))
    );
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => markRead()}
          className="btn-pill border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark all as read
        </button>
      </div>

      {items.length === 0 ? (
        <div className="app-card p-10 text-center">
          <Bell className="mx-auto h-8 w-8 text-[var(--muted)]" />
          <h2 className="mt-3 text-lg font-bold">No notifications yet</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Report confirmations, status updates, and verification alerts appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`app-card p-4 ${
                !n.isRead ? "border-l-4 border-l-[var(--accent)]" : "opacity-85"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{n.title}</span>
                    {!n.isRead && (
                      <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{n.message}</p>
                  <p className="mt-1.5 text-[11px] text-[var(--muted)]">
                    {new Date(n.createdAt).toLocaleString()} · Email status:{" "}
                    {n.emailAttemptStatus === "NOT_CONFIGURED"
                      ? "SMTP not configured (in-app only)"
                      : n.emailAttemptStatus}
                  </p>
                </div>

                <div className="flex gap-2">
                  {n.relatedReportId && (
                    <Link
                      href={`/dashboard/reports#${n.relatedReportId}`}
                      className="btn-pill border border-[var(--border)] px-3 py-1 text-xs font-semibold hover:border-[var(--accent)]"
                    >
                      View Report
                    </Link>
                  )}
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markRead(n.id)}
                      className="btn-pill bg-[var(--soft)] px-3 py-1 text-xs font-semibold"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
