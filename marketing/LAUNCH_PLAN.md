# Vialog launch and marketing plan

## 1. The gap: where Vialog stands out

Both reference apps prove the market (founders' own claims: Stacker ~$23K/mo, PepIQ ~$14–15K/mo). Both are English‑only, require an account (Supabase), and lean on the "peptide stack" crowd. Vialog wins on three things they don't do, without turning into a medical‑advice app:

| Wedge | Why it matters | How Vialog delivers |
|---|---|---|
| **Spanish‑first, bilingual** | ~42M native Spanish speakers in the U.S., plus Mexico, Spain and Latin America. Spanish TikTok has huge GLP‑1 interest but almost no Spanish tracker apps. Spanish SEO keywords are far less competitive. | Full EN/ES app, store listings, landing page, calculator and doctor report. Spanish (Mexico) keywords also index in the U.S. App Store. |
| **Private: no account, no cloud** | Health data plus compounded or off‑label medication makes people wary of sign‑ups. "Your log never leaves your phone" is a one‑line pitch competitors can't copy without rebuilding. | Local storage only, no server, export when you want. Also simpler App Review (no account deletion flow, minimal privacy label). |
| **Vial intelligence** | The everyday pains: "how much is left?", "when do I reorder?", "which side did I use last week?" | Each dose is subtracted from the vial with a run‑out date, a body map that shows the least recently used site, and a free mg→units calculator (web, Android). |

**Positioning line:** *The private shot & vial logbook, in English and Spanish.*
**Spanish line:** *Tu bitácora privada de inyecciones y viales.*

**Who it's for (primary):** adults on a prescribed weekly GLP‑1 (semaglutide, tirzepatide), often paying cash or using compounded versions, aged 28 to 55, 70% women, on TikTok and Facebook groups. **Secondary:** people on multiple injectables (B12, others) who need several schedules.

## 2. Monetization

- **Soft paywall at the end of onboarding** (dismissable), then contextual paywalls when the user hits Pro features: a second medication, reminders, vial tracking, charts, export. Already built.
- **Prices:** $29.99/yr with a 7‑day trial (default selection), $5.99/mo, $59.99 lifetime. Lifetime acts as a price anchor, and privacy‑minded buyers like owning it outright.
- **First tests, once you have the traffic:**
  1. Hard paywall (no "Not now") vs soft paywall. Stacker‑style hard paywalls often win revenue per install. Test before switching.
  2. $39.99/yr vs $29.99/yr.
  3. Trial on annual only vs no trial plus a lower annual price.
- **Latin America pricing:** after 30 days, compare trial→paid conversion for Mexico against the U.S. If it's under half, lower Latin American prices by hand in App Store Connect.

## 3. Timeline

### Weeks −2 to 0: pre‑launch (while the app is in review and the Play closed test runs)
- Create TikTok accounts: **@vialogapp** (English) and **@vialog.es** (Spanish). Separate accounts let the algorithm learn each audience.
- Post 1 slideshow a day on each account from `TIKTOK_SLIDESHOWS.md` to warm them up. No app link needed yet; the CTA is "comment 'list' and I'll send the app when it's live".
- Publish the landing page and the first 3 SEO guides (EN calculator article, ES calculator article, EN site rotation).
- Recruit 12+ Android closed testers from those comments.

### Weeks 1 to 4: launch and volume
- **TikTok:** 2 to 3 slideshows a day per account (Stacker's cadence). Reuse winners: when a post beats 2× your median views, post 3 variations of its hook within the week.
- **Spanish focus:** many posts that don't do well in English do well in Spanish, and the reverse. Translate every English winner and vice versa.
- **SEO:** publish 2 guides a week, alternating EN and ES (`seo/README.md` lists the order).
- **Reddit:** answer questions in r/Semaglutide, r/tirzepatidecompound, r/Zepbound, r/Mounjaro, r/Ozempic. Lead with real help. Link the free calculator only where it answers the question and the subreddit allows links; mention the app only when asked. Never astroturf.
- **Facebook groups** (especially Spanish ones, e.g. "Ozempic en español", "Mounjaro México"): same rule, help first.
- **Product Hunt:** skip. Wrong audience.

### Weeks 5 to 8: creators without paying them
**Budget: $0.** Every tactic in this plan costs time, not money. No paid ads, no paid creators.
- **Free Pro for creators:** offer small creators (2K to 50K followers) who already post their GLP‑1 routine a **free lifetime Pro code** in exchange for an honest video if they like the app. Generate codes for free: App Store Connect → your lifetime IAP → *Offer Codes* (one‑time codes), and Play Console → *Promo codes*. Brief: section 6 below. Expect about 1 in 5 to post.
- **Users become creators:** after someone logs their 8th dose, a gentle in‑app ask: "Post your shot‑day routine and tag @vialogapp, and we'll send you a free year of Pro." Free to you, and it turns happy users into content.
- **Duet and stitch** big creators' GLP‑1 questions with a slideshow answer. No permission or payment needed, and you borrow their reach.

### Weeks 9 to 12: compound the free channels
- **Repurpose every TikTok slideshow** on Instagram (carousel + Reel), YouTube Shorts and Pinterest (Pinterest pins keep sending traffic to the calculator for months). Schedule them all from the free Buffer plan or TikTok's built‑in scheduler.
- **App Store Optimization (ASO):** every 4 weeks, swap one keyword set and the first screenshot caption, then compare impressions and conversion in App Store Connect → Analytics. Free and compounding.
- **In‑App Events** (App Store Connect, free): publish one every month, e.g. "Shot‑day streak challenge" / "Reto de constancia". They show up in search and on your product page.
- **Ratings:** `expo-store-review` asks happy users for a rating after their 4th logged dose (a few lines of code, see `docs/LAUNCH_CHECKLIST.md`). Ratings are the biggest free ranking lever.
- **Spanish word of mouth:** a "Share Vialog" link in Settings with a WhatsApp‑ready Spanish message. Families share health tips on WhatsApp.
- **Free directories and press:** submit the calculator to free health and tool directories, and pitch Spanish‑language U.S. outlets (Spanish‑language TV morning shows, Latino health blogs) the angle "first GLP‑1 tracker fully in Spanish". Earned coverage costs nothing.
- **SEO keeps going:** 2 guides a week. By month 3 this becomes the PepIQ‑style engine: free traffic that compounds.

## 4. Content rules (keeps accounts and the app safe)

- Never say or show a dose number as advice. Doses on screen must come from demo data and be presented as "my log", not "what you should take".
- No before/after body photos and no "lose X lbs" claims. TikTok restricts weight‑loss content, and it's not what the app sells.
- Don't show or name sources of compounded or research peptides. Don't mention unapproved drugs.
- Every post that shows the calculator: "math only, check with your pharmacist".
- The hook is always a *feeling* or *problem* ("I forgot which side I injected", "my pharmacist asked for my log"), not the drug.

## 5. Metrics to watch weekly

| Metric | Target by week 8 |
|---|---|
| TikTok posts per week (both accounts) | 30+ |
| Views per post, median | 1K, with at least 1 post over 50K a week |
| Landing → store click rate | 25%+ |
| Install → trial start | 8 to 12% |
| Trial → paid | 35%+ |
| Organic Google clicks per week (Search Console) | 500+ by week 12 |
| Spanish share of revenue | 25%+ (the test of the wedge) |

## 6. UGC creator brief (copy and send)

> **Vialog: creator brief**
> Vialog is a private logbook app for people on weekly GLP‑1 shots and other injections: log a dose in 2 taps, track injection sites on a body map, see how much is left in your vial, and export a report for your doctor. No account, works in English and Spanish.
>
> **What we want:** a 20 to 40 second video of *your real routine* on shot day: open the app, log your shot, tap where you injected, show the vial meter. Talk about the problem it solves for you (forgetting the day, losing track of sites, running out of medication by surprise, your doctor asking how it's going).
>
> **Hooks that work:** "I used to write my shots on a sticky note…" / "POV: it's shot day and you can't remember which side you used last week" / "My doctor literally asked for this."
>
> **Do not:** mention a dose as advice, show where you buy your medication, promise or show weight‑loss results, or say the app gives medical advice.
>
> **What you get:** a free lifetime Vialog Pro code, yours to keep whether or not you post. If you do post, we'd love to repost it on our accounts.
> **Disclosure:** because the code is a gift, turn on TikTok's branded content toggle (or add #gifted) when you post about the app.

## 7. Assets in this repo

- App Store and Play screenshots: `store/screenshots/`
- Feature graphic and OG images: `store/graphics/`
- Ready‑made TikTok slideshow images (two full sets): `marketing/tiktok/`
- Slideshow scripts: `marketing/TIKTOK_SLIDESHOWS.md`
- SEO article drafts: `marketing/seo/`
- Landing page with the free calculator: `landing/`
