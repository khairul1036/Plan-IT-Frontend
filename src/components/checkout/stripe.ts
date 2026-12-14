import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { STRIPE_PUBLISHABLE_KEY } from "@/lib/config";

const cache = new Map<string, Promise<Stripe | null>>();

/** Load Stripe.js once per publishable key (the API returns the key with each PaymentIntent). */
export function getStripe(key?: string) {
  const k = key || STRIPE_PUBLISHABLE_KEY;
  if (!cache.has(k)) cache.set(k, loadStripe(k));
  return cache.get(k)!;
}
