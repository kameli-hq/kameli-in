#!/usr/bin/env bun
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dir, "..");
const skipDirs = new Set([".git", "node_modules", ".cloudflare", ".worktrees", "coverage", "dist"]);
const skipFiles = new Set(["og-image.png", "favicon.ico"]);
const rules = [
  { name: "openai-key", re: /\bsk-(?:live|test|proj)?[-_A-Za-z0-9]{20,}\b/ },
  { name: "anthropic-key", re: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/ },
  { name: "github-token", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "google-api-key", re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: "private-key-block", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: "assigned-secret", re: /(?:api[_-]?key|secret|password|client[_-]?secret|access[_-]?token)\s*[:=]\s*["'][A-Za-z0-9_./+=-]{24,}["']/i },
];

const findings = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") && !["cloudflare.config.ts", ".assetsignore", ".gitignore"].includes(entry.name) && entry.isFile()) {
      // still scan dotfiles below; only skip dot dirs
    }
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full);
    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) continue;
      walk(full);
      continue;
    }
    if (!entry.isFile() || skipFiles.has(entry.name)) continue;
    if (!/\.(html|css|js|mjs|ts|json|md|txt|xml|yml|yaml|toml|env|config)$/i.test(entry.name) && !entry.name.startsWith(".")) continue;
    const text = fs.readFileSync(full, "utf8");
    for (const rule of rules) {
      if (rule.re.test(text)) findings.push({ file: rel, rule: rule.name });
    }
  }
}
walk(root);

if (findings.length) {
  console.error(`Secret scan failed: ${findings.length} finding(s). Values are never echoed.`);
  for (const f of findings) console.error(`- ${f.file}: ${f.rule}`);
  process.exit(1);
}
console.log("Secret scan: clean (0 findings).");
