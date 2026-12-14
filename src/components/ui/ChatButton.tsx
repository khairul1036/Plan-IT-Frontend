import { PARTNER_EMAIL } from "@/lib/config";

export default function ChatButton() {
  return (
    <a
      href={`mailto:${PARTNER_EMAIL}?subject=Question%20about%20PlanIT`}
      aria-label="Contact us"
      className="fixed right-5 bottom-5 z-30 hidden h-16 w-16 items-center justify-center bg-coral text-white transition-opacity hover:opacity-90 lg:flex"
    >
      <svg width="30" height="28" viewBox="0 0 30 28" fill="currentColor" aria-hidden>
        <path d="M15 2C7.8 2 2 6.9 2 13c0 3 1.4 5.7 3.7 7.7L4.5 26l5.6-3c1.5.5 3.2.8 4.9.8 7.2 0 13-4.9 13-10.9S22.2 2 15 2Z" />
        <rect x="9" y="10" width="12" height="2" rx="1" fill="#F0805A" />
        <rect x="9" y="14.5" width="8" height="2" rx="1" fill="#F0805A" />
      </svg>
    </a>
  );
}
