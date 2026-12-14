"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/cn";

const TONES = {
  error: { title: "Something went wrong", cls: "border-red-200 bg-red-50 text-red-800", Icon: AlertCircle },
  success: { title: "Success", cls: "border-emerald-200 bg-emerald-50 text-emerald-800", Icon: CheckCircle2 },
  info: { title: "Update", cls: "border-sky-200 bg-sky-50 text-sky-900", Icon: Info },
  warning: { title: "Please confirm", cls: "border-amber-200 bg-amber-50 text-amber-900", Icon: AlertCircle },
};

type Message = { tone?: keyof typeof TONES; children: React.ReactNode; className?: string };

type AlertProps = Message & {
  title?: string;
  onDismiss?: () => void;
  action?: { label: string; cancelLabel: string; onConfirm: () => void };
};

export default function Alert({ tone = "info", title, children, action, onDismiss, className }: AlertProps) {
  const { cls, Icon, title: heading } = TONES[tone];
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dismissed) return;
    // Let any parent dialog finish opening before moving focus to this one.
    const frame = requestAnimationFrame(() => dialog.showModal());
    return () => {
      cancelAnimationFrame(frame);
      dialog.close();
    };
  }, [dismissed]);

  function close() {
    ref.current?.close();
    if (onDismiss) onDismiss();
    else setDismissed(true);
  }

  // Keep page-level failures readable after the visitor closes the dialog.
  if (dismissed) return tone === "error" ? <InlineAlert tone={tone} className={className}>{children}</InlineAlert> : null;

  return (
    <dialog ref={ref} role="alertdialog" aria-labelledby={id} aria-describedby={id + "-body"}
      onCancel={e => { e.preventDefault(); close(); }}
      onKeyDown={e => { if (e.key === "Escape") e.stopPropagation(); }}
      onClick={e => { if (e.target === e.currentTarget) close(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[420px] max-w-[calc(100%-2rem)] overscroll-contain rounded-3xl bg-white text-ink shadow-2xl backdrop:bg-ink/45 backdrop:backdrop-blur-sm">
      <div className="relative p-6 sm:p-7">
        <div className={cn("mb-4 grid size-12 place-items-center rounded-2xl", cls)}>
          <Icon className="size-6" aria-hidden />
        </div>
        <h2 id={id} className="text-xl leading-tight font-extrabold">{title ?? heading}</h2>
        <div id={id + "-body"} className="mt-2 text-[15px] leading-6 wrap-anywhere text-ink/75">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          {action && <Button type="button" variant="outline" onClick={close}>{action.cancelLabel}</Button>}
          <Button type="button" variant={action && tone === "error" ? "danger" : "primary"}
            onClick={() => { close(); action?.onConfirm(); }}>
            {action?.label ?? "Got it"}
          </Button>
        </div>
        <button type="button" onClick={close} aria-label="Close" className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-ink/5 hover:bg-ink/10">
          <X className="size-5" />
        </button>
      </div>
    </dialog>
  );
}

export function InlineAlert({ tone = "info", children, className }: Message) {
  const { cls, Icon } = TONES[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-xl border px-4 py-3 text-sm", cls, className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
