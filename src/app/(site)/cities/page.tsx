import { Suspense } from "react";
import type { Metadata } from "next";
import CityDirectory from "@/components/cities/CityDirectory";
import { getCities } from "@/lib/api/public";

export const metadata: Metadata = {
  title: "Cities",
  description: "Explore curated destinations, then let PlanIT take care of the planning.",
};

async function CityList() {
  const cities = await getCities();
  return (
    <CityDirectory cities={cities.map(({ name, title, country, image_url, city_img_url }) => ({
      name, title, country, image_url: image_url || city_img_url,
    }))} />
  );
}

export default function CitiesPage() {
  return (
    <section className="mx-auto max-w-[1028px] px-5 pb-16 sm:px-6">
      <Suspense fallback={<CityDirectory />}>
        <CityList />
      </Suspense>
    </section>
  );
}
