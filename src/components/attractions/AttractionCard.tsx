import Link from "@/components/ui/IntentLink";
import { Clock, MapPin, Sparkles } from "lucide-react";
import AttractionMedia from "@/components/ui/AttractionMedia";
import { attractionImage, attractionPriceLabel, formatDuration } from "@/lib/format";
import type { Attraction } from "@/lib/types";

export default function AttractionCard({ attraction: a, priority }: { attraction: Attraction; priority?: boolean }) {
  const price = attractionPriceLabel(a);
  const duration = formatDuration(a.duration_hours);
  const bookable = a.bookability === "bookable";

  return (
    <Link
      href={`/attractions/${a.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-ink/[0.07] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(19,41,75,0.35)]"
    >
      <div className="relative">
        <AttractionMedia
          src={attractionImage(a)}
          alt={a.name}
          category={a.category}
          priority={priority}
          logoFallback
          className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03]"
          badge={
            a.category && a.category !== "Other" ? (
              <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink backdrop-blur">{a.category}</span>
            ) : null
          }
        />
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {bookable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-coral px-2.5 py-1 text-[11px] font-bold text-white shadow">
              <Sparkles className="h-3 w-3" /> Instant booking
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {a.city_name && (
          <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.08em] text-ink/50">
            <MapPin className="h-3.5 w-3.5" /> {a.city_name}
            {a.area && a.area !== a.city_name ? ` · ${a.area}` : ""}
          </p>
        )}
        <h3 className="mt-1.5 line-clamp-2 text-lg font-extrabold leading-snug text-ink group-hover:text-coral-dark">{a.name}</h3>
        {a.description && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/55">{a.description}</p>}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div className="text-sm">
            {duration && (
              <p className="flex items-center gap-1.5 text-ink/60">
                <Clock className="h-4 w-4 text-coral" /> {duration}
              </p>
            )}
            {price ? (
              <p className="mt-1 text-ink">
                {price !== "Free entry" && <span className="text-xs text-ink/50">From </span>}
                <span className="text-lg font-extrabold">{price}</span>
                {a.price_per_person && <span className="text-xs text-ink/50"> per person</span>}
              </p>
            ) : (
              <p className="mt-1 text-xs text-ink/45">{a.price_tier ? `Price tier ${a.price_tier}` : "See venue for prices"}</p>
            )}
          </div>
          <span className="shrink-0 rounded-xl bg-[#111] px-3.5 py-2 text-sm font-bold text-white transition-colors group-hover:bg-coral">
            View details
          </span>
        </div>
      </div>
    </Link>
  );
}
