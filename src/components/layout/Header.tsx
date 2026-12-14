import { Suspense } from "react";
import Logo from "@/components/ui/Logo";
import NavLinks from "./NavLinks";
import MobileMenu from "./MobileMenu";
import HeaderActions from "./HeaderActions";
import SearchButton from "./SearchButton";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-white shadow-[0_2px_12px_rgba(19,41,75,0.04)]">
      <div className="relative mx-auto flex h-[68px] max-w-[1208px] items-center gap-2 px-5 sm:px-6 lg:h-[84px] lg:gap-5 xl:gap-7">
        <Logo width={180} className="-ml-3 w-[145px] lg:-ml-4 lg:w-[160px] xl:w-[180px]" />

        <nav className="hidden flex-1 justify-center lg:flex" aria-label="Main">
          <Suspense fallback={<div className="w-[560px]" />}>
            <NavLinks />
          </Suspense>
        </nav>

        <SearchButton />
        <Suspense fallback={<div className="hidden w-[118px] lg:block" />}>
          <HeaderActions />
        </Suspense>
        <Suspense fallback={<div className="h-10 w-10 lg:hidden" />}>
          <MobileMenu />
        </Suspense>
      </div>
    </header>
  );
}
