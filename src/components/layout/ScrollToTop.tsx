"use client";

export default function ScrollToTop() {
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="grid size-10 shrink-0 place-items-center rounded-full border border-white/40 text-white transition-colors hover:border-coral hover:bg-coral"
    >
      <svg width="18" height="12" viewBox="0 0 30 18" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
        <path d="M2 16 15 3l13 13" />
      </svg>
    </button>
  );
}
