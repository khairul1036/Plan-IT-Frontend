import type { Attraction } from "./types";

export function formatMoney(amount: number, currency?: string | null) {
  const cur = (currency || "EUR").toUpperCase();
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: cur,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount} ${cur}`;
  }
}

export function numericPrice(a: Pick<Attraction, "price">): number | null {
  if (a.price === null || a.price === undefined || a.price === "") return null;
  const n = Number(a.price);
  return Number.isFinite(n) ? n : null;
}

/** "€18 per person" / "Free" / null when unknown */
export function attractionPriceLabel(a: Attraction): string | null {
  const n = numericPrice(a);
  if (n === null) return null;
  if (n === 0) return "Free entry";
  return formatMoney(n, a.currency);
}

export function formatDuration(hours?: number | null) {
  if (!hours || hours <= 0) return null;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  const parts = [];
  if (h) parts.push(`${h} hour${h > 1 ? "s" : ""}`);
  if (m) parts.push(`${m} minutes`);
  return parts.join(" ");
}

/** API dates arrive as ISO strings ("2026-10-15T00:00:00.000Z"); treat them as calendar dates. */
export function toDateKey(iso?: string | null) {
  return iso ? iso.slice(0, 10) : "";
}

export function formatDate(iso?: string | null, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  const key = toDateKey(iso);
  if (!key) return "";
  const [y, m, d] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatTime(t?: string | null) {
  return t ? t.slice(0, 5) : "";
}

export function initials(name?: string | null) {
  return (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function attractionImage(a: Attraction) {
  return a.image_url || a.places_photo_url || "";
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}
