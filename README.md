# Qaalp web (Next.js)

Migration of the static qaalp.com site (v7, 2026-11-27) to Next.js, step by step.
The original site is kept untouched in `legacy/` as the reference for every port.

## Run it (Bun)

```bash
bun add next@latest react@latest react-dom@latest next-intl@latest
bun add -d typescript @types/node @types/react @types/react-dom tailwindcss@latest @tailwindcss/postcss@latest
bun run dev
```

Open http://localhost:3000 (English) and http://localhost:3000/ar (Arabic, right-to-left).

## Layout

```
legacy/            original HTML/CSS/JS/PHP (reference only, not built)
public/            static files served as-is; /assets/... URLs are unchanged
messages/          en.json, ar.json (all page text, one copy per language)
src/proxy.ts       locale routing (rename to middleware.ts on Next 15)
src/i18n/          routing, request config, locale-aware Link
src/app/[locale]/  pages and layout
src/app/globals.css  Tailwind v4 + theme tokens
```

## Steps

1. Skeleton, Tailwind, fonts, EN/AR routing (this step)
2. Port design tokens and shared components from `legacy/assets/css/qaalp.css`
3. Move page text into `messages/*.json`
4. Static pages, metadata, sitemap, JSON-LD
5. Quote form (same WhatsApp logic as `qaalp-core.js` and `qaalp.js`)
6. Showroom (aisle scroll, logo try-on, list)
7. Images and video
8. Backend: replace `e.php`, leads database
9. Deploy and tests
