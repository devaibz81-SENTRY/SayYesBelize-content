// Links sent to wedding businesses end in ?from=their-name. The one they pass on to couples also has &c=1.
// This remembers it on that phone for 30 days and tells the counter which pages were opened, once per visit.
(() => {
  if (self !== top) return;
  const q = new URLSearchParams(location.search), f = q.get('from'); let s = null;
  try { if (localStorage.syMine) return; s = JSON.parse(localStorage.syFrom || 'null'); } catch (e) {}
  if (s && Date.now() - s.t > 30 * 864e5) s = null;
  if (f && /^[a-z0-9-]{2,40}$/.test(f)) { s = {f, c: q.has('c'), t: Date.now()}; try { localStorage.syFrom = JSON.stringify(s); } catch (e) {} }
  if (!s) return;
  window.SYFrom = s;
  const page = location.pathname.replace(/(\.html|\/)$/, '').replace(/^\/index$/, '');
  const w = page === '/hi' ? (q.get('a') === 'no' ? 'no' : 'yes') : {'': 'home', '/invite': 'invite', '/weddings': 'weddings', '/cards': 'cards', '/start': 'start'}[page]; if (!w) return;
  const go = () => {
    const once = 'syTap' + s.f + w; try { if (sessionStorage[once]) return; sessionStorage[once] = 1; } catch (e) {}
    const body = JSON.stringify({from: s.f, w, mail: !s.c}); if (!navigator.sendBeacon?.('/api/news?op=tap', new Blob([body], {type: 'application/json'}))) fetch('/api/news?op=tap', {method: 'POST', body, headers: {'content-type': 'application/json'}, keepalive: true}).catch(() => {});
  };
  // only count a page someone is really looking at, not one a mail scanner opened in the background
  // a couple a business sent us keeps that business's name when they open WhatsApp from the wedding page
  if (s.c && w === 'weddings') { const mark = () => { for (const a of document.querySelectorAll('a[href^="https://wa.me/5016308373"]')) a.href = '/wa/yes?b=' + s.f; }; mark(); addEventListener('load', () => setTimeout(mark, 300)); }
  let t; const wait = () => { clearTimeout(t); if (document.visibilityState === 'visible') t = setTimeout(go, 1200); };
  document.addEventListener('visibilitychange', wait); wait();
})();
