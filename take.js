// One take: a single camera move past four phones. Scrolling drives it. Each phone swings in from the side, and its screen comes apart into layers as the camera lands.
(() => {
  const box = document.getElementById('take'); if (!box) return;
  const hold = box.querySelector('.hold'), world = box.querySelector('.world'), P = [...box.querySelectorAll('.p3')], S = [...box.querySelectorAll('.say')], D = [...box.querySelectorAll('.dots i')], N = P.length;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); let at = 0, want = 0, on = false, mx = 0, my = 0, tx = 0, ty = 0;
  // Each phone gets one stretch of scroll: swing in at an angle, turn to face you, push in close on the details, then let go.
  const FOCUS = innerWidth <= 900 ? [ .22, .15, .19, .17 ] : [ .20, .06, .13, .10 ]; // how far down each screen the good part is, as a share of its height
  const draw = () => {
    const small = innerWidth <= 900, i0 = Math.max(0, Math.min(N - 1, Math.floor(at))), f = Math.max(0, Math.min(1, at - i0)), last = i0 === N - 1;
    const move = last ? 0 : ease((f - .74) / .26), p = i0 + move, inn = i0 ? 1 : ease(f / .14), face = calm ? 1 : ease((f - .06) / .24) * (1 - ease((f - .66) / .16)), close = calm ? 0 : ease((f - .20) / .28) * (1 - ease((f - .62) / .18));
    const gap = small ? 640 : Math.max(1500, innerWidth * 1.15), fit = small ? Math.min(.84, innerHeight * .60 / 700) : Math.min(1.0, innerHeight / 880), full = small ? innerWidth / 322 : Math.min(innerWidth * .50 / 340, 1.9), k = fit + (full - fit) * close;
    const x = small ? 0 : innerWidth * (.2 + .04 * close), y = (small ? -innerHeight * .13 * (1 - close) - innerHeight * .05 * close : 0) - FOCUS[i0] * 700 * k * close, away = Math.sin(move * Math.PI) * 420;
    world.style.transform = `translate3d(${x}px,${y}px,${-away}px) scale(${k}) rotateX(${my * -4 * (1 - close * .5)}deg) rotateY(${mx * 6 * (1 - close * .5)}deg) translate3d(${-p * gap}px,0,0)`;
    P.forEach((e, i) => { const d = i - p, a = Math.abs(d), side = i % 2 ? 1 : -1, here = i === i0 ? face : 0, w = 1 - here, near = i === i0 ? ease((f + (i ? .3 : 0)) / .3) * (1 - move) : i === i0 + 1 ? move : 0; e.style.visibility = a > .98 ? 'hidden' : '';
      const S0 = small ? 30 : 38; e.style.transform = `translate3d(${i * gap}px,${Math.sin(d * 1.5) * 90}px,${-a * 260}px) rotateY(${(S0 * side - d * 54) * w + (i || inn === 1 ? 0 : (1 - inn) * -40)}deg) rotateX(${(10 - d * 12) * w}deg) rotateZ(${(-side * 4 + d * 9) * w}deg)`; e.style.setProperty('--pop', (near * (1 - close * .45) * (small ? .62 : 1)).toFixed(3)); });
    hold.style.setProperty('--close', close.toFixed(3));
    S.forEach((e, i) => { const v = i === i0 ? 1 - ease((f - .72) / .14) : i === i0 + 1 ? ease((f - .88) / .12) : 0; e.style.opacity = v; e.style.transform = `translateY(${(i === i0 ? -(1 - v) : 1 - v) * 60}px)`; e.style.visibility = v ? '' : 'hidden'; }); D.forEach((e, i) => e.classList.toggle('on', i === Math.round(p)));
  };
  const tick = () => { at += (want - at) * (calm ? 1 : .14); mx += (tx - mx) * .08; my += (ty - my) * .08; draw(); if (on && (Math.abs(want - at) > .0005 || Math.abs(tx - mx) + Math.abs(ty - my) > .002)) requestAnimationFrame(tick); else busy = false; }; let busy = false;
  const go = () => { if (!busy) { busy = true; requestAnimationFrame(tick); } };
  const see = () => { const r = box.getBoundingClientRect(); want = Math.max(0, Math.min(N - .38, -r.top / (r.height - innerHeight) * (N - .38))); if (on) go(); };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { see(); go(); } }).observe(box);
  addEventListener('scroll', see, {passive: true}); addEventListener('resize', () => { see(); draw(); }); hold.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calm) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; go(); } });
  see(); at = want; draw();
})();
