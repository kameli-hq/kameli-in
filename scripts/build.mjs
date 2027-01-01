#!/usr/bin/env bun
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dir, "..");
const out = path.join(root, "dist");
const publicFiles = ["index.html", "robots.txt", "sitemap.xml", "og-image.png", "404.html"];

fs.mkdirSync(out, { recursive: true });
for (const entry of fs.readdirSync(out)) {
  if (!publicFiles.includes(entry)) {
    fs.rmSync(path.join(out, entry), { recursive: true, force: true });
  }
}
for (const file of publicFiles) {
  fs.copyFileSync(path.join(root, file), path.join(out, file));
}
console.log(`Built ${publicFiles.length} launch assets into dist/.`);
