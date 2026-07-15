# BiometricLink — Frontend

Next.js (App Router, TypeScript, Tailwind v4) client for the BiometricLink API.

## Surfaces

| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/enroll` | Customer enrollment: details → OTP → face scan (camera) → card link → done. Accepts `?merchant=<id>` so businesses can hand out prefilled links/QR codes. |
| `/business` | Merchant self-onboarding: register → API key (shown once) → connect own PSP secret key (encrypted server-side, never displayed again) → register POS devices → enrollment link. |
| `/pos` | Merchant terminal (kiosk-style): one-time device activation → amount keypad → face scan (frames sent to the API; liveness + matching are server-side) → PIN confirm → receipt. Device credentials persist in the terminal's localStorage. |

## Structure

```
src/
  app/          routes (landing, /enroll, /business)
  components/
    ui/         design-system primitives (Button, Card, Field, Stepper, …)
    layout/     header/footer
    enroll/     enrollment wizard + steps
    business/   merchant wizard + steps
  hooks/        useCamera (getUserMedia + burst frame capture)
  lib/          typed API client + response types
```

## Run

Requires the API running (`uvicorn main:app --reload` in `../biometric-link`,
plus Redis/RabbitMQ) with `CORS_ORIGINS` including this origin (default
allows localhost:3000).

```bash
npm install
npm run dev          # http://localhost:3000
```

Point at your API in `.env.local` (match the port uvicorn runs on):

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

Note: `getUserMedia` (the camera) requires HTTPS or `localhost`. When testing
from a phone, use a tunnel (e.g. `ngrok http 3000`) rather than a LAN IP.
