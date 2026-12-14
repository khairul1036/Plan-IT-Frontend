"use client";

import Link from "next/link";
import { Clock, ExternalLink, Trash2 } from "lucide-react";
import AttractionMedia from "@/components/ui/AttractionMedia";
import { Button, buttonClass } from "@/components/ui/Button";
import { attractionImage, attractionPriceLabel, formatDuration, formatTime } from "@/lib/format";
import type { ItineraryStop } from "@/lib/types";

export default function StopCard({
  stop,
  index,
  onRemove,
  onBook,
  busy,
}: {
  stop: ItineraryStop;
  index: number;
  onRemove: () => void;
  onBook: () => void;
  busy?: "remove" | "book" | "";
}) {
  const a = stop.attraction;
  const duration = formatDuration(a.duration_hours);
  const price = attractionPriceLabel(a);
  const external = a.affiliate_url || a.url;

  return (
    <li className="relative pl-12 sm:pl-16">
      <span className="absolute left-0 top-6 flex h-9 w-9 items-center justify-center rounded-full bg-coral text-sm font-extrabold text-white ring-4 ring-[#f7f9fb] sm:left-2">{index}</span>
      <article className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm md:flex">
        <Link href={`/attractions/${a.id}`} className="block md:w-[32%] md:shrink-0">
          <AttractionMedia src={attractionImage(a)} alt={a.name} logoFallback className="aspect-[16/9] h-full w-full md:aspect-auto md:min-h-52" sizes="(min-width:768px) 256px, 100vw" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              {stop.suggested_time && <p className="text-sm font-extrabold text-coral-dark">{formatTime(stop.suggested_time)}</p>}
              <Link href={`/attractions/${a.id}`} className="mt-0.5 block text-lg font-extrabold text-ink hover:text-coral-dark">{a.name}</Link>
            </div>
            <button type="button" onClick={onRemove} disabled={!!busy} aria-label={`Remove ${a.name}`} className="rounded-lg p-2 text-ink/60 hover:bg-red-50 hover:text-red-600 disabled:opacity-40">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          {a.description && <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-ink/75">{a.description}</p>}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
              {duration && (
                <span className="flex items-center gap-1.5 text-ink/70"><Clock className="h-4 w-4 text-coral" /> {duration}</span>
              )}
              {price && <span className="font-extrabold text-coral-dark">{price}{a.price_per_person ? " per person" : ""}</span>}
            </div>
            <div className="flex flex-wrap gap-2">
              {a.bookability === "bookable" && (
                <Button size="sm" onClick={onBook} loading={busy === "book"}>Book</Button>
              )}
              {external && (
                <a href={external} target="_blank" rel="noopener noreferrer" className={buttonClass("dark", "sm")}>
                  Visit site <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}
