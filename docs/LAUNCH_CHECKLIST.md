# Launch checklist: the steps that need your accounts

Work top to bottom. Your Apple Developer, Google Play, RevenueCat and Stripe accounts already exist, so those steps are only checks. The only new cost is the domain (~$15/yr). Everything else is free at this size: RevenueCat is free until $2.5K/month tracked revenue, EAS's free tier is enough, and hosting is free on Cloudflare Pages.

Placeholders to replace across the repo (search for them):

| Placeholder | Where | Replace with |
|---|---|---|
| `vialog.app` | landing pages, `Paywall.tsx`, `SettingsScreen.tsx`, `privacy.html`, `terms.html` | your domain |
| `support@vialog.app` | same | your support email |
| `app.vialog.ios` / `app.vialog.android` | `app/app.json` | your bundle IDs (reverse‑domain of your domain, e.g. `com.yourco.vialog`) |
| `REPLACE_WITH_EAS_PROJECT_ID` | `app/app.json` | filled in automatically by `eas init` |
| `idREPLACE`, `app-id=REPLACE` | `landing/build.py` | your App Store app ID (after step 4) |
| `[DATE]`, `[YOUR LEGAL NAME OR COMPANY]`, `[ADDRESS]` | `landing/privacy.html`, `terms.html` | your details |

---

## 0. Name check (30 minutes, before paying for anything)

1. Search "Vialog" in the App Store, Google Play, and the USPTO trademark search (tmsearch.uspto.gov), plus EUIPO and IMPI (Mexico) if you'll sell there. Check class 9 (software) and 44 (medical services).
2. Check the domain and social handles (TikTok, Instagram) are free: `vialog.app`, `@vialogapp`.
3. If anything conflicts, rename now: the name lives in `app/app.json`, `app/src/i18n.ts` (`appName`), the landing pages and the store copy. Brand colors and the vial icon can stay.

## 1. Domain, landing page and email

1. Buy the domain (Cloudflare Registrar sells at cost; Namecheap and Porkbun are fine too).
2. Host `landing/` for free on **Cloudflare Pages** or **Netlify**: create a project, upload the `landing` folder (drag and drop works), then connect your domain in the dashboard.
   - Before uploading: in `landing/build.py` set `D`, `APPSTORE`, `PLAY`, then run `python3 build.py`.
3. Support email: Cloudflare Email Routing (free) forwards `support@yourdomain` to your Gmail. Apple requires a working support URL and email.
4. Guides and sitemap: `pip install markdown && python3 build_guides.py` in `landing/` turns `marketing/seo/*.md` into `/guides/` and `/es/guias/` pages and writes `sitemap.xml` and `robots.txt`. Then add the domain in Google Search Console and submit `https://yourdomain/sitemap.xml`.

## 2. Apple Developer account (you have it: verify these)

1. Membership is active and shows the seller name you want on the store page (an organization account gets slightly less friction in health‑app review, but an individual one is fine).
2. In App Store Connect: Agreements, Tax and Banking → accept the **Paid Apps** agreement and add bank and tax info. In‑app purchases don't work until this is "Active".
3. Strongly consider the **App Store Small Business Program** (15% commission instead of 30% under $1M/yr). Apply in the developer account.

## 3. RevenueCat (you have it: set up the project)

The app already contains the full RevenueCat integration (`app/src/purchases.ts`) and a native paywall screen (`app/src/screens/Paywall.tsx`). It runs in "preview mode" with simulated purchases until you add keys.

1. In your RevenueCat account → new project "Vialog" with an iOS app (bundle ID from `app.json`) and an Android app (package name).
2. **Entitlement:** create one with identifier `pro` (exact spelling, the code checks for it).
3. **Products** (after creating them in App Store Connect in step 4 and Play Console in step 6): `vialog_pro_annual`, `vialog_pro_monthly`, `vialog_pro_lifetime`. Attach all three to the `pro` entitlement.
4. **Offering:** create the `default` offering, mark it current, add packages: Annual → `vialog_pro_annual`, Monthly → `vialog_pro_monthly`, Lifetime → `vialog_pro_lifetime`. The app reads `offerings.current.annual/monthly/lifetime`.
5. Connect the stores: App Store Connect → Users and Access → Integrations → **In‑App Purchase key** (download the .p8) and upload it to RevenueCat; for Play, follow RevenueCat's "Google Play service credentials" guide.
6. Copy the **public SDK keys** (`appl_…`, `goog_…`) into `app/.env` (copy from `.env.example`). They are public keys and safe to ship.
7. Optional: **Superwall** if you want to A/B test paywall designs without app updates, as Stacker did. Start with the built‑in paywall. Once you have about 1,000 paywall views a week, add Superwall (it works on top of RevenueCat) and test price and trial variants.

## 4. App Store Connect: create the app and products

1. Apps → "+" → New App: platform iOS, name `Vialog: GLP-1 Shot Tracker`, primary language English (U.S.), bundle ID (register it first in Certificates, Identifiers & Profiles, or let EAS create it in step 5), SKU `vialog-ios`.
2. **Subscriptions:** create the group "Vialog Pro" with `vialog_pro_annual` (1 year, $29.99) and `vialog_pro_monthly` (1 month, $5.99). On the annual one add an **Introductory Offer → Free → 1 week** for all territories.
3. **In‑App Purchases:** `vialog_pro_lifetime`, Non‑Consumable, $59.99.
4. Each product needs a display name, description (see `store/LISTING.md`) and a review screenshot (use `store/screenshots/ios-en/` images or a paywall capture).
5. Fill in the listing from `store/LISTING.md`: English (U.S.) and Spanish (Mexico), plus Spanish (Spain). Upload the screenshots from `store/screenshots/ios-en` and `ios-es` into the **6.9" iPhone** slot. Apple scales them for smaller phones.
6. App Privacy: answers in `store/LISTING.md`. Privacy Policy URL: `https://yourdomain/privacy.html`.
7. Add the Apple standard EULA (default) or link to `terms.html` in the description, which the copy already does.
8. Pricing and Availability: start with the U.S., Mexico, Spain, Canada, then all of Latin America. Hold off on the UK and EU beyond Spain until you've localized prices.

