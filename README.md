# 20-Min Calisthenics Coach (MVP)

Responsive **Next.js** app: onboarding → **WhatsApp verification code** (click-to-chat draft) → personalized plan → **YouTube follow-along** workouts → **mark done** for XP / streaks / badges, plus WhatsApp deep links.

## Run locally

```bash
cd calisthenics-coach
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Purpose |
|----------|---------|
| `ADMIN_SECRET` | Password for `/analytics` and `/admin/workouts`. |

No email provider is required. Verification uses **WhatsApp** (`wa.me`) with a pre-filled message to the user’s number containing the 6-digit code. Codes are stored in **`data/auth-codes.json`** (and in-memory) so “send code” and “verify” can run on different Next.js workers — restart `npm run dev` after pulling this change if verification still fails.

## Product flow

1. Landing → **Start My 20-Min Plan**
2. Survey + **WhatsApp number** → **Open WhatsApp & continue** → `/verify-email?phone=…` — enter the code from the WhatsApp draft
3. After verification → personalized plan → dashboard
4. **Workout:** opens a **free YouTube** video in a new tab; user returns and **marks done** (effort + streak save if needed)
5. **WhatsApp** reminder and badge share links (`wa.me`)
6. **Referral:** `/?ref=challenge` pre-fills onboarding

## Admin analytics

`/analytics` is **not** linked in the public UI. See `ADMIN_TOOLS.md`.

Shows **all registered users** (`data/users.json`) and **recent server telemetry** (`data/events.jsonl`) from clients that have completed verification.

## Build

```bash
npm run build
npm start
```
