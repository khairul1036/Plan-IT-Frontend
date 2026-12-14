import { Suspense } from "react";
import type { Metadata } from "next";
import { CalendarHeart } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import Container from "@/components/ui/Container";
import Pagination from "@/components/ui/Pagination";
import { ButtonLink } from "@/components/ui/Button";
import AttractionFilters from "@/components/attractions/AttractionFilters";
import AttractionGrid, { AttractionGridSkeleton } from "@/components/attractions/AttractionGrid";
import { getAttractions, getCities } from "@/lib/api/public";

export const metadata: Metadata = {
  title: "Attractions",
  description: "Browse curated attractions across all our destinations, organized for smarter itineraries.",
};

const PER_PAGE = 24;
type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Filters() {
  const cities = await getCities();
  return <AttractionFilters cities={cities.map((c) => c.name)} />;
}

async function Results({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const q = { city: one(sp.city), category: one(sp.category), search: one(sp.search) };
  const { attractions, pagination } = await getAttractions({ ...q, page, limit: PER_PAGE });
  const total = pagination?.total ?? attractions.length;
  const totalPages = pagination?.totalPages ?? pagination?.total_pages ?? 1;
  const from = total ? (page - 1) * PER_PAGE + 1 : 0;

  const hrefFor = (p: number) => {
    const u = new URLSearchParams(Object.entries({ ...q, page: p > 1 ? String(p) : "" }).filter(([, v]) => v));
    return `/attractions${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <p className="mb-5 text-sm text-ink/60">
        Showing <strong className="text-ink">{from}–{from + attractions.length - 1 < from ? 0 : from + attractions.length - 1}</strong> of{" "}
        <strong className="text-ink">{total}</strong> attractions
      </p>
      <AttractionGrid attractions={attractions} />
      <div className="mt-12">
        <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
      </div>
    </>
  );
}

export default function AttractionsPage({ searchParams }: PageProps<"/attractions">) {
  return (
    <>
      <PageHero
        image="/images/attractions-london.jpg"
        eyebrow="Attractions"
        title="Discover & Book Your Favorite Places"
        subtitle="Find museums, landmarks and tours to add to your trip."
      >
        <ButtonLink href="/get-your-itinerary" size="lg">
          <CalendarHeart className="size-5" /> Get your custom itinerary
        </ButtonLink>
      </PageHero>

      <section className="flow-root bg-sand pb-20">
        <Container className="relative z-10 -mt-8 sm:-mt-10">
          <Suspense fallback={<div className="h-[176px] rounded-2xl bg-white shadow min-[430px]:h-[122px] sm:h-[126px] md:h-[72px]" />}>
            <Filters />
          </Suspense>
          <div className="mt-8">
            <Suspense fallback={<AttractionGridSkeleton />}>
              <Results searchParams={searchParams} />
            </Suspense>
          </div>
        </Container>
      </section>
    </>
  );
}
