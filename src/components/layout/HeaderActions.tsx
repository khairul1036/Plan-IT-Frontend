"use client";

import { prepareDashboard } from "@/lib/api/endpoints";
import { useAuthDialog } from "@/components/auth/AuthDialog";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function HeaderActions({ onNavigate }: { onNavigate?: () => void }) {
  const openAuth = useAuthDialog();
  const { status } = useAuth();
  const prepare = () => prepareDashboard("/dashboard");
  const primary = "flex h-10 w-full items-center justify-center rounded-xl bg-ink px-5 text-sm font-bold text-white transition-colors hover:bg-brand-blue";

  return (
    <div className={onNavigate ? "mt-4 px-2" : "hidden w-[116px] shrink-0 lg:block"}>
      {status === "loading" ? (
        <div className="h-10" aria-hidden />
      ) : status === "authenticated" ? (
        <Link href="/dashboard" onMouseEnter={prepare} onFocus={prepare} onTouchStart={prepare} onClick={onNavigate} className={primary}>Dashboard</Link>
      ) : (
        <button type="button" onClick={() => { onNavigate?.(); openAuth("login"); }} className={primary}>
          Sign In
        </button>
      )}
    </div>
  );
}
