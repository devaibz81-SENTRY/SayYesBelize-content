// What's on at which time of year. The site changes by itself on these dates, on Belize time. Change a date here and that's all.
// To look ahead: open any page with ?see=valentines (and ?see=today to go back).
window.SEASON = (() => {
  const bz = s => Date.parse(s + '-06:00');
  const XMAS = ['orn', 'fire'];                                             // Christmas things: ornaments and the stocking fireplace
  const XMAS_END = bz('2026-12-24T00:00:00');                               // they come down here. Move this date to bring them back next Christmas
  const LOVE = [bz('2026-12-25T00:00:00'), bz('2027-02-15T00:00:00')];      // Valentine's look, 25 December to 14 February
  const PAUSED = ['tunnel', 'frame', 'initials'];                           // Valentine's gifts that take too many layers of wood. Take a name out to sell it again
  let see = ''; try { see = new URLSearchParams(location.search).get('see') || sessionStorage.see || ''; if (see === 'valentines') sessionStorage.see = see; else { see = ''; sessionStorage.removeItem('see'); } } catch (e) {}
  const now = () => see ? LOVE[0] + 9 * 864e5 : Date.now(), love = () => now() >= LOVE[0] && now() < LOVE[1], gone = k => XMAS.includes(k) && now() >= XMAS_END;
  const left = t => { const m = Math.max(0, Math.ceil((t - now()) / 6e4)), h = Math.floor(m / 60); return h >= 48 ? Math.ceil(h / 24) + ' days left' : h ? h + 'h ' + m % 60 + 'm left' : m + ' min left'; };
  const limit = k => k === 'orn' && !gone('orn') ? 'Last day, ' + left(XMAS_END) : k === 'val' && love() ? (LOVE[1] - now() > 7 * 864e5 ? 'Until 14 February' : 'Ends 14 February, ' + left(LOVE[1])) : '';
  const S = {
    love, gone, limit, off: s => PAUSED.includes(s), get first() { return love() ? 'val' : gone('orn') ? 'tag' : 'orn'; },
    note: k => { const t = limit(k); return t ? `<small style="color:var(--hot);font-weight:700">${t}</small>` : ''; },
    order: (a, b) => love() ? (b[0] === 'val') - (a[0] === 'val') : 0,
    apply() {
      const c = document.documentElement.classList; c.toggle('love', love()); c.toggle('no-xmas', gone('orn'));
      for (const e of document.querySelectorAll('[data-lim]')) { const t = limit(e.dataset.lim); if (e.textContent !== t) e.textContent = t; e.hidden = !t; }
      for (const e of document.querySelectorAll('[data-love]')) { e.dataset.usual ??= e.textContent; const t = love() ? e.dataset.love : e.dataset.usual; if (e.textContent !== t) e.textContent = t; }
    }
  };
  S.apply();
  const ready = () => { S.apply(); setInterval(S.apply, 15000); if (see) { const d = document.createElement('p'); d.style.cssText = 'position:fixed;z-index:99;left:50%;bottom:86px;transform:translateX(-50%);margin:0;background:#24122b;color:#fff;border-radius:99px;padding:9px 18px;font:500 15px/1.2 Jost,system-ui,sans-serif;box-shadow:0 10px 30px #0006;white-space:nowrap'; d.innerHTML = 'Preview of the Valentine’s look. <a href="?see=today" style="color:#ff9db9">Back to today</a>'; document.body.append(d); } };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', ready) : ready();
  return S;
})();
