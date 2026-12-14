"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";
import VerifyEmailForm from "./VerifyEmailForm";
import ForgotPasswordForm from "./ForgotPasswordForm";

type Entry = "login" | "signup" | "forgot";
type Screen = Entry | "verify";
export type AuthFormProps = {
  resetToken?: string;
  email: string;
  notice: string;
  show: (screen: Screen, email: string, notice?: string) => void;
  complete: () => void;
};

const DialogContext = createContext<((screen: Entry, dashboard?: boolean) => void) | null>(null);

export function useAuthDialog() {
  const open = useContext(DialogContext);
  if (!open) throw new Error("Missing AuthDialogProvider");
  return open;
}

export function AuthDialogProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [entry, setEntry] = useState<{ screen: Entry; dashboard: boolean; token?: string } | null>(null);
  useEffect(() => {
    const url = new URL(window.location.href);
    const reset = url.searchParams.get("auth") === "reset";
    const token = url.searchParams.get("reset_token") || (reset && url.searchParams.get("token"));
    if (!token) return;
    url.searchParams.delete("reset_token");
    if (reset) {
      url.searchParams.delete("auth");
      url.searchParams.delete("token");
    }
    window.history.replaceState(null, "", url);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- consume the emailed reset link once
    setEntry({ screen: "forgot", dashboard: false, token });
  }, []);
  return (
    <DialogContext.Provider value={(screen, dashboard = false) => setEntry({ screen, dashboard })}>
      {children}
      {entry && (
        <AuthDialog initial={entry.screen} token={entry.token} dismiss={() => setEntry(null)} complete={() => {
          setEntry(null);
          if (entry.dashboard) router.push("/dashboard");
        }} />
      )}
    </DialogContext.Provider>
  );
}

const forms = { login: LoginForm, signup: SignupForm, verify: VerifyEmailForm, forgot: ForgotPasswordForm };

export function AuthDialog({ initial, token, dismiss, complete }: {
  initial: Entry;
  token?: string;
  dismiss: () => void;
  complete: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<{ screen: Screen; email: string; notice: string; token?: string }>({
    screen: initial, email: "", notice: "", token,
  });
  const Form = forms[step.screen];

  useEffect(() => {
    const node = dialog.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const node = dialog.current!;
    node.scrollTop = 0;
    node.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
  }, [step.screen]);

  return (
    <dialog ref={dialog} aria-labelledby="auth-title"
      onCancel={dismiss} onClick={(e) => { if (e.target === e.currentTarget) dismiss(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[460px] max-w-[calc(100%-2rem)] overflow-y-auto overscroll-contain rounded-3xl bg-white text-ink shadow-2xl backdrop:bg-ink/50 backdrop:backdrop-blur-sm">
      <div className="relative p-6 sm:p-9 [&_input]:min-w-0 [&_label]:text-[13px] [&_label]:tracking-normal [&_label]:normal-case">
        <button type="button" onClick={dismiss} aria-label="Close" className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-ink/5 hover:bg-ink/10">
          <X className="size-5" />
        </button>
        <Form email={step.email} notice={step.notice} resetToken={step.token}
          show={(screen, email, notice = "") => setStep({ screen, email, notice })}
          complete={() => { if (dialog.current?.open) complete(); }} />
      </div>
    </dialog>
  );
}
