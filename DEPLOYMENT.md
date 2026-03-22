# Deploy to production (GitHub + Netlify)

## Before you start: how this app stores data

This project was built for **local / single-server** use:

| Feature | How it works today | On Netlify (serverless) |
|--------|---------------------|-------------------------|
| Verification codes | **`data/auth-codes.json`** + in-memory fallback | **May still fail** if send-code and verify-code hit **different** Lambdas (no shared disk). Use **Redis/KV** (e.g. Upstash) for reliable production OTP. |
| Registered users + telemetry | **`data/users.json`**, **`data/events.jsonl`** on disk | **Not durable** — ephemeral filesystem between invocations. |
| Admin workout overrides | **`data/workout-video-pools.json`** | Same issue. |

Verification is **WhatsApp click-to-chat** (no email API). For **serious** production on Netlify, plan **external storage** for codes + users.

---

## Part A — Verification (WhatsApp)

No API keys are required. The server generates a 6-digit code and returns a **`wa.me`** link that opens WhatsApp with a draft message to the user’s number containing the code. The user enters that code on `/verify-email`.

---

## Part B — GitHub

1. Create a **new repository** on GitHub.
2. From the **`calisthenics-coach`** folder:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
   git push -u origin main
   ```

---

## Part C — Netlify

1. [app.netlify.com](https://app.netlify.com) → **Import** → connect **GitHub** → select the repo.
2. If the app is in a subfolder, set **Base directory** to `calisthenics-coach`.
3. Build: **`npm run build`** (see `netlify.toml`).
4. **Environment variables:** at minimum **`ADMIN_SECRET`** (long random string) for admin tools.
5. Deploy and test onboarding end-to-end on the production URL.

---

## Checklist

- [ ] `ADMIN_SECRET` set on Netlify  
- [ ] Understand **limitations** of in-memory codes + local JSON on serverless (see top of this file)

---

## Troubleshooting

- **Verification code invalid** — serverless may split instances; move codes to Redis/KV or use a host with sticky sessions / one process.  
- **Build fails** — Node 20+ (`netlify.toml`).

See also **`ADMIN_TOOLS.md`**.
