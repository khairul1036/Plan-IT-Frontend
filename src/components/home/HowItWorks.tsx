import { CalendarCheck, CreditCard, Sparkles } from "lucide-react";
import Container from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";

const STEPS = [
  { icon: Sparkles, title: "Tell us your trip", body: "Destination, dates, budget and the experiences you love — it takes a minute." },
  { icon: CalendarCheck, title: "Get a day-by-day plan", body: "PlanIT builds an optimized itinerary with timed stops you can tweak, add to or regenerate." },
  { icon: CreditCard, title: "Book in one place", body: "Reserve partner venues securely. You're only charged once the venue confirms." },
];

export default function HowItWorks() {
  return (
    <section className="bg-ink py-16 text-white sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-serif text-xl italic text-coral">Plan smarter. Travel calmer.</p>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">How PlanIT works</h2>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="relative rounded-3xl bg-white/[0.06] p-7 ring-1 ring-white/10">
              <span className="absolute right-6 top-5 text-5xl font-extrabold text-white/10">0{i + 1}</span>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral text-white">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-2 leading-relaxed text-white/70">{body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 text-center">
          <ButtonLink href="/get-your-itinerary" size="lg">Get your itinerary</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
