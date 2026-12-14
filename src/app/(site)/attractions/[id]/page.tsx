import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Baby,
  CalendarCheck,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  Sparkles,
  Tag,
  Ticket,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Container from "@/components/ui/Container";
import AttractionMedia from "@/components/ui/AttractionMedia";
import { AttractionLoading } from "@/components/loading/Public";
import BookingCard from "@/components/attraction-detail/BookingCard";
import MobilePriceBar from "@/components/attraction-detail/MobilePriceBar";
import ShareButton from "@/components/attraction-detail/ShareButtons";
import AttractionCard from "@/components/attractions/AttractionCard";
import { getAttraction, getAttractions, getCity } from "@/lib/api/public";
import { attractionImage, attractionPriceLabel, formatDuration } from "@/lib/format";
import { WEEKDAYS } from "@/lib/schedule";
import type { Attraction } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/attractions/[id]">): Promise<Metadata> {
  const a = await getAttraction((await params).id);
  if (!a) return { title: "Attraction not found" };
  return { title: `${a.name}${a.city_name ? `, ${a.city_name}` : ""}`, description: a.description?.slice(0, 160) };
}

function Feature({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink/[0.05] text-ink">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div className="pt-0.5">
        <p className="text-[17px] font-bold text-ink">{title}</p>
        {children && <div className="mt-0.5 text-[15px] leading-relaxed text-ink/60">{children}</div>}
      </div>
    </li>
  );
}

function features(a: Attraction) {
  const list: { icon: LucideIcon; title: string; body?: React.ReactNode }[] = [];
  const duration = formatDuration(a.duration_hours);
  if (a.bookability === "bookable")
    list.push({ icon: Sparkles, title: "Instant online booking", body: "Reserve your spot now. Payment is authorised today and captured only after the venue confirms." });
  else if (a.bookability === "comingSoon") list.push({ icon: Sparkles, title: "Online booking coming soon", body: "Book directly with the venue for now." });
  if (duration) list.push({ icon: Clock, title: `Duration ${duration}`, body: "Plan your day around this — PlanIT schedules it for you in an itinerary." });
  const price = attractionPriceLabel(a);
  if (price) list.push({ icon: Wallet, title: price === "Free entry" ? "Free entry" : `${price}${a.price_per_person ? " per person" : ""}`, body: a.price_tier ? `Price tier ${a.price_tier}` : undefined });
  if (a.kids_friendly) list.push({ icon: Baby, title: "Kid friendly", body: "Suitable for families travelling with children." });
  if (a.area || a.city_name) list.push({ icon: MapPin, title: "Location", body: [a.area, a.city_name].filter((v, i, arr) => v && arr.indexOf(v) === i).join(", ") });
  if (a.operating_days?.length)
    list.push({ icon: CalendarCheck, title: "Open on", body: a.operating_days.map((d) => d[0].toUpperCase() + d.slice(1, 3)).join(" · ") });
  if (a.type) list.push({ icon: Ticket, title: a.type, body: a.category && a.category !== "Other" ? a.category : undefined });
  return list;
}

async function Related({ a }: { a: Attraction }) {
  if (!a.city_name) return null;
  const { attractions } = await getAttractions({ city: a.city_name, category: a.category !== "Other" ? a.category : undefined, limit: 4 });
  const more = attractions.filter((x) => x.id !== a.id).slice(0, 3);
  if (!more.length) return null;
  return (
    <section className="mt-20">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">Discover more in {a.city_name}</h2>
        <Link href={`/cities/${encodeURIComponent(a.city_name)}`} className="hidden shrink-0 text-sm font-bold text-coral-dark hover:underline sm:block">
          See all →
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {more.map((x) => <AttractionCard key={x.id} attraction={x} />)}
      </div>
    </section>
  );
}

async function CityTile({ name }: { name?: string }) {
  const city = name ? await getCity(name) : null;
  const img = city?.image_url || city?.city_img_url;
  if (!name) return <AttractionMedia alt="PlanIT" logoFallback className="h-full rounded-3xl" />;
  const cityName = city?.name || name;
  return (
    <Link href={`/cities/${encodeURIComponent(cityName)}`} aria-label={`Explore ${cityName}`} className="group block h-full overflow-hidden rounded-3xl">
      <AttractionMedia
        src={img}
        alt={cityName}
        logoFallback
        className="h-full w-full"
        sizes="33vw"
        photoOverlay={
          <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-3xl font-extrabold text-white drop-shadow">
            {cityName}
          </span>
        }
      />
    </Link>
  );
}