## 5. Build and submit with EAS (no Mac required)

```bash
npm i -g eas-cli
cd app
npm install
eas login                 # create a free expo.dev account
eas init                  # writes the projectId into app.json
cp .env.example .env      # paste your RevenueCat keys
eas env:create --name EXPO_PUBLIC_RC_IOS_KEY --value appl_xxx --environment production
eas env:create --name EXPO_PUBLIC_RC_ANDROID_KEY --value goog_xxx --environment production
eas build --platform ios --profile production    # EAS handles certificates; sign in with your Apple ID when asked
eas submit --platform ios --latest               # uploads to App Store Connect / TestFlight
```

1. Test on TestFlight first: install, run onboarding, buy the annual plan with a **Sandbox** Apple ID (Settings → Developer → Sandbox account on the iPhone), restore purchases, check that reminders fire.
2. In App Store Connect select the build, attach the in‑app purchases to this version ("In‑App Purchases and Subscriptions" section of the version page; first‑time IAPs must be submitted together with a build), paste the review notes from `store/LISTING.md`, and submit.

**About the calculator and App Review.** Guideline 1.4.2 says: *"Drug dosage calculators must come from the drug manufacturer, hospital, university, health insurance company, pharmacy or other approved entity, or receive approval by the FDA or one of its international counterparts."* A reconstitution or units converter can be read as one. So the iOS build **hides the in‑app calculator by default** (`app/src/features.ts`), and the iOS copy and screenshots don't mention it. Android and the website keep it, and the website is where it brings in search traffic anyway. If you later want to test it on iOS, set `EXPO_PUBLIC_CALCULATOR=1` in a later update and be ready for a rejection.

**Other review risks and how the app handles them:**
- *1.4.1 (medical accuracy):* the app never suggests a dose. Doses are typed by the user and labelled "as prescribed". The disclaimer must be accepted in onboarding.
- *Peptide wording:* keep "peptide" out of the iOS name and subtitle. Apple has rejected apps that appear to promote unapproved or research‑grade compounds. "peptide" appears only once, as a keyword.
- *3.1.2 (subscriptions):* the paywall shows price, period, trial terms, auto‑renew text, Restore, Terms and Privacy. Don't remove any of these.
- *5.1.1:* no account, so no account‑deletion flow is required. "Erase all data" exists anyway.

## 6. Google Play (you have the account)

1. **If your Play account is a personal account created after November 2023, Google requires a closed test with at least 12 testers for 14 days before production.** Check Play Console → Dashboard: it says whether this applies to you. Start this on day 1: recruit testers from your TikTok audience or a Reddit post in the right community, or use a tester‑exchange group.
2. Create the app, then under Monetize create the subscription `vialog_pro_annual` (base plan yearly, with a 7‑day free‑trial offer), `vialog_pro_monthly`, and the in‑app product `vialog_pro_lifetime`.
3. Fill in the listing, data safety form and health declaration from `store/LISTING.md`. Upload the `play-en` and `play-es` screenshots and the feature graphic.
4. Build and submit:
   ```bash
   eas build --platform android --profile production
   eas submit --platform android --latest    # needs a Google service account JSON, EAS walks you through it
   ```
5. Link RevenueCat to Play (step 3.5) and test with a license‑tester Gmail account.

## 6b. Stripe: what it's for here

- **Not inside the app.** Apple (guideline 3.1.1) and Google Play require their own in‑app purchase systems for digital subscriptions bought in the app. That's what RevenueCat handles, so you don't need Stripe for launch.
- **Optional later, web checkout:** RevenueCat **Web Billing** uses your Stripe account to sell Pro on the website (e.g. a "Get Pro" button on the landing page). The same `pro` entitlement unlocks the app when the user signs in with the same RevenueCat customer ID. That needs a light account system, which conflicts with the "no account" promise, so only add it if web sales become a priority. In the U.S. storefront, apps may now also link out to web purchases. Check Apple's current rules before adding a link inside the iOS app.

## 7. Before you post the first TikTok

- [ ] App live in at least the U.S. and Mexico stores, with links on the landing page
- [ ] RevenueCat dashboard shows a sandbox purchase from both platforms
- [ ] TikTok and Instagram handles created, bio link going to the landing page (or a store smart link)
- [ ] One test of the full flow on a real iPhone and a real Android phone: install, onboard, log, buy, restore, export PDF
- [ ] Analytics: RevenueCat covers revenue, and App Store Connect / Play Console cover installs and product‑page conversion. No paid attribution tool needed.

## 8. Ongoing

- Reply to every review in the first month (in Spanish to Spanish reviews).
- Ship an update every 2 to 3 weeks: it helps ranking and gives you "what's new" content.
- Ratings: the app already asks for a store rating after the 4th, 15th and 40th logged dose (`app/src/growth.ts`). The OS decides whether to show it.
- Watch the RevenueCat charts weekly: trial starts, trial conversion (aim for 35% or more), annual vs monthly mix, and refunds.
