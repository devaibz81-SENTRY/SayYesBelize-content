// Plays the demos: a finger that moves and taps, the scroll tour on the weddings page,
// and the big "New RSVP" moment. Visitors never have to click anything.
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 120) : ms));

// Where something sits on a phone's own 402 x 874 screen, however big the phone is drawn.
const onGlass = (glass, el) => { const a = glass.getBoundingClientRect(), b = el.getBoundingClientRect(), k = a.width / glass.offsetWidth || 1; return {x: (b.left - a.left + b.width / 2) / k, y: (b.top - a.top + b.height / 2) / k, k}; };

// A finger on a phone screen. tap(el) moves to it, presses, then really clicks it.
window.SYFinger = (glass, look = () => {}) => {
  const f = document.createElement('i'); f.className = 'finger'; f.setAttribute('aria-hidden', 'true'); glass.append(f);
  return {
    hide() { f.classList.remove('on', 'tap'); },
    async tap(find, live) {
      const el = typeof find === 'string' ? glass.querySelector(find) : find; if (!el || !live()) return;
      const sc = el.closest('.screen'); if (sc) { const p = onGlass(glass, el), a = onGlass(glass, sc), top = a.y - sc.clientHeight / 2; if (p.y > 560) sc.scrollTop += p.y - 480; else if (p.y < top + 10) sc.scrollTop -= top - p.y + 40; await wait(120); }
      const p = onGlass(glass, el); look(p);
      f.style.transform = `translate(${p.x}px,${p.y}px)`; f.classList.add('on'); await wait(700); if (!live()) return;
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

// Films play only while you can see them, and stay on a still picture for people who turn motion off.
window.SYFilm = v => { v.muted = true; if (calm) return; new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, {threshold: .15}).observe(v); };

// A burst of petals.
window.SYPetals = canvas => {
  const c = canvas.getContext('2d'); let P = [], on = false, last = 0;
  const tick = t => { const d = Math.min(.04, (t - last) / 1000 || .016); last = t; const w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight;
    P = P.filter(p => p.y < h + 40); for (const p of P) { p.vy += 620 * d; p.vx *= 1 - .9 * d; p.vy *= 1 - .75 * d; p.x += (p.vx + Math.sin(t / 260 + p.a) * 46) * d; p.y += p.vy * d; p.r += p.s * d; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, .35 + .65 * Math.abs(Math.sin(t / 240 + p.a))); c.fillStyle = p.c; c.beginPath(); c.moveTo(0, -p.z); c.bezierCurveTo(p.z, -p.z, p.z * .9, p.z * .6, 0, p.z); c.bezierCurveTo(-p.z * .9, p.z * .6, -p.z, -p.z, 0, -p.z); c.fill(); c.restore(); }
    if (P.length) requestAnimationFrame(tick); else on = false; };
  return (n, x = .5, y = .45) => { if (calm) return; const w = canvas.clientWidth, h = canvas.clientHeight; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 300 + Math.random() * 900; P.push({x: w * x, y: h * y, vx: Math.cos(a) * v * 1.15, vy: Math.sin(a) * v - 420, r: a, s: (Math.random() - .5) * 9, a: Math.random() * 6, z: 8 + Math.random() * 13, c: ['#fff', '#ffdcd8', '#ffb199', '#ffe9b8', '#b1305c'][i % 5]}); } if (!on) { on = true; last = 0; requestAnimationFrame(tick); } };
};

