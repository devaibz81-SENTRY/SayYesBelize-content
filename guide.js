// Plays the demos: a finger that moves and taps, the scroll tour on the weddings page,
// and the big "New RSVP" moment. Visitors never have to click anything.
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 120) : ms));

// A finger inside a stage. tap(el) moves to it, presses, then really clicks it.
window.SYFinger = stage => {
  const f = document.createElement('i'); f.className = 'finger'; f.setAttribute('aria-hidden', 'true'); stage.append(f);
  const place = el => { const a = stage.getBoundingClientRect(), b = el.getBoundingClientRect(); f.style.transform = `translate(${b.left - a.left + b.width / 2}px,${b.top - a.top + b.height / 2}px)`; };
  return {
    hide() { f.classList.remove('on', 'tap'); },
    async tap(find, live) {
      const el = typeof find === 'string' ? stage.querySelector(find) : find; if (!el || !live()) return;
      const sc = el.closest('.screen'); if (sc) { const a = sc.getBoundingClientRect(), b = el.getBoundingClientRect(); if (b.bottom > a.bottom - 20) sc.scrollTop += b.bottom - a.bottom + 60; else if (b.top < a.top) sc.scrollTop -= a.top - b.top + 20; await wait(120); }
      place(el); f.classList.add('on'); await wait(700); if (!live()) return;
      f.classList.add('tap'); await wait(170); if (live()) el.click(); await wait(330); f.classList.remove('tap');
    }
  };
};

// Runs a script while the element is on screen, and starts over each time it comes back.
window.SYPlay = (el, script, {loop = false, share = .35} = {}) => {
  let run = 0;
  const go = async id => { do { await script(() => id === run); await wait(400); } while (loop && !calm && id === run); };
  new IntersectionObserver(es => { for (const e of es) { run++; if (e.isIntersecting) go(run); } }, {threshold: share}).observe(el);
  return {stop() { run++; }};
};

// ---- the tour: text steps scroll, one phone acts them out
window.SYTour = root => {
  const stage = root.querySelector('.stagebox'), app = SYApp(root.querySelector('.appbox'), {quiet: true}), finger = SYFinger(stage), guest = root.querySelector('.as-guest'), home = root.querySelector('.as-home'), steps = [...root.querySelectorAll('.step')];
  stage.inert = true;
  const only = x => { guest.hidden = x !== 'guest'; home.hidden = x !== 'home'; };
  const NAMES = ['Mr. Gomez', 'Mrs. Gomez', 'Sofia', 'Leo'];
  let got = [];
  const paint = done => guest.innerHTML = done ? '<p class="scr">See you there!</p><p class="mid">4 of 4 coming. Your reply is in.</p>' : `<p class="scr">Will you join us?</p>${NAMES.map((n, i) => `<div class="who"><span>${n}</span><button data-y="${i}" aria-pressed="${!!got[i]}">${got[i] ? 'Yes' : 'Yes?'}</button></div>`).join('')}<button class="send">Send reply</button>`;
  guest.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.y) { got[b.dataset.y] = 1; paint(); } else paint(true); });
  const PLAY = {
    async guest(live) { got = []; paint(); only('guest'); await wait(500); for (const i of [0, 1, 2, 3]) await finger.tap(`[data-y="${i}"]`, live); await finger.tap('.as-guest .send', live); },
    async list(live) { only(); app.reset('guests'); await wait(900); if (!live()) return; app.reply(); await wait(1700); await finger.tap('[data-f="wait"]', live); },
    async whatsapp(live) { only(); app.reset('whatsapp'); await wait(500); await finger.tap('.pickp[data-wa-to="5"]', live); await wait(500); await finger.tap('[data-send]', live); },
    async seating(live) { only(); app.reset('seating'); await wait(500); for (const [a, b] of [['7-0', 1], ['8-0', 4], ['9-0', 2]]) { await finger.tap(`[data-pick="${a}"]`, live); await wait(200); await finger.tap(`[data-table="${b}"]`, live); await wait(600); } },
    async songs(live) { only(); app.reset('songs'); await wait(900); await finger.tap('[data-dj]', live); },
    async stats(live) { only(); app.reset('stats'); await wait(300); },
    async home(live) { app.reset('guests'); home.classList.remove('in'); only('home'); await wait(700); if (!live()) return; home.classList.add('in'); await wait(1300); await finger.tap('.as-home .ours i', live); if (live()) { only(); app.say('Notifications are on'); } }
  };
  let cur = '', run = 0;
  const pick = () => {
    const small = innerWidth <= 900, line = innerHeight * (small ? .74 : .5); let best = steps[0], d = 1e9;
    for (const s of steps) { const r = s.getBoundingClientRect(), x = Math.abs((r.top + r.bottom) / 2 - line); if (x < d) { d = x; best = s; } }
    const box = root.getBoundingClientRect(); if (box.top > innerHeight * .8 || box.bottom < 0) { if (cur) { cur = ''; run++; finger.hide(); } return; }
    if (best.dataset.step === cur) return; cur = best.dataset.step; for (const s of steps) s.classList.toggle('on', s === best);
    const id = ++run; finger.hide(); PLAY[cur](() => id === run).then(() => id === run && finger.hide());
  };
  addEventListener('scroll', pick, {passive: true}); addEventListener('resize', pick); pick();
};

// ---- the RSVP moment: quiet, then the phone goes off
window.SYRing = root => {
  const pin = root.querySelector('.pin'), snd = root.querySelector('.snd'), num = root.querySelector('.num'), total = root.querySelectorAll('.big').length, N = [14, 18, 19, 19, 21];
  let s = -1, ctx = null, on = false;
  const chime = () => { if (!on || !ctx) return; const t = ctx.currentTime; for (const [f, d] of [[880, 0], [1174.7, .13], [1568, .26]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.28, t + d + .012); g.gain.exponentialRampToValueAtTime(.001, t + d + .55); o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + .6); } };
  const set = n => { if (n === s) return; const up = n > s; s = n; pin.dataset.s = n; num.textContent = N[n]; if (up && n) { chime(); try { navigator.vibrate && navigator.vibrate(n === 1 ? [220, 90, 220, 90, 320] : 160); } catch (e) {} } };
  const look = () => { const r = root.getBoundingClientRect(), len = r.height - innerHeight, p = Math.max(0, Math.min(1, -r.top / len)); set(p < .14 ? 0 : p < .42 ? 1 : p < .6 ? 2 : p < .77 ? 3 : 4); };
  addEventListener('scroll', look, {passive: true}); addEventListener('resize', look); look();
  snd.onclick = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) { return; } on = !on; snd.textContent = on ? 'Sound is on' : 'Turn the sound on'; snd.setAttribute('aria-pressed', on); chime(); };
};
}
