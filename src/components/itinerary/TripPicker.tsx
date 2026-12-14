"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, Clock3, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate } from "@/lib/format";
import { DAY_TIMES } from "@/lib/schedule";

export function localToday() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

type PickerProps = {
  id: string;
  label: string;
  kind: "date" | "time";
  value: string;
  min?: string;
  onChange: (value: string) => void;
};

const optionStyle = "rounded-lg text-[13px] transition hover:bg-indigo-50 disabled:text-slate-300 disabled:hover:bg-transparent aria-pressed:bg-indigo-100 aria-pressed:text-indigo-700";

export default function TripPicker({ id, label, kind, value, min = "", onChange }: PickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [panel, setPanel] = useState<{ today: string; above: boolean; right: number } | null>(null);
  const isDate = kind === "date";
  const Icon = isDate ? CalendarDays : Clock3;
  const display = isDate ? formatDate(value) : DAY_TIMES.find((time) => time.value === value)?.label;

  useEffect(() => {
    if (!panel) return;
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setPanel(null);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [panel]);

  function toggle() {
    if (panel) return setPanel(null);
    const rect = trigger.current!.getBoundingClientRect();
    const width = isDate ? 250 : rect.width;
    const above = rect.top - (window.innerWidth >= 1024 ? 102 : 72);
    const below = window.innerHeight - rect.bottom - (window.innerWidth >= 1024 ? 0 : 76);
    setPanel({
      today: localToday(),
      above: above >= (isDate ? 340 : 250) || above > below,
      right: Math.min(0, rect.right - width - 8),
    });
  }

  function close() {
    setPanel(null);
    trigger.current?.focus({ preventScroll: true });
  }

  function choose(next: string) {
    onChange(next);
    close();
  }

  return (
    <div ref={root} className="relative"
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setPanel(null); }}
      onKeyDown={(e) => { if (e.key === "Escape" && panel) close(); }}>
      <button ref={trigger} type="button" id={id} aria-expanded={!!panel} aria-controls={panel ? id + "-options" : undefined}
        onClick={toggle} className="flex h-10 w-full items-center gap-2.5 rounded-lg border border-ink/15 bg-white px-3 text-sm text-ink transition hover:border-coral focus-visible:outline-coral">
        <Icon className="size-4 text-coral-dark" aria-hidden />
        {display || <span className="text-ink/60">{isDate ? "Select date" : "Select time"}</span>}
      </button>
      {panel && (
        <div id={id + "-options"} role="group" aria-label={label} style={{ right: panel.right }}
          className={`absolute z-30 overflow-y-auto overscroll-contain rounded-[10px] border border-slate-200 bg-[#f9fafb] text-slate-900 shadow-md ${panel.above ? "bottom-full" : "top-full"} ${isDate ? "w-[250px] max-w-[calc(100vw-16px)] p-3" : "max-h-60 w-full p-1.5"}`}>
          {isDate ? (
            <Calendar value={value} today={panel.today} min={min > panel.today ? min : panel.today} choose={choose} />
          ) : DAY_TIMES.map((time) => (
            <button key={time.value} type="button" aria-pressed={value === time.value}
              ref={time.value === value ? (el) => {
                if (el?.parentElement) el.parentElement.scrollTop = el.offsetTop - 108;
              } : undefined}
              onClick={() => choose(time.value)} className={`block h-9 w-full ${optionStyle}`}>
              {time.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type CalendarProps = { value: string; min: string; today: string; choose: (date: string) => void };

function Calendar({ value, min, today, choose }: CalendarProps) {
  const [month, setMonth] = useState(() => (value >= min ? value : min).slice(0, 7));
  const [year, number] = month.split("-").map(Number);
  const offset = new Date(Date.UTC(year, number - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const cells = Math.ceil((offset + days) / 7) * 7;

  function move(delta: number) {
    setMonth(new Date(Date.UTC(year, number - 1 + delta, 1)).toISOString().slice(0, 7));
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <button type="button" aria-label="Previous month" disabled={month <= min.slice(0, 7)} onClick={() => move(-1)}
          className="rounded-lg p-2 hover:bg-indigo-50 disabled:opacity-30"><ChevronLeft className="size-4" /></button>
        <p aria-live="polite" className="text-sm font-semibold">{formatDate(month + "-01", { month: "long", year: "numeric" })}</p>
        <button type="button" aria-label="Next month" onClick={() => move(1)}
          className="rounded-lg p-2 hover:bg-indigo-50"><ChevronRight className="size-4" /></button>
      </div>
      <div className="grid grid-cols-7 gap-y-2 text-center">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <span key={day} className="text-[13px] text-slate-500">{day}</span>
        ))}
        {Array.from({ length: cells }, (_, i) => {
          const day = new Date(Date.UTC(year, number - 1, i - offset + 1));
          const date = day.toISOString().slice(0, 10);
          const outside = !date.startsWith(month);
          return (
            <button key={date} type="button" disabled={date < min} aria-label={formatDate(date)}
              aria-current={date === today ? "date" : undefined} aria-pressed={date === value}
              className={`h-8 ${optionStyle} ${outside ? "text-slate-500" : ""} ${date === today ? "bg-indigo-50 text-indigo-700" : ""}`}
              onClick={() => choose(date)}>
              {day.getUTCDate()}
            </button>
          );
        })}
      </div>
    </>
  );
}
