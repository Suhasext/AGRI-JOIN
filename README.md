# AgriJoin – first version (pilot prototype)

Mobile-first PWA connecting farmers with nearby agricultural labourers. Scope comes from
`AgriJoin-PRD-Final-v1.0.md`; visuals from the AgriJoin Figma file (13 screens).

> **Prototype only.** There is no backend yet. All accounts, jobs and applications are stored in
> this browser's `localStorage`. OTP codes are generated locally and shown on screen; no SMS is sent.
> Listings marked **Demo** are fictional seed data. Do not enter real personal details.

## Run

Requires Node.js 20+ (tested with Node 24).

```bash
npm install
npm run dev          # http://localhost:5173  (development)
npm run build        # type-check + production build into dist/
npm run preview      # http://localhost:4173  (production build, service worker active)
npm test             # unit + UI tests
npm run check        # type-check + tests
```

Open the app in a mobile-sized window (or browser dev tools device mode, e.g. 360×800).
To test on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the shown Network URL.

### Demo tips
- The OTP screen shows the code (labelled Demo). Entering a wrong code shows attempts left; 5 wrong
  attempts lock the code; codes expire after 5 minutes; resend unlocks after 30 s.
- Mobile number `90000 00000` simulates an SMS delivery failure.
- Profile → "Reset demo data on this device" wipes everything back to the seed data.
- To see the farmer side receive an application, create two accounts (two mobile numbers):
  one posts a job as Farmer, the other applies as Labourer.

## Stack

| Choice | Why |
| --- | --- |
| Vite 8 + React 18 + TypeScript | Small, fast SPA suited to budget Android phones; static hosting anywhere. |
| vite-plugin-pwa (Workbox) | Installable PWA; app shell, fonts and logo precached (~605 KB) for weak connections. |
| React Router 6 | Client-side routes per PRD screen; deep links work. |
| Plain CSS with Figma design tokens (`src/styles/tokens.css`) | No UI framework weight; tokens copied from Figma. |
| Self-hosted Inter + Noto Sans Kannada (subset) | Readable Kannada without relying on device fonts or Google Fonts. |
| Vitest + Testing Library | Tests for rules (OTP, validation, 15 km nearest-first, duplicates, cutoff) and the entry flow. |

There was no existing code, so no stack was replaced. The backend/OTP/map providers are still a
launch decision (PRD §10); `src/data/api.ts` is the single seam where a real backend (e.g. Firebase)
plugs in. Its functions mirror the server rules that must be enforced there.

## What's built (flows in order)
1. Welcome + language selection (English / ಕನ್ನಡ, first-launch picker and header toggle).
2. Account entry: Create Account / Sign In with mobile number, OTP verify, wrong / expired / locked /
   resend / change-number / delivery-failure states.
3. Role selection (Farmer / Labourer); one account can hold both roles; switch in Profile.
4. Farmer and Labourer profiles (location from pilot list or GPS, district, state dropdown, crops /
   skills, experience, expected wage, availability). Drafts survive reloads.
5. Job posting: work type, optional crop, location, date, start time (IST), duration, workers, wage +
   unit, notes → review → publish confirmation. Validation per FR-03 (positive values, no past dates,
   start ≥ 1 h away).
6. Job browsing: open jobs within 15 km, nearest first (straight-line, labelled approximate),
   crop / work type / minimum daily wage filters, change location, empty state.
7. Job details (Figma "Job Details — Apply").
8. Apply: one active application per job, own jobs blocked, closes 1 h before start, withdraw and
   re-apply; "Application submitted / Pending" state; My Applications; farmer sees applicants.

**Not in this version:** live map, messaging/calling, offers/hiring, cancellation, completion and
payment reports, reviews, notifications, company reports. Map and Messages tabs show a clear
"Not in this version" screen.

## Open items before the pilot
- Kannada strings in `src/i18n/kn.ts` are developer drafts – need native-speaker review.
- Pilot place list and coordinates in `src/data/catalog.ts` are approximate placeholders for
  Tumakuru district – replace with the actual pilot villages.
- Choose and integrate backend, OTP SMS provider and maps (needs credentials and budget approval).

## Project layout
```
src/
  data/        types, catalog, simulated API (api.ts), discovery, validation, time (IST), demo seed
  i18n/        en.ts (source keys), kn.ts (must match keys – enforced by TypeScript)
  components/  Icon, Field, Picker (bottom sheet), LocationPicker, Layout, JobCard, Modal…
  screens/     Welcome, AccountEntry, VerifyOtp, RoleSelect, ProfileSetup, Homes, PostJob,
               FarmerJobs, LabourerJobs, Me
  assets/figma Icons and logo exported from Figma
scripts/       icon generator; snap/act/cdp-eval helpers used for browser testing with agent-desktop
```
