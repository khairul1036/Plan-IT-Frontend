"use client";

import Link from "@/components/ui/IntentLink";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, isActivePath } from "@/constants/navigation";

export default function NavLinks({ onNavigate, vertical = false }: { onNavigate?: () => void; vertical?: boolean }) {
  const pathname = usePathname();

  return (
    <ul className={vertical ? "flex flex-col gap-1" : "flex items-center gap-5 xl:gap-8"}>
      {NAV_ITEMS.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={
                vertical
                  ? `block rounded-xl px-4 py-3 text-base font-semibold ${active ? "bg-coral/10 text-coral" : "text-ink hover:bg-ink/5"}`
                  : `relative block whitespace-nowrap py-3 text-sm font-semibold transition-colors hover:text-coral-dark ${active ? "text-ink after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:rounded-full after:bg-coral" : "text-ink/75"}`
              }
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
