import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ShieldAlert,
  FileWarning,
  PhoneCall,
  MapPin,
  Users,
  ScrollText,
  LayoutGrid,
} from "lucide-react";
import { getCurrentUser, isAdminRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!isAdminRole(user.role)) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="app-card p-8">
          <ShieldAlert className="mx-auto h-10 w-10 text-[var(--accent)]" />
          <h1 className="mt-3 text-2xl font-extrabold">Administrator Access Required</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Your account ({user.email}, role: {user.role}) does not have administrative
            privileges.
          </p>
          <Link href="/dashboard" className="btn-pill btn-accent mt-5 px-5 py-2.5 text-sm">
            Return to User Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const navItems = [
    { href: "/admin", label: "Overview", Icon: LayoutGrid },
    { href: "/admin/reports", label: "Reports", Icon: FileWarning },
    { href: "/admin/contacts", label: "Contacts", Icon: PhoneCall },
    { href: "/admin/locations", label: "Locations", Icon: MapPin },
    { href: "/admin/users", label: "Users", Icon: Users },
    { href: "/admin/audit-logs", label: "Audit Logs", Icon: ScrollText },
  ];

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-5">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-0.5 text-xs font-bold text-[var(--accent)]">
            <ShieldAlert className="h-3.5 w-3.5" />
            Protected Admin Portal · {user.role}
          </span>
          <div className="mt-1 text-xs text-[var(--muted)]">
            Signed in as {user.fullName} ({user.email})
          </div>
        </div>

        <nav aria-label="Admin navigation" className="flex flex-wrap gap-2">
          {navItems.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold hover:border-[var(--accent)]"
            >
              <Icon className="h-3.5 w-3.5 text-[var(--accent)]" />
              {label}
            </Link>
          ))}
        </nav>
      </div>

      {children}
    </div>
  );
}
