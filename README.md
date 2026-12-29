# V — 3D Shoe Store

A real 3D shoe store concept, rebuilt from a reference reel ("This is NOT A VIDEO. It's a real 3D SHOE STORE").
The brand in the reel is only a bold **V** logo, so the store is named **V — 3D Shoe Store** (invented wordmark, flagged).

**Live:** https://jackmia220022-ux.github.io/v-3d-shoe-store/
**Admin (demo):** https://jackmia220022-ux.github.io/v-3d-shoe-store/admin/ — PIN `2468`

## What's inside

- **Home colour-world carousel** — Drift (Summit White), Halo (Volt), Strata (Ember), Drift Night Shift,
  Terra (Dune), Pulse (Sky). Full-screen colour flood, floating crossed pair, blurred neighbours,
  drag / swipe / arrows / keyboard, huge model name bottom-left.
- **Real 3D product view** — procedural Three.js sneaker (fluted foam sole with ribs, lofted knit upper
  with procedural bump texture, lace tubes + eyelets, pull loops, big V side mark, contrast plate line).
  Drag to orbit with inertia, auto-rotate (pausable), zoom buttons / ctrl-wheel with limits,
  colourway switching recolours the 3D materials live, pauses off-screen/tab-hide, disposes cleanly,
  WebGL-off fallback to photos. **Stylised, not a photoreal scan.**
- **Product pages** (`/product/<model>/?colour=<colourway>`) — split-circle colour swatches, EU 39–46 size
  grid with per-colourway stock/SKU, low-stock and sold-out + notify states, photo gallery
  (pair / side / detail / sole) with thumbnails, arrows, counter and lightbox, details scroll with
  heel/sole close-ups, exact Drift copy from the reel ("Fluted foam for daily miles.", 33/25 mm,
  Open knit, Road daily, four-part accordion), related shoes.
- **Shoes** — all 18 colourways, Road/Trail/Court filters, search, price/rating sort, wishlist hearts.
- **Inside** — annotated shoe diagram with tappable part markers, tech story, stats.
- **About** — brand story, sustainability, size-guide table + fit finder (foot cm → EU size).
- **Bag + demo checkout** — receipt-style totals line by line, promo `DRIFT10` (10% over $100),
  free-shipping progress (over $150), validated form, order number, order saved to admin.
- **Admin `/admin/`** (PIN 2468, demo gate — **not security**) — dashboard, products, colour×size
  inventory matrix, media replace/upload, orders (status flow + CSV), customers, promotions CRUD,
  content headlines, settings (currency rates/shipping/tax), analytics + audit log, JSON backup/reset.
  Edits reflect on the storefront in the same browser (localStorage CMS).
- Currency $/€/৳, wishlist, search overlay, demo account, newsletter — all persisted.

## Honest flags

- Brand name invented (reel shows only a V logo). Drift $180 / Night Shift / specs are exact from the reel;
  Halo/Strata/Terra/Pulse/Apex prices, specs, ratings and stock are invented in-voice.
- All imagery is original AI-generated in the reel's spirit; no reel frames are used.
  Non-hero colourways share the model's side/detail photos (pair photo + 3D recolour are per-colourway
  for Drift; other models' extra colourways reuse the main pair photo in cards).
- Production-grade **front-end concept store**: demo checkout/accounts, admin PIN is not security,
  edits/orders/uploads live only in the visitor's browser, no real payments/inventory/emails.

## Tech

Next.js 16.5 + Tailwind 4 + Three.js, static export, GitHub Pages.
`npm run build` · audit: `node audit.mjs` (Playwright, serves `out/` on :4173 first).
