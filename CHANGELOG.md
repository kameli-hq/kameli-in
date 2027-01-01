# Changelog

All notable changes to the Kameli corporate site are recorded here as an
unreleased rolling log. This repository does not create versioned GitHub
Releases or tags; `master` is deployed continuously.

## Unreleased

### Added

- Promoted the accessible Main Zest OKLCH theme to the production `index.html` (accessible, mobile-tested, noindex removed with canonical `https://kameli.in/` and index/follow robots restored); retired the temporary noindex `/zest` preview mirror and removed `zest.html` from the repo and deploy build.
- Main-page Zest accessible theme: OKLCH palette locked to the main-page `#b83e06` canvas and accent (`--color-zest-main: oklch(53.283% 0.1670 39.20)`, matching main `--accent-deep`), AA accent text on sand (`--color-zest-accent-text: oklch(52.032% 0.1624 39.03)` / `#b23c08`), sand surface (`--color-sand: oklch(91.726% 0.0133 82.40)` / `#e8e3da`), and main-section card tokens (`--color-linen` / `#f4f0e8`, `--color-ink-deep` / `#101411`, `--color-zest-on-dark` / `#ff6b2b`); supporting Zest 600→200, Honey, Cream, Paper, Ink, Ink 600 and Line tokens (no green/emerald/mint use); Act 2, House, Ventures and About on sand, Ventures matching the main kameli.in section (dark Ink Deep cards with orange accents/honey dots, Linen light cards), light Honey 200 FAQ, main `#b83e06` Wall and Ink footer, distinct Act 1 main / Act 2 sand / Act 3 main iris transition, transparent header whose whole logo+menu color morphs together, inert collapsed details, group semantics, automated axe-core WCAG 2.2 AA smoke and Playwright contrast audit.
- Single-page Kameli corporate identity site (`index.html`) with kinetic three-act intro, house manifesto, alternating dark/light house cards for Kameli Cafe, Kameli Instant Coffee, Kameli Studio and Corporate Gifting & Wholesale, direct house seals, visible FAQ, and physics serif footer.
- Reader-first copy refresh across the house statement, house cards, about section, CTA labels and FAQ: direct product facts, lived-moment benefits, and clearer B2B next step.
- Search and AI discovery layer: canonical URL, index/follow robots meta, Open Graph/Twitter metadata, 1200×630 `og-image.png`, expanded JSON-LD `@graph` (`Organization`, `WebSite`, `WebPage`, `ItemList`, `FAQPage`), and matching visible FAQ answers.
- Launch companion files: `robots.txt`, `sitemap.xml`, branded `404.html`, `.nojekyll`.
- Cloudflare Workers Static Assets config (`cloudflare.config.ts`) targeting `kameli.in` and `www.kameli.in`, plus a `scripts/build.mjs` asset packager for clean `dist/` deploys and GitHub Pages backup setup.
- Verification suite (`tests/site.test.mjs`), secret scan (`scripts/secret-scan.mjs`), static preview server (`scripts/serve.mjs`), README, changelog, and proprietary license notice.
- GitHub Actions `Verify` workflow running tests, secret scan, build and Pixel 7 touch-emulation smoke (`scripts/smoke-touch.mjs`) on pushes and pull requests to `dev` and `master`; merged head branches auto-delete.
- Automated Cloudflare deploy job on `master` after `Verify` succeeds, using the `CLOUDFLARE_API_TOKEN` repository secret and `CLOUDFLARE_ACCOUNT_ID` variable; branch protection requires the `verify` check on `master` and `dev`.

### Changed

- Refreshed `og-image.png` social preview card with the production Main Zest OKLCH palette (sand `#e8e3da`, ink `#141d16`, main orange `#b83e06`, AA accent text `#b23c08`, honey `#fbe5bf` / `#f9c87b`, paper `#fefbf6`) and self-hosted brand fonts.

### Fixed

- Closed the `@media (hover: hover) and (pointer: fine)` custom-cursor block before the header and main styles, restoring full mobile styles on touch devices where the media query does not match.
- Bundled the self-hosted Clash Grotesk, Epilogue and Mayonice font files under `public/fonts/v1/` and corrected `@font-face` URLs so fonts load on Cloudflare and GitHub Pages without 404s.
- Rebuilt the Zest variation around the supplied OKLCH palette only, removed previous variation colors, varied section surfaces for depth, and replaced the dark Act 3 background with Zest 600 over a light Act 2 so the iris transition reads clearly.
- Removed versioned release/tag artifacts and release docs; `kameli.in` now ships continuously from `master` with no GitHub Releases or release packages.
