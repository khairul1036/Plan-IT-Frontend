import Link from "next/link";
import CityCard from "@/components/cities/CityCard";
import Container from "@/components/ui/Container";
import SectionHeading from "./SectionHeading";
import { getCities } from "@/lib/api/public";

export default async function PopularCities() {
  const cities = (await getCities()).slice(0, 4);
  if (!cities.length) return null;
  return (
    <section className="bg-sand py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Where to next?" title="Popular destinations" href="/cities" linkLabel="All cities" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cities.map((c) => <CityCard key={c.name} city={c} />)}
        </div>
        <Link href="/cities" className="mt-6 block text-center text-sm font-bold text-coral-dark sm:hidden">See all cities →</Link>
      </Container>
    </section>
  );
}
