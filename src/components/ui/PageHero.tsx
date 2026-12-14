import Image from "next/image";
import Container from "./Container";

export default function PageHero({
  eyebrow,
  title,
  subtitle,
  image = "/images/hero.jpg",
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden">
      <Image src={image} alt="" fill priority unoptimized={image.startsWith("http")} sizes="100vw" className="-z-10 scale-105 object-cover blur-[5px]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#b24f2c]/55 to-[#13294b]/60" />
      <Container className="py-14 text-center text-white sm:py-20">
        {eyebrow && <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">{eyebrow}</p>}
        <h1 className="mx-auto mt-2 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl">{title}</h1>
        {subtitle && <p className="mx-auto mt-4 max-w-2xl text-base text-white/90 sm:text-lg">{subtitle}</p>}
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </section>
  );
}
