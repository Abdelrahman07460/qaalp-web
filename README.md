# Qaalp web

The qaalp.com site (English and Arabic) on Next.js 16, next-intl and Tailwind v4, ported from the static v7 site
(2026-11-27). The original is kept in `legacy/` for reference only; it is not built.

## Run it

```bash
bun install
cp .env.example .env.local   # optional: analytics IDs, event storage
bun run dev                  # http://localhost:3000 (English), /ar/ (Arabic, right-to-left)
```

| Command             | What it does                                 |
| ------------------- | -------------------------------------------- |
| `bun run dev`       | Development server                           |
| `bun run build`     | Production build                             |
| `bun run start`     | Run the production build                     |
| `bun run typecheck` | TypeScript check                             |
| `bun test`          | Unit tests (quote maths, WhatsApp, translations) |

CI (`.github/workflows/ci.yml`) runs typecheck, tests and build on every push and pull request.

## Structure

```
messages/                en.json, ar.json: all page text (the test suite checks both have the same keys)
public/                  static files; /assets/... URLs are the same as the old site
src/proxy.ts             locale routing (English at /, Arabic at /ar)
src/i18n/                routing, request config, locale-aware Link
src/config/site.ts       the one block sales/ops edit: WhatsApp number, default ticked items, analytics IDs
src/app/[locale]/        pages: home, showroom, privacy, 404
src/app/api/e/           first-party event counter (replaces e.php)
src/app/sitemap.ts       sitemap with English/Arabic alternates
src/components/ui/       shared type styles and form controls
src/components/home/     homepage sections and the quote calculator
src/components/showroom/ the aisle wall, my list and logo try-on
src/lib/                 quote maths, WhatsApp links, analytics, logo processing
```

## Things to know

- **URLs keep trailing slashes** (`/ar/`, `/showroom/`) like the old site (`trailingSlash: true`). Canonicals, hreflang,
  JSON-LD and the sitemap all use them.
- **WhatsApp is the only lead channel.** Links open in a new tab and carry a `Ref:` line from the UTM or referrer.
- **Event counter (`/api/e`)** writes monthly CSV files. It needs a writable, persistent disk
  (`EVENTS_DIR`, default `../qaalp-events`), so it works on a VPS or Docker host but not on serverless hosting.
  Events are only accepted from `EVENTS_ALLOWED_HOSTS` (default `qaalp.com`). Failures are logged to the server console.
- **Content-Security-Policy** is sent in production only. Scripts still allow `'unsafe-inline'` because Next.js
  needs it until per-request nonces are added.
- **Analytics** (GA4, Meta Pixel) stay off until their IDs are set in `.env.local`. Turning them on sets cookies, so
  update the privacy page text first.
