import { Block, Heading, Loading } from "./Shapes";

export function TripCards() {
  return (
    <Loading className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
      {[1, 2, 3].map(i => (
        <div key={i} className="overflow-hidden rounded-2xl bg-white ring-1 ring-ink/10">
          <Block className="h-36 rounded-none" />
          <div className="space-y-4 p-4">
            <Block className="h-5 w-3/4" /><Block className="h-4 w-2/3" /><Block className="h-4" />
          </div>
        </div>
      ))}
    </Loading>
  );
}

export function BookingRows() {
  return (
    <Loading className="space-y-3">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="flex items-center gap-4 rounded-2xl bg-white p-5">
          <Block className="size-14" />
          <div className="flex-1 space-y-2"><Block className="h-5 w-2/3" /><Block className="h-4 w-1/2" /></div>
          <Block className="h-5 w-12" />
        </div>
      ))}
    </Loading>
  );
}

export function OverviewLoading() {
  return (
    <div className="space-y-6">
      <Block className="h-40 rounded-2xl" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map(i => <Block key={i} className="h-28 rounded-2xl" />)}
      </div>
      <div className="rounded-2xl bg-white p-5"><Block className="mb-5 h-6 w-44" /><TripCards /></div>
    </div>
  );
}

export function TripsLoading() {
  return <><Heading /><TripCards /></>;
}

export function BookingsLoading() {
  return <><Heading /><Block className="mb-5 h-9 w-5/6" /><BookingRows /></>;
}

export function TripLoading() {
  return <><Block className="mb-6 h-52 rounded-2xl" /><Heading /><BookingRows /></>;
}

export function BookingLoading() {
  return (
    <Loading>
      <Block className="mb-8 h-4 w-28" />
      <Heading />
      <div className="grid items-start gap-5 md:grid-cols-[2fr_1fr]">
        <Block className="h-56 rounded-2xl" /><Block className="h-96 rounded-2xl" />
      </div>
    </Loading>
  );
}

export function ProfileLoading() {
  return (
    <Loading>
      <Heading />
      <div className="overflow-hidden rounded-2xl bg-white">
        <Block className="h-28 rounded-none" />
        <div className="space-y-7 p-6">
          {[1, 2, 3, 4].map(i => <Block key={i} className="h-5 w-2/3" />)}
        </div>
      </div>
    </Loading>
  );
}

export function DashboardLoading({ path = "/dashboard" }: { path?: string }) {
  const [, , section, id] = path.split("/");
  const Content = section === "bookings" ? (id ? BookingLoading : BookingsLoading)
    : section === "itineraries" ? (id ? TripLoading : TripsLoading)
    : section === "profile" ? ProfileLoading : OverviewLoading;
  return (
    <div className="mx-auto grid max-w-[1264px] items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(250px,24%)_minmax(0,1fr)] lg:gap-7 lg:py-9">
      <Block className="h-60 rounded-2xl sm:h-48 lg:h-[430px]" />
      <Content />
    </div>
  );
}
