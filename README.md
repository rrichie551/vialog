# Vialog: launch kit

**Vialog** is a private, bilingual (English/Spanish) logbook for GLP‑1s and other injectable medications: doses, injection sites, side effects, hunger, vial inventory, weight and a doctor report. No account, no cloud. It is a tracker, not medical advice.

Why this angle wins against Stacker and PepIQ: see `marketing/LAUNCH_PLAN.md` §1 (Spanish‑first, private by design, vial intelligence).

## What's in here

| Folder | Contents |
|---|---|
| `app/` | The Expo / React Native app (SDK 58, TypeScript). RevenueCat paywall, local reminders, PDF/CSV export, EN/ES. |
| `landing/` | Static website (EN `/`, ES `/es/`), free reconstitution calculator pages, 8 SEO guides (`/guides/`, `/es/guias/`, built by `build_guides.py`), sitemap, privacy and terms. Upload as‑is to Cloudflare Pages or Netlify. |
| `store/` | `LISTING.md` (App Store + Google Play copy in EN/ES, keywords, privacy answers, review notes), screenshots (iOS 1290×2796, Play 1080×2160), feature graphic, OG images. |
| `brand/` | App icon (1024 px), vector mark. |
| `marketing/` | `LAUNCH_PLAN.md` (positioning, pricing tests, 12‑week plan, UGC brief), `TIKTOK_SLIDESHOWS.md` (20 scripts, EN/ES), `tiktok/` (2 ready slide sets), `seo/` (article drafts + SEO plan). |
| `docs/LAUNCH_CHECKLIST.md` | **Start here.** Every step that needs your accounts: name check, domain, Apple, RevenueCat, App Store Connect, EAS build/submit, Google Play. |

## Run the app

```bash
cd app
npm install
npx expo start          # press w for web, or scan the QR code
```

- **Web preview** works right away with simulated purchases. Useful URL flags: `?demo=1` (sample data), `&lang=es`, `&tab=calc|log|progress|settings`, `&modal=paywall`, `&pro=1`.
- **On a phone:** RevenueCat needs native code, so use a development build (`eas build --profile development`). Expo Go also runs the app, but purchases stay in preview mode there.
- Typecheck: `npx tsc --noEmit`. Web export: `npx expo export --platform web`.

## App features

- **Today:** due‑today cards per medication, one‑tap log, 30‑day consistency, vial meter with doses left and run‑out date, last site used.
- **Log a dose:** amount (prefilled with what the user entered as prescribed), date/time, body map (front/back, 10 sites) highlighting the least recently used site, side‑effect chips, 1–5 hunger score, notes.
- **Medications:** any name and unit (mg, mcg, IU, units, mL); weekly‑on‑weekdays, daily or every‑N‑days schedules; reminder time; vial/pen inventory; pause or delete.
- **History:** grouped by day, long‑press to delete (restores the vial amount), doctor PDF and CSV export.
- **Calculator:** mg/mcg + mL → U‑100 units with a drawn syringe. Hidden on iOS by default because of App Store guideline 1.4.2 (`app/src/features.ts`).
- **Progress:** weight trend with goal line, 30‑day site heat map, side‑effect summary, hunger trend.
- **Settings:** language, units, goal weight, medications, sample data, erase all, disclaimer.
- **Free vs Pro:** Free gets 1 medication, logging, sites, side effects and the calculator. Pro adds unlimited medications, reminders, vial inventory, charts and export. A soft paywall closes onboarding. Plans: $29.99/yr (7‑day trial), $5.99/mo, $59.99 lifetime.

## Code map

```
app/App.tsx                 shell, tabs, modals, preview URL flags
app/src/store.tsx           state + AsyncStorage persistence + sample data
app/src/i18n.ts             every string, EN and ES
app/src/purchases.ts        RevenueCat wrapper (mock mode without keys)
app/src/reminders.ts        local notifications, rolling 14-day schedule
app/src/exporter.ts         CSV + PDF (expo-print) export
app/src/calc.ts             reconstitution arithmetic
app/src/schedule.ts         due dates, consistency, run-out estimate
app/src/screens/*           Today, LogDose, ProtocolEditor, History, Calculator, Progress, Settings, Onboarding, Paywall
```

## Testing

| Layer | Command | What it covers |
|---|---|---|
| Types | `npm run typecheck` (in `app/`) | whole app |
| Unit | `npm test` | calculator math, schedules, consistency score, run-out dates, date edge cases (14 tests) |
| Web device matrix | `npx expo export --platform web && npm run test:e2e` | full user flow + layout audit on 14 phone/tablet sizes (320 px iPhone SE to iPad), English and Spanish, screenshots in `e2e/out/` |
| Native devices | GitHub → Actions → **Native device tests** → Run workflow | real iOS build on iPhone SE / standard / Pro Max simulators, real Android build on small phone, Pixel 7 and tablet emulators, Maestro flows in `app/.maestro/` (EN, ES, calculator) |
| Website | layout audit at 7 widths | landing, calculators, guides, legal pages |

`CI` runs typecheck, unit tests and the web device matrix on every push (Linux, inside GitHub's free minutes). The native workflow runs on demand and on `v*` tags, because macOS minutes count 10× against the free allowance.

Builds made for testing set `EXPO_PUBLIC_ALLOW_MOCK_PURCHASES=1`, so purchases are simulated. A store build without a RevenueCat key disables purchases instead of unlocking Pro.
