"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, CreditCard, MapPinned, Sparkles, Ticket, type LucideIcon } from "lucide-react";
import ItineraryCard from "@/components/dashboard/ItineraryCard";
import { paymentAction } from "@/lib/booking-payment";
import BookingRow from "@/components/dashboard/BookingRow";
import { OverviewLoading } from "@/components/loading/Dashboard";
import Alert, { InlineAlert } from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { displayName, useAuth } from "@/context/AuthContext";
import { useAsync } from "@/hooks/useAsync";
import { useCityImages } from "@/hooks/useCityImages";
import { bookingApi, itineraryApi } from "@/lib/api/endpoints";
import { todayKey } from "@/lib/format";

function Stat({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: number | string; tone: string }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm xl:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[28px] leading-tight font-extrabold text-ink tabular-nums">{value}</p>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}><Icon className="size-5" /></span>
      </div>
      <p className="mt-2 text-sm leading-5 font-semibold text-ink/75">{label}</p>
    </div>
  );
}

export default function Page() {
  return <DashboardShell><DashboardHome /></DashboardShell>;
}

function DashboardHome() {
  const { user } = useAuth();
  const images = useCityImages();
  const { data, loading, error } = useAsync(async () => {
    const [itineraries, all] = await Promise.all([itineraryApi.list(), bookingApi.list("all", 1, 100)]);
    return { itineraries, bookings: all.bookings ?? [] };
  });

  const firstName = displayName(user).split(" ")[0];

  if (loading) return <OverviewLoading />;
  if (error) return <Alert tone="error">{error}</Alert>;
  const { itineraries, bookings } = data!;
  const today = todayKey();
  const upcomingTrips = itineraries.filter((i) => (i.departure_date ?? "").slice(0, 10) >= today);
  const awaitingPayment = bookings.filter((b) => paymentAction(b) !== null);
  const confirmed = bookings.filter((b) => ["confirmed", "awaiting_vendor"].includes(b.customer_status));
  const upcomingBookings = bookings
    .filter((b) => (b.scheduled_date ?? "").slice(0, 10) >= today && !["cancelled", "declined", "expired"].includes(b.customer_status))
    .sort((a, b) => (a.scheduled_date ?? "").localeCompare(b.scheduled_date ?? ""));

  return (
    <>
      <div className="relative isolate mb-5 overflow-hidden rounded-2xl bg-ink p-6 text-white shadow-sm sm:p-8">
        <Image src="/images/attractions-london.jpg" alt="" fill preload sizes="(min-width: 1024px) 900px, 100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0c203d] via-[#102743]/90 to-ink/35" />
        <p className="text-xs font-extrabold tracking-widest text-[#ff9276] uppercase">Traveler dashboard</p>
        <h1 className="mt-2 text-2xl leading-tight font-extrabold tracking-tight wrap-anywhere sm:text-3xl">
          Welcome back{firstName ? `, ${firstName}` : ""}!
        </h1>
        <p className="mt-2 max-w-md text-[15px] leading-6 text-white/90">Review your trips, bookings and upcoming payments.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:gap-4">
        <Stat icon={CalendarDays} label="Upcoming trips" value={upcomingTrips.length} tone="bg-sky-100 text-sky-700" />
        <Stat icon={Ticket} label="Total bookings" value={bookings.length} tone="bg-indigo-100 text-indigo-700" />
        <Stat icon={CreditCard} label="Open payments" value={awaitingPayment.length} tone="bg-amber-100 text-amber-700" />
        <Stat icon={Sparkles} label="Confirmed or pending" value={confirmed.length} tone="bg-emerald-100 text-emerald-700" />
      </div>

      {awaitingPayment.length > 0 && (
        <InlineAlert tone="warning" className="mt-6">
          You have {awaitingPayment.length} booking{awaitingPayment.length > 1 ? "s" : ""} with an open payment.{" "}
          <Link href={`/dashboard/bookings/${awaitingPayment[0].id}?pay=1`} className="font-bold underline">
            {paymentAction(awaitingPayment[0]) === "resume" ? "Resume payment" : "Complete payment"}
          </Link>
        </InlineAlert>
      )}

      <section className="mt-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold text-ink">My itineraries</h2>
          {itineraries.length > 0 && <Link href="/dashboard/itineraries" className="flex items-center gap-1 text-sm font-bold text-[#b44527] hover:underline">View all <ArrowRight className="h-4 w-4" /></Link>}
        </div>
        {itineraries.length ? (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {itineraries.slice(0, 3).map((it) => (
              <ItineraryCard key={it.id} eager itinerary={it} image={images[(it.city_name || it.destination || "").toLowerCase()]} />
            ))}
          </div>
        ) : (
          <EmptyState icon={MapPinned} title="Plan your first trip" description="Tell us where you're going and PlanIT will build a day-by-day itinerary." action={<ButtonLink href="/get-your-itinerary">Get your itinerary</ButtonLink>} />
        )}
      </section>

      <section className="mt-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold text-ink">Upcoming bookings</h2>
          {bookings.length > 0 && <Link href="/dashboard/bookings" className="flex items-center gap-1 text-sm font-bold text-[#b44527] hover:underline">View all <ArrowRight className="h-4 w-4" /></Link>}
        </div>
        {upcomingBookings.length ? (
          <div className="space-y-3">{upcomingBookings.slice(0, 5).map((b) => <BookingRow key={b.id} booking={b} />)}</div>
        ) : (
          <EmptyState icon={Ticket} title="No upcoming bookings" description="Choose an attraction to book your next experience." action={<ButtonLink href="/attractions" variant="outline">Browse attractions</ButtonLink>} />
        )}
      </section>
    </>
  );
}
