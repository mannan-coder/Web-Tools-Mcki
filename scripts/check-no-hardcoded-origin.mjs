#!/usr/bin/env node
/**
 * Guard against copying the production origin or role email outside the
 * single source of truth (`site.json`). README and docs are allowed to mention
 * the public site for SEO; runtime code and configuration are not.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const skipDirs = new Set(['.git', 'node_modules', 'dist', '.astro', '.wrangler', 'tmp', 'release-report']);
const skipFiles = new Set(['site.json', 'site.schema.json', 'package-lock.json']);
const allowedDocs = (relativePath) =>
  relativePath.startsWith('docs/') ||
  relativePath.startsWith('README') ||
  relativePath.endsWith('.md');
const allowedFile = (relativePath) =>
  skipFiles.has(relativePath) ||
  allowedDocs(relativePath) ||
  /(^|\/)site\.config\.[^.]+$/.test(relativePath) ||
  /\.test\.[^.]+$/.test(relativePath);
const pattern = /(?:codetk\.com|hello@wordtk\.com|hello@codetk\.com|https?:\/\/tools\.wordtk\.com)/i;

const walk = (dir, out = []) => {
  for (const entry of readdirSync(dir)) {
    if (skipDirs.has(entry)) continue;
    const full = join(dir, entry);
    const info = statSync(full);
    if (info.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
};

const failures = [];
for (const full of walk(root)) {
  const rel = relative(root, full).split(sep).join('/');
  if (allowedFile(rel) || rel === 'scripts/check-no-hardcoded-origin.mjs' || /(?:\.bak|\.log|\.(?:backup|pre-astro7)\.json)$/.test(rel) || /^(?:audit-results\/|npm-audit-|final-check-report)/.test(rel)) continue;
  if (/\.(png|ico|jpg|jpeg|webp|gif|wasm|dat|tflite|otf|ttf|woff|woff2|zip)$/i.test(rel)) continue;
  let text;
  try {
    text = readFileSync(full, 'utf8');
  } catch {
    continue;
  }
  const lines = text.split('\n');
  for (let index = 0; index < lines.length; index += 1) {
    if (pattern.test(lines[index])) failures.push(`${rel}:${index + 1}: ${lines[index].trim().slice(0, 120)}`);
  }
}

if (failures.length > 0) {
  console.error('check-no-hardcoded-origin failed: move production origins/role emails to docs or site.json.');
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log('check-no-hardcoded-origin: ok');
