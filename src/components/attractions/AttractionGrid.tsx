import { Compass } from "lucide-react";
import AttractionCard from "./AttractionCard";
import EmptyState from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import type { Attraction } from "@/lib/types";

export default function AttractionGrid({ attractions }: { attractions: Attraction[] }) {
  if (!attractions.length) {
    return (
      <EmptyState
        icon={Compass}
        title="No attractions found"
        description="Try another city, category or search term."
        action={<ButtonLink href="/attractions" variant="outline">Clear filters</ButtonLink>}
      />
    );
  }
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {attractions.map((a, i) => (
        <AttractionCard key={a.id} attraction={a} priority={i < 3} />
      ))}
    </div>
  );
}

export function AttractionGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl bg-white ring-1 ring-ink/[0.07]">
          <div className="aspect-[4/3] animate-pulse bg-ink/[0.06]" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-24 animate-pulse rounded bg-ink/[0.06]" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-ink/[0.08]" />
            <div className="h-4 w-full animate-pulse rounded bg-ink/[0.05]" />
            <div className="h-9 w-28 animate-pulse rounded-xl bg-ink/[0.06]" />
          </div>
        </div>
      ))}
    </div>
  );
}
