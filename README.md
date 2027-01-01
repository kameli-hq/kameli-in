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
| `index.html` | Production single-page corporate identity site in the accessible Main Zest OKLCH theme: kinetic intro, house manifesto, horizontal house showcase, brand story, visible FAQ, footer and redirect wiring. |
| `robots.txt` | Default-allow crawl policy with sitemap pointer for search and AI answer-engine crawlers. |
| `sitemap.xml` | Canonical-only sitemap for `https://kameli.in/`. |
| `og-image.png` | 1200×630 corporate Open Graph / social preview card. |
| `404.html` | Branded not-found page with `noindex, follow`. |
| `zest.html` | Noindex preview mirror of the production Zest theme kept at `/zest` for comparison. |
| `public/fonts/` | Self-hosted Clash Grotesk, Epilogue and Mayonice font files plus license texts. |
| `cloudflare.config.ts` | Declarative Cloudflare Worker config (`kameli-in`) with `kameli.in` and `www.kameli.in` custom domains. |
| `scripts/build.mjs` | Copies only the public launch files and fonts into `dist/` for Cloudflare deployment. |
| `scripts/smoke-touch.mjs` | Playwright Pixel 7 touch-emulation smoke test for CSS parsing, layout, mobile nav and FAQ anchor. |
| `scripts/smoke-zest.mjs` | Playwright + axe-core WCAG 2.2 AA accessibility smoke for production `index.html` and the noindex `zest.html` preview on desktop and Pixel 7 touch. |
| `tests/site.test.mjs` | Launch regression suite for metadata, structured data, redirects, CSS integrity, assets and no-release CI guardrails. |
| `scripts/secret-scan.mjs` | Pre-ship credential scan (report-only filenames, never echoes values). |
| `.github/workflows/verify.yml` | Read-only CI: installs Chromium and runs the full verify suite on pushes and PRs to `dev` and `master`. |

## Quickstart

```bash
bun install
bunx playwright install chromium   # once per machine for touch smoke
bun run preview                    # http://127.0.0.1:4321/
bun run verify                     # tests + secret scan + build + touch smoke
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

Verification and sitemap submission are complete: Google Search Console is verified through the Cloudflare DNS TXT record, Bing Webmaster Tools was imported from GSC, and `https://kameli.in/sitemap.xml` is submitted in both tools. If verification ever needs to be redone, use Cloudflare DNS (keeping the apex SPF TXT record intact) or add `<meta name="google-site-verification">` / `<meta name="msvalidate.01">` tags to `index.html`.

## Deployment

### Primary — Cloudflare Workers Static Assets

```bash
bunx cf auth login          # once per machine for local manual deploys
bun install
bun run deploy:dry-run
bun run deploy:cloudflare   # builds dist/ then runs cf deploy ./dist
```

**Automated deploy:** pushes to `master` run the `deploy` job in `.github/workflows/verify.yml` after the `verify` job succeeds. It uses the repository secret `CLOUDFLARE_API_TOKEN` (scoped to Workers Scripts Write, Workers Routes Write, DNS Write on `kameli.in`, and Account Settings Read) plus the repository variable `CLOUDFLARE_ACCOUNT_ID`. Direct pushes and merges to `master` and `dev` require the `verify` status check through GitHub branch protection.

`cloudflare.config.ts` deploys the assets-only Worker `kameli-in` with custom domains `kameli.in` and `www.kameli.in`. `scripts/build.mjs` copies only the public launch files and self-hosted fonts into `dist/` so repository meta files never enter the public asset bucket. The `kameli.in` zone is active in the Kameli Cloudflare account; existing MX, SPF, DKIM and DMARC records are untouched.

### Backup — GitHub Pages

GitHub Pages publishes the `master` branch root at <https://kameli-hq.github.io/kameli-in/>. It intentionally does not claim a custom domain so the Cloudflare Worker remains the production origin for `kameli.in`.

### Production theme — Main Zest OKLCH

