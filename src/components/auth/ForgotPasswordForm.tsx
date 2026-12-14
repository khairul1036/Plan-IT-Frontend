"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import Alert from "@/components/ui/Alert";
import { authApi } from "@/lib/api/endpoints";
import type { AuthFormProps } from "./AuthDialog";

export default function ForgotPasswordForm({ email: initialEmail, show, resetToken }: AuthFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [reset, setReset] = useState(Boolean(resetToken));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setError("");
    setLoading(true);
    try {
      if (!reset) {
        await authApi.forgotPassword(email.trim());
        setReset(true);
        return;
      }
      const password = String(fields.get("password"));
      if (password !== fields.get("confirm")) {
        setError("Passwords do not match.");
        return;
      }
      await authApi.resetPassword(resetToken || String(fields.get("code")).trim(), password);
      show("login", email.trim(), "Password updated. Log in with your new password.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset your password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h2 id="auth-title" className="pr-7 text-2xl font-extrabold tracking-tight text-ink">
        {reset ? "Reset password" : "Forgot password?"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink/70">
        {!reset ? "Enter your email to receive reset instructions." : resetToken
          ? "Choose a new password for your account."
          : "Check your inbox for a reset link or enter your reset code below."}
      </p>
      <form key={String(reset)} onSubmit={submit} className="mt-6 space-y-5">
        {!reset ? (
          <Field label="Email" htmlFor="reset-email">
            <Input id="reset-email" type="email" autoComplete="email" required value={email}
              onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          </Field>
        ) : (
          <>
            {!resetToken && (
              <Field label="Reset code" htmlFor="reset-code">
                <Input id="reset-code" name="code" required autoComplete="one-time-code" />
              </Field>
            )}
            <Field label="New password" htmlFor="new-password" hint="At least 6 characters.">
              <Input id="new-password" name="password" type="password" autoComplete="new-password" minLength={6} required />
            </Field>
            <Field label="Confirm password" htmlFor="confirm-password">
              <Input id="confirm-password" name="confirm" type="password" autoComplete="new-password" minLength={6} required />
            </Field>
          </>
        )}
        {error && <Alert tone="error" onDismiss={() => setError("")}>{error}</Alert>}
        <Button type="submit" loading={loading} className="w-full">{reset ? "Reset password" : "Send reset instructions"}</Button>
      </form>
      <button type="button" disabled={loading} onClick={() => show("login", email.trim())}
        className="mt-6 w-full text-sm font-bold text-coral-dark hover:underline">Back to log in</button>
    </>
  );
}
