import Link from "next/link";
import Image from "next/image";
import { CalendarDays, MapPin, Users } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDate, formatMoney } from "@/lib/format";
import type { Itinerary } from "@/lib/types";

export default function ItineraryCard({ itinerary: it, image, eager = false }: { itinerary: Itinerary; image?: string; eager?: boolean }) {
  const city = it.city_name || it.destination || "Trip";
  const stops = it.attraction_count ?? it.attractions?.length ?? 0;
  const cost = Number(it.total_cost);
  return (
    <Link href={`/dashboard/itineraries/${it.id}`} className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgba(19,41,75,0.35)]">
      <div className="relative h-36 overflow-hidden bg-ink">
        <Image src={image || "/images/adventures.jpg"} alt="" fill unoptimized loading={eager ? "eager" : "lazy"} sizes="400px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
        <span className="absolute bottom-3 left-4 flex items-center gap-1 text-sm font-bold text-white"><MapPin className="h-4 w-4" /> {city}</span>
        <StatusBadge status={it.status} className="absolute right-3 top-3 shadow-sm" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-[17px] leading-6 font-extrabold text-ink">{it.name || `${city} trip`}</h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink/75">
          <CalendarDays className="h-4 w-4 text-coral" />
          {formatDate(it.arrival_date, { day: "numeric", month: "short" })} – {formatDate(it.departure_date)}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-sm">
          <span className="flex items-center gap-3 text-ink/75">
            <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {it.number_of_travelers ?? 1}</span>
            <span>{stops} {stops === 1 ? "stop" : "stops"}</span>
          </span>
          {cost > 0 && <span className="font-extrabold text-ink">{formatMoney(cost, it.currency)}</span>}
        </div>
      </div>
    </Link>
  );
}
