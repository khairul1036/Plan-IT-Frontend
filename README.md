# PlanIT — Frontend

Next.js 16 (App Router, Turbopack, Tailwind v4) frontend for [1planit.com](https://www.1planit.com), using the live API at `https://api.1planit.com/api/v1`.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Configuration lives in `.env` (copy `.env.example` on a new machine).

## Structure

```
src/
├── app/
│   ├── (site)/        public pages: home, attractions, attractions/[id], cities, cities/[name],
│   │                  get-your-itinerary, become-a-partner, about
│   ├── (auth)/        login, signup, verify-email
│   └── dashboard/     overview, itineraries(/[id]), bookings(/[id] + Stripe payment), profile
├── components/        ui, layout, home, attractions, attraction-detail, cities, itinerary,
│                      dashboard, checkout, auth, partner
├── context/           AuthContext (JWT in localStorage, auto refresh on 401)
├── hooks/             useAsync, useCityImages
└── lib/               api/ (client, public cached reads, authed endpoints), types, format, schedule, categories
```

## Booking & payment flow

Attraction page → price preview → `POST /bookings` → booking page → `POST /bookings/:id/payment-intent`
→ Stripe Payment Element confirms the card (3-D Secure supported) → webhook updates the booking.
Only venues that are `bookable` (direct partner + Stripe Connect) can be paid online; others show **Visit site**.

Stripe test cards: `4242 4242 4242 4242` (success), `4000 0025 0000 3155` (3DS), `4000 0000 0000 9995` (declined).
