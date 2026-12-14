"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useTransition } from "react";
import { useAuthDialog } from "@/components/auth/AuthDialog";
import { useRouter } from "next/navigation";
import { Check, Wand2 } from "lucide-react";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import Alert, { InlineAlert } from "@/components/ui/Alert";
import { useAuth } from "@/context/AuthContext";
import { itineraryApi, type CreateItineraryBody } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/client";
import TripPicker, { localToday } from "./TripPicker";
import type { ExperienceType } from "@/lib/types";

const BUDGETS = [
  { value: "$", label: "$ · Budget" },
  { value: "$$", label: "$$ · Moderate" },
  { value: "$$$", label: "$$$ · Premium" },
  { value: "$$$$", label: "$$$$ · Luxury" },
];
const DIETS = ["None", "Vegetarian", "Vegan", "Gluten-free", "Dairy-free", "Halal", "Kosher", "Nut allergy"];

type Form = {
  name: string;
  arrival_date: string;
  arrival_time: string;
  departure_date: string;
  departure_time: string;
  number_of_travelers: number | "";
  traveling_with_kids: "Yes" | "No";
  budget: string;
  dietary_restrictions: string;
  email: string;
  experience_types: number[];
  special_requests: string;
};

const EMPTY: Form = {
  name: "",
  arrival_date: "",
  arrival_time: "",
  departure_date: "",
  departure_time: "",
  number_of_travelers: "",
  traveling_with_kids: "No",
  budget: "",
  dietary_restrictions: "",
  email: "",
  experience_types: [],
  special_requests: "",
};

