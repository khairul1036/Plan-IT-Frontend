"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";
import { authApi } from "@/lib/api/endpoints";
import type { AuthFormProps } from "./AuthDialog";

export default function LoginForm({ email: initialEmail, notice, show: navigate, complete }: AuthFormProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      complete();
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        const sent = await authApi.resendVerification(email.trim()).then(() => true, () => false);
        navigate("verify", email.trim(), sent ? "We sent you a new verification code." : "Could not send a new code. Try resending it below.");
        return;
      }
      setError(err instanceof Error ? err.message : "Login failed.");
      setLoading(false);
    }
  }

  return (
    <>
      <h2 id="auth-title" className="pr-7 text-2xl font-extrabold tracking-tight text-ink">Welcome back</h2>
      <p className="mt-2 text-sm leading-6 text-ink/70">Log in to see your itineraries and bookings.</p>
      {notice && <Alert tone="success" className="mt-4">{notice}</Alert>}
      <form onSubmit={submit} className="mt-6 space-y-5">
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </Field>
        <Field label="Password" htmlFor="password">
          <div className="relative">
            <Input id="password" type={show ? "text" : "password"} required minLength={6} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="pr-12" />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink/40 hover:text-ink">
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </Field>
        <div className="text-right">
          <button type="button" disabled={loading} onClick={() => navigate("forgot", email.trim())} className="text-sm font-bold text-coral-dark hover:underline">Forgot password?</button>
        </div>
        {error && <Alert tone="error" onDismiss={() => setError("")}>{error}</Alert>}
        <Button type="submit" size="md" className="w-full" loading={loading}>Log in</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink/60">
        New to PlanIT?{" "}
        <button type="button" disabled={loading} onClick={() => navigate("signup", email.trim())} className="font-bold text-coral-dark hover:underline">Create an account</button>
      </p>
    </>
  );
}
