"use client";

import { useEffect } from "react";
import { loadCityImages } from "@/hooks/useCityImages";
import { prepareDashboard } from "@/lib/api/endpoints";
import { AuthDialog } from "@/components/auth/AuthDialog";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, ChevronRight, ShieldCheck, LayoutDashboard, LogOut, Ticket, User } from "lucide-react";
import { DashboardLoading } from "@/components/loading/Dashboard";
import { displayName, useAuth } from "@/context/AuthContext";
import { initials } from "@/lib/format";
import { cn } from "@/lib/cn";

const NAV = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My itineraries", href: "/dashboard/itineraries", icon: CalendarDays },
  { label: "Bookings", href: "/dashboard/bookings", icon: Ticket },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

function isActive(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
}

// Keep the auth guard inside each page so Next can prerender and validate every route.
export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const { status, user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status !== "loading") return;
    prepareDashboard(pathname);
    if (pathname === "/dashboard" || pathname.startsWith("/dashboard/itineraries")) {
      loadCityImages().catch(() => {});
    }
  }, [pathname, status]);

  if (status === "guest") {
    return <AuthDialog initial="login" dismiss={() => router.replace("/")} complete={() => router.refresh()} />;
  }
  if (status === "loading") return <DashboardLoading path={pathname} />;

  const name = displayName(user) || "Traveler";
  const item = "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-colors";

  return (
    <div className="mx-auto grid max-w-[1264px] items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(250px,24%)_minmax(0,1fr)] lg:gap-7 lg:py-9">
      <aside className="min-w-0 rounded-2xl border border-ink/10 bg-white p-4 shadow-sm lg:sticky lg:top-28 lg:p-5">
        <div className="flex items-center gap-3.5 border-b border-ink/[0.07] pb-4 lg:pb-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-orange-400 to-[#f25c3a] font-extrabold text-white">
            {initials(name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-extrabold text-ink">{name}</p>
            {user?.email_verified ? (
              <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                <ShieldCheck className="size-3.5" /> Verified traveler
              </span>
            ) : <p className="truncate text-sm text-ink/65">{user?.email}</p>}
          </div>
          <button type="button" aria-label="Log out" onClick={() => { logout(); router.replace("/"); }}
            className="ml-auto p-2 text-rose-600 lg:hidden"><LogOut className="size-5" /></button>
        </div>

        <nav className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:my-5 lg:grid-cols-1" aria-label="Dashboard">
          {NAV.map(({ label, href, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link key={href} href={href}
                onMouseEnter={() => !active && prepareDashboard(href)}
                onFocus={() => !active && prepareDashboard(href)}
                onTouchStart={() => !active && prepareDashboard(href)}
                aria-current={active ? "page" : undefined}
                className={cn(item, "max-lg:gap-2 max-lg:px-2 max-lg:text-[13px]", active
                  ? "bg-ink text-white shadow-sm"
                  : "text-ink/80 hover:bg-ink/5 hover:text-ink")}>
                <Icon className="size-4 shrink-0" />
                {label}
                <ChevronRight className="ml-auto hidden size-4 opacity-70 lg:block" />
              </Link>
            );
          })}
        </nav>
        <div className="hidden border-t border-ink/[0.07] pt-4 lg:block">
          <button type="button" onClick={() => { logout(); router.replace("/"); }}
            className={cn(item, "w-full text-rose-600 hover:bg-rose-50")}>
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      </aside>
      <div className="min-w-0 wrap-anywhere">{children}</div>
    </div>
  );
}
