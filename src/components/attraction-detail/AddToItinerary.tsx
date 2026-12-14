"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarPlus, Check, Loader2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Alert from "@/components/ui/Alert";
import { Button, buttonClass } from "@/components/ui/Button";
import { itineraryApi } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/client";
import { formatDate } from "@/lib/format";
import type { Attraction, Itinerary } from "@/lib/types";

export default function AddToItinerary({ attraction }: { attraction: Attraction }) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<Itinerary[] | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [error, setError] = useState("");

  async function openModal() {
    setOpen(true);
    setError("");
    if (list) return;
    try {
      setList(await itineraryApi.list());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load your itineraries.");
      setList([]);
    }
  }

  async function add(it: Itinerary) {
    setBusyId(it.id);
    setError("");
    try {
      await itineraryApi.addAttraction(it.id, attraction.id);
      setDone((d) => [...d, it.id]);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setDone((d) => [...d, it.id]);
      else setError(e instanceof ApiError ? e.message : "Could not add the attraction.");
    } finally {
      setBusyId(null);
    }
  }

  const city = attraction.city_name?.toLowerCase();
  const sorted = [...(list ?? [])].sort((a, b) => Number((b.city_name ?? b.destination)?.toLowerCase() === city) - Number((a.city_name ?? a.destination)?.toLowerCase() === city));

  return (
    <>
      <Button variant="outline" size="lg" className="w-full" onClick={openModal}>
        <CalendarPlus className="h-5 w-5" /> Add to itinerary
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Add to itinerary">
        <div className="space-y-3 p-6">
          {error && <Alert tone="error" onDismiss={() => setError("")}>{error}</Alert>}
          {!list && (
            <p className="flex items-center gap-2 text-sm text-ink/60"><Loader2 className="h-4 w-4 animate-spin" /> Loading your trips…</p>
          )}
          {list && !list.length && (
            <div className="text-center">
              <p className="text-ink/60">You don&apos;t have any itineraries yet.</p>
              <Link href={`/get-your-itinerary?city=${encodeURIComponent(attraction.city_name ?? "")}`} className={buttonClass("primary", "md", "mt-4")}>
                Create an itinerary
              </Link>
            </div>
          )}
          {sorted.map((it) => {
            const added = done.includes(it.id);
            return (
              <div key={it.id} className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 p-4">
                <div className="min-w-0">
                  <p className="truncate font-bold text-ink">{it.name || it.city_name}</p>
                  <p className="text-sm text-ink/55">
                    {it.city_name || it.destination} · {formatDate(it.arrival_date, { day: "numeric", month: "short" })} – {formatDate(it.departure_date)}
                  </p>
                </div>
                {added ? (
                  <span className="flex items-center gap-1 text-sm font-bold text-emerald-600"><Check className="h-4 w-4" /> Added</span>
                ) : (
                  <Button size="sm" loading={busyId === it.id} onClick={() => add(it)}>Add</Button>
                )}
              </div>
            );
          })}
        </div>
      </Modal>
    </>
  );
}
