export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.1planit.com/api/v1").replace(/\/$/, "");
export const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const PARTNER_EMAIL = process.env.NEXT_PUBLIC_PARTNER_EMAIL ?? "partners@1planit.com";
