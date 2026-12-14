"use client";

import { useMemo, useState } from "react";
import { useAuthDialog } from "@/components/auth/AuthDialog";
import { useRouter } from "next/navigation";
import { CalendarDays, Clock, ExternalLink, Minus, Plus, ShieldCheck, Users } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/Button";
import Alert, { InlineAlert } from "@/components/ui/Alert";
import AddToItinerary from "./AddToItinerary";
import DatePicker from "@/components/ui/DatePicker";
import { useAuth } from "@/context/AuthContext";
import { bookingApi } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/client";
import { attractionPriceLabel, formatMoney, numericPrice } from "@/lib/format";
import { closedReason, timeSlots } from "@/lib/schedule";
import type { Attraction, PricePreview } from "@/lib/types";

function previewTotal(p: PricePreview) {
  if (typeof p.amount_cents === "number") return p.amount_cents / 100;
  if (typeof p.amount === "number") return p.amount;
  return null;
}

export default function BookingCard({ attraction: a }: { attraction: Attraction }) {
  const router = useRouter();
  const openAuth = useAuthDialog();
  const { status } = useAuth();
  const bookable = a.bookability === "bookable";
  const external = a.affiliate_url || a.url || "";
  const price = numericPrice(a);

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [preview, setPreview] = useState<PricePreview | null>(null);
  const [busy, setBusy] = useState<"" | "check" | "book">("");
  const [error, setError] = useState("");

  const closed = closedReason(a, date);
  const slots = useMemo(() => timeSlots(a, date), [a, date]);
  const estimate = price && price > 0 ? price * (a.price_per_person === false ? 1 : travelers) : null;

  async function check() {
    setError("");
    setPreview(null);
    if (status !== "authenticated") return openAuth("login");
    if (!date || !time) return setError("Choose a date and a time first.");
    if (closed) return setError(closed);
    setBusy("check");
    try {
      setPreview(await bookingApi.pricePreview(a.id, travelers));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not check availability.");
    } finally {
      setBusy("");
    }
  }

  async function book() {
    setError("");
    setBusy("book");
    try {
      const booking = await bookingApi.create({ experience_id: a.id, travelers_count: travelers, scheduled_date: date, scheduled_time: time });
      router.push(`/dashboard/bookings/${booking.id}?pay=1`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create the booking.");
      setBusy("");
    }
  }

  const label = attractionPriceLabel(a);

  return (
    <div id="book" className="scroll-mt-28 rounded-3xl bg-white p-6 shadow-[0_20px_50px_-24px_rgba(19,41,75,0.45)] ring-1 ring-ink/[0.08]">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-ink/55">{label && label !== "Free entry" ? "From" : "Price"}</p>
          <p className="text-3xl font-extrabold text-ink">
            {label ?? "On request"}
            {label && label !== "Free entry" && a.price_per_person !== false && <span className="ml-1 text-base font-medium text-ink/55">per person</span>}
          </p>
        </div>
        {a.price_tier && <span className="rounded-full bg-ink/[0.06] px-3 py-1 text-sm font-bold text-ink/70">{a.price_tier}</span>}
      </div>

      {bookable ? (
        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span id="booking-date-label" className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink/60"><CalendarDays className="h-3.5 w-3.5" /> Date</span>
              <DatePicker
                aria-labelledby="booking-date-label"
                value={date}
                isDisabled={(d) => !!closedReason(a, d)}
                onChange={(d) => { setDate(d); setTime(""); setPreview(null); }}
              />
            </div>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink/60"><Clock className="h-3.5 w-3.5" /> Time</span>
              <select
                value={time}
                disabled={!date || !!closed}
                onChange={(e) => { setTime(e.target.value); setPreview(null); }}
                className="h-12 w-full rounded-xl border border-ink/15 bg-white px-3 text-[15px] focus:border-coral focus:outline-none focus:ring-4 focus:ring-coral/15 disabled:bg-ink/5"
              >
                <option value="">Select</option>
                {slots.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>
          {closed && <InlineAlert tone="warning">{closed}</InlineAlert>}

          <div className="flex items-center justify-between rounded-xl border border-ink/15 px-4 py-2.5">
            <span className="flex items-center gap-2 text-[15px] font-semibold text-ink"><Users className="h-4 w-4 text-coral" /> Travelers</span>
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Fewer travelers" disabled={travelers <= 1} onClick={() => { setTravelers((t) => t - 1); setPreview(null); }} className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 disabled:opacity-30">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-6 text-center font-bold" aria-live="polite">{travelers}</span>
              <button type="button" aria-label="More travelers" disabled={travelers >= 50} onClick={() => { setTravelers((t) => t + 1); setPreview(null); }} className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 disabled:opacity-30">
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {estimate !== null && !preview && (
            <p className="flex justify-between text-sm text-ink/60">
              <span>Estimated total</span> <span className="font-bold text-ink">{formatMoney(estimate, a.currency)}</span>
            </p>
          )}

          {preview && (
            <div className="rounded-2xl bg-sand p-4">
              {preview.can_book ? (
                <>
                  <p className="flex justify-between text-sm">
                    <span className="text-ink/60">Total for {travelers} traveler{travelers > 1 ? "s" : ""}</span>
                    <span className="text-lg font-extrabold text-ink">{previewTotal(preview) !== null ? formatMoney(previewTotal(preview)!, preview.currency || a.currency) : "—"}</span>
                  </p>
                  <p className="mt-1 text-xs text-ink/50">Your card is only charged once the venue accepts your booking.</p>
                </>
              ) : (
                <p className="text-sm text-ink/70">{preview.message || preview.reason || "This venue can't be booked online right now."}</p>
              )}
            </div>
          )}

          {error && <Alert tone="error" onDismiss={() => setError("")}>{error}</Alert>}

          {preview?.can_book ? (
            <Button className="w-full" size="lg" loading={busy === "book"} onClick={book}>
              Book now
            </Button>
          ) : (
            <Button className="w-full" size="lg" loading={busy === "check"} onClick={check}>
              {status === "authenticated" ? "Check availability" : "Log in to book"}
            </Button>
          )}
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          <p className="text-sm leading-relaxed text-ink/60">
            {a.bookability === "comingSoon"
              ? "Online booking for this venue is coming soon. Until then, you can book directly with the venue."
              : "This venue is booked directly with the provider. Add it to your itinerary so it's part of your plan."}
          </p>
          {external && (
            <a href={external} target="_blank" rel="noopener noreferrer" className={buttonClass("dark", "lg", "w-full")}>
              Visit site <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      )}

      <div className="mt-3">
        {status === "authenticated" ? (
          <AddToItinerary attraction={a} />
        ) : (
          <button type="button" onClick={() => openAuth("login")} className={buttonClass("outline", "lg", "w-full")}>
            Log in to add to an itinerary
          </button>
        )}
      </div>

      <ul className="mt-6 space-y-2.5 border-t border-ink/10 pt-5 text-sm text-ink/70">
        <li className="flex gap-2.5"><ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" /> Secure payment with Stripe — card details never touch our servers.</li>
        <li className="flex gap-2.5"><ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" /> You&apos;re only charged after the venue confirms.</li>
      </ul>
    </div>
  );
}
