import Image from "next/image";
import Link from "next/link";

const CATEGORIES = [
  { title: "Adventures", image: "/images/adventures.jpg", href: "/get-your-itinerary" },
  { title: "Culinary", image: "/images/culinary.jpg", href: "/attractions?category=Food+%26+Drink" },
  { title: "Culture & Discovery", image: "/images/culture.jpg", href: "/attractions?category=Museums+%26+Culture" },
];

export default function CategoryCards() {
  return (
    <section className="mx-auto grid max-w-[1028px] gap-[18px] px-6 pt-8 pb-16 sm:grid-cols-3 md:pt-11 md:pb-[clamp(96px,13vw,235px)]">
      {CATEGORIES.map((cat) => (
        <Link key={cat.title} href={cat.href} className="group relative block aspect-[314/260] overflow-hidden">
          <Image src={cat.image} alt="" fill sizes="(min-width: 1028px) 315px, (min-width: 640px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-w-[156px] whitespace-nowrap bg-white px-3 py-3 text-center font-serif text-2xl text-[#ff6549] sm:max-lg:min-w-[120px] sm:max-lg:text-[clamp(16px,2.4vw,22px)] transition-colors group-hover:bg-brand-orange group-hover:text-white">
            {cat.title}
          </span>
        </Link>
      ))}
    </section>
  );
}
