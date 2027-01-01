import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dir, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const decode = (text) => text.replace(/&amp;/g, "&").replace(/&mdash;/g, "—");

const html = read("index.html");

describe("Kameli launch assets", () => {
  test("index.html is indexable, self-canonical, and has exactly one H1", () => {
    expect(html).toContain('<link rel="canonical" href="https://kameli.in/">');
    expect(html).toContain('name="robots" content="index, follow, max-image-preview:large');
    expect(html.toLowerCase()).not.toContain("noindex");
    expect((html.match(/<h1\b/g) || []).length).toBe(1);
    expect(html).toContain('<html lang="en-IN">');
  });

  test("title, description, and social preview metadata are within limits", () => {
    const title = decode((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "");
    expect(title.length).toBeGreaterThan(0);
    expect(title.length).toBeLessThanOrEqual(60);
    const descMatch = html.match(/<meta[\s\S]*?name="description"[\s\S]*?content="([\s\S]*?)"[\s\S]*?>/i);
    const desc = decode(descMatch?.[1] || "");
    expect(desc.length).toBeGreaterThan(70);
    expect(desc.length).toBeLessThanOrEqual(155);
    expect(html).toContain('property="og:image" content="https://kameli.in/og-image.png"');
    expect(html).toContain('property="og:image:width" content="1200"');
    expect(html).toContain('property="og:image:height" content="630"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain('name="twitter:image" content="https://kameli.in/og-image.png"');
  });

  test("JSON-LD parses and FAQ schema matches the visible questions and answers", () => {
    const raw = (html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1];
    const graph = JSON.parse(raw)["@graph"];
    expect(graph.map((node) => node["@type"])).toEqual(["Organization", "WebSite", "WebPage", "ItemList", "FAQPage"]);
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    const visibleQ = [...html.matchAll(/<h3 class="faq-question">([\s\S]*?)<\/h3>/g)].map((m) => decode(m[1].trim()));
    const visibleA = [...html.matchAll(/<p class="faq-answer">([\s\S]*?)<\/p>/g)].map((m) =>
      decode(m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()),
    );
    expect(faq.mainEntity.length).toBe(5);
    faq.mainEntity.forEach((item, index) => {
      expect(item.name).toBe(visibleQ[index]);
      expect(item.acceptedAnswer.text).toBe(visibleA[index]);
    });
  });

  test("house redirects, brand email, and social channels are wired", () => {
    expect(html).toContain('https://kamelicafe.com/');
    expect(html).toContain('https://kamelicafe.com/shop/instant-coffee/');
    expect(html).toContain('https://kamelicafe.com/studio/');
    expect(html).toContain('mailto:hello@kameli.in');
    expect(html).not.toContain("hello@kamelicafe.com");
    expect(html).toContain("https://www.youtube.com/@kamelicafe");
    expect(html).toContain("soy wax and beeswax");
  });

  test("robots.txt and sitemap.xml are launch-ready", () => {
    const robots = read("robots.txt");
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Sitemap: https://kameli.in/sitemap.xml");
    const sitemap = read("sitemap.xml");
    expect(sitemap).toContain("<loc>https://kameli.in/</loc>");
    expect(sitemap).toContain("<lastmod>2027-01-01</lastmod>");
  });

  test("OG image is 1200x630 and under 300 KB", () => {
    const buf = fs.readFileSync(path.join(root, "og-image.png"));
    expect(buf.readUInt32BE(16)).toBe(1200);
    expect(buf.readUInt32BE(20)).toBe(630);
    expect(buf.length).toBeLessThan(300 * 1024);
  });

  test("inline CSS has balanced braces and keeps desktop cursor rules scoped", () => {
    const css = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || "";
    let depth = 0;
    let inComment = false;
    let quote = null;
    for (let i = 0; i < css.length; i++) {
      const ch = css[i];
      if (inComment) {
        if (ch === "*" && css[i + 1] === "/") {
          inComment = false;
          i++;
        }
        continue;
      }
      if (quote) {
        if (ch === "\\") {
          i++;
          continue;
        }
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === "/" && css[i + 1] === "*") {
        inComment = true;
        i++;
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        continue;
      }
      if (ch === "{") depth++;
      else if (ch === "}") depth--;
      if (depth < 0) break;
    }
    expect(depth).toBe(0);
    const cursorBase = css.indexOf(".custom-cursor {");
    expect(cursorBase).toBeGreaterThan(-1);
    const prefix = css.slice(0, cursorBase);
    const opens = (prefix.match(/\{/g) || []).length;
    const closes = (prefix.match(/\}/g) || []).length;
    expect(closes).toBe(opens);
  });

  test("production index.html uses the accessible Main Zest OKLCH theme", () => {
    for (const token of [
      "--color-zest-main: oklch(53.283% 0.1670 39.20)",
      "--color-zest-accent-text: oklch(52.032% 0.1624 39.03)",
      "--color-sand: oklch(91.726% 0.0133 82.40)",
      "--color-linen: oklch(95.603% 0.0115 84.58)",
      "--color-ink-deep: oklch(18.569% 0.0087 153.06)",
      "--color-zest-on-dark: oklch(70.378% 0.1948 41.08)",
      "--color-honey-200: oklch(93.024% 0.0551 81.32)",
      "--accent: var(--color-zest-main);",
      "--accent-text: var(--color-zest-accent-text);",
      "Stage: Act 1 main #b83e06 -> Act 2 sand #e8e3da -> Act 3 main iris over sand",
    ]) {
      expect(html).toContain(token);
    }
    for (const surface of [
      "#house.statement-section {\n      background: var(--color-sand);",
      "#ventures.ventures-section {\n      background: var(--color-sand);",
      "#about.statement-section {\n      background: var(--color-sand);",
      "#faq.faq-section {\n      background: var(--color-honey-200);",
    ]) {
      expect(html).toContain(surface);
    }
    expect(html).toContain("--bg-card-dark: var(--color-ink-deep);");
    expect(html).toContain("--bg-card-light: var(--color-linen);");
    expect(html).toContain("--accent-on-dark: var(--color-zest-on-dark);");
    expect(html).toContain(".header-strip.is-act2 {\n      color: var(--color-zest-accent-text);");
    expect(html).toContain(".header-strip.is-on-main,");
    expect(html).toContain(".header-strip.is-on-dark {");
    expect(html).toContain("background: transparent;");
    expect(html).toContain('aria-hidden="true" inert');
    expect(html).toContain('role="group" aria-label="Direct links to Kameli destinations"');
    for (const oldHex of ["#8F2F04", "#24130B", "#F6E7D8", "#FFB27A", "#115531", "#217B4F", "#2A9D67", "#CCEEDA"]) {
      expect(html.toUpperCase()).not.toContain(oldHex.toUpperCase());
    }
    expect(html.toLowerCase()).not.toContain("emerald");
    expect(html.toLowerCase()).not.toContain("mint");
    expect(html.toLowerCase()).not.toContain("17, 85, 49");
    expect(html.toLowerCase()).not.toContain("#d95f19");
    expect(html.toLowerCase()).not.toContain("#d94e0e");
    expect(html).not.toContain("217, 95, 25");
  });

  test("zest variation is a noindex accessible preview with OKLCH palette and varied surfaces", () => {
    const zest = read("zest.html");
    expect(zest).toContain('name="robots" content="noindex, nofollow"');
    expect(zest).toContain('rel="canonical" href="https://kameli.in/zest"');
    expect(zest).toContain("--color-zest-main: oklch(53.283% 0.1670 39.20)");
    expect(zest).toContain("--color-zest-600: oklch(62.952% 0.1704 44.83)");
    expect(zest).toContain("--color-zest-200: oklch(94.062% 0.0401 79.48)");
    expect(zest).toContain("--color-zest-accent-text: oklch(52.032% 0.1624 39.03)");
    expect(zest).toContain("--color-sand: oklch(91.726% 0.0133 82.40)");
    expect(zest).toContain("--color-linen: oklch(95.603% 0.0115 84.58)");
    expect(zest).toContain("--color-ink-deep: oklch(18.569% 0.0087 153.06)");
    expect(zest).toContain("--color-zest-on-dark: oklch(70.378% 0.1948 41.08)");
    expect(zest).toContain("--color-honey-200: oklch(93.024% 0.0551 81.32)");
    expect(zest).toContain("--accent: var(--color-zest-main);");
    expect(zest).toContain("--accent-text: var(--color-zest-accent-text);");
    expect(zest).toContain("Stage: Act 1 main #b83e06 -> Act 2 sand #e8e3da -> Act 3 main iris over sand");
    expect(zest).toContain("#house.statement-section {\n      background: var(--color-sand);");
    expect(zest).toContain("#ventures.ventures-section {\n      background: var(--color-sand);");
    expect(zest).toContain("--bg-card-dark: var(--color-ink-deep);");
    expect(zest).toContain("--bg-card-light: var(--color-linen);");
    expect(zest).toContain("--accent-on-dark: var(--color-zest-on-dark);");
    expect(zest).toContain("#about.statement-section {\n      background: var(--color-sand);");
    expect(zest).toContain("#faq.faq-section {\n      background: var(--color-honey-200);");
    expect(zest).toContain(".header-strip.is-act2 {\n      color: var(--color-zest-accent-text);");
    for (const oldHex of ["#8F2F04", "#24130B", "#F6E7D8", "#FFB27A", "#115531", "#217B4F", "#2A9D67", "#CCEEDA"]) {
      expect(zest.toUpperCase()).not.toContain(oldHex.toUpperCase());
    }
    expect(zest.toLowerCase()).not.toContain("emerald");
    expect(zest.toLowerCase()).not.toContain("mint");
    expect(zest.toLowerCase()).not.toContain("17, 85, 49");
    expect(zest.toLowerCase()).not.toContain("#d95f19");
    expect(zest.toLowerCase()).not.toContain("#d94e0e");
    expect(zest).not.toContain("217, 95, 25");
    expect(zest).toContain(".header-strip.is-on-main,");
    expect(zest).toContain(".header-strip.is-on-dark {");
    expect(zest).toContain("color: var(--color-paper);");
    expect(zest).toContain("background: transparent;");
    expect(zest).toContain('aria-hidden="true" inert');
    expect(zest).toContain('role="group" aria-label="Direct links to Kameli destinations"');
    expect(read("package.json")).toContain("smoke:zest");
    expect(read("sitemap.xml")).not.toContain("zest.html");
  });

  test("CI runs touch smoke, deploys master to Cloudflare, and never publishes releases", () => {
    const workflow = read(".github/workflows/verify.yml");
    expect(workflow).toContain("pull_request");
    expect(workflow).toContain("playwright install");
    expect(workflow).toContain("bun run verify");
    expect(workflow).toContain("contents: read");
    expect(workflow).toContain("needs: verify");
    expect(workflow).toContain("github.ref == 'refs/heads/master'");
    expect(workflow).toContain("CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}");
    expect(workflow).toContain("bun run deploy:cloudflare");
    expect(workflow.toLowerCase()).not.toContain("gh release");
    expect(workflow).not.toMatch(/tags:/);
    expect(workflow).not.toMatch(/release:/);
  });

  test("no release versioning is declared", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.version).toBeUndefined();
    const changelog = read("CHANGELOG.md");
    expect(changelog).not.toMatch(/## \[1\.0\.0\]/);
    expect(changelog).toContain("## Unreleased");
  });

  test("self-hosted brand fonts resolve inside the deployed site", () => {
    expect(html).not.toContain("../public/fonts/v1/");
    const fonts = [
      "public/fonts/v1/ClashGrotesk-Regular.woff2",
      "public/fonts/v1/ClashGrotesk-Bold.woff2",
      "public/fonts/v1/Epilogue-latin-variable.woff2",
      "public/fonts/v1/Mayonice-Regular.woff2",
    ];
    for (const font of fonts) {
      expect(html).toContain(font);
      expect(fs.existsSync(path.join(root, font))).toBe(true);
    }
  });

  test("deployment and 404 assets exist", () => {
    expect(read("cloudflare.config.ts")).toContain('domains: ["kameli.in", "www.kameli.in"]');
    const build = read("scripts/build.mjs");
    for (const file of [
      "index.html",
      "zest.html",
      "robots.txt",
      "sitemap.xml",
      "og-image.png",
      "404.html",
      "public/fonts/v1/ClashGrotesk-Bold.woff2",
    ]) {
      expect(build).toContain(file);
    }
    expect(read("404.html")).toContain("noindex, follow");
    expect(fs.existsSync(path.join(root, ".nojekyll"))).toBe(true);
  });
});
