import Link from "next/link";
import { CalendarDays, ChevronRight, Users } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDate, formatMoney, formatTime } from "@/lib/format";
import type { Booking } from "@/lib/types";

import { paymentAction } from "@/lib/booking-payment";

export default function BookingRow({ booking: b }: { booking: Booking }) {
  const action = paymentAction(b);
  return (
    <Link href={`/dashboard/bookings/${b.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-ink/10 bg-white p-4 shadow-sm transition hover:border-coral/50 sm:flex sm:gap-4 sm:p-5">
      <div className="hidden h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-coral/10 text-coral-dark sm:flex">
        <span className="text-[11px] font-bold uppercase">{formatDate(b.scheduled_date, { month: "short" })}</span>
        <span className="text-xl font-extrabold leading-none">{formatDate(b.scheduled_date, { day: "numeric" })}</span>
      </div>
      <div className="col-span-full min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold wrap-anywhere text-ink">{b.metadata?.venue_name || "Booking"}</p>
          <StatusBadge status={b.customer_status} />
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/75">
          <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(b.scheduled_date)} · {formatTime(b.scheduled_time)}</span>
          <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {b.travelers_count}</span>
          <span className="font-mono text-[13px] wrap-anywhere">{b.booking_reference}</span>
        </p>
      </div>
      <div className="flex items-center gap-3 sm:block sm:text-right">
        <p className="font-extrabold text-ink">{formatMoney(b.amount_cents / 100, b.currency)}</p>
        {action && <p className="text-xs font-bold text-coral-dark">{action === "resume" ? "Resume payment" : "Pay now"} →</p>}
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-ink/55" />
    </Link>
  );
}
