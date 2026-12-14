"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarDays, Check, Clock, Hash, MapPin, Users, X } from "lucide-react";
import { BookingLoading } from "@/components/loading/Dashboard";
import Alert, { InlineAlert } from "@/components/ui/Alert";
import StatusBadge from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import PaymentPanel from "@/components/checkout/PaymentPanel";
import { useAsync } from "@/hooks/useAsync";
import { bookingApi } from "@/lib/api/endpoints";
import { formatDate, formatMoney, formatTime } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Booking } from "@/lib/types";

import { paymentAction } from "@/lib/booking-payment";

function Timeline({ b }: { b: Booking }) {
  const paid = b.status === "paid" || !["pending", "payment_processing", "failed", "cancelled"].includes(b.customer_status);
  const vendorDone = ["confirmed", "completed"].includes(b.customer_status);
  const negative = ["declined", "expired", "cancelled"].includes(b.customer_status);
  const steps = [
    { label: "Booking created", done: true },
    { label: paid ? "Payment authorised" : b.customer_status === "payment_processing" ? "Payment in progress" : "Payment authorisation", done: paid, current: !!paymentAction(b) },
    { label: negative ? `Booking ${b.customer_status}` : "Venue confirmed", done: vendorDone, current: b.customer_status === "awaiting_vendor", failed: negative },
    { label: "Experience completed", done: b.customer_status === "completed" },
  ];
  return (
    <ol className="space-y-5">
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex items-center gap-4">
          {i < steps.length - 1 && <span className={cn("absolute left-[15px] top-8 h-5 w-0.5", s.done ? "bg-emerald-400" : "bg-ink/10")} />}
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
              s.failed ? "bg-red-100 text-red-600" : s.done ? "bg-emerald-500 text-white" : s.current ? "bg-coral text-white" : "bg-ink/[0.07] text-ink/40",
            )}
          >
            {s.failed ? <X className="h-4 w-4" /> : s.done ? <Check className="h-4 w-4" /> : i + 1}
          </span>
          <span className={cn("text-[15px] font-semibold", s.done || s.current ? "text-ink" : "text-ink/65")}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

export default function Page() {
  return <DashboardShell><BookingDetailPage /></DashboardShell>;
}

function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  return <BookingDetail key={id} id={id} />;
}

