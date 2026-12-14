import type { Metadata } from "next";
import Image from "next/image";
import ItineraryForm from "@/components/itinerary/ItineraryForm";
import { getCities, getExperienceTypes } from "@/lib/api/public";

export const metadata: Metadata = {
  title: "Get your itinerary",
  description: "Choose your destination, dates and interests for a personalized itinerary.",
};

export default async function GetYourItineraryPage() {
  // Both reads are cached, so the complete form is part of the prerendered HTML.
  const [cities, experienceTypes] = await Promise.all([getCities(), getExperienceTypes()]);
  return (
    <>
      <header className="relative isolate bg-ink px-5 pt-10 pb-16 text-center text-white sm:pt-14 sm:pb-20">
        <Image src="/images/about.jpg" alt="" fill preload sizes="100vw" className="-z-20 object-cover object-[50%_32%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/50 via-ink/65 to-ink/80" />
        <p className="text-xs font-bold tracking-[0.2em] uppercase">AI trip planner</p>
        <h1 className="mt-2 text-[28px] leading-tight font-extrabold tracking-tight text-balance sm:text-[38px]">
          Get Your Personalized Itinerary
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-balance sm:text-[15px]">
          Pick a city, set your dates and tell us what you’d like to explore.
        </p>
      </header>
      <section className="flow-root bg-sand px-3 pb-12 sm:px-6">
        <div className="relative mx-auto -mt-8 max-w-[820px]">
          <ItineraryForm cities={cities.map(city => city.name)} experienceTypes={experienceTypes} />
        </div>
      </section>
    </>
  );
}
