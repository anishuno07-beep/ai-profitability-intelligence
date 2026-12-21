"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Cpu,
  Upload,
  Settings as SettingsIcon,
  TrendingUp,
  Lightbulb,
  FileBarChart,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useWorkspace } from "@/lib/workspace-context";
import { DataSourceBadge } from "./ui/DataSource";
import { cx } from "./ui/primitives";
import { SupabaseSetupNotice } from "./SupabaseSetupNotice";
import { createClient } from "@/lib/supabase/client";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/models", label: "Models", icon: Cpu },
  { href: "/insights", label: "Insights", icon: Lightbulb },
  { href: "/reports", label: "Reports", icon: FileBarChart },
  { href: "/import", label: "Import", icon: Upload },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
        <TrendingUp className="h-4.5 w-4.5" aria-hidden />
      </span>
      <span className="text-[15px] font-semibold leading-tight tracking-tight text-stone-900">
        AI Profitability
        <br />
        <span className="font-medium text-stone-500">Intelligence</span>
      </span>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { settings, status } = useWorkspace();
  const authConfigured = Boolean(getSupabasePublicEnv());

  async function handleSignOut() {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    router.replace("/auth/login");
    router.refresh();
  }

  if (pathname.startsWith("/auth/") || pathname === "/") return <>{children}</>;
  const initial = (settings.profileName || settings.workspaceName || "U").trim()[0]?.toUpperCase();

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-stone-200 bg-white lg:flex">
        <div className="px-5 py-5">
          <Link href="/dashboard" aria-label="AI Profitability Intelligence dashboard">
            <Logo />
          </Link>
        </div>
        <nav aria-label="Main" className="flex-1 space-y-1 px-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
                )}
              >
                <Icon className={cx("h-[18px] w-[18px]", active ? "text-emerald-700" : "text-stone-400")} aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="m-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-200 text-sm font-semibold text-stone-700">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-stone-900">{settings.workspaceName}</p>
              <p className="truncate text-xs text-stone-500">
                {status === "loading" ? "Loading profile…" : settings.profileName || "Add your name in Settings"}
              </p>
            </div>
          </div>
          {status === "ready" && <DataSourceBadge className="mt-3" />}
          {authConfigured && (
            <button type="button" onClick={handleSignOut} className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900">
              <LogOut className="h-4 w-4" aria-hidden /> Sign out
            </button>
          )}
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/" aria-label="AI Profitability Intelligence home">
          <Logo />
        </Link>
        <div className="flex items-center gap-3">
          {status === "ready" && <DataSourceBadge />}
          {authConfigured && <button type="button" onClick={handleSignOut} aria-label="Sign out" className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"><LogOut className="h-4 w-4" aria-hidden /></button>}
        </div>
      </header>

      <main className="px-4 pb-28 pt-6 sm:px-6 lg:ml-64 lg:px-10 lg:pb-12 lg:pt-10">
        <div className="mx-auto max-w-6xl">
          <SupabaseSetupNotice />
          {children}
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Main"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white lg:hidden"
      >
        <ul className="grid grid-cols-7">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "flex flex-col items-center gap-0.5 px-1 py-2.5 text-[11px] font-medium",
                    active ? "text-emerald-700" : "text-stone-500",
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
