import { cn } from "@/lib/cn";
import type { BookingCustomerStatus } from "@/lib/types";

const MAP: Record<string, { label: string; cls: string }> = {
  pending: { label: "Awaiting payment", cls: "bg-amber-100 text-amber-800" },
  payment_processing: { label: "Processing payment", cls: "bg-sky-100 text-sky-800" },
  failed: { label: "Payment failed", cls: "bg-red-100 text-red-700" },
  cancelled: { label: "Cancelled", cls: "bg-ink/10 text-ink/70" },
  awaiting_vendor: { label: "Awaiting venue", cls: "bg-indigo-100 text-indigo-800" },
  confirmed: { label: "Confirmed", cls: "bg-emerald-100 text-emerald-800" },
  completed: { label: "Completed", cls: "bg-emerald-100 text-emerald-800" },
  declined: { label: "Declined", cls: "bg-red-100 text-red-700" },
  expired: { label: "Expired", cls: "bg-ink/10 text-ink/70" },
  draft: { label: "Draft", cls: "bg-slate-100 text-ink" },
  booked: { label: "Booked", cls: "bg-sky-100 text-sky-800" },
};

export function statusLabel(status?: string) {
  return (status && MAP[status]?.label) || status || "";
}

export default function StatusBadge({ status, className }: { status?: BookingCustomerStatus | string; className?: string }) {
  const s = (status && MAP[status]) || { label: status || "Unknown", cls: "bg-ink/10 text-ink/70" };
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold", s.cls, className)}>{s.label}</span>;
}
