import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative flex min-h-[475px] items-center justify-center overflow-hidden">
      <Image src="/images/hero.jpg" alt="" fill preload sizes="100vw" className="scale-[1.015] object-cover object-[38%_center] blur-[3px] md:object-center" />
      <div className="absolute inset-0 bg-[#ef734c]/35" aria-hidden />

      <div className="relative z-10 px-6 py-16 text-center text-white">
        <p className="text-base md:text-xl">PlanIT - Plan smarter. Travel calmer.</p>
        <h1 className="mx-auto mt-2 text-[40px] leading-[1.2] font-[750] sm:text-5xl md:mt-0 md:text-[clamp(54px,7vw,70px)]">
          Explore the World with <br className="hidden md:block" />PlanIT
        </h1>
        <p className="mx-auto mt-6 max-w-[650px] text-base leading-snug md:text-lg md:leading-[22px]">
          Discover new destinations, create optimized itineraries, and connect with local attractions through PlanIT,
          your ultimate travel planning platform.
        </p>
      </div>
    </section>
  );
}
