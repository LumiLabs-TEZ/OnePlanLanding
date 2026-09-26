# OnePlan landing

A custom OnePlan adaptation of the See for Yourself reference: floating navigation, a pinned phone sequence, editorial imagery, product transitions, scroll reveals, and responsive layouts. The feature directory pairs a blue manifesto with an interactive feature list; additional scroll scenes reveal the statement, draw the planning journey, and bring the closing photos into place. The page uses readable HTML, CSS and JavaScript with no framework or build step.

## Preview

```sh
python3 serve.py
```

Open http://127.0.0.1:8000. Use `--port 8001` if needed. The preview server supports video byte ranges for the existing secondary pages.

## Main files

- `index.html` — OnePlan content and metadata.
- `oneplan.css` — typography, responsive layouts, phone frames and visual motion.
- `oneplan.js` — scroll sequence, feature switching, mobile menu and reveal effects; honors reduced motion.
- `assets/oneplan/` — six supplied app screenshots, five optimized supplied device photos, and a local display font.

Payments is described only as QR payments for foreign visitors making payments in Vietnam. It is distinct from splitting shared expenses. Payment phones use the supplied transaction-detail screenshot. No fees, funding methods or universal merchant acceptance are claimed.

The App Store, journal, legal, brand and Vietnamese links use existing OnePlan destinations. The main page has no reference tracking. Lenis 1.3.23 is vendored locally with its MIT license; production does not load animation code from a CDN.

## Original reference

The earlier reference snapshot is preserved locally in `reference-preview/index.html` and `assets/reference/`, both excluded from Git and deployment. The refresh utility writes only to `reference-preview/`; it does not overwrite the OnePlan landing. The OnePlan page runs independently of that generated bundle.

No production deployment is performed by any preview command.


The Journal index uses `journal-home.css` and `journal-home.js`, with local article images in `assets/journal/`. It shares the landing typography and navigation with the article detail pages sharing the new visual language via `article.css` and `editorial-page.js`. Category filters, accent-insensitive search and progressive loading preserve the original 30 article links.

`heading-motion.js` adds progressive word reveals to marked headings and respects reduced-motion preferences. The three process illustrations in `assets/oneplan/process-*.png` come from the supplied artwork.

`smooth-scroll.js` adds shared, gently delayed wheel scrolling to the landing, Journal index, article details and Brand kit. Touch scrolling stays native, reduced-motion preferences disable smoothing, and anchor links use the same scroll controller.

`brand.css` styles the refreshed brand resource page, including the current website color and typography specifications. Product identity assets and their downloads are preserved.

The English and Vietnamese landing, Journal, articles, Brand kit, Terms and Privacy pages share the new visual language. Legal text is preserved. Footer community badges retain the original Product Hunt and Unikorn destinations.

## License
Proprietary — all rights reserved. This repo is public only for the
Superteam Vietnam (Solana) competition; no reuse permitted. See [LICENSE](LICENSE).
