"use client";

import Image from "next/image";
import { useState } from "react";
import { categoryStyle } from "@/lib/categories";
import { cn } from "@/lib/cn";

/** Show the requested fallback for both missing and failed photos. */
export default function AttractionMedia({
  src,
  alt,
  category,
  className,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  priority,
  compact,
  logoFallback,
  badge,
  photoOverlay,
}: {
  src?: string;
  alt: string;
  category?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  compact?: boolean;
  logoFallback?: boolean;
  badge?: React.ReactNode;
  photoOverlay?: React.ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();

  if (src && src !== failedSrc) {
    return (
      <div className={cn("relative overflow-hidden bg-ink/5", className)}>
        <Image src={src} alt={alt} fill sizes={sizes} preload={priority} unoptimized className="object-cover" onError={() => setFailedSrc(src)} />
        {photoOverlay}
        {badge}
      </div>
    );
  }

  if (logoFallback) {
    return (
      <div className={cn("relative grid place-items-center overflow-hidden bg-[#eef2f7]", className)}>
        <Image src="/images/logo.png" alt="PlanIT" width={180} height={70} className="h-auto w-[48%] max-w-[180px]" />
        {badge}
      </div>
    );
  }

  const { top, bottom, icon: Icon } = categoryStyle(category);
  return (
    <div className={cn("relative flex flex-col overflow-hidden", className)} role="img" aria-label={alt}>
      <div className="relative flex-[0.4]" style={{ background: top }}>
        <span className="absolute left-1/2 top-full flex h-[22%] min-h-11 aspect-square -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/30 bg-white/20 text-white backdrop-blur-sm z-10">
          <Icon className="h-1/2 w-1/2" aria-hidden />
        </span>
      </div>
      <div className="flex flex-[0.6] flex-col items-center justify-center gap-1.5 pt-6" style={{ background: bottom }}>
        {!compact && (
          <Image src="/images/logo.png" alt="" width={120} height={46} className="h-auto w-[34%] max-w-[130px] opacity-90" />
        )}
        <span className="px-3 text-center text-sm font-bold tracking-wide text-white sm:text-base">{category || "PlanIT"}</span>
      </div>
      <span className="pointer-events-none absolute -right-[12%] -top-[22%] aspect-square w-[45%] rounded-full bg-white/15" />
    </div>
  );
}
