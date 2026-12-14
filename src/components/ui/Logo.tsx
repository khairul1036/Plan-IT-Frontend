import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

type LogoProps = { width: number; className?: string; href?: string };

// Source image is 724x280
export default function Logo({ width, className, href = "/" }: LogoProps) {
  return (
    <Link href={href} aria-label="PlanIT home" className={cn("block shrink-0", className)}>
      <Image
        src="/images/logo.png"
        alt="PlanIT"
        loading="eager"
        width={width}
        height={Math.round((width * 280) / 724)}
        className="h-auto w-full"
      />
    </Link>
  );
}
