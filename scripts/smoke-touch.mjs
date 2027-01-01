#!/usr/bin/env bun
import { chromium, devices } from "playwright";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dir, "..");
const dist = path.join(root, "dist");
if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error("Touch smoke failed: dist/index.html missing. Run `bun run build` first.");
  process.exit(1);
}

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
      return new Response(file, {
        headers: { "Content-Type": MIME[path.extname(rel)] || "application/octet-stream" },
      });
    }
    const notFound = Bun.file(path.join(dist, "404.html"));
    return new Response(notFound, { status: 404, headers: { "Content-Type": MIME[".html"] } });
  },
});

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined;
const browser = await chromium.launch({ executablePath, headless: true, args: ["--no-sandbox"] });
const failures = [];
const consoleErrors = [];

try {
  const context = await browser.newContext({ ...devices["Pixel 7"] });
  const page = await context.newPage();
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto(`http://127.0.0.1:${server.port}/?skipIntro=1`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);

  const state = await page.evaluate(() => {
    const cs = getComputedStyle;
    const sheet = document.querySelector("style").sheet;
    return {
      ruleCount: sheet.cssRules.length,
      headerPosition: cs(document.getElementById("header-strip")).position,
      navToggleDisplay: cs(document.getElementById("nav-toggle")).display,
      heroFontSize: parseFloat(cs(document.getElementById("hero-hl")).fontSize),
      cursorOpacity: cs(document.getElementById("custom-cursor")).opacity,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      faqItems: document.querySelectorAll(".faq-item").length,
      h1Count: document.querySelectorAll("h1").length,
      touchFinePointer: matchMedia("(hover: hover) and (pointer: fine)").matches,
    };
  });

  if (state.ruleCount < 200) failures.push(`CSS parsed only ${state.ruleCount} rules (expected 200+)`);
  if (state.headerPosition !== "fixed") failures.push(`Header position is ${state.headerPosition}, expected fixed`);
  if (state.navToggleDisplay !== "flex") failures.push(`Nav toggle display is ${state.navToggleDisplay}, expected flex`);
  if (!(state.heroFontSize > 40)) failures.push(`Hero font size is ${state.heroFontSize}px, expected >40px`);
  if (state.cursorOpacity !== "0") failures.push(`Custom cursor opacity is ${state.cursorOpacity}, expected 0`);
  if (state.scrollWidth !== state.clientWidth) failures.push(`Horizontal overflow: ${state.scrollWidth} > ${state.clientWidth}`);
  if (state.faqItems !== 5) failures.push(`FAQ item count is ${state.faqItems}, expected 5`);
  if (state.h1Count !== 1) failures.push(`H1 count is ${state.h1Count}, expected 1`);
  if (state.touchFinePointer) failures.push("Touch context unexpectedly matched fine-pointer media query");

  await page.click("#nav-toggle");
  await page.waitForTimeout(250);
  const nav = await page.evaluate(() => ({
    open: document.getElementById("top-nav").classList.contains("is-open"),
    links: [...document.querySelectorAll("#nav-links a")].filter((a) => a.offsetParent !== null).map((a) => a.textContent.trim()),
  }));
  if (!nav.open) failures.push("Mobile navigation did not open");
  if (nav.links.length !== 4) failures.push(`Mobile nav has ${nav.links.length} visible links, expected 4`);

  await page.click('#nav-links a[href="#faq"]');
  await page.waitForTimeout(900);
  const faqTop = await page.evaluate(() => Math.round(document.getElementById("faq").getBoundingClientRect().top));
  if (!(faqTop >= 0 && faqTop < 200)) failures.push(`FAQ anchor landed at top=${faqTop}px`);

  if (consoleErrors.length) failures.push(`Console/page errors: ${consoleErrors.join(" | ")}`);

  const summary = { ok: failures.length === 0, state, nav, faqTop, consoleErrors };
  if (failures.length) {
    console.error("Touch smoke failed:");
    for (const failure of failures) console.error(`- ${failure}`);
    console.error(JSON.stringify(summary, null, 2));
    process.exitCode = 1;
  } else {
    console.log("Touch smoke passed (Pixel 7 emulation).");
    console.log(JSON.stringify(summary, null, 2));
  }
} finally {
  await browser.close();
  server.stop(true);
}
