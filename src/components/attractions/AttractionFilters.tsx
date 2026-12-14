"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Loader2, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { CATEGORY_NAMES } from "@/lib/categories";

export default function AttractionFilters({ cities, hideCity }: { cities: string[]; hideCity?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const timer = useRef<number | undefined>(undefined);
  const requested = useRef(params.toString());

  useEffect(() => {
    if (!pending) requested.current = params.toString();
  }, [params, pending]);

  useEffect(() => {
    function restoreSearch() {
      window.clearTimeout(timer.current);
      const current = new URLSearchParams(window.location.search);
      requested.current = current.toString();
      setSearch(current.get("search") ?? "");
    }
    window.addEventListener("popstate", restoreSearch);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("popstate", restoreSearch);
    };
  }, []);

  const city = params.get("city") ?? "";
  const category = params.get("category") ?? "";

  function update(next: Record<string, string>, replace = false) {
    window.clearTimeout(timer.current);
    const sp = new URLSearchParams(requested.current);
    for (const [k, v] of Object.entries({ search: search.trim(), ...next })) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    sp.delete("page");
    requested.current = sp.toString();
    const href = `${pathname}${sp.size ? `?${sp}` : ""}`;
    startTransition(() => {
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    });
  }

  function handleSearch(value: string) {
    setSearch(value);
    window.clearTimeout(timer.current);
    const term = value.trim();
    if (!term) update({ search: "" }, true);
    else timer.current = window.setTimeout(() => update({ search: term }, true), 250);
  }

  const hasFilters = city || category || params.get("search");

  return (
    <div className="rounded-2xl bg-white p-3 shadow-[0_8px_28px_-12px_rgba(19,41,75,0.25)] ring-1 ring-ink/10 sm:p-3.5">
      <div className="flex flex-col gap-2.5 md:flex-row">
        <form
          role="search"
          className="flex h-11 min-w-0 items-center gap-2.5 rounded-xl border border-ink/15 px-3.5 transition focus-within:border-coral focus-within:ring-2 focus-within:ring-coral/15 md:flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            update({ search: search.trim() });
          }}
        >
          <button type="submit" aria-label="Search" className="shrink-0 text-brand-blue hover:text-coral-dark">
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
          </button>
          <input
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search attractions and tours"
            aria-label="Search attractions"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink/55"
          />
          {search && (
            <button type="button" aria-label="Clear search" onClick={() => { setSearch(""); update({ search: "" }); }} className="text-ink/40 hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        <div className="grid gap-2.5 min-[430px]:grid-cols-2 md:flex">
          {!hideCity && (
            <FilterSelect label="All cities" icon={MapPin} value={city} options={cities} onChange={(city) => update({ city })} />
          )}
          <FilterSelect label="All categories" icon={SlidersHorizontal} value={category} options={CATEGORY_NAMES}
            onChange={(category) => update({ category })} wide />
        </div>
      </div>

      {hasFilters && (
        <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
          {[city && ["city", city], category && ["category", category], params.get("search") && ["search", `“${params.get("search")}”`]]
            .filter(Boolean)
            .map((f) => {
              const [key, label] = f as [string, string];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => { if (key === "search") setSearch(""); update({ [key]: "" }); }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink/[0.06] px-3 py-1.5 text-sm font-semibold text-ink hover:bg-ink/10"
                >
                  {label} <X className="h-3.5 w-3.5" />
                </button>
              );
            })}
          <button type="button" onClick={() => { setSearch(""); update({ city: "", category: "", search: "" }); }} className="text-sm font-semibold text-coral-dark hover:underline">
            Clear all
          </button>
        </div>
      )}

    </div>
  );
}

function FilterSelect({ label, icon: Icon, value, options, onChange, wide }: {
  label: string;
  icon: typeof MapPin;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  wide?: boolean;
}) {
  return (
    <label className={`relative flex h-11 min-w-0 items-center rounded-xl border transition hover:border-ink/30 focus-within:border-coral focus-within:ring-2 focus-within:ring-coral/15 ${wide ? "min-[430px]:only:col-span-2 md:w-56" : "md:w-44"} ${value ? "border-coral/60 bg-coral/5" : "border-ink/15"}`}>
      <Icon className="pointer-events-none absolute left-3.5 size-4 text-brand-blue" aria-hidden />
      <select
        aria-label={label}
        className="h-full w-full cursor-pointer appearance-none truncate rounded-xl bg-transparent pr-8 pl-10 text-sm font-semibold text-ink outline-none"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{label}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-4 text-ink/55" aria-hidden />
    </label>
  );
}
