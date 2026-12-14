"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import { MapPinned, Plus } from "lucide-react";
import PageTitle from "@/components/dashboard/PageTitle";
import ItineraryCard from "@/components/dashboard/ItineraryCard";
import { TripCards } from "@/components/loading/Dashboard";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { useAsync } from "@/hooks/useAsync";
import { useCityImages } from "@/hooks/useCityImages";
import { itineraryApi } from "@/lib/api/endpoints";

export default function Page() {
  return <DashboardShell><ItinerariesPage /></DashboardShell>;
}

function ItinerariesPage() {
  const images = useCityImages();
  const { data, loading, error } = useAsync(() => itineraryApi.list());

  return (
    <>
      <PageTitle title="My itineraries" subtitle="Review your trips, update stops and manage your plans." action={<ButtonLink href="/get-your-itinerary"><Plus className="h-4 w-4" /> New itinerary</ButtonLink>} />
      {loading ? (
        <TripCards />
      ) : error ? (
        <Alert tone="error">{error}</Alert>
      ) : data?.length ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
          {data.map((it, index) => <ItineraryCard key={it.id} eager={index < 3} itinerary={it} image={images[(it.city_name || it.destination || "").toLowerCase()]} />)}
        </div>
      ) : (
        <EmptyState icon={MapPinned} title="No itineraries yet" description="Choose a city and dates to start planning your trip." action={<ButtonLink href="/get-your-itinerary">Get your itinerary</ButtonLink>} />
      )}
    </>
  );
}
