// Shows deal and new product alerts, and a plain page when there's no signal.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(m.title || 'Say Yes Belize', {body: m.body || '', icon: '/img/app-192.png', badge: '/img/app-badge.png', tag: m.tag || 'news', data: {url: typeof m.url === 'string' && m.url.startsWith('/') && !m.url.startsWith('//') ? m.url : '/'}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL(e.notification.data.url, location.origin).href;
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(async L => { for (const c of L) if ('navigate' in c) try { await c.focus(); await c.navigate(url); return; } catch (x) {} return self.clients.openWindow(url); }));
});
const OFF = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>No signal</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#2a1333;color:#fff;font:18px/1.5 system-ui;padding:24px"><h1 style="margin:0 0 8px">No signal</h1><p style="margin:0 0 20px">Say Yes Belize needs the internet. Try again when you’re back online.</p><button onclick="location.reload()" style="justify-self:center;border:0;border-radius:99px;padding:14px 26px;font:inherit;background:#ff6a9b;color:#24122b">Try again</button>';
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => new Response(OFF, {headers: {'content-type': 'text/html; charset=utf-8'}}))); });
