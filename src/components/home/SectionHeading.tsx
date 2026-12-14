import Link from "next/link";

export default function SectionHeading({ eyebrow, title, href, linkLabel }: { eyebrow: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <p className="font-serif text-xl italic text-brand-orange">{eyebrow}</p>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="hidden shrink-0 rounded-full border border-ink/15 px-5 py-2.5 text-sm font-bold text-ink transition hover:border-coral hover:text-coral-dark sm:block">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}
