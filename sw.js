/*
 * Bouquet - Service worker (Ã§evrimdÄ±ÅŸÄ± Ã§alÄ±ÅŸma)
 * Uygulama dosyalarÄ± kurulumda Ã¶nbelleÄŸe alÄ±nÄ±r; aÃ§Ä±lÄ±ÅŸta Ã¶nbellekten gelir,
 * arka planda gÃ¼ncellenir (stale-while-revalidate).
 * Yeni sÃ¼rÃ¼m yayÄ±nlarken VERSION'Ä± artÄ±r, eski Ã¶nbellek silinir.
 */
const VERSION = 'bouquet-v32';
const CORE = [
  './', './index.html', './manifest.json', './css/style.css',
  './js/data/nature.js', './js/data/characters.js', './js/data/photos.js', './js/data/lines.js', './js/data/photo-texts.js', './js/data/social.js', './js/books.js', './js/app.js',
  './icons/icon.svg'
];
const IMG_CACHE = 'bouquet-img';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== IMG_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Karakter fotoÄŸraflarÄ±: Ã¶nce Ã¶nbellek
  if (url.origin === location.origin && url.pathname.includes('/characters/')) {
    e.respondWith(caches.open(IMG_CACHE).then(async cache => {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    }));
    return;
  }

  // SayfanÄ±n kendisi: Ã¶nce aÄŸ, aÄŸ yoksa Ã¶nbellek
  if (req.mode === 'navigate' && url.origin === location.origin) {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); }
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }

  // Uygulama dosyalarÄ± ve Google Fonts: Ã¶nbellekten ver, arka planda gÃ¼ncelle
  if (url.origin === location.origin || url.host.endsWith('googleapis.com') || url.host.endsWith('gstatic.com')) {
    e.respondWith(caches.open(VERSION).then(async cache => {
      const hit = await cache.match(req, { ignoreSearch: true });
      const net = fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
        return res;
      }).catch(() => hit);
      return hit || net;
    }));
  }
});
