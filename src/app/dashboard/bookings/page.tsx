"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import { useState } from "react";
import { Ticket } from "lucide-react";
import PageTitle from "@/components/dashboard/PageTitle";
import BookingRow from "@/components/dashboard/BookingRow";
import { BookingRows } from "@/components/loading/Dashboard";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useAsync } from "@/hooks/useAsync";
import { bookingApi, type BookingCategory } from "@/lib/api/endpoints";
import { cn } from "@/lib/cn";

const TABS: { key: BookingCategory; label: string }[] = [
  { key: "all", label: "All" },
  { key: "upcoming", label: "Upcoming" },
  { key: "pending", label: "Pending" },
  { key: "completed", label: "Completed" },
  { key: "past", label: "Past" },
  { key: "cancelled", label: "Cancelled" },
  { key: "declined", label: "Declined" },
];

export default function Page() {
  return <DashboardShell><BookingsPage /></DashboardShell>;
}

function BookingsPage() {
  const [tab, setTab] = useState<BookingCategory>("all");
  const [page, setPage] = useState(1);
  const { data, loading, error } = useAsync(() => bookingApi.list(tab, page, 20), [tab, page]);
  const totalPages = data?.pagination?.total_pages ?? data?.pagination?.totalPages ?? 1;

  return (
    <>
      <PageTitle title="Bookings" subtitle="Track payments and venue confirmations." />
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter bookings">
        {TABS.map((t) => (
          <button
            key={t.key}
            aria-pressed={tab === t.key}
            onClick={() => { setTab(t.key); setPage(1); }}
            className={cn("shrink-0 rounded-xl px-3 py-2 text-sm font-bold transition", tab === t.key ? "bg-ink text-white" : "bg-white text-ink/80 ring-1 ring-ink/10 hover:text-ink")}
          >
            {t.label}
          </button>
        ))}
      </div>
      {loading ? (
        <BookingRows />
      ) : error ? (
        <Alert tone="error">{error}</Alert>
      ) : data?.bookings?.length ? (
        <>
          <div className="space-y-3">{data.bookings.map((b) => <BookingRow key={b.id} booking={b} />)}</div>
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <span className="text-sm text-ink/60">Page {page} of {totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState icon={Ticket} title="No matching bookings" description="Try a different filter or browse attractions to plan a visit." action={<ButtonLink href="/attractions" variant="outline">Browse attractions</ButtonLink>} />
      )}
    </>
  );
}
