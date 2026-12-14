"use client";

import { useRef, useState } from "react";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useAuth } from "@/context/AuthContext";
import { authApi } from "@/lib/api/endpoints";
import type { AuthFormProps } from "./AuthDialog";

export default function VerifyEmailForm({ email, notice, show, complete }: AuthFormProps) {
  const { acceptAuthResponse } = useAuth();
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState("");
  const [info, setInfo] = useState(notice);
  const [loading, setLoading] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const code = digits.join("");

  function setDigit(i: number, v: string) {
    const clean = v.replace(/\D/g, "");
    if (clean.length > 1) {
      const all = clean.slice(0, 6).split("");
      setDigits((d) => d.map((_, j) => all[j] ?? d[j]));
      refs.current[Math.min(all.length, 5)]?.focus();
      return;
    }
    setDigits((d) => d.map((x, j) => (j === i ? clean : x)));
    if (clean && i < 5) refs.current[i + 1]?.focus();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await authApi.verifyEmail(email.trim(), code);
      try {
        await acceptAuthResponse(data);
        complete();
      } catch {
        show("login", email, "Email verified. You can log in now.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
      setLoading(false);
    }
  }

  async function resend() {
    setError("");
    setInfo("");
    try {
      await authApi.resendVerification(email.trim());
      setInfo("A new code is on its way. It expires in 10 minutes.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend the code.");
    }
  }

  return (
    <>
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-coral/10 text-coral"><MailCheck className="h-7 w-7" /></span>
      <h2 id="auth-title" className="pr-7 text-2xl font-extrabold tracking-tight text-ink">Verify Your Email</h2>
      <p className="mt-2 text-sm leading-6 text-ink/70">Enter the 6-digit code for <strong className="break-all text-ink">{email}</strong>. It expires in 10 minutes.</p>
      <form onSubmit={submit} className="mt-6 space-y-6">
        <div className="flex justify-between gap-2" aria-label="Verification code">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              value={d}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${i + 1}`}
              maxLength={6}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => e.key === "Backspace" && !d && i > 0 && refs.current[i - 1]?.focus()}
              className="h-14 w-full rounded-xl border border-ink/15 text-center text-2xl font-extrabold text-ink focus:border-coral focus:outline-none focus:ring-4 focus:ring-coral/15"
            />
          ))}
        </div>
        {info && <Alert tone="info" onDismiss={() => setInfo("")}>{info}</Alert>}
        {error && <Alert tone="error" onDismiss={() => setError("")}>{error}</Alert>}
        <Button type="submit" size="md" className="w-full" loading={loading} disabled={code.length !== 6 || !email}>Verify email</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink/60">
        Didn&apos;t get it?{" "}
        <button type="button" onClick={resend} disabled={!email} className="font-bold text-coral-dark hover:underline disabled:opacity-50">Resend code</button>
      </p>
      <button type="button" disabled={loading} onClick={() => show("login", email)} className="mt-4 w-full text-sm font-bold">Back to log in</button>
    </>
  );
}
