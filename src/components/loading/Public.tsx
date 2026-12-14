import Container from "@/components/ui/Container";
import { AttractionGridSkeleton } from "@/components/attractions/AttractionGrid";
import CityDirectory from "@/components/cities/CityDirectory";
import { Loading, Block, Heading, Fields } from "./Shapes";

export function HomeLoading() {
  return (
    <Loading>
      <Block className="h-[475px] rounded-none" />
      <div className="mx-auto max-w-[1028px] px-6 py-14">
        <Block className="mx-auto mb-10 h-11 w-5/6" />
        <div className="grid gap-5 sm:grid-cols-3">
          {[1, 2, 3].map(i => <Block key={i} className="h-[260px] rounded-none" />)}
        </div>
      </div>
    </Loading>
  );
}

export function AboutLoading() {
  return (
    <Loading className="bg-sand">
      <Container className="grid items-center gap-12 py-16 lg:grid-cols-2">
        <div>
          <Heading />
          <Block className="mb-6 h-64" />
          <Block className="h-12 w-2/3" />
        </div>
        <Block className="aspect-square rounded-3xl" />
      </Container>
    </Loading>
  );
}

export function PlannerFormLoading() {
  return (
    <Loading className="rounded-2xl bg-white p-5 shadow-sm sm:p-7">
      <Fields count={10} />
      <Block className="mt-6 h-32" />
    </Loading>
  );
}

export function PlannerLoading() {
  return (
    <div className="bg-sand pb-16">
      <Block className="h-60 rounded-none" />
      <div className="relative mx-auto -mt-8 max-w-[860px] px-5"><PlannerFormLoading /></div>
    </div>
  );
}

export function PartnerLoading() {
  return (
    <Loading className="bg-sand pb-16">
      <Block className="h-64 rounded-none" />
      <div className="relative mx-auto -mt-8 grid max-w-[1100px] gap-6 px-5 lg:grid-cols-[1fr_336px]">
        <div className="rounded-2xl bg-white p-6"><Fields /><Block className="mt-6 ml-auto h-11 w-48" /></div>
        <Block className="h-96 rounded-2xl" />
      </div>
    </Loading>
  );
}

export function CitiesLoading() {
  return <Loading className="mx-auto max-w-[1028px] px-5 pb-16 sm:px-6"><CityDirectory /></Loading>;
}

export function AttractionsLoading() {
  return (
    <Loading className="bg-sand pb-16">
      <Block className="h-80 rounded-none" />
      <Container className="relative -mt-9">
        <div className="mb-8 rounded-2xl bg-white p-4 shadow-sm"><Block className="h-11" /></div>
        <Block className="mb-5 h-5 w-52" />
        <AttractionGridSkeleton />
      </Container>
    </Loading>
  );
}

export function AttractionLoading() {
  return (
    <Loading>
      <Container className="py-10">
        <Block className="mb-5 h-5 w-48" />
        <div className="mb-8 grid h-72 gap-3 md:h-[460px] md:grid-cols-3 md:grid-rows-2">
          <Block className="rounded-3xl md:col-span-2 md:row-span-2" />
          <Block className="hidden rounded-3xl md:block" />
          <Block className="hidden rounded-3xl md:block" />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2"><Heading /><Block className="h-32" /></div>
          <Block className="h-56 rounded-3xl" />
        </div>
      </Container>
    </Loading>
  );
}
