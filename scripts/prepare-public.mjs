// Assemble a public, deployable folder ("public/") with only the visitor-facing site.
// Excludes admin.html, supabase/, docs/, _backups/ and tooling files.
// Used by GitHub Pages workflow and by any static host (Vercel, Netlify, Cloudflare Pages).

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const out = path.join(root, 'public');

const FILES = ['index.html', 'landing.html', 'app.html', 'app.css', 'app.js', 'web.html', 'base.css', 'style.css', 'manifest.webmanifest', 'sw.js'];
const DIRS = ['assets', 'vendor', 'data'];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const file of FILES) {
  const from = path.join(root, file);
  if (!fs.existsSync(from)) {
    console.warn('skip missing file:', file);
    continue;
  }
  fs.copyFileSync(from, path.join(out, file));
}

for (const dir of DIRS) {
  const from = path.join(root, dir);
  if (!fs.existsSync(from)) {
    console.warn('skip missing dir:', dir);
    continue;
  }
  fs.cpSync(from, path.join(out, dir), { recursive: true });
}

// The studio page is intentionally NOT published.
fs.writeFileSync(
  path.join(out, 'robots.txt'),
  'User-agent: *\nAllow: /\nDisallow: /admin.html\n',
  'utf8'
);

const size = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).reduce((acc, entry) => {
    const full = path.join(dir, entry.name);
    return acc + (entry.isDirectory() ? size(full) : fs.statSync(full).size);
  }, 0);

console.log(`public/ ready — ${(size(out) / 1024 / 1024).toFixed(2)} MB`);
