# Changelog

All notable changes to the Kameli corporate site are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Fixed

- Closed the `@media (hover: hover) and (pointer: fine)` custom-cursor block before the header and main styles, restoring full mobile styles on touch devices where the media query does not match.

## [1.0.0] - 2027-01-01

### Added

- Single-page Kameli corporate identity site (`index.html`) with kinetic three-act intro, house manifesto, alternating dark/light house cards for Kameli Cafe, Kameli Instant Coffee, Kameli Studio and Corporate Gifting & Wholesale, direct house seals, visible FAQ, and physics serif footer.
- Reader-first copy refresh across the house statement, house cards, about section, CTA labels and FAQ: direct product facts, lived-moment benefits, and clearer B2B next step.
- Search and AI discovery layer: canonical URL, index/follow robots meta, Open Graph/Twitter metadata, 1200×630 `og-image.png`, expanded JSON-LD `@graph` (`Organization`, `WebSite`, `WebPage`, `ItemList`, `FAQPage`), and matching visible FAQ answers.
- Launch companion files: `robots.txt`, `sitemap.xml`, branded `404.html`, `.nojekyll`.
- Cloudflare Workers Static Assets config (`cloudflare.config.ts`) targeting `kameli.in` and `www.kameli.in`, plus a `scripts/build.mjs` asset packager for clean `dist/` deploys and GitHub Pages backup setup.
- Verification suite (`tests/site.test.mjs`), secret scan (`scripts/secret-scan.mjs`), static preview server (`scripts/serve.mjs`), README, changelog, and proprietary license notice.
