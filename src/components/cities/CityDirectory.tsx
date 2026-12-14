"use client";

import { useState } from "react";
import { MapPinned } from "lucide-react";
import type { City } from "@/lib/types";
import EmptyState from "@/components/ui/EmptyState";
import CityCard from "./CityCard";

// Some city records don't include a country.
const countryByCity: Record<string, string> = {
  Barcelona: "Spain", Madrid: "Spain", Berlin: "Germany", Budapest: "Hungary",
  London: "United Kingdom UK England", Paris: "France", Prague: "Czechia Czech Republic",
  Rome: "Italy", Vienna: "Austria", Warsaw: "Poland",
};

export default function CityDirectory({ cities }: { cities?: City[] }) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const matches = cities?.filter(({ name, title, country }) =>
    [name, title, country, countryByCity[name]].some((text) => text?.toLowerCase().includes(search)),
  );

  return (
    <>
      <header className="flex flex-col gap-5 py-9 md:flex-row md:items-end md:justify-between md:pb-12">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold text-black">Explore Destinations</h1>
          <p className="mt-2 text-sm text-ink/80">Explore curated destinations, then let PlanIT take care of the planning.</p>
        </div>
        <input
          type="search"
          aria-label="Search by city or country"
          placeholder="Search by city or country ..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          disabled={!cities?.length}
          className="h-10 w-full border border-neutral-500 bg-white px-3.5 text-[15px] text-ink placeholder:text-ink/65 focus:outline-brand-blue md:w-[316px]"
        />
      </header>
      {matches?.length === 0 ? (
        <EmptyState
          icon={MapPinned}
          title={cities?.length ? "No matching destinations" : "Destinations unavailable"}
          description={cities?.length ? "Try another city or country." : "Please refresh in a moment."}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy={!cities}>
          {matches ? matches.map((city, index) => (
            <CityCard key={city.name} city={city} priority={index < 3} />
          )) : Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-3xl bg-ink/[0.07] sm:aspect-[3/4]" />
          ))}
        </div>
      )}
    </>
  );
}
