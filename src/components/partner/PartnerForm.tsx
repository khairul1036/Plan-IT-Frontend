"use client";

import { useState } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { PARTNER_EMAIL } from "@/lib/config";

const PARTNER_CITIES = ["Budapest", "Vienna", "Prague"];
const FIELDS = ["contact", "phone", "business", "email", "city", "website", "description"] as const;
type Key = (typeof FIELDS)[number];

export default function PartnerForm() {
  const [f, setF] = useState<Record<Key, string>>(() => Object.fromEntries(FIELDS.map((k) => [k, ""])) as Record<Key, string>);
  const [sent, setSent] = useState(false);
  const set = (k: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = [
      `Contact person: ${f.contact}`,
      `Phone: ${f.phone}`,
      `Business name: ${f.business}`,
      `Email: ${f.email}`,
      `City: ${f.city}`,
      `Official website / booking URL: ${f.website}`,
      "",
      "Short description:",
      f.description,
    ].join("\n");
    window.location.href = `mailto:${PARTNER_EMAIL}?subject=${encodeURIComponent(`Partner application: ${f.business}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form onSubmit={submit} className="min-w-0 p-5 sm:p-9
      [&_label]:text-[13px] [&_label]:tracking-normal [&_label]:text-ink [&_label]:normal-case
      [&_input]:h-11 [&_select]:h-11 [&_:is(input,textarea,select)]:rounded-lg
      [&_:is(input,textarea)]:placeholder:text-ink/55">
      <h2 className="mb-6 text-xl font-extrabold text-ink">Partner application</h2>
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <Field label="Contact person" required htmlFor="p-contact">
          <Input id="p-contact" required autoComplete="name" placeholder="Full name" value={f.contact} onChange={set("contact")} />
        </Field>
        <Field label="Email" required htmlFor="p-email">
          <Input id="p-email" required type="email" autoComplete="email" placeholder="example@domain.com" value={f.email} onChange={set("email")} />
        </Field>
        <Field label="Phone" required htmlFor="p-phone">
          <Input id="p-phone" required type="tel" autoComplete="tel" placeholder="Include country code" value={f.phone} onChange={set("phone")} />
        </Field>
        <Field label="City" required htmlFor="p-city">
          <Select id="p-city" required value={f.city} onChange={set("city")} className="invalid:text-ink/55">
            <option value="" hidden disabled>Select a city</option>
            {PARTNER_CITIES.map((city) => <option key={city} className="text-ink">{city}</option>)}
          </Select>
        </Field>
        <Field label="Business name" required htmlFor="p-biz">
          <Input id="p-biz" required autoComplete="organization" placeholder="Company or venue name" value={f.business} onChange={set("business")} />
        </Field>
        <Field label="Website or booking URL" required htmlFor="p-web">
          <Input id="p-web" required type="url" placeholder="https://" value={f.website} onChange={set("website")} />
        </Field>
        <Field label="Short description" required htmlFor="p-desc" className="sm:col-span-2">
          <Textarea id="p-desc" required placeholder="Tell travelers what makes your venue special…" value={f.description} onChange={set("description")} />
        </Field>
      </div>
      {sent && (
        <Alert tone="success" title="Application prepared" onDismiss={() => setSent(false)}>
          Your email app should open with your application. If it didn&apos;t, send the details to <strong>{PARTNER_EMAIL}</strong>.
        </Alert>
      )}
      <div className="mt-6 flex justify-end">
        <Button type="submit" className="w-full sm:w-auto">Create Partner Account</Button>
      </div>
    </form>
  );
}
