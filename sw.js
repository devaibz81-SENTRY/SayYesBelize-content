// Shows deal and new product alerts, and a plain page when there's no signal.
const BOX = 'sayyes-v4';
const KEEP = ['/', '/weddings', '/packages.html', '/aluminum', '/app', '/track', '/wood', '/sy.css', '/home.css', '/app.css', '/satin.css', '/velvet.css', '/season.js', '/site.js', '/news.js', '/from.js', '/guide.js', '/heart.js', '/card.js', '/cards-page.js', '/take.js', '/app.js', '/engine.js', '/fonts.js',
  ...['mark.png', 'velvet.webp', 'card-front.webp', 'card-heart.webp', 'wood-kim.webp', 'wood-tag.webp', 'wood-santa.webp', 'wood-hearth.webp', 'val-box2.webp', 'val-game.webp', 'film-boho.webp', 'look-boho.webp', 'look-coast.webp', 'look-noir.webp', 'real-shells.webp', 'real-photo.webp', 'sunset-tall.webp', 'ceremony.webp', 'reception.webp', 'rings.jpg', 'seal.png', 'app-192.png'].map(f => '/img/' + f),
  'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(c => Promise.all(KEEP.map(u => c.add(u).catch(() => {}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('sayyes-') && k !== BOX).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(m.title || 'Say Yes Belize', {body: m.body || '', icon: '/img/app-192.png', badge: '/img/app-badge.png', tag: m.tag || 'news', data: {url: typeof m.url === 'string' && m.url.startsWith('/') && !m.url.startsWith('//') ? m.url : '/'}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL(e.notification.data.url, location.origin).href;
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(async L => { for (const c of L) if ('navigate' in c) try { await c.focus(); await c.navigate(url); return; } catch (x) {} return self.clients.openWindow(url); }));
});
const OFF = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>No signal</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#2a1333;color:#fff;font:18px/1.5 system-ui;padding:24px"><h1 style="margin:0 0 8px">No signal</h1><p style="margin:0 0 20px">This page isn’t saved on your phone yet. Try again when you’re back online.</p><button onclick="location.reload()" style="justify-self:center;border:0;border-radius:99px;padding:14px 26px;font:inherit;background:#ff6a9b;color:#24122b">Try again</button>';
// The internet first, so prices and pages stay fresh. With no signal, the copy on the phone.
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), ours = u.origin === location.origin;
  if (q.method !== 'GET' || q.headers.has('range') || ours && u.pathname.startsWith('/api/') || !ours && !/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)$/.test(u.hostname)) return;
  e.respondWith((async () => {
    const c = await caches.open(BOX), page = q.mode === 'navigate';
    try {
      const r = await fetch(q); if (r.ok || r.type === 'opaque') c.put(page ? u.origin + u.pathname : q, r.clone()).catch(() => {}); return r;
    } catch (x) {
      const hit = await c.match(q, {ignoreSearch: ours}); if (hit) return hit;
      if (page) return new Response(OFF, {headers: {'content-type': 'text/html; charset=utf-8'}});
      throw x;
    }
  })());
});
