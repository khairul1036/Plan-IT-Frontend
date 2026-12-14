import type { Metadata } from "next";
import Image from "next/image";
import { Compass, Heart, Timer } from "lucide-react";
import Container from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description: "PlanIT was created for travelers who love cities—but don’t want to plan them the hard way.",
};

const VALUES = [
  { icon: Compass, title: "Curation over clutter", body: "Local insight, cultural context and your preferences — not endless lists." },
  { icon: Timer, title: "The right pace", body: "PlanIT is not about doing everything. It's about doing the right things at the right pace." },
  { icon: Heart, title: "Room to breathe", body: "Every stop is researched and placed around your wider journey, with space for spontaneity." },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-sand">
        <Container className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="font-serif text-2xl italic text-brand-orange">Plan smarter. Travel calmer.</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">About PlanIT</h1>
            <p className="mt-6 text-xl font-semibold leading-relaxed text-ink">
              PlanIT was created for travelers who love cities—but don’t want to plan them the hard way.
            </p>
            <div className="mt-5 space-y-4 text-[17px] leading-relaxed text-ink/70">
              <p>
                We believe the best trips aren’t built around endless lists or rushed schedules. They’re shaped by rhythm,
                curiosity, and a sense of place. PlanIT helps you experience each destination in a way that feels thoughtful,
                personal, and unhurried.
              </p>
              <p>
                Instead of overwhelming you with options, we focus on curation. We combine local insight, cultural context,
                and your personal preferences to suggest experiences that genuinely fit together—whether that means wandering
                historic neighborhoods, discovering meaningful cultural sites, or finding places where food tells a story.
              </p>
              <p>
                PlanIT is not about doing everything.<br />
                It’s about doing the right things—at the right pace.
              </p>
              <p>
                Every recommendation is carefully researched, reviewed, and organized with the wider journey in mind.
                The result is intentionally simple: thoughtful suggestions, practical plans, and enough flexibility to make
                the experience your own.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/get-your-itinerary" size="lg">Plan your trip</ButtonLink>
              <ButtonLink href="/cities" variant="outline" size="lg">Explore cities</ButtonLink>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 -rotate-3 rounded-[36px] bg-coral/20" aria-hidden />
            <Image src="/images/about.jpg" alt="A traveler exploring a city" width={900} height={950} className="relative h-auto w-full rounded-[32px] object-cover shadow-2xl" preload />
          </div>
        </Container>
      </section>
      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-6 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-3xl p-7 ring-1 ring-ink/[0.08]">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-white"><Icon className="h-6 w-6" /></span>
                <h2 className="mt-5 text-xl font-bold text-ink">{title}</h2>
                <p className="mt-2 leading-relaxed text-ink/65">{body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
