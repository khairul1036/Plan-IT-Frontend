import type { Metadata } from "next";
import { BadgePercent, CreditCard, Globe2 } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import Container from "@/components/ui/Container";
import PartnerForm from "@/components/partner/PartnerForm";

export const metadata: Metadata = {
  title: "Become a Partner",
  description: "Join our curated network of attractions, experiences, and venues across all our destinations.",
};

const PERKS = [
  { icon: Globe2, title: "Get discovered", body: "Reach travelers whose interests match what you offer." },
  { icon: CreditCard, title: "Direct bookings", body: "Take bookings in PlanIT and receive payouts through Stripe Connect." },
  { icon: BadgePercent, title: "Free to join", body: "Register for free with no commitment." },
];

export default function PartnerPage() {
  return (
    <>
      <PageHero
        eyebrow="For venues & experiences"
        title="Partner with PlanIT today!"
        subtitle="Reach travelers planning their next visit to Budapest, Vienna or Prague."
      />
      <section className="flow-root bg-sand pb-12 sm:pb-16">
        <Container className="relative -mt-8 sm:-mt-10">
          <div className="mx-auto grid max-w-[1060px] overflow-hidden rounded-3xl bg-white shadow-[0_16px_48px_-24px_rgba(19,41,75,0.32)] ring-1 ring-ink/5 lg:grid-cols-[1fr_336px]">
            <PartnerForm />
            <aside className="bg-ink px-6 py-8 text-white sm:p-9 lg:px-7">
              <h2 className="text-xl font-extrabold">Why partner with PlanIT?</h2>
              <ul className="mt-6 divide-y divide-white/15">
                {PERKS.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex gap-3.5 py-6 first:pt-0 last:pb-0">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#ffab91]">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="font-bold">{title}</h3>
                      <p className="mt-1 text-sm leading-6 text-white/80">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
