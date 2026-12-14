"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatDate, todayKey } from "@/lib/format";

const WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/** Moves a YYYY-MM-DD key by whole days (UTC math, no timezone drift). */
function shift(key: string, days: number) {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
}

type Props = {
  id?: string;
  value: string;
  onChange: (date: string) => void;
  /** Earliest selectable date (defaults to today). */
  min?: string;
  /** Extra rule for unavailable days, e.g. venue closed. */
  isDisabled?: (date: string) => boolean;
  placeholder?: string;
  className?: string;
  "aria-labelledby"?: string;
};

/** Brand-styled popover calendar used instead of the browser's native date input. */
export default function DatePicker({
  id, value, onChange, min, isDisabled, placeholder = "Select date", className, ...aria
}: Props) {
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState("");
  const [month, setMonth] = useState("");
  const [focus, setFocus] = useState("");

  const floor = min && min > today ? min : today;
  const blocked = (d: string) => d < floor || !!isDisabled?.(d);

  useEffect(() => {
    if (!open) return;
    const dismiss = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  // Keep keyboard focus on the active day as it moves between months.
  useEffect(() => {
    if (open && focus) grid.current?.querySelector<HTMLButtonElement>(`[data-date="${focus}"]`)?.focus();
  }, [open, focus, month]);

  function toggle() {
    if (open) return setOpen(false);
    const t = todayKey();
    const start = value || (min && min > t ? min : t);
    setToday(t);
    setMonth(start.slice(0, 7));
    setFocus(start);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function pick(date: string) {
    onChange(date);
    close();
  }

  function onGridKey(e: React.KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step || !focus) return;
    e.preventDefault();
    const next = shift(focus, step);
    if (next < floor) return;
    setFocus(next);
    setMonth(next.slice(0, 7));
  }

  const [y, m] = (month || "2000-01").split("-").map(Number);
  const offset = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const label = value ? formatDate(value, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "";

  return (
    <div ref={root} className={cn("relative", className)} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); close(); } }}>
      <button ref={trigger} id={id} type="button" onClick={toggle} {...aria}
        aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? panelId : undefined}
        className={cn(
          "flex h-12 w-full items-center gap-2.5 rounded-xl border bg-white px-3 text-left text-[15px] text-ink transition",
          open ? "border-coral ring-4 ring-coral/15" : "border-ink/15 hover:border-ink/35",
        )}>
        <CalendarDays className="size-4 shrink-0 text-coral" aria-hidden />
        <span className={cn("truncate", !label && "text-ink/50")}>{label || placeholder}</span>
      </button>

      {open && (
        <div id={panelId} role="dialog" aria-label="Choose a date"
          className="absolute top-full left-0 z-40 mt-2 w-[312px] max-w-[calc(100vw-2rem)] rounded-2xl bg-white p-4 shadow-[0_20px_50px_-12px_rgba(19,41,75,0.35)] ring-1 ring-ink/10">
          <div className="mb-3 flex items-center justify-between">
            <button type="button" aria-label="Previous month" disabled={month <= floor.slice(0, 7)} onClick={() => setMonth(shiftMonth(month, -1))}
              className="grid size-9 place-items-center rounded-full text-ink transition hover:bg-ink/5 disabled:opacity-25 disabled:hover:bg-transparent">
              <ChevronLeft className="size-5" />
            </button>
            <p aria-live="polite" className="text-[15px] font-extrabold text-ink">
              {formatDate(`${month}-01`, { month: "long", year: "numeric" })}
            </p>
            <button type="button" aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}
              className="grid size-9 place-items-center rounded-full text-ink transition hover:bg-ink/5">
              <ChevronRight className="size-5" />
            </button>
          </div>

          <div ref={grid} role="grid" onKeyDown={onGridKey} className="grid grid-cols-7 gap-y-1 text-center">
            {WEEK.map((d) => <span key={d} className="pb-1 text-[11px] font-bold tracking-wide text-ink/45 uppercase">{d}</span>)}
            {Array.from({ length: offset }, (_, i) => <span key={`pad-${i}`} />)}
            {Array.from({ length }, (_, i) => {
              const date = `${month}-${String(i + 1).padStart(2, "0")}`;
              const off = blocked(date);
              const closed = off && date >= floor;
              const selected = date === value;
              const isToday = date === today;
              return (
                <button key={date} type="button" data-date={date} disabled={off}
                  tabIndex={date === focus ? 0 : -1}
                  aria-pressed={selected} aria-current={isToday ? "date" : undefined}
                  aria-label={`${formatDate(date, { weekday: "long", day: "numeric", month: "long" })}${closed ? " (closed)" : ""}`}
                  title={closed ? "Closed" : undefined}
                  onClick={() => pick(date)} onFocus={() => setFocus(date)}
                  className={cn(
                    "relative mx-auto grid size-10 place-items-center rounded-full text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-coral",
                    selected ? "bg-coral text-white shadow-md shadow-coral/30"
                      : off ? "cursor-not-allowed text-ink/25"
                        : "text-ink hover:bg-coral/10 hover:text-coral-dark",
                    closed && "line-through decoration-ink/30",
                  )}>
                  {i + 1}
                  {isToday && !selected && <span className="absolute bottom-1 size-1 rounded-full bg-coral" aria-hidden />}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-ink/[0.07] pt-3 text-xs text-ink/55">
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-coral" /> Today</span>
              {isDisabled && <span className="line-through decoration-ink/40">Closed</span>}
            </span>
            {value ? (
              <button type="button" onClick={() => pick("")} className="flex items-center gap-1 font-bold text-ink/70 hover:text-ink">
                <X className="size-3.5" /> Clear
              </button>
            ) : !blocked(today) && (
              <button type="button" onClick={() => pick(today)} className="font-bold text-coral-dark hover:underline">Today</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
