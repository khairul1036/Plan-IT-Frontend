import Link from "next/link";
import { Compass } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-sand px-6 text-center">
      <Logo width={150} />
      <span className="mt-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-coral/10 text-coral"><Compass className="h-8 w-8" /></span>
      <h1 className="mt-6 text-4xl font-extrabold text-ink">This page took a detour</h1>
      <p className="mt-3 max-w-md text-ink/60">We couldn&apos;t find what you were looking for. Let&apos;s get you back on route.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className={buttonClass("primary", "lg")}>Go home</Link>
        <Link href="/attractions" className={buttonClass("outline", "lg")}>Browse attractions</Link>
      </div>
    </main>
  );
}
