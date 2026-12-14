"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Baby, CalendarDays, MapPinned, Plus, RefreshCw, Users, Utensils, Wallet } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import { TripLoading } from "@/components/loading/Dashboard";
import Alert, { InlineAlert } from "@/components/ui/Alert";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import StopCard from "@/components/dashboard/StopCard";
import AddStopsModal from "@/components/dashboard/AddStopsModal";
import { useAsync } from "@/hooks/useAsync";
import { useCityImages } from "@/hooks/useCityImages";
import { bookingApi, itineraryApi } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/client";
import { formatDate, formatMoney, formatTime, toDateKey } from "@/lib/format";
import type { ItineraryStop } from "@/lib/types";

export default function Page() {
  return <DashboardShell><ItineraryDetailPage /></DashboardShell>;
}

function ItineraryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const images = useCityImages();
  const { data: it, loading, error, reload, setData } = useAsync(() => itineraryApi.get(id), [id]);
  const [regenerating, setRegenerating] = useState(false);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState<{ id: string; kind: "remove" | "book" } | null>(null);
  const [adding, setAdding] = useState(false);

  const days = useMemo(() => {
    const groups = new Map<string, ItineraryStop[]>();
    for (const s of [...(it?.attractions ?? [])].sort((a, b) => a.order_index - b.order_index)) {
      const k = toDateKey(s.suggested_date) || "unscheduled";
      groups.set(k, [...(groups.get(k) ?? []), s]);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [it]);

  const [confirming, setConfirming] = useState(false);

  // The API finishes generating in the background. While it is pending, poll the
  // itinerary so the stops appear as soon as they are ready (no manual reload).
  const pending = it?.generation_status === "pending";
  useEffect(() => {
    if (!pending) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    let tries = 0;
    const tick = async () => {
      try {
        const next = await itineraryApi.get(id);
        if (stopped) return;
        setData(next);
        if (next.generation_status !== "pending") return;
      } catch {
        if (stopped) return;
      }
      if (++tries < 90) timer = setTimeout(tick, 3000);
    };
    timer = setTimeout(tick, 2000);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [pending, id, setData]);

  async function regenerate() {
    setRegenerating(true);
    setActionError("");
    try {
      setData(await itineraryApi.regenerate(id));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Regeneration failed.");
    } finally {
      setRegenerating(false);
    }
  }

  async function remove(stop: ItineraryStop) {
    setBusy({ id: stop.experience_id, kind: "remove" });
    setActionError("");
    try {
      await itineraryApi.removeAttraction(id, stop.experience_id);
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not remove this stop.");
    } finally {
      setBusy(null);
    }
  }

  async function book(stop: ItineraryStop) {
    setBusy({ id: stop.experience_id, kind: "book" });
    setActionError("");
    try {
      const b = await bookingApi.create({ experience_id: stop.experience_id, itinerary_id: Number(id) });
      router.push(`/dashboard/bookings/${b.id}?pay=1`);
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : "Could not create the booking.");
      setBusy(null);
    }
  }

  if (loading && !it) return <TripLoading />;
  if (error || !it) return <Alert tone="error">{error || "Itinerary not found."}</Alert>;

  const city = it.city_name || it.destination || "";
  const img = images[city.trim().toLowerCase()] || "/images/adventures.jpg";
  const stops = it.attractions ?? [];
  const failed = it.generation_status === "failed" || (!stops.length && it.generation_status !== "pending");
  const cost = Number(it.total_cost);
  let n = 0;

  return (
    <>
      <Link href="/dashboard/itineraries" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/60 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All itineraries
      </Link>

      {confirming && (
        <Alert tone="warning" title="Regenerate this itinerary?" onDismiss={() => setConfirming(false)}
          action={{ label: "Regenerate", cancelLabel: "Keep itinerary", onConfirm: regenerate }}>
          Your current stops will be replaced with a new plan for {city || "this trip"}.
        </Alert>
      )}

      {params.get("new") && !failed && it.generation_status !== "pending" && it.generation_status !== "partial" && (
        <Alert tone="success" className="mb-6">Your itinerary is ready!{it.email ? ` A copy was sent to ${it.email}.` : ""}</Alert>
      )}

      <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-ink to-[#1b4d8f] text-white">
        <Image src={img} alt="" fill unoptimized preload sizes="900px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/65 to-ink/25" />
        <div className="relative p-5 pt-12 sm:p-8 sm:pt-20">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={it.status} />
            {it.generation_status && it.generation_status !== "completed" && (
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink">
                {{ partial: "Partially planned", pending: "Building itinerary", failed: "Planning failed" }[it.generation_status]}
              </span>
            )}
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{it.name || `${city} trip`}</h1>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white">
            <span className="flex items-center gap-1.5"><MapPinned className="h-4 w-4" /> {city}</span>
            <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> {formatDate(it.arrival_date, { day: "numeric", month: "short" })} {formatTime(it.arrival_time)} – {formatDate(it.departure_date)} {formatTime(it.departure_time)}</span>
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {it.number_of_travelers} traveler{it.number_of_travelers === 1 ? "" : "s"}</span>
            {it.budget && <span className="flex items-center gap-1.5"><Wallet className="h-4 w-4" /> {it.budget}</span>}
            {it.traveling_with_kids === "Yes" && <span className="flex items-center gap-1.5"><Baby className="h-4 w-4" /> With kids</span>}
            {it.dietary_restrictions && <span className="flex items-center gap-1.5"><Utensils className="h-4 w-4" /> {it.dietary_restrictions}</span>}
          </div>
          {it.experience_types && it.experience_types.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {it.experience_types.map((t) => <span key={t.id} className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">{t.name}</span>)}
            </div>
          )}
        </div>
      </header>

      <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-[1fr_1.25fr_2fr]">
        <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm">
          <p className="text-sm text-ink/75">Stops</p>
          <p className="mt-1 text-xl font-extrabold text-ink">{stops.length}</p>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm">
          <p className="text-sm text-ink/75">Estimated cost</p>
          <p className="mt-1 text-xl font-extrabold text-ink">{cost > 0 ? formatMoney(cost, it.currency) : "—"}</p>
        </div>
        <div className="col-span-full flex flex-wrap items-center gap-2 rounded-2xl border border-ink/10 bg-white p-3 shadow-sm xl:col-span-1">
          <Button variant="outline" size="sm" className="flex-1 whitespace-nowrap" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add stop</Button>
          <Button variant="outline" size="sm" className="flex-1 whitespace-nowrap" onClick={() => setConfirming(true)} loading={regenerating}>{!regenerating && <RefreshCw className="h-4 w-4" />} Regenerate</Button>
        </div>
      </div>

      {actionError && <Alert tone="error" onDismiss={() => setActionError("")}>{actionError}</Alert>}
      {it.generation_info?.unmatched_special_requests?.length ? (
        <InlineAlert tone="info" className="mt-6">We couldn&apos;t match: {it.generation_info.unmatched_special_requests.join(", ")}.</InlineAlert>
      ) : null}
      {it.generation_info?.dietary_note && <InlineAlert tone="info" className="mt-6">{it.generation_info.dietary_note}</InlineAlert>}

      {failed ? (
        <div className="mt-10 rounded-3xl bg-white p-6 ring-1 ring-ink/[0.07] sm:p-8">
          <p className="text-[15px] leading-relaxed text-ink/75">
            {it.generation_error || "We couldn’t build this itinerary. Try generating it again."}
          </p>
          <Button size="lg" className="mt-6 w-full" onClick={() => setConfirming(true)} loading={regenerating}>Regenerate itinerary</Button>
        </div>
      ) : (
        <div className="mt-7 space-y-8">
          {days.map(([day, list]) => (
            <section key={day}>
              <h2 className="mb-4 text-lg font-extrabold text-ink sm:text-xl">
                {day === "unscheduled" ? "Unscheduled" : formatDate(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </h2>
              <ol className="relative space-y-5 before:absolute before:bottom-6 before:left-[17px] before:top-6 before:w-0.5 before:bg-coral/25 sm:before:left-[25px]">
                {list.map((s) => (
                  <StopCard
                    key={s.id}
                    stop={s}
                    index={++n}
                    busy={busy?.id === s.experience_id ? busy.kind : ""}
                    onRemove={() => remove(s)}
                    onBook={() => book(s)}
                  />
                ))}
              </ol>
            </section>
          ))}
          {!days.length && it.generation_status === "pending" && (
            <div role="status" className="flex flex-col items-center rounded-3xl bg-white px-6 py-12 text-center ring-1 ring-ink/[0.07]">
              <Spinner label="" className="py-0" />
              <p className="mt-4 text-lg font-extrabold text-ink">Building your itinerary…</p>
              <p className="mt-1 max-w-sm text-sm text-ink/65">We&apos;re matching the best stops in {city || "your city"}. They&apos;ll appear here automatically. No need to refresh.</p>
            </div>
          )}
          {!days.length && it.generation_status !== "pending" && <EmptyState icon={MapPinned} title="No stops yet" description="Add attractions or regenerate the plan." />}
        </div>
      )}

      <AddStopsModal
        open={adding}
        onClose={() => setAdding(false)}
        itineraryId={it.id}
        city={city}
        existing={stops.map((s) => s.experience_id)}
        onAdded={reload}
      />
    </>
  );
}
