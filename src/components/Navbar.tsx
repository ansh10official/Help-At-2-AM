"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Home,
  PhoneCall,
  FileWarning,
  BookOpen,
  User,
  Moon,
  Sun,
  Menu,
  X,
  ShieldAlert,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

export interface NavUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  verificationStatus: string;
}

export function Navbar({
  user,
  unreadNotifications = 0,
}: {
  user: NavUser | null;
  unreadNotifications?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = user && (user.role === "ADMIN" || user.role === "SUPER_ADMIN");

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/contacts", label: "Contacts" },
    { href: "/medical", label: "Medical" },
    { href: "/security", label: "Security" },
    { href: "/report", label: "Report" },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--nav)] text-white shadow-md">
        <div className="mx-auto flex h-[74px] max-w-[1180px] items-center gap-4 px-4 sm:px-5">
          <Link href="/" className="mr-auto flex flex-col leading-none lg:mr-6">
            <span className="text-[22px] font-extrabold tracking-tight text-white">
              Help at <span className="text-[var(--accent)]">2 A.M.</span>
            </span>
            <span className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#C9CEE6]">
              LPU CAMPUS SUPPORT
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-2 lg:flex">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-1.5 text-[15px] font-medium transition-colors ${
                    active
                      ? "text-[var(--accent)]"
                      : "text-white/90 hover:text-[var(--accent)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="btn-pill hidden bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 sm:inline-flex"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Dashboard
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="btn-pill btn-accent hidden px-3.5 py-2 text-xs sm:inline-flex"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}
                <Link
                  href="/dashboard/notifications"
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/10"
                >
                  <Bell className="h-5 w-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-white">
                      {unreadNotifications > 9 ? "9+" : unreadNotifications}
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="hidden h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/10 sm:flex"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="btn-pill hidden border border-white/25 px-4 py-2 text-sm text-white hover:border-[var(--accent)] sm:inline-flex"
                >
                  Register
                </Link>
                <Link href="/login" className="btn-pill btn-accent px-4 py-2 text-sm">
                  Login
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
              className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/10"
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/10 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#08102C] px-4 py-4 lg:hidden">
            <div className="grid grid-cols-2 gap-2">
              {[
                ...navLinks,
                { href: "/guidelines", label: "Guidelines" },
                { href: "/locations", label: "Locations" },
                { href: "/about", label: "About" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    pathname === link.href
                      ? "bg-[var(--accent)] text-white"
                      : "bg-white/5 text-white/90 hover:bg-white/10"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-pill bg-white/10 px-4 py-2 text-xs text-white"
                  >
                    Dashboard
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-pill btn-accent px-4 py-2 text-xs"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="btn-pill border border-white/20 px-4 py-2 text-xs text-white"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-pill border border-white/25 px-4 py-2 text-xs text-white"
                  >
                    Register
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-pill btn-accent px-4 py-2 text-xs"
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex justify-around border-t border-white/10 bg-[var(--nav)] px-2 py-2 pb-[calc(8px+env(safe-area-inset-bottom,0px))] md:hidden"
      >
        {[
          { href: "/", label: "Home", Icon: Home },
          { href: "/contacts", label: "Contacts", Icon: PhoneCall },
          { href: "/report", label: "Report", Icon: FileWarning },
          { href: "/guidelines", label: "Guides", Icon: BookOpen },
          { href: user ? "/dashboard" : "/login", label: user ? "Account" : "Login", Icon: User },
        ].map(({ href, label, Icon }) => {
          const active =
            pathname === href ||
            (href === "/dashboard" && pathname.startsWith("/dashboard"));
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-w-[56px] flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium ${
                active ? "font-bold text-[var(--accent)]" : "text-[#B9BFDC]"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