// ---- the tour: the words scroll, one real-size phone acts them out, and the camera leans in on each tap
window.SYTour = root => {
  const stick = root.querySelector('.stick'), cam = root.querySelector('.cam'), phone = cam.querySelector('.phone'), glass = cam.querySelector('.glass'), app = SYApp(root.querySelector('.appbox'), {quiet: true}), guest = root.querySelector('.as-guest'), home = root.querySelector('.as-home'), steps = [...root.querySelectorAll('.step')];
  const small = () => innerWidth <= 900;
  const fit = () => { const k = small() ? Math.min(.86, (innerWidth - 44) / 434) : Math.max(.56, Math.min(.92, (innerHeight - 112) / 906)); phone.style.setProperty('--k', k.toFixed(3)); };
  fit(); addEventListener('resize', fit);
  const lean = p => { if (calm) return; if (!p) { cam.style.transform = ''; return; }
    if (!small()) { cam.style.transform = `perspective(1500px) rotateY(${((p.x - 201) / 201 * 7).toFixed(1)}deg) rotateX(${(-(p.y - 437) / 437 * 5).toFixed(1)}deg)`; return; }
    const k = parseFloat(phone.style.getPropertyValue('--k')), z = 1.12, w = 434 * k, h = 906 * k, cap = root.querySelector('.step.on .cap'), see = stick.clientHeight - (cap ? cap.offsetHeight : 230) - 34, px = (p.x + 16) * k, py = (p.y + 16) * k;
    const clamp = (v, a, b) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), v));
    cam.style.transform = `translate(${clamp(w / 2 - z * px, w - z * w, 0)}px,${clamp(see * .5 - z * py, see - z * h, 0)}px) scale(${z})`; };
  const finger = SYFinger(glass, lean);
  cam.inert = true;
  const only = x => { guest.hidden = x !== 'guest'; home.hidden = x !== 'home'; glass.classList.toggle('lt', x === 'home'); };
  const NAMES = ['Mr. Gomez', 'Mrs. Gomez', 'Sofia', 'Leo'];
  let got = [];
  const paint = done => guest.innerHTML = done ? '<div class="done"><p class="scr">See you there!</p><p class="mid">4 of 4 coming. Your reply is in.</p></div>' : `<p class="scr">Will you join us?</p><p class="mid">The Gomez family, 4 seats</p>${NAMES.map((n, i) => `<div class="who"><span>${n}</span><button data-y="${i}" aria-pressed="${!!got[i]}">Yes</button><button class="n">No</button></div>`).join('')}<button class="send">Send our reply</button>`;
  guest.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.y) { got[b.dataset.y] = 1; paint(); } else paint(true); });
  const PLAY = {
    async guest(live) { got = []; paint(); only('guest'); await wait(600); for (const i of [0, 1, 2, 3]) await finger.tap(`[data-y="${i}"]`, live); await finger.tap('.as-guest .send', live); },
    async list(live) { only(); app.reset('guests'); await wait(900); if (!live()) return; app.reply(); await wait(1700); await finger.tap('[data-f="wait"]', live); },
    async whatsapp(live) { only(); app.reset('whatsapp'); await wait(500); await finger.tap('.pickp[data-wa-to="5"]', live); await wait(500); await finger.tap('[data-send]', live); },
    async seating(live) { only(); app.reset('seating'); await wait(500); for (const [a, b] of [['7-0', 1], ['8-0', 4], ['9-0', 2]]) { await finger.tap(`[data-pick="${a}"]`, live); await wait(200); await finger.tap(`[data-table="${b}"]`, live); await wait(600); } },
    async songs(live) { only(); app.reset('songs'); await wait(900); await finger.tap('[data-dj]', live); },
    async stats(live) { only(); app.reset('stats'); await wait(300); },
    async home(live) { app.reset('guests'); home.classList.remove('in'); only('home'); await wait(700); if (!live()) return; home.classList.add('in'); await wait(1300); await finger.tap('.as-home .ours i', live); if (live()) { only(); lean(); app.say('Notifications are on'); } }
  };
  let cur = '', run = 0;
  const pick = () => {
    const line = innerHeight * (small() ? .8 : .5); let best = null;
    for (const s of steps) { const r = s.getBoundingClientRect(); if (r.top <= line) best = s; } best ||= steps[0];
    const box = root.getBoundingClientRect(); if (box.top > innerHeight * .7 || box.bottom < 0) { if (cur) { cur = ''; run++; finger.hide(); lean(); } return; }
    if (best.dataset.step === cur) return; cur = best.dataset.step; for (const s of steps) s.classList.toggle('on', s === best);
    const id = ++run; finger.hide(); lean(); PLAY[cur](() => id === run).then(() => { if (id === run) { finger.hide(); if (!small()) lean(); } });
  };
  addEventListener('scroll', pick, {passive: true}); addEventListener('resize', pick); pick();
};

// ---- the RSVP moment: quiet, then the phone goes off
window.SYRing = root => {
  const pin = root.querySelector('.pin'), snd = root.querySelector('.snd'), num = root.querySelector('.num'), N = [14, 18, 19, 19, 21, 21], AT = [.1, .3, .44, .57, .7], burst = SYPetals(root.querySelector('canvas'));
  let s = -1, ctx = null, on = false;
  const chime = () => { if (!on || !ctx) return; const t = ctx.currentTime; for (const [f, d] of [[880, 0], [1174.7, .13], [1568, .26]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.28, t + d + .012); g.gain.exponentialRampToValueAtTime(.001, t + d + .55); o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + .6); } };
  const set = n => { if (n === s) return; const up = n > s; s = n; pin.dataset.s = n; num.textContent = N[n]; if (up && n && n < 5) { burst(n === 1 ? 110 : 34); chime(); try { navigator.vibrate && navigator.vibrate(n === 1 ? [220, 90, 220, 90, 320] : 160); } catch (e) {} } };
  const look = () => { const r = root.getBoundingClientRect(), len = r.height - innerHeight, p = Math.max(0, Math.min(1, -r.top / len)); set(AT.filter(a => p >= a).length); };
  addEventListener('scroll', look, {passive: true}); addEventListener('resize', look); look();
  snd.onclick = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) { return; } on = !on; snd.textContent = on ? 'Sound is on' : 'Turn the sound on'; snd.setAttribute('aria-pressed', on); chime(); };
};
}