function BookingDetail({ id }: { id: string }) {
  const params = useSearchParams();
  const { data: b, loading, error, reload, setData } = useAsync(() => bookingApi.get(id), [id]);
  const [notice, setNotice] = useState<{ tone: "success" | "error" | "info"; text: string } | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const returning = params.get("payment") === "return";
  const [waiting, setWaiting] = useState(returning && params.get("redirect_status") !== "failed");
  const [delayed, setDelayed] = useState(false);
  const [autoStart, setAutoStart] = useState(!returning && params.get("pay") === "1");
  const action = b && paymentAction(b);

  function afterPayment(status: string) {
    if (["failed", "requires_payment_method", "canceled", "requires_action"].includes(status)) {
      setNotice({ tone: "error", text: "Payment was not completed. Please check your booking and try again." });
      setAutoStart(false);
      void reload();
      return;
    }
    setNotice(null);
    setDelayed(false);
    setAutoStart(false);
    setWaiting(true);
  }

  useEffect(() => {
    if (returning || params.get("pay") === "1") {
      window.history.replaceState(null, "", `/dashboard/bookings/${id}`);
    }
  }, [id, params, returning]);

  // Wait for the booking webhook. A redirect alone is not proof of authorisation.
  useEffect(() => {
    if (!waiting || !action || cancelling) return;
    let stopped = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      const fresh = await bookingApi.get(id).catch(() => null);
      if (stopped) return;
      if (fresh) {
        setData(fresh);
        const next = paymentAction(fresh);
        if (!next || next === "retry") {
          setWaiting(false);
          return;
        }
      }
      if (++attempts < 6) timer = setTimeout(poll, 2500);
      else setDelayed(true);
    }
    timer = setTimeout(poll, 1500);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [id, waiting, action, cancelling, setData]);

  const [confirming, setConfirming] = useState(false);

  async function cancelBooking() {
    setCancelling(true);
    try {
      await bookingApi.cancel(id);
      await reload();
      setNotice({ tone: "info", text: "Your booking was cancelled." });
    } catch (e) {
      setNotice({ tone: "error", text: e instanceof Error ? e.message : "Could not cancel the booking." });
    } finally {
      setCancelling(false);
    }
  }

  if (loading && !b) return <BookingLoading />;
  if (error || !b) return <Alert tone="error">{error || "Booking not found."}</Alert>;

  const cancellable = !["cancelled", "declined", "expired", "completed"].includes(b.customer_status);

  return (
    <>
      <Link href="/dashboard/bookings" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/60 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All bookings
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <StatusBadge status={b.customer_status} />
          <h1 className="mt-3 text-2xl leading-tight font-extrabold tracking-tight text-ink sm:text-3xl">{b.metadata?.venue_name || "Your booking"}</h1>
          {b.metadata?.city && <p className="mt-1 flex items-center gap-1.5 text-ink/60"><MapPin className="h-4 w-4" /> {b.metadata.city}</p>}
        </div>
        <Link href={`/attractions/${b.experience_id}`} className="text-sm font-bold text-coral-dark hover:underline">View venue →</Link>
      </div>

      {confirming && cancellable && (
        <Alert tone="error" title="Cancel this booking?" onDismiss={() => setConfirming(false)}
          action={{ label: "Cancel booking", cancelLabel: "Keep booking", onConfirm: cancelBooking }}>
          Any payment hold for booking {b.booking_reference} will be released.
        </Alert>
      )}
      {notice && <Alert tone={notice.tone} onDismiss={() => setNotice(null)}>{notice.text}</Alert>}

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_296px]">
        <div className="min-w-0 space-y-5">
          {action && (waiting ? (
            <InlineAlert tone="info">
              We’re checking your payment. You don’t need to pay again.
              {delayed && (
                <button type="button" className="ml-2 font-bold underline" disabled={loading}
                  onClick={async () => { await reload(); setDelayed(false); setWaiting(false); }}>
                  Refresh status
                </button>
              )}
            </InlineAlert>
          ) : (
            <PaymentPanel booking={b} onPaid={afterPayment} autoStart={autoStart}
              onAbandon={() => { setAutoStart(false); void reload(); }} />
          ))}

          <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-xl font-extrabold text-ink">Booking details</h2>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              {[
                { icon: Hash, label: "Reference", value: b.booking_reference },
                { icon: CalendarDays, label: "Date", value: formatDate(b.scheduled_date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) },
                { icon: Clock, label: "Time", value: formatTime(b.scheduled_time) },
                { icon: Users, label: "Travelers", value: String(b.travelers_count) },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-3">
                  <Icon className="mt-0.5 size-5 shrink-0 text-coral-dark" />
                  <div>
                    <dt className="text-sm text-ink/75">{label}</dt>
                    <dd className="mt-1 text-[15px] font-bold text-ink">{value || "—"}</dd>
                  </div>
                </div>
              ))}
            </dl>
            {b.itinerary_id && (
              <Link href={`/dashboard/itineraries/${b.itinerary_id}`} className="mt-6 inline-block text-sm font-bold text-coral-dark hover:underline">
                Part of your itinerary →
              </Link>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-sm text-ink/75">Booking total</p>
            <p className="mt-1 text-2xl font-extrabold text-ink">{formatMoney(b.amount_cents / 100, b.currency)}</p>
            {b.metadata?.price_per_person && <p className="text-sm text-ink/75">for {b.travelers_count} traveler{b.travelers_count > 1 ? "s" : ""}</p>}
            <div className="mt-6 border-t border-ink/10 pt-6">
              <h2 className="mb-4 text-lg font-extrabold text-ink">Booking status</h2>
              <Timeline b={b} />
            </div>
          </section>
          {cancellable && (
            <Button variant="outline" className="w-full !text-red-600" onClick={() => setConfirming(true)} loading={cancelling}>Cancel booking</Button>
          )}
        </aside>
      </div>
    </>
  );
}