async function AttractionDetail({ params }: PageProps<"/attractions/[id]">) {
  const a = await getAttraction((await params).id);
  if (!a) notFound();

  const img = attractionImage(a);
  const tags = (a.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  const hours = a.opening_hours && Object.keys(a.opening_hours).length ? a.opening_hours : null;
  const external = a.affiliate_url || a.url;

  return (
    <>
      <Container className="pt-6 lg:pt-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-ink/55">
          <Link href="/" className="hover:text-ink">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/attractions" className="hover:text-ink">Attractions</Link>
          {a.city_name && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link href={`/cities/${encodeURIComponent(a.city_name)}`} className="hover:text-ink">{a.city_name}</Link>
            </>
          )}
        </nav>

        {/* Gallery */}
        <div className="mt-5 grid gap-3 lg:h-[460px] lg:grid-cols-3 lg:grid-rows-2">
          <AttractionMedia src={img} alt={a.name} logoFallback priority sizes="(min-width:1024px) 66vw, 100vw" className="aspect-[4/3] rounded-3xl lg:col-span-2 lg:row-span-2 lg:aspect-auto lg:h-full" />
          <div className="hidden lg:block">
            <AttractionMedia alt="PlanIT" logoFallback className="h-full rounded-3xl" />
          </div>
          <div className="hidden lg:block">
            <Suspense fallback={<div className="h-full animate-pulse rounded-3xl bg-ink/[0.06]" />}>
              <CityTile name={a.city_name} />
            </Suspense>
          </div>
        </div>

        <div className="mt-8 grid gap-10 pb-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
          <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-coral-dark">{a.category && a.category !== "Other" ? a.category : a.type || "Experience"}</p>
                <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[44px]">
                  {a.city_name ? `${a.city_name}: ` : ""}
                  {a.name}
                </h1>
              </div>
              <ShareButton title={a.name} />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {a.bookability === "bookable" && <span className="rounded-md bg-coral px-2.5 py-1 text-sm font-bold text-white">Book online</span>}
              {a.partner_type === "direct_partner" && <span className="rounded-md bg-ink px-2.5 py-1 text-sm font-bold text-white">PlanIT partner</span>}
              {a.kids_friendly && <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-sm font-bold text-emerald-800">Kid friendly</span>}
              {a.area && <span className="flex items-center gap-1 text-sm text-ink/60"><MapPin className="h-4 w-4" /> {a.area}</span>}
            </div>

            {a.description && <p className="mt-6 text-lg leading-relaxed text-ink/80">{a.description}</p>}

            <ul className="mt-10 space-y-6">
              {features(a).map((f) => (
                <Feature key={f.title} icon={f.icon} title={f.title}>{f.body}</Feature>
              ))}
            </ul>

            {hours && (
              <section className="mt-12">
                <h2 className="text-2xl font-extrabold text-ink">Opening hours</h2>
                <dl className="mt-4 divide-y divide-ink/10 rounded-2xl border border-ink/10">
                  {WEEKDAYS.slice(1).concat("sunday").filter((d) => hours[d]).map((d) => (
                    <div key={d} className="flex justify-between px-5 py-3 text-[15px]">
                      <dt className="capitalize text-ink/70">{d}</dt>
                      <dd className="font-semibold text-ink">{hours[d]}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {tags.length > 0 && (
              <section className="mt-12">
                <h2 className="text-2xl font-extrabold text-ink">Good to know</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 px-3.5 py-1.5 text-sm text-ink/75">
                      <Tag className="h-3.5 w-3.5 text-coral" /> {t}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {external && (
              <a href={external} target="_blank" rel="noopener noreferrer" className="mt-12 flex items-center justify-between gap-4 rounded-2xl border border-ink/12 p-5 transition hover:border-coral">
                <span>
                  <span className="block font-bold text-ink">Official website</span>
                  <span className="block truncate text-sm text-ink/55">{new URL(external).hostname.replace(/^www\./, "")}</span>
                </span>
                <ExternalLink className="h-5 w-5 shrink-0 text-coral" />
              </a>
            )}
          </div>

          <aside className="lg:sticky lg:top-32 lg:self-start">
            <BookingCard attraction={a} />
          </aside>
        </div>

        <Suspense fallback={null}>
          <Related a={a} />
        </Suspense>
        <div className="h-24 lg:h-20" />
      </Container>
      <MobilePriceBar attraction={a} />
    </>
  );
}

export default function Page(props: PageProps<"/attractions/[id]">) {
  return (
    <Suspense fallback={<AttractionLoading />}>
      <AttractionDetail {...props} />
    </Suspense>
  );
}
