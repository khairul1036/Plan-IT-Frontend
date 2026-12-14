import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export default function Spinner({ className, label = "Loading…" }: { className?: string; label?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3 py-16 text-ink/60", className)} role="status">
      <Loader2 className="h-6 w-6 animate-spin text-coral" aria-hidden />
      <span className="text-sm">{label}</span>
    </div>
  );
}
