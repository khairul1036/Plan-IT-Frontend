"use client";

import { useAuthDialog } from "@/components/auth/AuthDialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MapPin, Star, CalendarDays, User } from "lucide-react";
import { isActivePath } from "@/constants/navigation";
import { useAuth } from "@/context/AuthContext";

// Bottom tab bar on phones, mirroring the PlanIT mobile app.
export default function MobileTabBar() {
  const pathname = usePathname();
  const openAuth = useAuthDialog();
  const { status } = useAuth();
  const tabs = [
    { label: "Home", href: "/", icon: Home },
    { label: "Cities", href: "/cities", icon: MapPin },
    { label: "Attractions", href: "/attractions", icon: Star },
    { label: "Itinerary", href: "/get-your-itinerary", icon: CalendarDays },
    { label: "Profile", href: "/dashboard", icon: User },
  ];

  return (
    <>
      <div className="h-[76px] lg:hidden" aria-hidden />
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 rounded-t-[26px] border-t-2 border-coral/70 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(0,0,0,0.06)] lg:hidden"
      >
        <ul className="grid h-[72px] grid-cols-5">
          {tabs.map(({ label, href, icon: Icon }) => {
            const active = isActivePath(pathname, href);
            return (
              <li key={label}>
                <Link
                  href={href}
                  onClick={(event) => {
                    if (href === "/dashboard" && status === "guest") {
                      event.preventDefault();
                      openAuth("login", true);
                    }
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-bold ${active ? "text-coral" : "text-[#9a9a9a]"}`}
                >
                  <Icon className="h-[22px] w-[22px]" fill={active ? "currentColor" : "none"} strokeWidth={active ? 1.5 : 2} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
