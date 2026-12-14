import Image from "next/image";
import Link from "@/components/ui/IntentLink";
import { ArrowUpRight } from "lucide-react";
import type { City } from "@/lib/types";

export default function CityCard({ city, priority }: { city: City; priority?: boolean }) {
  const img = city.image_url || city.city_img_url;
  const name = city.title || city.name;
  return (
    <article className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl bg-ink text-white sm:aspect-[3/4]">
      {img && (
        <Image
          src={img}
          alt={name}
          fill
          unoptimized
          preload={priority}
          sizes="(min-width: 1024px) 311px, (min-width: 640px) 50vw, 100vw"
          className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-ink backdrop-blur">
        Popular destination
      </span>
      <div className="p-5">
        <h3 className="text-3xl font-extrabold tracking-tight">{name}</h3>
        {city.country && <p className="mt-0.5 text-sm text-white/75">{city.country}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link href={`/cities/${encodeURIComponent(city.name)}`} className="flex h-10 items-center justify-center gap-1 rounded-xl bg-white text-sm font-bold text-ink transition hover:bg-white/90">
            Explore <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/get-your-itinerary?city=${encodeURIComponent(city.name)}`}
            className="flex h-10 items-center justify-center rounded-xl bg-coral text-sm font-bold text-white transition hover:bg-coral-dark"
          >
            Plan trip
          </Link>
        </div>
      </div>
    </article>
  );
}
