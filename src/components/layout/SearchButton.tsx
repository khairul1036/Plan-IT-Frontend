"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

export default function SearchButton() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();

  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div ref={root} className="ml-auto shrink-0 lg:relative"
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (open && e.key === "Escape") close(); }}>
      <button ref={trigger} type="button" aria-label={open ? "Close search" : "Search attractions"}
        aria-expanded={open} onClick={() => setOpen(!open)}
        className="grid size-10 place-items-center rounded-full bg-ink/5 text-ink transition-colors hover:bg-coral/10 hover:text-coral-dark aria-expanded:bg-coral/10 aria-expanded:text-coral-dark">
        {open ? <X className="size-5" /> : <Search className="size-5" strokeWidth={1.8} />}
      </button>
      {open && (
        <form role="search"
          onSubmit={(e) => {
            e.preventDefault();
            close();
            router.push(q.trim() ? `/attractions?search=${encodeURIComponent(q.trim())}` : "/attractions");
          }}
          className="absolute inset-x-4 top-full z-50 mt-2 flex items-center gap-2 rounded-2xl border border-ink/10 bg-white p-2 pl-4 shadow-lg lg:inset-x-auto lg:right-0 lg:mt-7 lg:w-[360px]">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search attractions…" aria-label="Search attractions"
            className="h-10 min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink/50 lg:text-sm" />
          <button type="submit" className="h-10 rounded-xl bg-ink px-4 text-sm font-bold text-white hover:bg-brand-blue">
            Search
          </button>
        </form>
      )}
    </div>
  );
}
