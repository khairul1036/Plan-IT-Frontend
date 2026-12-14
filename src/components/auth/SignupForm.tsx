"use client";

import { useState } from "react";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { authApi } from "@/lib/api/endpoints";
import type { AuthFormProps } from "./AuthDialog";

export default function SignupForm({ email, show }: AuthFormProps) {
  const [f, setF] = useState({ first_name: "", last_name: "", email, password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authApi.signup({
        email: f.email.trim(),
        password: f.password,
        first_name: f.first_name.trim() || undefined,
        last_name: f.last_name.trim() || undefined,
      });
      show("verify", f.email.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed.");
      setLoading(false);
    }
  }

  return (
    <>
      <h2 id="auth-title" className="pr-7 text-2xl font-extrabold tracking-tight text-ink">Create your account</h2>
      <p className="mt-2 text-sm leading-6 text-ink/70">Save itineraries, book attractions and manage your trips.</p>
      <form onSubmit={submit} className="mt-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="First name" htmlFor="fn"><Input id="fn" autoComplete="given-name" value={f.first_name} onChange={set("first_name")} /></Field>
          <Field label="Last name" htmlFor="ln"><Input id="ln" autoComplete="family-name" value={f.last_name} onChange={set("last_name")} /></Field>
        </div>
        <Field label="Email" htmlFor="auth-email"><Input id="auth-email" type="email" required autoComplete="email" value={f.email} onChange={set("email")} placeholder="you@example.com" /></Field>
        <Field label="Password" htmlFor="pw" hint="At least 6 characters.">
          <Input id="pw" type="password" required minLength={6} autoComplete="new-password" value={f.password} onChange={set("password")} />
        </Field>
        {error && <Alert tone="error" onDismiss={() => setError("")}>{error}</Alert>}
        <Button type="submit" size="md" className="w-full" loading={loading}>Create account</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink/60">
        Already have an account?{" "}
        <button type="button" disabled={loading} onClick={() => show("login", f.email.trim())} className="font-bold text-coral-dark hover:underline">Log in</button>
      </p>
    </>
  );
}
