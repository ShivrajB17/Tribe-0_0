# TRIBE Mumbai — Plain-Language Handover Guide

This site runs on **Next.js, TypeScript, and Tailwind CSS**. Every form submits to a real server route so applicant details, email/WhatsApp numbers, and unpublished venue addresses stay private.

---

## 1. Run it locally

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Open `.env.local` and choose an admin password for `/admin`:
   ```env
   ADMIN_PASSWORD=your-strong-password
   SESSION_SECRET=a-long-random-string
   ```
3. Start the site:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000`.
5. Without Supabase keys, the server saves everything safely in `.data/tribe-db.json` (ignored by Git) so you can test applications, RSVPs, duplicates, analytics, privacy requests, and `/admin` right away.

---

## 2. How to edit events, photos, videos, and partners

Almost everything editable lives in one file: **`src/data/tribeData.ts`**.

- **Photos:** Search for `// TODO_REPLACE_IMAGE` and replace the URL with your real hosted photo URL (or place files inside `public/images/` and use `/images/photo.jpg`).
- **Hero Vertical Reel:** Replace `/public/videos/night.mp4` and `/public/images/poster.jpg`. Displayed in the hero as a tilted `9:16` event-pass card (`230px` desktop, `200px` mobile, tap to expand up to `360px`), with pause button and poster-only fallback for reduced motion or Data Saver.
- **Episode Videos (`TRIBE Unfiltered`):** Search for `// TODO_REPLACE_VIDEO` inside `UNFILTERED_EPISODES` and paste a direct MP4/WebM link (from Cloudflare R2, Bunny, Supabase Storage, or similar). Videos show only the poster image until a guest taps Play.
- **Events (`SEED_EVENTS`):**
  - Keep `dateLabel`, `timeLabel`, `neighborhood`, or `capacity` as `null` whenever unconfirmed — the website automatically shows **"To be announced"** instead of inventing anything.
  - Set `entryAge` to match the venue's real alcohol / door licensing rules (minimum `21`, or `25` where required).
  - Put the real venue address in `exactAddress`. It is **never** sent to the public page — only guests with a confirmed RSVP can see it (both right after RSVPing and later via the **"Already confirmed?"** tab).
- **Partners (`PARTNER_VENUES`):** Starts empty so no unconfirmed partnerships appear. Add confirmed venues one line at a time using the example comment in `src/data/tribeData.ts`.

---

## 3. Connect Supabase (recommended for production)

1. Create a free project at Supabase.
2. Open **SQL Editor** and run [`sql/schema.sql`](./sql/schema.sql).
   - Creates `events`, `membership_applications`, `event_rsvps`, `episode_notifications`, `data_requests`, and `analytics_events`.
   - Locks down **all** tables so nobody can read applicant data directly from a browser.
3. Optional: insert your event rows into the `events` table (same IDs as `SEED_EVENTS`).
4. Add these two **server-only** keys to `.env.local` (and later Vercel):
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
   Never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`.

---

## 4. Deploy to Vercel (step by step)

1. Push this folder to a private GitHub repository.
2. Sign in to Vercel, click **Add New Project**, and import the repository.
3. In **Environment Variables**, add:
   - `NEXT_PUBLIC_SITE_URL` → `https://tribeyours.com`
   - `ADMIN_PASSWORD` → strong password for `/admin`
   - `SESSION_SECRET` → long random string (`openssl rand -hex 32`)
   - `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`
4. Optional add-ons (turn on anytime just by adding keys):
   - **Email confirmations & team alerts (Resend):** `RESEND_API_KEY`, `FROM_EMAIL`, `TEAM_NOTIFY_EMAIL`
   - **Team webhook alert (Slack / Discord / Zapier / WhatsApp relay):** `TEAM_WEBHOOK_URL`
   - **Distributed rate limiting (Upstash Redis):** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
   - **Turnstile spam check (Cloudflare):** `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`
5. Click **Deploy**, then connect your domain `tribeyours.com` under **Settings → Domains**.

---

## 5. Daily operations (`/admin`)

Visit `https://tribeyours.com/admin` and sign in with `ADMIN_PASSWORD`:
- **Applications:** Filter by pending, approved, waitlisted, or rejected, and update status with one click.
- **RSVPs:** Confirm guests, move them to waitlist, or cancel entries.
- **Analytics:** Track visits, unique visitors, application starts, step 1/2/3 completion, start-to-submit drop-off percentage, duplicate blocks, story pass downloads, and RSVPs.
- **Data requests:** Review deletion/access requests submitted from `/data-request`.
- **CSV Export:** Download safe CSV files for Applications and RSVPs anytime.

---

## 6. Legal pages included

- `/privacy` — Privacy Policy
- `/terms` — Terms & Entry Age (21+ and higher venue alcohol rules)
- `/conduct` — Code of Conduct
- `/data-request` — Self-service data deletion, access, or correction form

Before public launch, have a lawyer review these drafts and update the `"Last updated"` line on each page.
