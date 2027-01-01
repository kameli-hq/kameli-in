#!/usr/bin/env bun
import { chromium, devices } from "playwright";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dir, "..");
const dist = path.join(root, "dist");
if (!fs.existsSync(path.join(dist, "zest.html"))) {
  console.error("Zest smoke failed: dist/zest.html missing. Run `bun run build` first.");
  process.exit(1);
}
const axeSource = fs.readFileSync(path.join(root, "node_modules/axe-core/axe.min.js"), "utf8");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

const server = Bun.serve({
  port: 0,
  hostname: "127.0.0.1",
  async fetch(req) {
    const url = new URL(req.url);
    let rel = decodeURIComponent(url.pathname);
    if (rel === "/") rel = "/index.html";
    const file = Bun.file(path.join(dist, rel));
    if (await file.exists()) {
      return new Response(file, { headers: { "Content-Type": MIME[path.extname(rel)] || "application/octet-stream" } });
    }
    const notFound = Bun.file(path.join(dist, "404.html"));
    return new Response(notFound, { status: 404, headers: { "Content-Type": MIME[".html"] } });
  },
});

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const failures = [];
const reports = [];

async function audit(label, contextOptions, afterLoad, pagePath = "/zest.html") {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto(`http://127.0.0.1:${server.port}${pagePath}?skipIntro=1`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);

  const state = await page.evaluate(() => {
    const cs = getComputedStyle;
    return {
      ruleCount: document.querySelector("style").sheet.cssRules.length,
      bodyBg: cs(document.body).backgroundColor,
      headerPosition: cs(document.getElementById("header-strip")).position,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      robots: document.querySelector('meta[name="robots"]')?.content,
      fontStatus: [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family}:${f.weight}`),
    };
  });
  if (state.ruleCount < 200) failures.push(`${label}: CSS parsed ${state.ruleCount} rules`);
  if (!state.bodyBg.includes("0.53283") || !state.bodyBg.includes("0.167")) failures.push(`${label}: body bg is ${state.bodyBg}, expected main #b83e06 OKLCH 0.53283 0.1670 39.20`);
  if (state.headerPosition !== "fixed") failures.push(`${label}: header position is ${state.headerPosition}`);
  if (state.scrollWidth !== state.clientWidth) failures.push(`${label}: horizontal overflow ${state.scrollWidth} > ${state.clientWidth}`);
  if (pagePath === "/index.html") {
    if (!String(state.robots).startsWith("index, follow")) failures.push(`${label}: robots meta is ${state.robots}`);
  } else if (state.robots !== "noindex, nofollow") {
    failures.push(`${label}: robots meta is ${state.robots}`);
  }
  if (!state.fontStatus.includes("Clash Grotesk:400")) failures.push(`${label}: self-hosted display font did not load`);

  await page.evaluate(axeSource);
  const axe = await page.evaluate(async () =>
    await axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
      resultTypes: ["violations"],
    }),
  );
  if (axe.violations.length) {
    failures.push(`${label}: axe violations ${axe.violations.map((v) => `${v.id}(${v.nodes.length})`).join(", ")}`);
  }
  if (afterLoad) {
    const post = await afterLoad(page);
    if (post) state.afterLoad = post;
  }
  if (errors.length) failures.push(`${label}: console/page errors: ${errors.join(" | ")}`);
  reports.push({
    label,
    state,
    axeViolations: axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
    errors,
  });
  await context.close();
}

const mobileAfterLoad = async (page) => {
  await page.click("#nav-toggle");
  await page.waitForTimeout(200);
  return await page.evaluate(() => ({
    navOpen: document.getElementById("top-nav").classList.contains("is-open"),
    links: [...document.querySelectorAll("#nav-links a")].filter((a) => a.offsetParent !== null).length,
  }));
};
try {
  await audit("desktop-index", { viewport: { width: 1440, height: 900 } }, undefined, "/index.html");
  await audit("mobile-touch-index", { ...devices["Pixel 7"] }, mobileAfterLoad, "/index.html");
  await audit("desktop-preview", { viewport: { width: 1440, height: 900 } }, undefined, "/zest.html");
  await audit("mobile-touch-preview", { ...devices["Pixel 7"] }, mobileAfterLoad, "/zest.html");
} finally {
  await browser.close();
  server.stop(true);
}

if (failures.length) {
  console.error("Zest accessibility smoke failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  console.error(JSON.stringify(reports, null, 2));
  process.exit(1);
}
console.log("Zest accessibility smoke passed (production index + preview, desktop + Pixel 7 touch, axe-core WCAG 2.2 AA).");
console.log(JSON.stringify(reports, null, 2));
