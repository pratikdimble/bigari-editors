# Water Media — website

Single-page React + Vite site (GSAP, Lenis, lazy-loaded Three.js). **Frontend only** — no server, no database.

## Run / build

```bash
npm install        # once (also refreshes package-lock.json)
npm run dev        # local preview  -> http://localhost:5173
npm run build      # production files -> dist/
npm run preview    # test the production build locally
npm run lint       # code check
```
Needs Node.js **20.19 or newer** (22 LTS recommended, see `.nvmrc`).

## Changing content (no code knowledge needed)

| What | Where |
|---|---|
| Logo + browser-tab icon | replace `src/assets/logo/logo.png` (same name). Options in `src/data/logo.js` |
| Brand name, phone, email, address, social links, showreel link | `src/data/site.js` |
| Instagram reels (links + thumbnails) | `src/data/instagram.js`, thumbnails in `src/assets/insta-thumbnails/` |
| Graphic designs | just drop images in `src/assets/graphic-designs/` (auto-listed, any size). Options: `src/data/graphics.js` |
| Bio text | `src/data/about.js` |
| Services | `src/data/services.js` |
| Client reviews | `src/data/reviews.js` |
| YouTube videos (Podcast / Vlogs / Shows rows) | `src/data/projectRows.js`: paste links in each row's `links: [ ]` (thumbnail is automatic) |
| **Website domain** (canonical, og:url, robots.txt, sitemap.xml) | `src/data/domain.js`: change one line |
| Team (photos in `src/assets/team-photos/`) | `src/data/team.js` |

To add / edit / delete an item, add / change / remove one `{ ... }` line in the list. Nothing else needs to change.

## Optional features (off until configured)

- **Contact form:** set `contactForm.endpoint` in `src/data/site.js` (free Formspree or Web3Forms account).
- **Google Analytics:** set `analyticsId` (e.g. `G-XXXXXXXXXX`) in `src/data/site.js`.

## Before going live — checklist

1. `site.js`: `showreelUrl` currently points to Reel 04 on Instagram. Change it to any other reel link if needed.
2. Set the real domain in `src/data/domain.js` (one line). index.html, robots.txt and sitemap.xml pick it up automatically at build.
4. `npm install && npm run lint && npm run build` must finish without errors.

## Hosting

The output is the `dist/` folder of static files. Host it on any static host, e.g. Cloudflare Pages (free, commercial use allowed) or Netlify.
Build command: `npm run build` — Output directory: `dist`. There is no routing, so no extra rewrite rules are needed.


## Hosting (it is a static site: no server, no database)

Any static host works. The two easiest, both free for a site like this:

| Host | Steps |
|---|---|
| **Netlify** | Add new site > Import from Git (or drag the `dist/` folder). Build command `npm run build`, publish directory `dist`. |
| **Vercel** | Import the repo. Framework: Vite (auto-detected). Build `npm run build`, output `dist`. |
| **Cloudflare Pages** | Connect the repo. Build `npm run build`, output `dist`. |

`public/_headers` (Netlify / Cloudflare) and `vercel.json` already add security headers and long caching for the
hashed `/assets/*` files, so repeat visitors load almost nothing and the host serves very little traffic.
On the host, use `npm ci` (not `npm install`) so the versions in `package-lock.json` are used exactly. Keep that file in git.

Before going live, run once on your own computer: `npm run lint`, `npm run build`, `npm run preview`,
and scroll the preview from top to bottom (the production build behaves slightly differently from `npm run dev`).

## How the performance works (so nobody breaks it later)

- The whole page mounts behind the preloader; the loader fades out only when fonts and the first WebGL frame are ready
  (minimum 1.4 s, never more than 4.5 s).
- The water (WebGL ocean in `src/three/Ocean.jsx`, particles in `src/three/Particles.jsx`) draws **only while the visitor
  scrolls or resizes**, plus a short ease-out. A 5 s ambient intro plays when the site first appears, then everything rests.
  This is controlled by `src/utils/activity.js`.
- The ocean lowers its own resolution if the device is slow (never below 30 %), and falls back to a simpler shader if needed.
- Three.js (particles) is a separate file, fetched quietly when the browser is idle and mounted on the first scroll.
- If WebGL is missing or fails, the site still works with a plain blue gradient.
