#!/usr/bin/env bun
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dir, "..");
const out = path.join(root, "dist");
const publicFiles = [
  "index.html",
  "zest.html",
  "robots.txt",
  "sitemap.xml",
  "og-image.png",
  "404.html",
  "public/fonts/v1/ClashGrotesk-Regular.woff2",
  "public/fonts/v1/ClashGrotesk-Bold.woff2",
  "public/fonts/v1/Epilogue-latin-variable.woff2",
  "public/fonts/v1/Mayonice-Regular.woff2",
];

fs.mkdirSync(out, { recursive: true });
const expectedTopLevel = new Set(publicFiles.filter((f) => !f.includes("/")));
for (const entry of fs.readdirSync(out)) {
  if (!expectedTopLevel.has(entry)) {
    fs.rmSync(path.join(out, entry), { recursive: true, force: true });
  }
}
for (const file of publicFiles) {
  const destination = path.join(out, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(root, file), destination);
}
console.log(`Built ${publicFiles.length} launch assets into dist/.`);
