export function Loading({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">Loading…</span>
      {children}
    </div>
  );
}

export function Block({ className }: { className: string }) {
  return <div aria-hidden className={`rounded-xl bg-ink/[0.07] motion-safe:animate-pulse ${className}`} />;
}

export function Fields({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-2">
          <Block className="h-3 w-24" />
          <Block className="h-10" />
        </div>
      ))}
      <Block className="h-24 sm:col-span-2" />
    </div>
  );
}

export function Heading() {
  return (
    <div className="mb-6 space-y-3">
      <Block className="h-8 w-2/3 max-w-sm" />
      <Block className="h-4 w-4/5 max-w-lg" />
    </div>
  );
}
