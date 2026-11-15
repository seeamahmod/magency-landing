# MagencyINC — Marketing Agency Website

React + Vite build of the "Marketing Agency Landing Page" Figma design (1440 / 1920 / 2560 frames), with a responsive tablet/mobile layout, Spanish + English, prerendered inner pages, and production security headers.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Client build → SSR build → prerenders all 26 pages, `sitemap.xml`, `robots.txt`, `_headers`, `vercel.json` |
| `npm run preview` | Serves `dist/` like production (clean URLs, real 404s, security headers) |
| `npm run optimize:images` | Re-encodes the raw design PNGs in `assets-src/` into WebP in `public/images/` |

Copy `.env.example` to `.env` and set:

- `VITE_SITE_URL`: the public domain (used for canonical, hreflang, Open Graph and the sitemap).
- The Resend variables for the forms (see **Forms** below). `VITE_FORM_ENDPOINT` is optional and only needed to send forms to an external service instead of the built-in API.

## Forms (contact + newsletter)

The forms post to the site's own API: `POST /api/contact` and `POST /api/newsletter`. The handlers live in `server/handlers.js` and run in three places:

- Vercel serverless functions (`api/*.js`)
- `npm run dev` (Vite middleware)
- `npm run preview`

Delivery goes through [Resend](https://resend.com):

1. Create a Resend account, verify your sending domain, and create an API key.
2. Set `RESEND_API_KEY`, `FORM_TO_EMAIL` and `FORM_FROM_EMAIL` in `.env` for local use, and in Vercel → Project → Settings → Environment Variables.
3. Optional: set `RESEND_AUDIENCE_ID` to collect newsletter sign-ups in a Resend audience. Without it, sign-ups are emailed to `FORM_TO_EMAIL`.

Without a key, submissions are only logged to the server console in dev and preview. In production, a missing key fails the request instead of silently dropping it.

Server-side protection:

- Same-origin check (CSRF). Add extra origins, such as preview URLs, with `ALLOWED_ORIGINS`.
- JSON-only, a 10 KB body cap, and strict re-validation with the same rules as the browser.
- Honeypot submissions are accepted silently but never delivered.
- Rate limit: 5 deliverable submissions per IP every 10 minutes. Validation errors don't count toward it.
- Emails are plain text and the subject has newlines stripped, so they can't be used for HTML or header injection.
- Internal errors are never echoed back to the client.

The rate limiter is kept in memory per server instance. For heavy traffic across several regions, back it with a shared store such as Upstash Redis.

## Structure

```
src/
  i18n/          es.js (copy from the design), en.js, language context + URL helpers
  components/    Header, Footer, ContactForm, Seo, ui primitives, icons/ (Nucleo)
  sections/      All home-page sections (Hero, Clients, About, Services, WhyUs, Team, …)
  pages/         Home + inner pages: services, projects, about, pricing, contact, blog, blog/:slug, faq, privacy, terms, 404
  styles/        global.css (tokens, type, buttons, motion), sections.css
  seo.js         Per-route titles/descriptions, hreflang, JSON-LD
  entry-server.jsx  Used by scripts/prerender.mjs
```

## Languages

Spanish (as designed) lives at `/`; English lives at `/en/…`. Every page has `hreflang` alternates and an `x-default`.

## Photos

Every photo is a free [Unsplash](https://unsplash.com/license) photo and appears **only once** across the whole site. Each inner page has its own photos, and pages with no photo slot use a photo-free gradient. [CREDITS.md](CREDITS.md) lists every file, where it's used, and its Unsplash ID.

The high-res originals live in `assets-src/`. `npm run optimize:images` exports them as WebP at about 2× display size (quality 86).

## Icons

All design icons are replaced with Nucleo **core** icons (outline, 1.5 stroke), copied into `src/components/icons/`. See `icons/index.js` for the mapping.

## Motion

- Hero: Ken Burns background, word-by-word title reveal, staggered fades
- Scroll reveals, count-up stats, floating shape, team accordion, FAQ height animation, logo marquee below 1400px
- Hover effects only apply on devices with a real hover pointer (`@media (hover: hover) and (pointer: fine)`), so touch screens get none
- Everything respects `prefers-reduced-motion`
- `BgMedia` plays a `video` muted, inline and looping when one is supplied (the design has no video assets)

## Security

- Strict CSP (`script-src 'self'`, no third-party origins, `frame-ancestors 'none'`), HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP/CORP. These are generated for Netlify/Cloudflare (`dist/_headers`) and Vercel (`vercel.json`) from `security-headers.json`.
- No `dangerouslySetInnerHTML`. JSON-LD is escaped. Fonts are self-hosted, and no source maps ship.
- Forms: input normalisation, control-character stripping, length caps, strict validation, a honeypot, a time-to-submit trap, and a client cooldown. **The receiving endpoint must still validate and rate-limit server-side.**

## License

MIT, see [LICENSE](LICENSE).
