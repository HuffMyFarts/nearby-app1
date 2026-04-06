# Nearby App

A cross-platform Progressive Web App (PWA) built with **Next.js** (App Router, TypeScript). Runs on iOS, Android, and desktop — installable directly from the browser.

## Quick Start

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## Age Gate

On first launch, every user is shown an **age verification screen** before any other content:

1. The user enters their **date of birth** (month, day, year).
2. The app calculates whether the user is **18 or older** using an accurate calendar-based age calculation (year/month/day boundaries — no "days ÷ 365" shortcuts).
3. **If the user is 18+:** a pass flag and timestamp are saved in `localStorage` and a cookie so the gate is not shown again on that device. The user proceeds to the app.
4. **If the user is under 18:** they are redirected to `/underage` and blocked from accessing the app.

The pass flag stores only `age_gate_passed: true` and a timestamp — **the full date of birth is never stored**.

### Routes

| Route | Description |
|-------|-------------|
| `/age-gate` | Date of birth entry form (first screen on first launch) |
| `/underage` | Blocked page for users under 18 |
| `/terms` | Terms of Service |
| `/privacy` | Privacy Policy |
| `/` | Home page (accessible only after passing the age gate) |

The middleware at `src/middleware.ts` enforces the age gate on all routes except `/age-gate`, `/underage`, `/terms`, and `/privacy`.

## PWA / Install

The app ships with a web manifest (`/manifest.json`) and a service worker (`/sw.js`). In Chrome/Safari you can tap **"Add to Home Screen"** or use the install prompt to install it like a native app.

## Testing

```bash
npm test
```

Unit tests for the age calculation logic are in `src/__tests__/ageGate.test.ts`.

## Build for Production

```bash
npm run build
npm start
```
