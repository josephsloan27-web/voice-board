// Builds native/www from the offline web app in the repo root.
// Run from native/: `node build-www.mjs` (then `npx cap sync`).
// Same app as the website, minus the offline helper (service worker),
// plus native.js, which fills web-view gaps (speech on Android, saving files).
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const out = join(here, 'www');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const copy = ['favicon.ico', 'icon.svg', 'icon-120.png', 'icon-152.png', 'icon-167.png', 'icon-180.png', 'icon-192.png',
  'icon-256.png', 'icon-384.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png',
  'font-400.woff2', 'font-700.woff2', 'manifest.json', 'privacy.html', 'accessibility.html', 'terms.html', 'licenses.html'];
for (const f of copy) copyFileSync(join(root, f), join(out, f));
copyFileSync(join(here, 'native.js'), join(out, 'native.js'));

let html = readFileSync(join(root, 'index.html'), 'utf8');
// 1. drop the service worker registration (apps ship all files inside, so it is not needed)
const swReg = 'if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});';
if (!html.includes(swReg)) throw new Error('service worker line not found: update build-www.mjs');
html = html.replace(swReg, '');
// 2. load native.js before the app script
const first = html.indexOf('<script>');
if (first < 0) throw new Error('app script not found');
html = html.slice(0, first) + '<script src="native.js"></script>\n' + html.slice(first);
// 3. recompute the script hashes in the Content-Security-Policy
const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
html = html.replace(/script-src 'self'[^;]*;/, `script-src 'self' ${hashes.join(' ')};`);
if (!html.includes(hashes[0])) throw new Error('CSP not updated');
// 4. no install-to-home-screen manifest inside an installed app
html = html.replace('<link rel="manifest" href="manifest.json">\n', '');
writeFileSync(join(out, 'index.html'), html);

// policy pages: plain back link works in-app; nothing else to change
for (const f of ['privacy.html', 'accessibility.html', 'terms.html', 'licenses.html']) {
  if (!existsSync(join(out, f))) throw new Error('missing ' + f);
}
console.log('www built:', hashes.length, 'inline scripts hashed');
