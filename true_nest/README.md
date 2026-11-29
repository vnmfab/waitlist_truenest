# truenest waitlist page

React (Vite) build of the approved design: **Mockup 1B · Midnight & Champagne, clear video**.
One responsive page: phone layout below 1024 px wide, desktop layout above.

It runs straight away in **mock mode**, with no backend: sign-ups are simulated in the browser.
Connecting it to your backend is one `.env` setting plus the three endpoints described below.

---

## What changed (29 Nov 2026)

**For the backend: no API changes.** The form sends exactly the same fields to `POST /waitlist` as before (section 3).
Everything below is front-end only.

**On every page (`/` and the mockups)**
- **WhatsApp button:** official WhatsApp glyph, white label on WhatsApp green.
- **Example listing photo:** its own image (`public/media/listing-photo.jpg`) instead of repeating the hero still.
- **Phones: form in a bottom sheet.** The form is no longer at the end of the page; every Join / Reserve button opens it
  (header, hero, sticky bar). A gold "Reserve my Nest Pass · free" bar stays at the bottom after the hero.
- **Phones: "What you can count on"** is collapsible: a row of 4 icons by default, tap to open tiles with details.
- **After joining:** the Nest Pass shows a 3-step timeline (Today → Before launch → Q1 2027). On phones the pass has
  "Back to truenest" / "Explore truenest"; the home page then shows "My Nest Pass" / "View my Nest Pass" instead of Reserve.

**Review mockups only (`/mockup1`, `/mockup2`, `/mockup3`)**
- A **"What if every home in India cost 2.5% less?"** section after the hero, with one fal.ai video per option
  (A: price tag, B: empty middle seat, C: India map). Captions and labels are page text synced to the video.
- The separate brokerage calculator is merged into that section: ₹1 / 2 / 4 Cr chips + slider, the saving,
  "Keep my ₹X · Reserve" button (after joining: "Share with a friend" on WhatsApp). The tried price pre-selects the
  form's budget and drives the example listing card (BHK, price, "you keep ₹X").
- A floating **Review** bar to switch between Current / A / B / C.

**Before launch, once an option is chosen**
- Keep the chosen option and remove the others plus the Review bar (`src/routes.js`, `MockupSwitcher` in `src/App.jsx`,
  `whatIf.variants` in `src/data/content.js`, unused `public/media/whatif-*` files).
- Host with an SPA fallback (all paths → `/index.html`).
- The 2.5% figures and "≈ interiors…" comparisons are illustrative and labelled so; review the wording with the team.
- Still to do from the original list: real QR code on the pass, `og:` tags with the live domain, privacy/terms links.

---

## 1. Run it

Requires **Node.js 20.19 or newer**.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production files in dist/
npm run preview    # serve dist/ locally
```

Handy test switches in the address bar:
- `?visitor=india` or `?visitor=nri` forces the India / NRI version of the page.
- `?ref=0108` simulates arriving from someone's invite link.

### Review mockups ("What if" options)

| URL | Shows |
|---|---|
| `http://localhost:5173/` | the current approved page (unchanged) |
| `http://localhost:5173/mockup1` | current page + "What if" section, **Option A · The shrinking price tag** |
| `http://localhost:5173/mockup2` | … **Option B · The empty middle seat** |
| `http://localhost:5173/mockup3` | … **Option C · India lighting up** |

A small "Review" switcher at the bottom of the mockup pages flips between all four.
Videos come from fal.ai. Save them in `public/media/` as `whatif-1.mp4` + `whatif-1.jpg` (poster),
`whatif-2.*`, `whatif-3.*`. Until a file is there, the hero video is shown with a "Placeholder" tag (dev only).
Section copy and the caption lines over each video: `whatIf` in `src/data/content.js`.
When hosting the mockups, rewrite all paths to `/index.html` (SPA fallback) so `/mockup1` etc. load.

To clear a saved Nest Pass while testing, open the browser console and run
`localStorage.removeItem('truenest.pass')`.

---

## 2. What's on the page

| Section | What it does |
|---|---|
| Header | Wordmark, "Join the waitlist" (scrolls to the form). Desktop adds Savings and Verified homes links. |
| Hero | Silent looping sunset video in a rounded frame. On data saver, 2G or reduced-motion settings it shows the still image instead. Headline, subline, Phase 1 cities, "Reserve my Nest Pass" (phone). |
| Eyebrow (India / NRI) | India visitors see "Verification-first home discovery", visitors abroad see "Built by NRIs, for NRIs". Also sets the default "I live in" country and phone format. |
| 4 promises | Cards that grow on hover (desktop) and react on tap (phone). |
| 01 · Savings calculator | Price slider ₹50 lakh–₹10 Cr, 1% / 2% rate, typical broker fee vs ₹0 on truenest. |
| 02 · Verified listing | Example listing card with VERIFIED · 5/5 badge; tap Title / RERA / Court / Encumbrance / Inspected to read what each check covers. |
| Waitlist form | First name, personal email, I live in (country + state/city), city to buy in, budget, optional phone. Validation with clear messages. |
| Nest Pass | Ticket with Nest number, route (e.g. TX → HYD), masked email, budget, launch window; green **Share on WhatsApp**, **Copy invite link**, **Edit my details**. Remembered on the device after a reload. |
| Footer | "Only clear-title homes. Every document checked before we list." |

---

## 3. Connect your backend

Copy `.env.example` to `.env`:

```
VITE_API_BASE_URL=https://api.your-domain.com
VITE_PUBLIC_URL=https://your-domain.com/
VITE_SHOW_LIVE_COUNT=false
```