function Experiences({ types, selected, onChange }: {
  types: ExperienceType[];
  selected: number[];
  onChange: (value: number[]) => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {types.map((t) => {
        const on = selected.includes(t.id);
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? selected.filter((x) => x !== t.id) : [...selected, t.id])}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition ${on ? "border-coral bg-coral text-white" : "border-ink/15 text-ink/75 hover:border-ink/35"}`}
          >
            {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            {t.name}
          </button>
        );
      })}
    </div>
  );
}

export default function ItineraryForm({ experienceTypes, cities }: {
  experienceTypes: ExperienceType[];
  cities: string[];
}) {
  const router = useRouter();
  const openAuth = useAuthDialog();
  const { status, user } = useAuth();
  const [form, setForm] = useState<Form>(EMPTY);
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [buildingCity, setBuildingCity] = useState("");
  const [navigating, navigate] = useTransition();
  const requestId = useRef(0);

  // Next keeps visited pages alive (hidden) for Back/Forward. Every time this page is
  // shown again, drop any "building" state left from a previous submit, and retire the
  // old request when it is hidden so a late response cannot reopen the overlay.
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset when the page is revealed
    setBuildingCity("");
    return () => { requestId.current += 1; };
  }, []);

  useEffect(() => {
    // Read ?city= after mount so the form itself stays in the static HTML.
    const requested = new URLSearchParams(window.location.search).get("city")?.toLowerCase();
    const match = requested && cities.find((c) => c.toLowerCase() === requested);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- preselect the city from the URL once
    if (match) setCity((c) => c || match);
  }, [cities]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- default the email once the user loads
    if (user?.email) setForm((f) => (f.email ? f : { ...f, email: user.email }));
  }, [user?.email]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const nights = useMemo(() => {
    if (!form.arrival_date || !form.departure_date) return null;
    return Math.round((Date.parse(form.departure_date) - Date.parse(form.arrival_date)) / 86400000);
  }, [form.arrival_date, form.departure_date]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (buildingCity || navigating) return;
    if (!city) return setError("Please select an available city.");
    if (!form.arrival_date || !form.departure_date || form.arrival_date < localToday()) {
      return setError("Choose arrival and departure dates starting today or later.");
    }
    if (!form.arrival_time || !form.departure_time) return setError("Choose both arrival and departure times.");
    if (!form.number_of_travelers) return setError("Select the number of travelers.");
    if (nights === 0 && form.departure_time <= form.arrival_time) {
      return setError("For a same-day trip, departure must be later than arrival.");
    }
    if (nights !== null && nights < 0) return setError("Departure date must be on or after the arrival date.");
    if (status !== "authenticated") {
      openAuth("login");
      return;
    }
    const body: CreateItineraryBody = {
      ...form,
      name: form.name.trim() || `${city} trip`,
      city_name: city,
      number_of_travelers: form.number_of_travelers,
      dietary_restrictions: form.dietary_restrictions === "None" ? null : form.dietary_restrictions || null,
      special_requests: form.special_requests.trim() || null,
      email: form.email || undefined,
    };
    const current = ++requestId.current;
    setBuildingCity(city);
    try {
      const it = await itineraryApi.create(body);
      if (current !== requestId.current) return;
      // Keep the overlay up until the itinerary page takes over.
      navigate(() => router.push(`/dashboard/itineraries/${it.id}?new=1`));
    } catch (err) {
      if (current !== requestId.current) return;
      setBuildingCity("");
      setError(err instanceof ApiError ? err.message : "Could not generate your itinerary. Please try again.");
    }
  }

  return (
    <form onSubmit={submit} className="relative rounded-2xl bg-white p-4 shadow-[0_12px_40px_-18px_rgba(19,41,75,0.25)] ring-1 ring-ink/5 sm:p-7
      [&_label]:mb-1 [&_label]:text-[13px] [&_label]:tracking-normal [&_label]:text-ink [&_label]:normal-case
      [&_input]:h-10 [&_select]:h-10 [&_textarea]:min-h-20 [&_textarea]:py-2
      [&_:is(input,select,textarea)]:rounded-lg [&_:is(input,select,textarea)]:pl-3 [&_:is(input,select,textarea)]:text-sm [&_input]:placeholder:text-ink/55">
      {buildingCity && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-white/95 px-6 text-center backdrop-blur-sm" role="status">
          <span className="relative flex h-20 w-20 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-coral/30" />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-coral text-white">
              <Wand2 className="h-8 w-8" />
            </span>
          </span>
          <p className="mt-6 text-2xl font-extrabold text-ink">Building your itinerary…</p>
          <p className="mt-2 max-w-sm text-ink/60">We&apos;re matching the best attractions in {buildingCity} to your dates and interests. This can take up to a minute.</p>
        </div>
      )}

      {status === "guest" && (
        <InlineAlert tone="info" className="mb-4">
          To generate your itinerary,{" "}
          <button type="button" onClick={() => openAuth("login")} className="font-bold underline">log in</button> or{" "}
          <button type="button" onClick={() => openAuth("signup")} className="font-bold underline">sign up</button>.
        </InlineAlert>
      )}

      <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
        <Field label="Destination" required htmlFor="city">
          <Select id="city" name="city" required disabled={!cities.length} value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="" disabled>{cities.length ? "Select a city" : "Cities unavailable. Please refresh."}</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </Field>
        <Field label="Trip name (optional)" htmlFor="name">
          <Input id="name" placeholder="eg. Budapest weekend" value={form.name} onChange={(e) => set("name", e.target.value)} />
        </Field>

        <Field label="Arrival date" required htmlFor="ad">
          <TripPicker id="ad" label="Arrival date" kind="date" value={form.arrival_date}
            onChange={(date) => setForm((prev) => ({
              ...prev, arrival_date: date, departure_date: prev.departure_date < date ? "" : prev.departure_date,
            }))} />
        </Field>
        <Field label="Arrival time" required htmlFor="at">
          <TripPicker id="at" label="Arrival time" kind="time" value={form.arrival_time} onChange={(time) => set("arrival_time", time)} />
        </Field>
        <Field label={nights !== null && nights > 0 ? `Departure date (${nights} night${nights === 1 ? "" : "s"})` : "Departure date"} required htmlFor="dd">
          <TripPicker id="dd" label="Departure date" kind="date" min={form.arrival_date} value={form.departure_date} onChange={(date) => set("departure_date", date)} />
        </Field>
        <Field label="Departure time" required htmlFor="dt">
          <TripPicker id="dt" label="Departure time" kind="time" value={form.departure_time} onChange={(time) => set("departure_time", time)} />
        </Field>

        <Field label="Number of travelers" required htmlFor="nt">
          <Select id="nt" required value={form.number_of_travelers} onChange={(e) => set("number_of_travelers", Number(e.target.value))}>
            <option value="" disabled>Select number of travelers</option>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} {n === 1 ? "traveler" : "travelers"}</option>)}
          </Select>
        </Field>
        <Field label="Traveling with kids?">
          <div className="grid h-10 grid-cols-2 gap-1 rounded-lg bg-ink/[0.05] p-1">
            {(["No", "Yes"] as const).map((v) => (
              <button key={v} type="button" onClick={() => set("traveling_with_kids", v)} className={`rounded-md text-sm font-bold transition ${form.traveling_with_kids === v ? "bg-white text-ink shadow" : "text-ink/50"}`}>
                {v}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Budget tier" htmlFor="budget">
          <Select id="budget" value={form.budget} onChange={(e) => set("budget", e.target.value)}>
            <option value="">Select a budget tier</option>
            {BUDGETS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
          </Select>
        </Field>
        <Field label="Dietary restrictions" htmlFor="diet">
          <Select id="diet" value={form.dietary_restrictions} onChange={(e) => set("dietary_restrictions", e.target.value)}>
            <option value="">Select dietary restrictions</option>
            {DIETS.map((d) => <option key={d}>{d}</option>)}
          </Select>
        </Field>

        <Field label="Confirmation email" required htmlFor="em" className="sm:col-span-2">
          <Input id="em" type="email" required placeholder="you@example.com" value={form.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
      </div>

      <fieldset className="mt-5">
        <legend className="text-[13px] font-bold text-ink">Experiences <span className="font-normal text-ink/65">(select all that apply)</span></legend>
        <Experiences types={experienceTypes} selected={form.experience_types} onChange={value => set("experience_types", value)} />
      </fieldset>

      <Field label="Special requests (optional)" htmlFor="sr" className="mt-5">
        <Textarea id="sr" placeholder="eg. Prefer museums in the morning, no long walks after dinner…" value={form.special_requests} onChange={(e) => set("special_requests", e.target.value)} />
      </Field>

      {error && <Alert tone="error" onDismiss={() => setError("")}>{error}</Alert>}

      <div className="mt-5 flex justify-end">
        <Button type="submit" disabled={!!buildingCity || navigating || status === "loading"}>Generate Itinerary</Button>
      </div>
    </form>
  );
}
