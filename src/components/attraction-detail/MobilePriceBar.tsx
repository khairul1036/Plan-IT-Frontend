import { attractionPriceLabel } from "@/lib/format";
import type { Attraction } from "@/lib/types";

// GetYourGuide-style sticky "From €X per person · Check availability" bar on phones.
export default function MobilePriceBar({ attraction: a }: { attraction: Attraction }) {
  const label = attractionPriceLabel(a);
  const bookable = a.bookability === "bookable";
  const external = a.affiliate_url || a.url;
  return (
    <div className="fixed inset-x-0 bottom-[76px] z-30 border-t border-ink/10 bg-white/95 px-5 py-3 backdrop-blur lg:hidden">
      <div className="flex items-center justify-between gap-4">
        <div>
          {label && label !== "Free entry" && <p className="text-xs text-ink/55">From</p>}
          <p className="text-xl font-extrabold text-ink">
            {label ?? "Price on request"}
            {label && label !== "Free entry" && a.price_per_person !== false && <span className="ml-1 text-sm font-medium text-ink/55">per person</span>}
          </p>
        </div>
        {bookable || !external ? (
          <a href="#book" className="rounded-full bg-coral px-6 py-3 text-[15px] font-bold text-white">
            Check availability
          </a>
        ) : (
          <a href={external} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#111] px-6 py-3 text-[15px] font-bold text-white">
            Visit site
          </a>
        )}
      </div>
    </div>
  );
}
