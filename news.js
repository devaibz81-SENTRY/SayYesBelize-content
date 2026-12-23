// Deal and new product alerts: the "Turn on alerts" buttons, the newest deal at the top, and the hello inside the app.
{
const API = '/api/news?op=', can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, ios = /iPhone|iPad/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
let inApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || document.referrer.startsWith('android-app://');
try { if (/[?&]app=/.test(location.search)) sessionStorage.app = 1; inApp ||= sessionStorage.app === '1'; } catch (e) {}
document.documentElement.classList.toggle('in-app', inApp);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const post = async (op, x) => { const r = await fetch(API + op, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(x)}), o = await r.json().catch(() => ({})); if (!r.ok) throw new Error(o.error || 'That didn’t work. Try again.'); return o; };
const news = window.SYNews = {
  inApp, can, ios, post,
  async sub() { if (!can) return null; const r = await navigator.serviceWorker.getRegistration('/'); return r ? r.pushManager.getSubscription() : null; },
  async on() {
    if (await Notification.requestPermission() !== 'granted') throw new Error('Alerts are blocked. Allow notifications for this site in your phone’s settings.');
    const r = await navigator.serviceWorker.ready, {key} = await (await fetch(API + 'key')).json();
    let s = await r.pushManager.getSubscription(); s ||= await r.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: bytes(key)});
    await post('join', {sub: s.toJSON()}); return s;
  },
  async off() { const s = await news.sub(); if (s) { await post('leave', {endpoint: s.endpoint}).catch(() => {}); await s.unsubscribe(); } }
};
// every "Turn on alerts" button on the page
const B = [...document.querySelectorAll('[data-alerts]')], say = t => { for (const e of document.querySelectorAll('[data-alerts-say]')) e.textContent = t; };
const paint = async () => { const on = can && Notification.permission === 'granted' && await news.sub(); for (const b of B) { b.textContent = on ? 'Alerts are on' : 'Turn on alerts'; b.setAttribute('aria-pressed', !!on); } return on; };
for (const b of B) {
  if (!can) { if (ios) b.onclick = () => { location.href = '/app#iphone'; }; else b.hidden = true; continue; }
  b.onclick = async () => { b.disabled = true; say(''); try { if (await news.sub() && Notification.permission === 'granted') { await news.off(); say('Alerts are off. Turn them back on any time.'); } else { await news.on(); say('Done. You’ll hear about deals and new pieces first.'); } } catch (e) { say(e.message); } await paint(); b.disabled = false; };
}
if (can) paint();
// the newest deal, at the top of the home page
const spot = document.getElementById('latest');
if (spot) fetch(API + 'list').then(r => r.ok ? r.json() : null).then(o => {
  const x = o && o.items && o.items[0]; if (!x || Date.now() - Date.parse(x.at) > 45 * 864e5) return;
  spot.href = x.url; spot.querySelector('b').textContent = {deal: 'Deal', new: 'New', news: 'News'}[x.kind] || 'News'; spot.querySelector('span').textContent = x.title + (x.body ? '. ' + x.body : ''); spot.hidden = false;
}).catch(() => {});
// first time inside the app: ask once, in plain words
let asked = 1; try { asked = localStorage.askedAlerts; } catch (e) {}
if (inApp && can && Notification.permission === 'default' && !asked) {
  const d = document.createElement('div'); d.className = 'hello'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Turn on alerts');
  d.innerHTML = '<img src="/img/app-192.png" alt="" width="64" height="64"><h2>Hear about deals first?</h2><p>We’ll only send new pieces and deals. No spam, and you can turn it off any time.</p><div class="row"><button class="btn pink">Turn on alerts</button><button class="btn line">Not now</button></div>';
  document.body.append(d); const [y, n] = d.querySelectorAll('button'), done = () => { try { localStorage.askedAlerts = 1; } catch (e) {} d.remove(); };
  y.onclick = async () => { y.disabled = true; try { await news.on(); y.textContent = 'You’re in'; setTimeout(done, 900); } catch (e) { d.querySelector('p').textContent = e.message; y.remove(); n.textContent = 'OK'; n.onclick = done; } paint(); }; n.onclick = done;
}
}
