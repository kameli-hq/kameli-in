import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "kameli-in",
    compatibilityDate: "2026-12-17",
    workersDev: false,
    previewUrls: false,
    domains: ["kameli.in", "www.kameli.in"],
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
  },
});