`index.html` is the production page at <https://kameli.in/> using the accessible Main Zest theme; `zest.html` is kept as a noindex preview mirror at <https://kameli.in/zest>. The palette is authored in **OKLCH** and locked to the main page background and accent: **`--color-zest-main: oklch(53.283% 0.1670 39.20)`** (`#b83e06`, the main page `--accent-deep`), with **`--color-zest-accent-text: oklch(52.032% 0.1624 39.03)`** (`#b23c08`, the main page AA accent text on sand) and **`--color-sand: oklch(91.726% 0.0133 82.40)`** (`#e8e3da`, the main page `--bg`). Supporting tokens are Linen (`#f4f0e8`), Ink Deep (`#101411`), Zest On Dark (`#ff6b2b`), Zest 600/500/400/300/200, Honey 400/200, Cream, Paper, Ink, Ink 600 and Line; green/emerald/mint tones are not used. Section surfaces: stage acts move main `#b83e06` → sand `#e8e3da` (orange accent headline, torus, dots and header) → main `#b83e06` (visible iris transition, no dark third act), then House, Ventures and About all use sand `#e8e3da`, FAQ uses light Honey 200, Wall uses main `#b83e06` and the footer uses Ink. The Ventures section copies the main kameli.in section palette: sand surface, Ink Deep dark cards with `#ff6b2b` orange accents and honey dots, Linen light cards with main-orange art and accents. About uses the sand surface with orange eyebrow, emphasized statement, seal numbers and house-note accent. On the main canvas, Paper text is used at 5.45:1 (AA normal text); buttons and hovers use Paper/Ink or Ink/Paper combinations, and accent display/emphasis uses main `#b83e06`.

The header has no background or blur; the **whole header (logo + navigation + menu button)** morphs as one color against the section underneath: Paper on the main `#b83e06` canvas and the Ink footer, orange accent-text `#b23c08` on the Act 2 sand slide, and Ink on light continuation surfaces. Accessibility includes `inert` collapsed details, a non-landmark house group, dual visible focus rings, 24px+ standalone targets, reduced-motion support, and automated axe-core WCAG 2.2 AA checks on production and preview pages on desktop and touch via `bun run verify`.

### Change flow — no releases

`kameli.in` is a continuously deployed static site. This repository does **not** create GitHub Releases, version tags, or release packages, and `package.json` intentionally has no version field.

1. Branch from `dev` (for example `fix/…` or `chore/…`) and open a PR into `dev`; the `Verify` workflow runs automatically.
2. Merge into `dev`, then promote the same commit to `master` (fast-forward or merge); merged head branches auto-delete.
3. GitHub Pages rebuilds automatically from `master`; deploy Cloudflare with `bun run deploy:cloudflare`.
4. Rollback uses Cloudflare Worker deployment history or redeploying a previous `master` commit — no tag or release artifact is needed.

`CHANGELOG.md` stays a simple `Unreleased` log; do not cut version headings or GitHub Releases for `kameli.in`.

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
├── .github/workflows/verify.yml
├── public/fonts/
│   ├── v1/               # Clash Grotesk, Epilogue, Mayonice woff2
│   └── licenses/
├── scripts/
│   ├── build.mjs
│   ├── secret-scan.mjs
│   ├── serve.mjs
│   └── smoke-touch.mjs
├── tests/
│   └── site.test.mjs
├── package.json
├── CHANGELOG.md
└── LICENSE.md
```

## Verification evidence

Run `bun run verify` before every merge/deploy. The suite checks canonical/indexability metadata, title and description limits, social image metadata, JSON-LD graph and FAQ parity, house redirects, brand email separation, CSS brace/media-query integrity, `robots.txt`, `sitemap.xml`, OG image dimensions/size, deploy configuration, CI no-release guardrails, secret scan, Playwright Pixel 7 touch-emulation smoke (CSS rules, fixed header, mobile nav, FAQ jump, no horizontal overflow, zero errors), and an axe-core WCAG 2.2 AA accessibility smoke of production `index.html` and the noindex `zest.html` preview on desktop and touch. The same command runs in `.github/workflows/verify.yml` with read-only permissions. `bun run deploy:dry-run` validates the Cloudflare build without changing traffic.

## Ownership

© 2027 Kameli Cafe & Bistro LLP. All rights reserved. See [LICENSE.md](LICENSE.md). The repository is public for deployment and transparency; it is not open source and no license is granted to reuse the Kameli brand, copy, or assets.
