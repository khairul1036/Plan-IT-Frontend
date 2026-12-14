"use client";

import { useState } from "react";
import HeaderActions from "./HeaderActions";
import { Menu, X } from "lucide-react";
import NavLinks from "./NavLinks";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="lg:hidden" onBlur={(e) => {
      if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
    }}>
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-ink/5"
      >
        {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-40 border-t border-black/5 bg-white px-4 pb-6 pt-3 shadow-xl">
          <NavLinks vertical onNavigate={close} />
          <HeaderActions onNavigate={close} />
        </div>
      )}
    </div>
  );
}
