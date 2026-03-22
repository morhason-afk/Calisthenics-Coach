# Private admin tools

These routes are **not linked** from the public app. They share one password (see below).

| Tool | URL (local) | Purpose |
|------|-------------|---------|
| **Analytics** | `http://localhost:3000/analytics` | All registered users + telemetry rollup + recent events |
| **Workout library** | `http://localhost:3000/admin/workouts` | Edit YouTube video IDs per session length × difficulty (saved to `data/workout-video-pools.json`) |

## Password

### Local dev (`npm run dev`)

If you **don’t** set `ADMIN_SECRET`, the dev server uses this fixed password so you can log in immediately:

**`coach-local-admin-dev-only`**

To use your own password in dev, create `.env.local` in the project root:

```bash
cp .env.example .env.local
# Edit .env.local — set ADMIN_SECRET=your-choice
```

Restart `npm run dev` after changing env files.

### Production (`next start` / hosting)

- **Required:** set **`ADMIN_SECRET`** in the host environment (Vercel project settings, etc.) to a long random string.
- The dev default password is **not** used when `NODE_ENV=production`.

**Security:** anyone with the URL can try to log in — the password is the only gate; keep `ADMIN_SECRET` secret and never commit `.env.local`.

After changing workout pools, users pick up new videos on the next load of the workout screen (`GET /api/workout-pools`).
