# Changelog

All notable changes to the Kameli corporate site are recorded here as an
unreleased rolling log. This repository does not create versioned GitHub
Releases or tags; `master` is deployed continuously.

## Unreleased

### Added

- Zest-first accessible theme variation (`zest.html`): orange-led palette anchored on `--zest` with supporting deep zest, warm dark ink, soft peach, honey and apricot tokens; includes noindex preview metadata, inert collapsed details, top-level group semantics, automated axe-core WCAG 2.2 AA smoke and Playwright contrast audit.
- Single-page Kameli corporate identity site (`index.html`) with kinetic three-act intro, house manifesto, alternating dark/light house cards for Kameli Cafe, Kameli Instant Coffee, Kameli Studio and Corporate Gifting & Wholesale, direct house seals, visible FAQ, and physics serif footer.
- Reader-first copy refresh across the house statement, house cards, about section, CTA labels and FAQ: direct product facts, lived-moment benefits, and clearer B2B next step.
- Search and AI discovery layer: canonical URL, index/follow robots meta, Open Graph/Twitter metadata, 1200×630 `og-image.png`, expanded JSON-LD `@graph` (`Organization`, `WebSite`, `WebPage`, `ItemList`, `FAQPage`), and matching visible FAQ answers.
- Launch companion files: `robots.txt`, `sitemap.xml`, branded `404.html`, `.nojekyll`.
- Cloudflare Workers Static Assets config (`cloudflare.config.ts`) targeting `kameli.in` and `www.kameli.in`, plus a `scripts/build.mjs` asset packager for clean `dist/` deploys and GitHub Pages backup setup.
- Verification suite (`tests/site.test.mjs`), secret scan (`scripts/secret-scan.mjs`), static preview server (`scripts/serve.mjs`), README, changelog, and proprietary license notice.
- GitHub Actions `Verify` workflow running tests, secret scan, build and Pixel 7 touch-emulation smoke (`scripts/smoke-touch.mjs`) on pushes and pull requests to `dev` and `master`; merged head branches auto-delete.

### Fixed

- Closed the `@media (hover: hover) and (pointer: fine)` custom-cursor block before the header and main styles, restoring full mobile styles on touch devices where the media query does not match.
- Bundled the self-hosted Clash Grotesk, Epilogue and Mayonice font files under `public/fonts/v1/` and corrected `@font-face` URLs so fonts load on Cloudflare and GitHub Pages without 404s.
- Removed versioned release/tag artifacts and release docs; `kameli.in` now ships continuously from `master` with no GitHub Releases or release packages.
