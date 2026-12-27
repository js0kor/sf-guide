// Bump this when you deploy changes so installed copies pick up the new version.
const VERSION = 'mt-guide-v6';
// Map tiles live in their own cache so they survive version bumps; capped to keep storage small.
const TILES = 'mt-tiles-v1';
const TILE_MAX = 800;
// Phrase recordings: also kept across versions. Bump the name if existing recordings are remade.
const VOICE = 'mt-voice-v1';
const CORE = [
  './', './index.html', './manifest.webmanifest', './fonts/dohyeon.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.allSettled(CORE.map(u =>
    fetch(u, { mode: u.startsWith('http') ? 'no-cors' : 'same-origin' }).then(res => c.put(u, res))
  ))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== TILES && k !== VOICE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.host === 'tile.openstreetmap.org' || url.host === 'server.arcgisonline.com') { e.respondWith(tile(req)); return; }
  if (url.origin === location.origin && /\/audio\/\w+\.m4a$/.test(url.pathname)) { e.respondWith(voice(req, url.href)); return; }
  const cacheable = url.origin === location.origin || /cdnjs\.cloudflare\.com/.test(url.host);
  if (!cacheable) return;
  // Pages: network first (fresh content). Everything else: cache first (fast, works offline).
  if (req.mode === 'navigate') {
    // no-cache: always ask the server (GitHub Pages sends max-age=600), so a deploy shows up on the next open.
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => { caches.open(VERSION).then(c => c.put('./index.html', res.clone())); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  })));
});

// Safari asks for audio in byte ranges and refuses a plain 200, so cut the range out of the saved file.
async function voice(req, href) {
  const c = await caches.open(VOICE);
  let res = await c.match(href);
  if (!res) { res = await fetch(href); if (!res.ok) return res; await c.put(href, res.clone()); }
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m) return res;
  const buf = await res.arrayBuffer(), from = +m[1], to = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${buf.byteLength}` } });
  return new Response(buf.slice(from, to + 1), { status: 206, headers: { 'Content-Type': 'audio/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': to - from + 1, 'Content-Range': `bytes ${from}-${to}/${buf.byteLength}` } });
}
async function saveVoices() {
  const names = await (await fetch('./audio/list.json', { cache: 'no-cache' })).json(), c = await caches.open(VOICE);
  const have = new Set((await c.keys()).map(r => r.url)), todo = names.map(n => new URL('./audio/' + n, location.href).href).filter(u => !have.has(u));
  const next = async () => { for (let u; (u = todo.pop());) { try { const r = await fetch(u); if (r.ok) await c.put(u, r); } catch (_) { return; } } };
  await Promise.all([next(), next(), next(), next()]);
}
self.addEventListener('message', e => { if (e.data === 'voice') e.waitUntil(saveVoices().catch(() => {})); });

// Tiles: cache first, so areas you've already looked at still show offline.
function tile(req) {
  return caches.open(TILES).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok) c.put(req, res.clone()).then(() => trim(c));
    return res;
  })));
}
function trim(c) {
  return c.keys().then(keys => keys.length > TILE_MAX && Promise.all(keys.slice(0, keys.length - TILE_MAX).map(k => c.delete(k))));
}