All network calls are in **`src/api/waitlist.js`**. Components never call `fetch` directly, so that is the only file to change if your API differs.

### POST `/waitlist`: create a sign-up

Request body (JSON):

```json
{
  "firstName": "Karthik",
  "email": "karthik@gmail.com",
  "phone": null,
  "country": "United States",
  "region": "Texas",
  "targetCity": "Hyderabad",
  "budget": "₹2–4 Cr",
  "visitorType": "nri",
  "referredBy": "0108",
  "source": "whatsapp"
}
```

| Field | Notes |
|---|---|
| `phone` | Optional. `null` when left empty. Must never be shown publicly. |
| `targetCity` | `Bengaluru`, `Hyderabad`, `Vizag` or `Multi` |
| `budget` | `₹1–2 Cr`, `₹2–4 Cr` or `₹4 Cr+` |
| `visitorType` | `india` or `nri` |
| `referredBy` | The `?ref=` code from an invite link, or `null` |
| `source` | `?utm_source=` value, or `direct` |

Responses the page understands:

| Status | Body | Page behaviour |
|---|---|---|
| `201` | `{ "nestNumber": 108, "referralCode": "0108" }` | Shows the Nest Pass |
| `409` | same as 201 (email already joined) | Shows their existing pass |
| `400` | `{ "message": "Readable error" }` | Shows the message under the form |
| anything else / timeout (12 s) | | Shows a friendly retry message |

`nestNumber` is the order of joining. `referralCode` is used in the invite link (`?ref=`); if omitted, the Nest number is used.

### GET `/waitlist/count`: live count (optional)

`200 { "count": 4210 }`. Only shown when `VITE_SHOW_LIVE_COUNT=true`, and hidden if the call fails. Never show an estimated or made-up number.

### GET `/geo`: visitor country (optional)

`200 { "countryCode": "IN" }`. Decides the India / NRI version. Without it, the page uses the browser's time zone (Asia/Kolkata = India).

### Backend checklist
- Validate everything again on the server (email format, allowed values above).
- Make `email` unique (case-insensitive) and return `409` with the existing pass for repeats.
- Add rate limiting / bot protection on `POST /waitlist`.
- Allow CORS from the page's domain.
- Store `phone` securely; the page promises "never shared" and "no calls unless you ask".
- Count referrals by `referredBy` for the investor numbers.

---

## 4. WhatsApp link preview

The preview card WhatsApp shows comes from the `og:` tags in `index.html`, using `public/og-card.jpg` (1200 × 630).

1. Replace `https://YOUR-DOMAIN` in `index.html` with the live domain (`og:url` and `og:image` must be absolute URLs).
2. These tags must be in the HTML the server sends. They are, as long as `index.html` is served as is; don't move them into React.
3. WhatsApp caches previews. When testing changes, add `?v=2` to the link.

---

## 5. Where to change things

| To change | Edit |
|---|---|
| Colours, fonts, radius | `src/styles/tokens.css` (all Mockup 1B colour codes are here) |
| Page copy, promises, checks, cities, budgets, countries | `src/data/content.js` |
| Launch window, Phase 1 cities, media paths, env settings | `src/config.js` |
| Hero video / images | `public/media/` (video is silent, 1280 px, ~250 KB) |
| "What if" videos, captions, price chips | `public/media/whatif-*`, `whatIf` in `src/data/content.js` |
| Nest Pass timeline | `copy.timeline` in `src/data/content.js` |
| WhatsApp share message | `copy.whatsappMessage` in `src/data/content.js` |

### Before launch
- **WhatsApp button:** uses the WhatsApp glyph with a white label on WhatsApp green (`--whatsapp` in `tokens.css`).
- **QR code on the pass:** placeholder in `src/components/Waitlist.jsx`. Add e.g. `npm i qrcode.react` and render `<QRCodeSVG value={inviteUrl} size={76} />` there.
- **Example listing** (3 BHK · Hyderabad · ₹2.4 Cr) is an illustration and labelled as such. Replace with a real verified listing once one exists, or keep the "EXAMPLE LISTING" label.
- **Analytics:** add your tracking call in `handleSubmit` in `src/App.jsx` and on the WhatsApp / Copy buttons in `src/components/Waitlist.jsx`.
- **Privacy:** add links to a privacy policy and terms near the form.

---

## 6. Project structure

```
index.html                 page shell + WhatsApp/OG preview tags + fonts
public/
  media/hero-loop.mp4      silent hero video
  media/hero-poster.jpg    still frame (fallback + example listing photo)
  og-card.jpg              WhatsApp / social preview image
  favicon.svg
src/
  main.jsx                 entry
  App.jsx                  page layout (phone vs desktop), sign-up flow
  config.js                env settings, launch info, media paths
  routes.js                / vs /mockup1–3
  components/WhatIf.jsx    "What if" section + review switcher
  api/waitlist.js          backend calls + mock mode
  hooks/hooks.js           media query, India/NRI detection, light-media, referral, saved pass
  data/content.js          all copy and option lists
  utils/format.js          ₹ lakh/Cr formatting, email masking, validation
  components/
    Layout.jsx             Header, HeroFilm, Cities, CountLine, Footer
    Sections.jsx           Pillars, PillarTiles (phone), SavingsCalculator, VerifiedListing
    Waitlist.jsx           WaitlistForm, NestPass
    icons.jsx
  styles/
    tokens.css             design tokens (colours, fonts, shapes)
    app.css                all styles, mobile-first
```

Accessibility: real buttons and labels throughout, visible focus rings, `aria-pressed` on toggles,
live regions for the calculator, check details and errors, 44 px touch targets, and reduced-motion support.
