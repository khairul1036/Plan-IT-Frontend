import { AttractionsLoading } from "@/components/loading/Public";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarHeart } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import Container from "@/components/ui/Container";
import Pagination from "@/components/ui/Pagination";
import { ButtonLink } from "@/components/ui/Button";
import AttractionFilters from "@/components/attractions/AttractionFilters";
import AttractionGrid, { AttractionGridSkeleton } from "@/components/attractions/AttractionGrid";
import { getAttractions, getCities, getCity } from "@/lib/api/public";

const PER_PAGE = 24;

export async function generateStaticParams() {
  const cities = await getCities();
  return cities.map((c) => ({ name: c.name }));
}

export async function generateMetadata({ params }: PageProps<"/cities/[name]">): Promise<Metadata> {
  const name = decodeURIComponent((await params).name);
  return { title: `Things to do in ${name}`, description: `Curated attractions, tours and experiences in ${name}, planned by PlanIT.` };
}

async function CityResults({ name, searchParams }: { name: string; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const category = one(sp.category);
  const search = one(sp.search);
  const { attractions, pagination } = await getAttractions({ city: name, category, search, page, limit: PER_PAGE });
  const totalPages = pagination?.totalPages ?? pagination?.total_pages ?? 1;
  const hrefFor = (p: number) => {
    const u = new URLSearchParams(Object.entries({ category, search, page: p > 1 ? String(p) : "" }).filter(([, v]) => v));
    return `/cities/${encodeURIComponent(name)}${u.size ? `?${u}` : ""}`;
  };
  return (
    <>
      <p className="mb-5 text-sm text-ink/60">
        <strong className="text-ink">{pagination?.total ?? attractions.length}</strong> things to do in {name}
      </p>
      <AttractionGrid attractions={attractions} />
      <div className="mt-12">
        <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
      </div>
    </>
  );
}

async function CityHero({ name }: { name: string }) {
  const city = await getCity(name);
  if (!city) notFound();
  const title = city.title || city.name;

  return (
    <PageHero eyebrow={city.country || "Destination"} title={title} subtitle={city.description || `Curated sights, food and experiences in ${title}, ready to drop into your itinerary.`} image={city.image_url || city.city_img_url || undefined}>
        <ButtonLink href={`/get-your-itinerary?city=${encodeURIComponent(city.name)}`} size="lg">
          <CalendarHeart className="h-5 w-5" /> Plan a trip to {title}
        </ButtonLink>
    </PageHero>
  );
}

async function CityPage({ params, searchParams }: PageProps<"/cities/[name]">) {
  const name = decodeURIComponent((await params).name);
  return (
    <>
      <CityHero name={name} />
      <section className="bg-sand pb-20">
        <Container className="relative z-10 -mt-8 sm:-mt-10">
          <AttractionFilters cities={[]} hideCity />
          <div className="mt-8">
            <Suspense fallback={<AttractionGridSkeleton />}>
              <CityResults name={name} searchParams={searchParams} />
            </Suspense>
          </div>
        </Container>
      </section>
    </>
  );
}

export default function Page(props: PageProps<"/cities/[name]">) {
  return (
    <Suspense fallback={<AttractionsLoading />}>
      <CityPage {...props} />
    </Suspense>
  );
}
