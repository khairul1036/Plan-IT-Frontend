import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { FOOTER_LINKS } from "@/constants/navigation";
import ScrollToTop from "./ScrollToTop";

export default function Footer() {
  return (
    <footer className="bg-ink px-6 text-white">
      <div className="mx-auto grid max-w-[1080px] gap-8 py-10 md:grid-cols-[1fr_1.6fr_auto] md:gap-12">
        <Logo width={260} className="-my-3 -ml-4 w-[190px] self-start brightness-0 invert lg:-ml-6 lg:w-[260px]" />

        <div className="max-w-[390px]">
          <h2 className="font-serif text-2xl font-semibold">About PlanIT</h2>
          <p className="mt-3 text-sm leading-6 text-white/80">
            PlanIT curates city-focused travel experiences designed to feel personal, intentional, and unhurried.
          </p>
          <p className="mt-3 text-sm font-semibold text-[#ffab91]">Plan smarter. Travel calmer.</p>
        </div>

        <div>
          <h2 className="font-serif text-2xl font-semibold">Quick links</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/85">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-[#ffab91]">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-5 border-t border-white/20 py-5">
        <p className="text-xs leading-5 text-white/75 sm:text-sm">
          &copy; 2026 by Divine Enterprises Kft. All rights reserved.
        </p>
        <ScrollToTop />
      </div>
    </footer>
  );
}
