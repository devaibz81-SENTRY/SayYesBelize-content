// Woodworking moments for the shop: the laser cutting a piece out of a plank, boxes joining up, sawdust, and the roll of veneer between tabs.
// The shop's own code calls FX at three points (see look.mjs). Nothing here changes an order. With reduced motion turned on, none of it runs.
window.FX = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, el = i => document.getElementById(i), X = {busy: false}, ease = t => 1 - (1 - t) ** 3, back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  // ---- sparks and sawdust, drawn over the page
  const cv = document.createElement('canvas'); cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true'); const g = cv.getContext('2d'); let bits = [], run = false, was = 0, k = 1;
  const fit = () => { k = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = innerHeight * k; };
  const step = t => { const d = Math.min(3, (t - was) / 16.7 || 1); was = t; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); bits = bits.filter(b => (b.a += d) < b.n);
    for (const b of bits) { b.x += b.u * d; b.y += b.v * d; b.v += b.g * d; b.u *= .985 ** d; const q = b.a / b.n; if (b.hot) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = q < .25 ? '#fff3d0' : q < .6 ? '#ffb04a' : '#e2561a'; g.globalAlpha = 1 - q; g.lineWidth = b.s; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.u * 2.4, b.y - b.v * 2.4); g.stroke(); } else { g.globalCompositeOperation = 'source-over'; g.fillStyle = b.c; g.globalAlpha = (1 - q) * .95; g.save(); g.translate(b.x, b.y); g.rotate(b.r + b.a * b.w); if (b.curl) { g.strokeStyle = b.c; g.lineWidth = 1.7; g.beginPath(); for (let i = 0; i <= 14; i++) { const z = i / 14 * 7, m = b.s * (.25 + i / 14); g.lineTo(Math.cos(z) * m, Math.sin(z) * m * .8); } g.stroke(); } else g.fillRect(-b.s, -b.s * .35, b.s * 2, b.s * .7); g.restore(); } }
    g.globalAlpha = 1; run = bits.length > 0; if (run) requestAnimationFrame(step); else g.clearRect(0, 0, innerWidth, innerHeight); };
  const add = L => { if (calm || document.hidden) return; bits.push(...L); if (bits.length > 420) bits.splice(0, bits.length - 420); if (!run) { run = true; was = performance.now(); requestAnimationFrame(step); } };
  const R = (a, b) => a + Math.random() * (b - a), DUST = ['#f3dcb3', '#e2bd86', '#c99a5e', '#a8743c'];
  const sparks = (x, y, n, s = 1) => add(Array.from({length: n}, () => ({x, y, u: R(-3.4, 3.4) * s, v: R(-5, 1) * s, g: .22, a: 0, n: R(14, 34), s: R(.9, 2.1), hot: 1})));
  const dust = (x, y, n, s = 1) => add(Array.from({length: n}, (_, i) => ({x: x + R(-6, 6), y: y + R(-4, 4), u: R(-2.6, 2.6) * s, v: R(-4.6, -.6) * s, g: .2, a: 0, n: R(26, 52), s: i % 6 ? R(1.1, 2.7) : R(4, 7), curl: i % 6 === 0, c: DUST[i % 4], r: R(0, 6), w: R(-.2, .2)})));

  // ---- the 3D piece. first it's cut out of a plank, or its parts slide together
  let A, job = null, skip = null, wall = null, v = null, warm = null;
  const loops = P => union(...P.filter(p => !p.flat && !p.rot && !p.off).map(p => move(p.body, p.at[0], p.at[1])));
  function strip(L, w) { // a flat ribbon along closed lines, with how far along each point is
    const pos = [], far = [], ix = []; let d = 0; const all = L.reduce((s, r) => s + r.reduce((q, p, i) => q + Math.hypot(r[(i + 1) % r.length][0] - p[0], r[(i + 1) % r.length][1] - p[1]), 0), 0);
    for (const r of L) { const n = r.length, o = pos.length / 3; for (let i = 0; i <= n; i++) { const a = r[(i + n - 1) % n], b = r[i % n], c = r[(i + 1) % n]; let x = c[0] - a[0], y = c[1] - a[1]; const h = Math.hypot(x, y) || 1; x /= h; y /= h; pos.push(b[0] - y * w, b[1] + x * w, 0, b[0] + y * w, b[1] - x * w, 0); far.push(d / all, d / all); if (i < n) { d += Math.hypot(c[0] - b[0], c[1] - b[1]); const k = o + i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); q.setIndex(ix); return {m: new THREE.Mesh(q, new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false})), far, all}; }
  const dense = r => { const o = []; r.forEach((p, i) => { const q = r[(i + 1) % r.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.4)); for (let k = 0; k < n; k++) o.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }); return o; };
  X.next = () => { skip = false; };
  X.init = a => { A = a; if (!A.R) return; v = new THREE.Vector3(); warm = new THREE.DirectionalLight(0xff6a1f, .55); warm.position.set(140, -60, -20); A.burn.color.set(0x1f0d05); A.burn.roughness = 1; A.scene.traverse(o => { if (o.isHemisphereLight) { o.intensity = .56; o.color.set(0xfff0dc); o.groundColor.set(0x5a3319); } else if (o.isDirectionalLight && o !== warm) { o.intensity = .8; o.color.set(0xffe9cd); o.position.set(-90, 120, 130); } }); A.scene.add(warm); wall = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShadowMaterial({opacity: .5})); wall.position.z = -26; wall.receiveShadow = true; A.scene.add(wall); };
  // called each time the piece is rebuilt. fancy is set when something was picked, not while typing
  X.built = (fancy, all, box, off) => {
    const L = A.G.children.filter(c => c.isGroup); job = null; X.busy = false; if (!fancy || calm || skip !== false) return; skip = true;
    const solo = all.filter(p => !p.hang).length === 0 && all.length === 1;
    if (solo) {
      const o = move(loops(all), -off[0], -off[1]), b = bounds(o), m = 7, rect = [[b[0] - m, b[1] - m], [b[2] + m, b[1] - m], [b[2] + m, b[3] + m], [b[0] - m, b[3] + m]], hole = union(o), plank = new THREE.Mesh(new THREE.ExtrudeGeometry(A.shapes(bool(2, [rect], hole)), {depth: TH, bevelEnabled: false}), [A.wood, A.edge]); plank.castShadow = plank.receiveShadow = true;
      const S = strip(o.map(dense), .55); S.m.position.z = TH + .25; const extra = L.flatMap(q => q.children.filter(c => /Torus|Tube/.test(c.geometry && c.geometry.type))); extra.forEach(c => { c.visible = false; }); A.G.add(plank, S.m); job = {k: 'cut', t0: 0, plank, S, extra, n: 780 + Math.min(420, S.all * .5), tip: [0, 0]};
    } else {
      const c = [0, 0, 0]; const it = L.map((q, i) => { const w = new THREE.Box3().setFromObject(q).getCenter(new THREE.Vector3()); return {q, i, w, p: q.position.clone()}; }); it.forEach(e => { c[0] += e.w.x / it.length; c[1] += e.w.y / it.length; c[2] += e.w.z / it.length; });
      it.forEach((e, i) => { const x = e.w.x - c[0], y = e.w.y - c[1], z = e.w.z - c[2], h = Math.hypot(x, y, z) || 1; e.d = new THREE.Vector3(x / h * 15 + x * .25, y / h * 9 + y * .12, z / h * 16 + 8 + i * 2); e.s = i / it.length * .5; }); job = {k: 'join', t0: 0, it, n: 1100};
    } X.busy = true; };
  const COLD = [.16, .06, .02], hue = a => a < 0 ? null : a < .08 ? [1, .97, .86] : a < .3 ? [1, .97 - (a - .08) * 1.9, .86 - (a - .08) * 3.3] : [1 - (a - .3) * 1.2, .55 - (a - .3) * .7, .13 - (a - .3) * .16];
  const toPage = (x, y, z) => { v.set(x, y, z).applyMatrix4(A.G.matrixWorld).project(A.cam); const b = A.st.getBoundingClientRect(); return [b.left + (v.x + 1) / 2 * b.width, b.top + (1 - v.y) / 2 * b.height]; };
  X.frame = t => {
    if (!job) return; if (!job.t0) job.t0 = t; const e = t - job.t0, p = e / job.n;
    if (job.k === 'cut') {
      const {S, plank} = job, f = S.far, C = S.m.geometry.attributes.color, P = S.m.geometry.attributes.position, q = lim(p) * lim(p) * (3 - 2 * lim(p)); let tip = 0;
      for (let i = 0; i < f.length; i++) { const a = q - f[i], c = hue(a * 2.2) || [0, 0, 0]; C.setXYZ(i, Math.max(c[0], COLD[0]), Math.max(c[1], COLD[1]), Math.max(c[2], COLD[2])); if (a >= 0 && f[i] >= f[tip]) tip = i; } C.needsUpdate = true;
      S.m.geometry.setDrawRange(0, Math.max(0, Math.floor(tip / 2) * 6));
      if (p < 1) { const [x, y] = toPage(P.getX(tip), P.getY(tip), TH); sparks(x, y, 3); }
      else { const u = (e - job.n) / 620; if (!job.cut) { job.cut = 1; X.busy = false; const b = A.st.getBoundingClientRect(); dust(b.left + b.width / 2, b.top + b.height * .55, 26, 1.5); } S.m.material.opacity = 1 - lim(u * 1.6); plank.position.set(0, -260 * u * u, -10 * lim(u * 3)); plank.rotation.set(-1.1 * u * u, 0, .22 * u * u); job.extra.forEach(c => { c.visible = u > .25; }); if (u >= 1) { for (const m of [plank, S.m]) { m.geometry.dispose(); A.G.remove(m); } job = null; } }
    } else {
      let hit = 0; for (const o of job.it) { const u = lim((p - o.s) / .5), w = 1 - back(u); o.q.position.copy(o.p).addScaledVector(o.d, w); if (u >= .72 && !o.hit) { o.hit = 1; hit = o; } } if (hit) { const [x, y] = toPage(hit.w.x, hit.w.y, hit.w.z); dust(x, y, 9, .9); }
      if (p > .8) X.busy = false; if (p >= 1) { job.it.forEach(o => o.q.position.copy(o.p)); job = null; }
    } };

  // ---- the page itself
  let tab = '', rolling = null;
  X.tab = k => { const B = el('body'); if (calm || !tab || tab === k) { tab = k; return; } tab = k; if (rolling) rolling(); const r = document.createElement('div'), P = el('panel'), b = B.getBoundingClientRect(), q = P.getBoundingClientRect(); r.className = 'roll'; r.style.top = b.top - q.top + 'px'; r.style.bottom = q.bottom - b.bottom + 'px'; P.append(r);
    const w = b.width, o = {duration: Math.min(520, 330 + w * .18), easing: 'cubic-bezier(.45,.05,.35,1)'}, a = r.animate([{transform: 'translateX(-30px) scaleX(1.15)'}, {transform: `translateX(${w + 30}px) scaleX(.6)`}], o), c = B.animate([{clipPath: 'inset(0 100% 0 0)'}, {clipPath: 'inset(0 0% 0 0)'}], o); rolling = () => { a.cancel(); c.cancel(); r.remove(); rolling = null; }; a.onfinish = rolling; };
  const start = () => {
    document.body.append(cv); fit(); addEventListener('resize', fit);
    const doors = el('doors'); let been = calm; try { been = been || sessionStorage.getItem('wood-open') === '1'; sessionStorage.setItem('wood-open', '1'); } catch (e) {}
    if (doors) { if (been) doors.remove(); else { requestAnimationFrame(() => requestAnimationFrame(() => { doors.classList.add('go'); const t0 = performance.now(), run = () => { const p = (performance.now() - t0) / 740; if (p >= 1) return; const q = p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2; sparks(q * innerWidth, innerHeight / 2, 5, 1.3); requestAnimationFrame(run); }; run(); setTimeout(() => { doors.classList.add('open'); dust(innerWidth / 2, innerHeight / 2, 34, 2.2); }, 760); setTimeout(() => doors.remove(), 1700); })); } }
    addEventListener('click', e => { const b = e.target.closest && e.target.closest('#body button,#lucky,#undo,#flip,.act button,.pickr'); if (b && e.clientX) dust(e.clientX, e.clientY, b.closest('.g') ? 13 : 7);
      const G = b && b.closest('[data-g]'); if (G) { const n = el('body').querySelector(`[data-g="${G.dataset.g}"] [aria-pressed=true]`); if (n) n.classList.add('lit'); } });
    const T = el('toast'), C = el('cart'), D = el('din'); new MutationObserver(() => { if (T.hidden) return; const b = T.getBoundingClientRect(); setTimeout(() => sparks(b.left + 90, b.top + 30, 26, 1.2), 140); C.classList.remove('knock'); void C.offsetWidth; C.classList.add('knock'); }).observe(T, {attributes: true, attributeFilter: ['hidden']});
    let code = ''; new MutationObserver(() => { const n = el('tn'); if (n && n.textContent !== code) { code = n.textContent; n.classList.add('hotmark'); const b = n.getBoundingClientRect(); setTimeout(() => sparks(b.left + b.width / 2, b.top + b.height / 2, 40, 1.4), 420); } }).observe(D, {childList: true}); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
  return X;
})();
