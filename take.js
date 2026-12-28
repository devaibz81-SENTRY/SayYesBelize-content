// One take: a single camera move past four phones. Scrolling drives it. Each phone swings in from the side, and its screen comes apart into layers as the camera lands.
(() => {
  const box = document.getElementById('take'); if (!box) return;
  const hold = box.querySelector('.hold'), world = box.querySelector('.world'), P = [...box.querySelectorAll('.p3')], S = [...box.querySelectorAll('.say')], D = [...box.querySelectorAll('.dots i')], N = P.length;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); let at = 0, want = 0, on = false, mx = 0, my = 0, tx = 0, ty = 0;
  // p stands still for a moment at each phone, then the camera moves on
  const rest = p => { const i = Math.floor(p), f = p - i; return i + ease((f - .24) / .52); };
  const draw = () => {
    const p = calm ? Math.round(at) : rest(at), small = innerWidth <= 900, gap = small ? 620 : Math.max(1500, innerWidth * 1.15), k = small ? Math.min(.86, (innerHeight * .62) / 700) : Math.min(1.02, innerHeight / 860), away = Math.abs(p - Math.round(p)) * 2;
    world.style.transform = `translate3d(${small ? 0 : innerWidth * .2}px,${small ? -innerHeight * .13 : 0}px,${-away * 420}px) scale(${k}) rotateX(${my * -5}deg) rotateY(${mx * 7}deg) translate3d(${-p * gap}px,0,0)`;
    P.forEach((e, i) => { const d = i - p, a = Math.abs(d), side = i % 2 ? 1 : -1, near = ease(1 - a * 1.7); e.style.visibility = a > .98 ? 'hidden' : '';
      e.style.transform = `translate3d(${i * gap}px,${Math.sin(d * 1.5) * 90}px,${-a * 260}px) rotateY(${(small ? 21 : 27) * side - d * (small ? 62 : 48)}deg) rotateX(${(small ? 7 : 9) - d * 12}deg) rotateZ(${-side * 2.5 + d * 9}deg)`; e.style.setProperty('--pop', (near * (small ? .62 : 1)).toFixed(3)); });
    S.forEach((e, i) => { const d = i - p, v = ease(1 - Math.abs(d) * 2.6); e.style.opacity = v; e.style.transform = `translateY(${d * 90}px)`; e.style.visibility = v ? '' : 'hidden'; }); D.forEach((e, i) => e.classList.toggle('on', i === Math.round(p)));
  };
  const tick = () => { at += (want - at) * (calm ? 1 : .14); mx += (tx - mx) * .08; my += (ty - my) * .08; draw(); if (on && (Math.abs(want - at) > .0005 || Math.abs(tx - mx) + Math.abs(ty - my) > .002)) requestAnimationFrame(tick); else busy = false; }; let busy = false;
  const go = () => { if (!busy) { busy = true; requestAnimationFrame(tick); } };
  const see = () => { const r = box.getBoundingClientRect(); want = Math.max(0, Math.min(N - 1, -r.top / (r.height - innerHeight) * (N - .001) - .12)); if (on) go(); };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { see(); go(); } }).observe(box);
  addEventListener('scroll', see, {passive: true}); addEventListener('resize', () => { see(); draw(); }); hold.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calm) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; go(); } });
  see(); at = want; draw();
})();
