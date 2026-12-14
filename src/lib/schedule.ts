import type { Attraction } from "./types";

export const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export function weekdayOf(dateKey: string) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

/** Returns a reason the venue is closed on that date, or null if it looks open. */
export function closedReason(a: Attraction, dateKey: string): string | null {
  if (!dateKey) return null;
  if (a.closed_dates?.some((c) => c.slice(0, 10) === dateKey)) return "The venue is closed on this date.";
  const day = weekdayOf(dateKey);
  if (a.operating_days?.length && !a.operating_days.map((d) => d.toLowerCase()).includes(day)) {
    return `The venue doesn't operate on ${day[0].toUpperCase()}${day.slice(1)}s.`;
  }
  return null;
}

function toMinutes(t: string) {
  const [h, m] = t.trim().split(":").map(Number);
  return h * 60 + (m || 0);
}

export function timeSlots(a: Attraction, dateKey: string, step = 30): string[] {
  let start = 9 * 60;
  let end = 18 * 60;
  const hours = dateKey && a.opening_hours?.[weekdayOf(dateKey)];
  if (hours && /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(hours)) {
    const [s, e] = hours.split("-");
    start = toMinutes(s);
    end = toMinutes(e);
    const dur = Math.round((a.duration_hours || 1) * 60);
    if (end - dur > start) end -= dur;
  }
  const out: string[] = [];
  for (let t = start; t <= end; t += step) out.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
  return out;
}

/** 15-minute time options for a whole day, as { value: "HH:MM", label: "h:mm AM" } */
export const DAY_TIMES = Array.from({ length: 96 }, (_, i) => {
  const h = Math.floor(i / 4);
  const m = (i % 4) * 15;
  const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const label = `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  return { value, label };
});
