<div align="center">

<img src="og-image.png" alt="Kameli — Cafe, Instant Coffee, Studio Candles & B2B Gifting" width="100%" />

<h1>Kameli — Corporate Identity Site</h1>

<p><strong>One house, three crafts, and a B2B desk.</strong> The fast, static corporate home for Kameli Cafe, Instant Coffee, Studio candles, and corporate gifting &amp; wholesale.</p>

[Live site](https://kameli.in/) · [GitHub Pages backup](https://kameli-hq.github.io/kameli-in/) · [Report an issue](https://github.com/kameli-hq/kameli-in/issues)

</div>

---

## Why this repository exists

Kameli's products live across separate customer journeys: a cafe in Greater Noida, instant coffee blends, small-batch soy and beeswax jar candles from Kameli Studio, and corporate gifting and wholesale. This repository is the front door that explains the whole house in one scroll, then routes visitors to the right destination or starts a B2B brief.

The site is a single self-contained HTML page with no build step, plus the search and social files a launch needs (`robots.txt`, `sitemap.xml`, `og-image.png`, branded `404.html`). Production runs on Cloudflare Workers Static Assets at `https://kameli.in/`; GitHub Pages serves an automatic backup at `https://kameli-hq.github.io/kameli-in/`.

## What's inside

| Asset | Purpose |
| :--- | :--- |
| `index.html` | Single-page corporate identity site: kinetic intro, house manifesto, horizontal house showcase, brand story, visible FAQ, footer and redirect wiring. |
| `robots.txt` | Default-allow crawl policy with sitemap pointer for search and AI answer-engine crawlers. |
| `sitemap.xml` | Canonical-only sitemap for `https://kameli.in/`. |
| `og-image.png` | 1200×630 corporate Open Graph / social preview card. |
| `404.html` | Branded not-found page with `noindex, follow`. |
| `cloudflare.config.ts` | Declarative Cloudflare Worker config (`kameli-in`) with `kameli.in` and `www.kameli.in` custom domains. |
| `scripts/build.mjs` | Copies only the five public launch files into `dist/` for Cloudflare deployment. |
| `tests/site.test.mjs` | Launch regression suite for metadata, structured data, redirects, and assets. |
| `scripts/secret-scan.mjs` | Pre-ship credential scan (report-only filenames, never echoes values). |

## Quickstart

```bash
bun install
bun run preview      # http://127.0.0.1:4321/
bun run verify       # tests + secret scan
bun run deploy:dry-run
```

No framework, bundler, or database is required to view the page. `bun run preview` serves the repository root and returns the branded 404 for unknown paths.

## What the page routes to

| House | Destination |
| :--- | :--- |
| Kameli Cafe | <https://kamelicafe.com/> |
| Kameli Instant Coffee | <https://kamelicafe.com/shop/instant-coffee/> |
| Kameli Studio | <https://kamelicafe.com/studio/> |
| Corporate gifting & B2B wholesale | `mailto:hello@kameli.in?subject=Corporate%20Gifting%20%26%20Wholesale` |
| Brand contact | <mailto:hello@kameli.in> · <tel:+919953558202> |

Redirect URLs are maintained in one source object (`KAMELI_PRODUCTS` inside `index.html`) and mirrored in static `href` attributes so links work with JavaScript disabled. `hello@kameli.in` is the only email shown on the corporate site; `hello@kamelicafe.com` belongs to the Cafe site and is intentionally absent here.

## Copy and brand facts

The copy follows a reader-first landing-page structure: state what each house offers, name the lived benefit, show the next step, and answer common questions with standalone facts. Claims stay tied to verified facts: founded December 2024 in Greater Noida; Kameli Cafe at T-324, Fusion UFAIRIA, Plot No. C-04A, Sector 16B, Greater Noida, Uttar Pradesh 201306, opening mid-February 2027; five Instant Coffee blends (Classic OG, Hazelnut, Vanilla, Choco, Strawberry); Studio candles made predominantly with soy wax and beeswax, mostly in jars, alongside short-run objects; corporate gifting and wholesale via `hello@kameli.in` / `+91 99535 58202`.

## SEO, AEO and sharing

- Canonical `https://kameli.in/`, `lang="en-IN"`, explicit index/follow robots meta, `max-image-preview:large` and `max-snippet:-1`.
- One keyword-bearing `<h1>`, descriptive `<h2>`/`<h3>` hierarchy, 51-character title, 144-character meta description.
- JSON-LD `@graph`: `Organization`, `WebSite`, `WebPage`, `ItemList`, and `FAQPage`; the five FAQ schema answers match the visible FAQ text exactly.
- Open Graph and Twitter card tags with a hosted 1200×630 PNG, width, height, and alt text.
- `robots.txt` allows all search and AI answer-engine crawlers; `sitemap.xml` lists only the canonical URL.
- Act 1/2/3 choreography stays intact; `prefers-reduced-motion`, `?skipIntro=1`, and deep hashes (`#house`, `#ventures`, `#faq`, `#visit`) remain supported.

### Search Console & Bing Webmaster Tools

After DNS is live, verify the property and submit the sitemap:

1. Add the Google Search Console HTML verification token as `<meta name="google-site-verification" content="…">` and the Bing Webmaster Tools token as `<meta name="msvalidate.01" content="…">` in the `<head>` of `index.html`.
2. Deploy the change and complete verification in [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters).
3. Submit `https://kameli.in/sitemap.xml` in both tools; Bing can also import the verified property from GSC.

## Deployment

### Primary — Cloudflare Workers Static Assets

```bash
bunx cf auth login          # once per machine
bun install
bun run deploy:dry-run
bun run deploy:cloudflare   # builds dist/ then runs cf deploy ./dist
```

`cloudflare.config.ts` deploys the assets-only Worker `kameli-in` with custom domains `kameli.in` and `www.kameli.in`. `scripts/build.mjs` copies only the five public launch files into `dist/` so repository meta files never enter the public asset bucket. The `kameli.in` zone is active in the Kameli Cloudflare account; existing MX, SPF, DKIM and DMARC records are untouched.

### Backup — GitHub Pages

GitHub Pages publishes the `master` branch root at <https://kameli-hq.github.io/kameli-in/>. It intentionally does not claim a custom domain so the Cloudflare Worker remains the production origin for `kameli.in`.

### Release flow

`master` holds production releases, `dev` holds integrated staging work, feature work lands through a PR into `dev`, and releases are cut from `release/vX.Y.Z`, tagged `vX.Y.Z`, merged into `master`, and back-merged into `dev`.

## Project structure

```text
.
├── index.html            # Self-contained corporate single page (CSS, JS, SVG, JSON-LD inline)
├── robots.txt
├── sitemap.xml
├── og-image.png
├── 404.html
├── cloudflare.config.ts
├── .nojekyll
├── scripts/
│   ├── build.mjs
│   ├── secret-scan.mjs
│   └── serve.mjs
├── tests/
│   └── site.test.mjs
├── package.json
├── CHANGELOG.md
└── LICENSE.md
```

## Verification evidence

Run `bun run verify` before every release. The suite checks canonical/indexability metadata, title and description limits, social image metadata, JSON-LD graph and FAQ parity, house redirects, brand email separation, `robots.txt`, `sitemap.xml`, OG image dimensions/size, and deploy configuration. `bun run deploy:dry-run` validates the Cloudflare build without changing traffic.

## Ownership

© 2027 Kameli Cafe & Bistro LLP. All rights reserved. See [LICENSE.md](LICENSE.md). The repository is public for deployment and transparency; it is not open source and no license is granted to reuse the Kameli brand, copy, or assets.
