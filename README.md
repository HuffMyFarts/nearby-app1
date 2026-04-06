# Nearby App

A cross-platform Progressive Web App (PWA) built with **Next.js** (App Router, TypeScript). Runs on iOS, Android, and desktop — installable directly from the browser.

---

## Features

- **Magic-link authentication** via Supabase (no passwords)
- **Profile** — display name and bio
- **Location** — share your approximate location (rounded to ~0.5-mile precision for privacy)
- **Nearby feed** — see people within 25 miles, sorted by exact distance
- **Block list** — hide and be hidden from blocked users
- **Immediate chat** — send and receive messages with basic rate limiting

---

## Supabase Setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Under **Authentication → Sign In / Email**, enable **Magic link**.
3. Under **Authentication → URL Configuration**, set:
   - **Site URL:** `http://localhost:3000`
   - **Additional Redirect URLs:** `http://localhost:3000/**`
4. Under **Database → Extensions**, search for **PostGIS** and enable it (required for the geospatial nearby query).

### 2. Run the SQL migration

1. In Supabase, go to **SQL Editor** and create a new query.
2. Copy the entire contents of `supabase/migrations/001_initial.sql` into the editor.
3. Click **Run**.

This creates the `profiles`, `user_locations`, `messages`, and `blocks` tables with Row Level Security policies and the required spatial index.

### 3. Set environment variables

Create a file called `.env.local` in the project root (never commit this file):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key-here
```

Get these values from **Supabase → Project Settings → API Keys**.

---

## Quick Start

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Age Gate

On first launch, every user is shown an **age verification screen** before any other content:

1. The user enters their **date of birth** (month, day, year).
2. The app calculates whether the user is **18 or older**.
3. **If 18+:** a pass flag and timestamp are saved in `localStorage` and a cookie. The user proceeds.
4. **If under 18:** they are redirected to `/underage`.

The pass flag stores only `age_gate_passed: true` and a timestamp — **the full date of birth is never stored**.

---

## Routes

| Route | Description |
|-------|-------------|
| `/age-gate` | Date of birth entry (first screen on first launch) |
| `/underage` | Blocked page for users under 18 |
| `/terms` | Terms of Service |
| `/privacy` | Privacy Policy |
| `/login` | Email magic-link sign-in |
| `/auth/callback` | Supabase auth redirect handler |
| `/account` | Logged-in state, edit profile, sign out |
| `/onboarding/profile` | Set or update display name and bio |
| `/nearby` | Profiles within 25 miles, sorted by distance |
| `/messages` | Conversation list and chat threads |
| `/` | Home / dashboard |

---

## Privacy: Location Rounding

Coordinates are **rounded to a ~0.5-mile grid** before being stored in Supabase.
Each axis is snapped to the nearest 0.008° step (≈ 0.55 miles at mid-latitudes).
This means an exact street address cannot be derived from the stored value while still allowing an accurate "nearby within 25 miles" query.

The raw device location is never written to the database.

---

## Chat

Chat is **immediate** (no offline queueing or push notifications in this MVP).
Messages are stored in Supabase and loaded on page render.
A simple rate limit is enforced:
- **Client side:** 2-second throttle between sends per recipient.
- **Server side (location API):** 30-second minimum between location updates.

---

## Testing

```bash
npm test
```

Unit tests cover:

- `src/__tests__/ageGate.test.ts` — age calculation logic
- `src/__tests__/location.test.ts` — coordinate rounding and Haversine distance

---

## Build for Production

```bash
npm run build
npm start
```

---

## PWA / Install

The app ships with a web manifest (`/manifest.json`) and a service worker (`/sw.js`). In Chrome/Safari, tap **"Add to Home Screen"** to install it like a native app.

