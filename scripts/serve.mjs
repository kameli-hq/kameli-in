#!/usr/bin/env bun
import path from "node:path";

const root = path.resolve(import.meta.dir, "..");
const port = Number(process.env.PORT || 4321);
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

Bun.serve({
  port,
  hostname: "127.0.0.1",
  async fetch(req) {
    const url = new URL(req.url);
    let rel = decodeURIComponent(url.pathname);
    if (rel === "/") rel = "/index.html";
    const filePath = path.join(root, rel);
    if (!filePath.startsWith(root)) return new Response("Forbidden", { status: 403 });
    const file = Bun.file(filePath);
    if (await file.exists()) {
      return new Response(file, { headers: { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" } });
    }
    const notFound = Bun.file(path.join(root, "404.html"));
    return new Response(notFound, { status: 404, headers: { "Content-Type": MIME[".html"] } });
  },
});

console.log(`Kameli preview: http://127.0.0.1:${port}/`);
