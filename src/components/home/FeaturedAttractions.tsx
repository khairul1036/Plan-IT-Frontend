import AttractionCard from "@/components/attractions/AttractionCard";
import Container from "@/components/ui/Container";
import SectionHeading from "./SectionHeading";
import { getAttractions } from "@/lib/api/public";

export default async function FeaturedAttractions() {
  const { attractions } = await getAttractions({ limit: 60 });
  // Prefer venues with photos for the homepage showcase.
  const score = (img?: string) => (img?.includes("wixstatic.com") ? 2 : img ? 1 : 0);
  const picks = [...attractions].sort((a, b) => score(b.image_url) - score(a.image_url)).slice(0, 6);
  if (!picks.length) return null;
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Hand-picked for you" title="Featured attractions" href="/attractions" linkLabel="Browse all" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((a) => <AttractionCard key={a.id} attraction={a} />)}
        </div>
      </Container>
    </section>
  );
}
