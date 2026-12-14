"use client";

import { useEffect, useRef, useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { paymentAction } from "@/lib/booking-payment";
import { bookingApi } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/client";
import { formatMoney } from "@/lib/format";
import type { Booking, PaymentIntentResponse } from "@/lib/types";
import { getStripe } from "./stripe";

function CheckoutForm({ booking, onDone, onCancel }: { booking: Booking; onDone: (status: string) => void; onCancel: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements || paying) return;
    setError("");
    setPaying(true);
    try {
      const { error: err, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: `${window.location.origin}/dashboard/bookings/${booking.id}?payment=return` },
        redirect: "if_required",
      });
      if (err) setError(err.message ?? "Your payment could not be completed.");
      else onDone(paymentIntent?.status ?? "processing");
    } catch {
      setError("Could not confirm payment. Check your booking status before trying again.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <PaymentElement options={{ layout: "tabs" }} />
      {error && <Alert tone="error" onDismiss={() => setError("")}>{error}</Alert>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="md" className="sm:flex-1" loading={paying} disabled={!stripe}>
          <Lock className="h-4 w-4" /> Pay {formatMoney(booking.amount_cents / 100, booking.currency)}
        </Button>
        <Button type="button" variant="outline" size="md" onClick={onCancel} disabled={paying}>Cancel</Button>
      </div>
    </form>
  );
}

export default function PaymentPanel({ booking, onPaid, onAbandon, autoStart }: {
  booking: Booking;
  onAbandon: () => void;
  onPaid: (status: string) => void;
  autoStart?: boolean;
}) {
  const [intent, setIntent] = useState<PaymentIntentResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const action = paymentAction(booking);
  const starting = useRef(false);
  const retried = useRef(false);

  async function start() {
    if (!action || starting.current) return;
    starting.current = true;
    setLoading(true);
    setError("");
    try {
      if (action === "retry" && !retried.current) {
        await bookingApi.retryPayment(booking.id);
        retried.current = true;
      }
      // The booking API reuses the current intent when checkout was interrupted.
      const current = await bookingApi.paymentIntent(booking.id);
      const stripe = await getStripe(current.publishable_key);
      if (!stripe) throw new Error("Could not load Stripe. Please try again.");
      const result = await stripe.retrievePaymentIntent(current.client_secret);
      if (result.error) throw new Error(result.error.message || "Could not check payment status.");
      const status = result.paymentIntent.status;
      if (status === "requires_action") {
        const next = await stripe.handleNextAction({ clientSecret: current.client_secret });
        if (next.error) throw new Error(next.error.message || "Could not verify the payment.");
        onPaid(next.paymentIntent?.status ?? "processing");
      } else if (status === "requires_payment_method" || status === "requires_confirmation") {
        setIntent(current);
      } else {
        onPaid(status);
      }
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 422
          ? "This venue can't take online payments right now. Please contact the venue directly."
          : e instanceof Error
            ? e.message
            : "Could not start the payment.",
      );
    } finally {
      starting.current = false;
      setLoading(false);
    }
  }

  async function cancel() {
    setLoading(true);
    try {
      await bookingApi.abandonPayment(booking.id);
      setIntent(null);
      setLoading(false);
      retried.current = false;
      onAbandon();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not close checkout.");
      setLoading(false);
    }
  }

  const auto = useRef(false);
  useEffect(() => {
    if (autoStart && !auto.current) {
      auto.current = true;
      void start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-coral/10 text-coral"><CreditCard className="h-5 w-5" /></span>
        <div>
          <h2 className="text-xl font-extrabold text-ink">Payment</h2>
          <p className="mt-1 text-sm leading-6 text-ink/75">Your card is charged only when the venue confirms your booking.</p>
        </div>
      </div>

      <div className="mt-6">
        {error && <Alert tone="error" onDismiss={() => setError("")}>{error}</Alert>}
        {intent ? (
          <Elements
            stripe={getStripe(intent.publishable_key)}
            options={{
              clientSecret: intent.client_secret,
              appearance: {
                theme: "stripe",
                variables: { colorPrimary: "#f47856", colorText: "#13294b", borderRadius: "12px", fontFamily: "Mulish, system-ui, sans-serif" },
              },
            }}
          >
            {loading ? <p role="status">Closing checkout…</p> : <CheckoutForm booking={booking} onDone={onPaid} onCancel={cancel} />}
          </Elements>
        ) : (
          <Button size="md" className="w-full" onClick={start} loading={loading}>
            {action === "resume" ? "Resume payment" : action === "retry" ? "Retry payment" : "Continue to payment"} · {formatMoney(booking.amount_cents / 100, booking.currency)}
          </Button>
        )}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-sm leading-5 text-ink/75">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <p>Stripe processes your payment. PlanIT never receives your card details.</p>
      </div>
    </section>
  );
}
