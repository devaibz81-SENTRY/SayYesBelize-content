// The aluminum card, drawn the way the laser marks it: white here = engraved silver, everything else stays black.
// All sizes are in millimetres (86 x 54). Photos become dots 0.1 mm wide, the same dots the laser burns.
// SYCard.look(canvas, S, face, s) paints the finished card; SYCard.file(S, face) gives the black-on-white engraving file.
window.SYCard = (() => {
  const W = 86, H = 54, R = 3.2, DOT = 10;
  const FACE = {script: ['Script', '"Allura",cursive', 400, 1.3], classic: ['Classic', '"Cormorant Garamond",Georgia,serif', 600, 1.02], show: ['Bold', '"Yeseva One",Georgia,serif', 400, .84], clean: ['Clean', '"Jost",system-ui,sans-serif', 600, .84]};
  const CLEAN = '"Jost",system-ui,sans-serif', make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rnd = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // ---- words
  const font = (g, size, fam, wt, it) => { g.font = `${it ? 'italic ' : ''}${wt} ${size}px ${fam}`; };
  function fit(g, t, max, room, fam, wt) { let z = max; font(g, z, fam, wt); const w = g.measureText(t).width; if (w > room) z = max * room / w; return z; }
  // words that sit on a drawing get a little clear space around them
  const clear = (g, t, x, y) => { if (!g.halo) return; g.save(); g.globalCompositeOperation = 'destination-out'; g.lineJoin = 'round'; g.lineWidth = g.halo; g.strokeText(t, x, y); g.restore(); };
  // a line of text no wider than room; returns its size
  function line(g, t, x, y, max, room, {fam = CLEAN, wt = 500, al = 'left', sp = 0, k = 1} = {}) { if (!t) return 0; const o = 'letterSpacing' in g; if (o) g.letterSpacing = sp + 'px'; const z = fit(g, t, max * k, room, fam, wt); font(g, z, fam, wt); g.textAlign = al; g.textBaseline = 'alphabetic'; clear(g, t, x, y); g.fillText(t, x, y); if (o) g.letterSpacing = '0px'; return z; }
  const name = (g, S, t, x, y, max, room, o = {}) => { const f = FACE[S.f] || FACE.script; return line(g, t, x, y, max, room, {fam: f[1], wt: f[2], k: f[3], ...o}); };
  // names on one line, or on two when that reads better
  function names(g, S, x, y, max, room, al = 'left') { const f = FACE[S.f] || FACE.script, t = S.a, one = fit(g, t, max * f[3], room, f[1], f[2]), cut = t.includes(' & ') ? t.split(' & ').map((v, i) => i ? '& ' + v : v) : t.split(/ (?=[^ ]*$)/);
    if (cut.length < 2 || one > max * f[3] * .72) { name(g, S, t, x, y, max, room, {al}); return y; }
    const z = Math.min(...cut.map(c => fit(g, c, max * f[3], room, f[1], f[2]))); font(g, z, f[1], f[2]); g.textAlign = al; const gap = z * (S.f === 'script' ? .92 : 1.02); for (const [t, v] of [[cut[0], y - gap], [cut[1], y]]) clear(g, t, x, v); g.fillText(cut[0], x, y - gap); g.fillText(cut[1], x, y); return y; }
  const small = (g, t, x, y, room, o = {}) => line(g, (t || '').toUpperCase(), x, y, o.z || 2.15, room, {sp: .5, wt: 500, ...o});
  const rule = (g, x, y, w, t = .16) => g.fillRect(x, y, w, t);

  // ---- photos
  const memo = new Map();
  function tones(S, w, h, fade, key) {
    const ph = S.photo; if (!ph) return null; const id = [ph.id, w, h, key, S.px, S.py, S.pz, S.pl, S.logo].join(); if (memo.has(id)) return memo.get(id); if (memo.size > 9) memo.clear();
    const gw = Math.round(w * DOT), gh = Math.round(h * DOT), c = make(gw, gh), g = c.getContext('2d', {willReadFrequently: true}), k = Math.max(gw / ph.w, gh / ph.h) * (S.logo ? Math.min(gw / ph.w, gh / ph.h) / Math.max(gw / ph.w, gh / ph.h) * .86 : 1) * S.pz, dw = ph.w * k, dh = ph.h * k;
    g.fillStyle = S.logo ? ph.paper || '#fff' : '#000'; g.fillRect(0, 0, gw, gh); g.imageSmoothingQuality = 'high'; g.drawImage(ph.img, (gw - dw) / 2 + S.px * Math.max(gw * .5, Math.abs(dw - gw) / 2), (gh - dh) / 2 + S.py * Math.max(gh * .5, Math.abs(dh - gh) / 2), dw, dh);
    const d = g.getImageData(0, 0, gw, gh).data, n = gw * gh, v = new Float32Array(n), hist = new Uint32Array(256); for (let i = 0; i < n; i++) { const y = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]; v[i] = y; hist[y | 0]++; }
    const at = q => { let s = 0; for (let i = 0; i < 256; i++) { s += hist[i]; if (s >= n * q) return i; } return 255; }, lo = at(.015), hi = Math.max(lo + 24, at(.985));
    if (S.logo) { const flip = v[2] + v[gw - 3] + v[n - 3] + v[n - gw + 2] > 510; for (let i = 0; i < n; i++) { let t = (v[i] - lo) / (hi - lo); if (flip) t = 1 - t; v[i] = t > .5 - S.pl * .3 ? 1 : 0; } }
    else { // a little sharpening, so faces keep their edges once they're dots
      const b = new Float32Array(n), r = 3; for (let y = 0; y < gh; y++) { let a = 0; for (let x = -r; x <= r; x++) a += v[y * gw + Math.min(gw - 1, Math.max(0, x))]; for (let x = 0; x < gw; x++) { b[y * gw + x] = a / (2 * r + 1); a += v[y * gw + Math.min(gw - 1, x + r + 1)] - v[y * gw + Math.max(0, x - r)]; } }
      const gam = Math.pow(2, -S.pl * 1.1) * 1.18; for (let i = 0; i < n; i++) { const t = (v[i] + (v[i] - b[i]) * .9 - lo) / (hi - lo); v[i] = Math.pow(Math.min(1, Math.max(0, t)), gam) * .97; } }
    if (fade) for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) v[y * gw + x] *= fade((x + .5) / DOT, (y + .5) / DOT);
    const out = {v, gw, gh}; memo.set(id, out); return out;
  }
  const dots = new WeakMap();
  function photo(g, S, x, y, w, h, fade, key, fine) {
    const T = tones(S, w, h, fade, key); if (!T) return; const {gw, gh} = T; let c = fine && dots.get(T);
    if (!c) { c = make(gw, gh); const q = c.getContext('2d'), im = q.createImageData(gw, gh), o = im.data;
      if (fine && !S.logo) { const v = Float32Array.from(T.v), J = [[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2], [-2, 2, 1], [-1, 2, 2], [0, 2, 4], [1, 2, 2], [2, 2, 1]]; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const p = j * gw + i, t = v[p], b = t > .5 ? 1 : 0, e = (t - b) / 42; o[p * 4] = o[p * 4 + 1] = o[p * 4 + 2] = 255; o[p * 4 + 3] = b * 255; if (e) for (const [dx, dy, m] of J) { const a = i + dx, f = j + dy; if (a >= 0 && a < gw && f < gh) v[f * gw + a] += e * m; } } }
      else for (let p = 0; p < gw * gh; p++) { o[p * 4] = o[p * 4 + 1] = o[p * 4 + 2] = 255; o[p * 4 + 3] = T.v[p] * 255; }
      q.putImageData(im, 0, 0); if (fine) dots.set(T, c); }
    const z = Math.round(g.getTransform().a / DOT); g.save();
    if (fine && !S.logo && z > 2) { // close up, the dots are round
      const e = make(gw * z, gh * z), q = e.getContext('2d'), m = make(z * 8, z * 8), k = m.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, gw * z, gh * z); k.fillStyle = '#fff'; k.scale(z, z); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { k.beginPath(); k.arc(i + .5, j + .5, .56, 0, 7); k.fill(); } q.globalCompositeOperation = 'destination-in'; q.fillStyle = q.createPattern(m, 'repeat'); q.fillRect(0, 0, e.width, e.height); g.drawImage(e, x, y, w, h); e.width = 0;
    } else { g.imageSmoothingEnabled = !fine; g.drawImage(c, x, y, w, h); } g.restore();
  }
  const ease = (t, a, b) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };

  // ---- drawings
  function leaf(g, x, y, a, l, w) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .4, -w, l, 0); g.quadraticCurveTo(l * .4, w * .72, 0, 0); g.fill(); g.restore(); }
  function frond(g, x, y, a, len, bend, n = 26) { g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = .22; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .5, -bend, len, bend * .35); g.stroke();
    for (let i = 1; i <= n; i++) { const t = i / n, px = 2 * (1 - t) * t * len * .5 + t * t * len, py = -2 * (1 - t) * t * bend + t * t * bend * .35, dir = Math.atan2(-2 * (1 - t) * bend + 2 * t * (bend * .35 + bend), len), l = len * .4 * Math.pow(Math.sin(Math.PI * (.1 + t * .84)), .8) + .8; leaf(g, px, py, dir - .95 + t * .45, l, .5); leaf(g, px, py, dir + .95 - t * .45, l * .94, .5); }
    g.restore(); }
  function hibiscus(g, x, y, r, turn = 0) { g.save(); g.translate(x, y); g.rotate(turn); g.lineJoin = 'round'; const q = rnd(11), wipe = () => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); };
    for (let p = 0; p < 5; p++) { g.save(); g.rotate(p * Math.PI * .4); const E = t => { const a = (t - .5) * 1.62, k = r * (.66 + .36 * Math.pow(Math.sin(Math.PI * t), .55)) * (1 + .028 * Math.sin(t * 21 + p * 2) + .014 * Math.sin(t * 47)); return [Math.cos(a) * k, Math.sin(a) * k]; };
      const s0 = E(0), s1 = E(1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .2, -r * .1, r * .3, -r * .42, ...s0); for (let i = 1; i <= 60; i++) g.lineTo(...E(i / 60)); g.bezierCurveTo(r * .3, r * .42, r * .2, r * .1, 0, 0); wipe(); g.lineWidth = .3; g.stroke();
      for (let v = 0; v < 13; v++) { const t = .06 + v / 12 * .88, e = E(t), k = .72 + .2 * q(), m = [e[0] * .52, e[1] * .36]; g.lineWidth = v === 6 ? .2 : .11; g.beginPath(); g.moveTo(r * .1, (t - .5) * r * .1); g.quadraticCurveTo(...m, e[0] * k, e[1] * k); g.stroke(); if (v % 2) { g.beginPath(); g.moveTo(e[0] * .6, e[1] * .54); g.lineTo(e[0] * .84, e[1] * .84 + (t - .5) * r * .12); g.stroke(); } }
      g.restore(); }
    g.beginPath(); for (let k = 0; k < 90; k++) { const a = q() * 6.283, d = r * .3 * Math.sqrt(q()); g.moveTo(Math.cos(a) * d + .1, Math.sin(a) * d); g.arc(Math.cos(a) * d, Math.sin(a) * d, .1, 0, 7); } g.fill();
    g.rotate(2.75 - turn); g.lineWidth = r * .1; g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .35, -r * .16, r * .8, -r * .02); g.stroke(); g.restore(); g.lineWidth = r * .035; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .35, -r * .16, r * .8, -r * .02); g.stroke();
    for (let k = 0; k < 34; k++) { const t = .42 + .58 * q(), px = r * .8 * t, py = -r * .15 * Math.sin(Math.PI * t) * .9, a = q() * 6.283, d = r * (.05 + .05 * q()); g.lineWidth = .09; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d); g.stroke(); g.beginPath(); g.arc(px + Math.cos(a) * d, py + Math.sin(a) * d, .2, 0, 7); g.fill(); } g.restore(); }
  // a broad leaf with veins, drawn in line
  function broad(g, x, y, a, l, w) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .25, -w, l * .7, -w * .9, l, 0); g.bezierCurveTo(l * .7, w * .8, l * .25, w * .9, 0, 0); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); g.lineWidth = .26; g.stroke(); g.lineWidth = .15; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -w * .1, l * .97, 0); g.stroke(); g.lineWidth = .1; for (let i = 1; i < 8; i++) { const t = i / 8.500, h = w * .74 * Math.sin(Math.PI * (t * .86 + .1)); for (const m of [-1, 1]) { g.beginPath(); g.moveTo(l * t, -w * .1 * Math.sin(Math.PI * t)); g.quadraticCurveTo(l * (t + .08), m * h * .5, l * (t + .13), m * h * .92); g.stroke(); } } g.restore(); }
  function laurel(g, x, y, r, n = 13, open = .5) { for (const m of [-1, 1]) { g.lineWidth = .22; g.beginPath(); g.arc(x, y, r, Math.PI / 2 + m * .12, Math.PI / 2 + m * (Math.PI - open), m < 0); g.stroke(); for (let i = 0; i < n; i++) { const a = Math.PI / 2 + m * (.2 + i / n * (Math.PI - open - .15)), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, l = r * .25 * (1 - i / n * .35); leaf(g, px, py, a + m * 1.05, l, l * .26); leaf(g, px, py, a + m * 2.2, l * .9, l * .24); } } }
  const HEART = new Path2D('M0 9C-13 0-11-10-5-10-2-10 0-7.500 0-5.500 0-7.500 2-10 5-10 11-10 13 0 0 9Z');
  function heart(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.fill(HEART); g.restore(); }
  function paw(g, x, y, k, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.beginPath(); g.ellipse(0, 2.2, 3.1, 2.5, 0, 0, 7); g.fill(); for (const [px, py, r] of [[-3.6, -.6, .4], [-1.35, -2.7, .1], [1.35, -2.7, -.1], [3.6, -.6, -.4]]) { g.beginPath(); g.ellipse(px, py, 1.05, 1.55, r, 0, 7); g.fill(); } g.restore(); }
  function sunset(g, y0, x0 = 57) { const r = rnd(5); g.save(); g.beginPath(); g.rect(0, 0, W, y0); g.clip(); for (let y = y0 - 15.500; y < y0; y += .62) { const t = (y0 - y) / 15.500, hw = 15.500 * Math.sqrt(Math.max(0, 1 - t * t)); g.fillRect(x0 - hw, y, hw * 2, .16 + (1 - t) * .3); } g.lineWidth = .14; for (let i = 0; i < 25; i++) { const a = Math.PI + i / 24 * Math.PI; g.beginPath(); g.moveTo(x0 + Math.cos(a) * 17.500, y0 + Math.sin(a) * 17.500); g.lineTo(x0 + Math.cos(a) * (i % 2 ? 21 : 25), y0 + Math.sin(a) * (i % 2 ? 21 : 25)); g.stroke(); } g.restore();
    rule(g, 0, y0, W, .2); for (let y = y0 + 1; y < H; y += .95 + (y - y0) * .04) { let x = -3 * r(); const near = (y - y0) / (H - y0); while (x < W) { const l = (1.500 + 7 * r()) * (.6 + near), c = x + l / 2, lit = Math.abs(c - x0) < 9 + near * 10; if (r() < (lit ? .92 : .42)) g.fillRect(x, y, l, lit ? .26 : .12); x += l + .6 + 2.6 * r(); } } }
  function pier(g, y0) { g.save(); g.fillStyle = '#fff'; g.globalCompositeOperation = 'destination-out'; g.fillRect(66, y0 + 1.2, 20, 1.6); g.globalCompositeOperation = 'source-over'; g.fillRect(66, y0 + 1.5, 20, .9); g.fillRect(66, y0 - .7, 20, .22); for (let x = 67; x < 86; x += 4.500) { g.fillRect(x, y0 - 1.2, .6, 7 + (x - 66) * .2); } g.restore(); }
  // the stepped fret you see carved at Xunantunich
  function fret(g, y, u, up) { g.save(); g.translate(0, y); g.scale(1, up); const n = Math.ceil(W / (u * 9)) + 1; for (let k = 0; k < n; k++) { const x = k * u * 9 - u * 2; for (let i = 0; i < 4; i++) g.fillRect(x + i * u, (3 - i) * u, u * (8 - i * 2) * .5, u); g.lineWidth = u * .62; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(x + u * 4.6, u * 3.7); g.lineTo(x + u * 8.4, u * 3.7); g.lineTo(x + u * 8.4, u * .3); g.lineTo(x + u * 5.4, u * .3); g.lineTo(x + u * 5.4, u * 2.4); g.lineTo(x + u * 7.1, u * 2.4); g.lineTo(x + u * 7.1, u * 1.4); g.stroke(); } g.fillRect(-2, u * 4.6, W + 4, .22); g.restore(); }
  function code(g, url, cx, cy, h) { const q = heartQR(url), P = [...q.svg.matchAll(/ d="([^"]+)"/g)].map(m => m[1]), t = /translate\(0 ([-\d.e]+)\) rotate\(45\) translate\(([-\d.e]+)/.exec(q.svg), k = h / q.h; g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(0, +t[1]); g.rotate(Math.PI / 4); g.translate(+t[2], +t[2]); g.fill(new Path2D(P[0])); g.globalCompositeOperation = 'destination-out'; g.fill(new Path2D(P[1])); g.restore(); return q.w * k; }
  const initials = t => { const L = t.split(/\s*&\s*|\s+/).map(x => (x.match(/\p{L}/u) || [''])[0].toUpperCase()).filter(Boolean); return [L[0] || '', L[1] || '']; };

  const blank = (g, S, x, y, k) => S.kind === 'pet' ? paw(g, x, y, k * 1.5) : heart(g, x, y, k * .5);

  // ---- the designs. ph: takes a photo. for: which kinds of card offer it, best first.
  const D = {
    fade: {n: 'Photo fade', ph: 1, draw(g, S, o) { if (S.photo) photo(g, S, 27, 0, 59, H, (x, y) => ease(x, 0, 27), 'fade', o.fine); else blank(g, S, 63, 27, 3); g.halo = 2; names(g, S, 6, 36, 10.500, 31); g.halo = 0; rule(g, 6.2, 40, 9); g.halo = 1.4; small(g, S.b, 6.2, 45, 33); g.halo = 0; }},
    full: {n: 'Full photo', ph: 1, draw(g, S, o) { if (!S.photo) blank(g, S, W / 2, 19, 3); photo(g, S, 0, 0, W, H, (x, y) => (1 - ease(y, 25, 41)) * (.55 + .45 * ease(Math.min(x, W - x), 0, 9)) * (.6 + .4 * ease(y, 0, 7)), 'full', o.fine); g.halo = 1.6; name(g, S, S.a, W / 2, 45.500, 9.500, 74, {al: 'center'}); g.halo = 0; small(g, S.b, W / 2, 50, 70, {al: 'center', z: 1.9}); }},
    oval: {n: 'Portrait', ph: 1, draw(g, S, o) { g.save(); g.beginPath(); g.ellipse(23, 27, 15, 19, 0, 0, 7); g.clip(); if (S.photo) photo(g, S, 8, 8, 30, 38, null, 'oval', o.fine); else blank(g, S, 23, 27, 2.2); g.restore(); g.lineWidth = .3; g.beginPath(); g.ellipse(23, 27, 16.400, 20.400, 0, 0, 7); g.stroke(); g.lineWidth = .12; g.beginPath(); g.ellipse(23, 27, 17.300, 21.300, 0, 0, 7); g.stroke(); names(g, S, 46, 29, 9, 35); rule(g, 46.200, 33, 9); small(g, S.b, 46.200, 38, 34); }},
    palm: {n: 'Palms', draw(g, S) { frond(g, -5, 3, .3, 36, 7); frond(g, -5, -1, -.02, 31, 6); frond(g, -4, 12, .86, 27, 5, 20); frond(g, 91, 51, Math.PI + .3, 36, 7); frond(g, 91, 55, Math.PI - .02, 31, 6); frond(g, 90, 42, Math.PI + .86, 27, 5, 20); g.halo = 3; name(g, S, S.a, W / 2, 29.500, 9.500, 50, {al: 'center'}); g.halo = 2; small(g, S.b, W / 2, 35.500, 42, {al: 'center'}); g.halo = 0; }},
    bloom: {n: 'Hibiscus', draw(g, S) { broad(g, 58, 33, 2.55, 15, 4.2); broad(g, 66, 40, 1.95, 13, 3.8); broad(g, 82, 36, .7, 12, 4); hibiscus(g, 69, 20, 19, .2); hibiscus(g, 80, 48, 10, .9); names(g, S, 6, 32, 10.500, 38); rule(g, 6.2, 36, 9); small(g, S.b, 6.2, 41, 40); }},
    sea: {n: 'Sunset', draw(g, S) { sunset(g, 37, 61); pier(g, 37); g.halo = 1.8; names(g, S, 6, 22, 9.500, 33); small(g, S.b, 6.2, 28, 32); g.halo = 0; }},
    letters: {n: 'Initials', draw(g, S) { const [a, b] = initials(S.a), f = '"Bodoni Moda","Bodoni 72",Didot,serif'; laurel(g, W / 2, 22.500, 16.500, 15, .75); font(g, 19, f, 500); g.textAlign = 'center'; g.fillText(a, W / 2 - (b ? 7 : 0), 29); if (b) { g.fillText(b, W / 2 + 7.500, 29); font(g, 8, '"Allura",cursive', 400); g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 1.6; g.strokeText('&', W / 2, 26); g.restore(); g.fillText('&', W / 2, 26); } small(g, S.a, W / 2, 46, 74, {al: 'center', z: 2.7}); small(g, S.b, W / 2, 50.300, 70, {al: 'center', z: 1.75}); }},
    thread: {n: 'One line', draw(g, S) { g.lineWidth = .42; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-1, 25); g.bezierCurveTo(12, 21, 20, 31, 32, 29); g.bezierCurveTo(40, 27.500, 43, 35, 45, 33); g.bezierCurveTo(37, 27, 29, 18, 33, 11); g.bezierCurveTo(37, 5, 43, 9, 43, 15); g.bezierCurveTo(44, 8, 51, 5, 54, 11); g.bezierCurveTo(57, 19, 49, 28, 42, 33); g.bezierCurveTo(52, 28, 60, 31, 68, 27); g.bezierCurveTo(75, 23.500, 80, 27, 87, 24); g.stroke(); name(g, S, S.a, W / 2, 44, 9.500, 74, {al: 'center'}); small(g, S.b, W / 2, 49.500, 70, {al: 'center'}); }},
    wreath: {n: 'Laurel', draw(g, S) { laurel(g, 20, 27, 14.500, 14, .6); heart(g, 20, 27, .42); names(g, S, 41, 28, 9.500, 40); rule(g, 41.200, 32, 9); small(g, S.b, 41.200, 37, 39); }},
    paws: {n: 'Paw prints', draw(g, S) { [[8, 47, .85, .9], [18, 40, .95, 1.1], [30, 45, 1.05, .9], [41, 36, 1.150, 1.05], [55, 40, 1.300, .85], [67, 27, 1.450, .95], [79, 32, 1.600, .8]].forEach(([x, y, k, a]) => paw(g, x, y, k * .8, a)); names(g, S, 6, 19, 12, 58); small(g, S.b, 6.2, 26, 48); }},
    clean: {n: 'Clean', biz: 1, draw(g, S) { name(g, S, S.a, 6, 17, 8.500, 72); line(g, S.b, 6.2, 23, 3, 70, {wt: 400}); if (S.c || S.d) rule(g, 6.2, 40.500, 73.600, .14); line(g, S.c, 6.2, 47, 2.9, 36); line(g, S.d, 79.800, 47, 2.9, 36, {al: 'right'}); }},
    block: {n: 'Block', biz: 1, ph: 2, draw(g, S, o) { if (S.photo && S.logo) photo(g, S, 4, 10, 26, 34, null, 'logo', o.fine); else { g.fillRect(0, 0, 32, H); const [a, b] = initials(S.a); g.save(); g.globalCompositeOperation = 'destination-out'; name(g, {...S, f: S.f === 'script' ? 'show' : S.f}, a + b, 16, 33, 19, 25, {al: 'center'}); g.restore(); } names(g, S, 38, 21, 7, 43); line(g, S.b, 38.200, 27, 2.8, 42, {wt: 400}); if (S.c || S.d) rule(g, 38.200, 37, 7, .3); line(g, S.c, 38.200, 43, 2.7, 42); line(g, S.d, 38.200, 47.300, 2.7, 42); }},
    fret: {n: 'Stone fret', biz: 1, draw(g, S) { fret(g, 2.6, 1.150, 1); fret(g, H - 2.6, 1.150, -1); name(g, S, S.a, W / 2, 26.500, 8.500, 72, {al: 'center'}); small(g, S.b, W / 2, 31.500, 66, {al: 'center', z: 2}); line(g, [S.c, S.d].filter(Boolean).join('     '), W / 2, 39.500, 2.7, 74, {al: 'center'}); }},
    heart: {n: 'Heart in front', qr: 1, draw(g, S) { const w = code(g, S.url, 61, 27.500, 40); names(g, S, 6, 29, 10, 80 - w - 6); rule(g, 6.2, 33, 8); small(g, S.b, 6.2, 38, 80 - w - 7); }}
  };
  // o: what the heart opens to begin with. say: the words beside the heart until they write their own.
  const KINDS = {
    valentine: {n: 'Valentine’s', o: 'link', say: 'Scan me', a: 'Maria & Jose', b: 'Be mine, always', f: 'script', d: ['thread', 'fade', 'full', 'bloom', 'heart'], pic: 'rings', back: 'I’d pick you again. Every time.'},
    couple: {n: 'Anniversary', o: 'link', say: 'Scan for our story', a: 'Ana & Marco', b: 'Ten years, 12 June 2027', f: 'script', d: ['fade', 'full', 'thread', 'sea', 'bloom', 'letters', 'heart'], pic: 'rings', back: 'Same pier, same sunset, same you.'},
    wedding: {n: 'Wedding', o: 'invite', say: 'Scan the heart for your invitation', a: 'Ana & Marco', b: '12 June 2027, Placencia', f: 'script', d: ['palm', 'letters', 'bloom', 'fade', 'sea', 'full', 'heart'], pic: 'ceremony', back: 'Scan the heart for your invitation'},
    business: {n: 'Business', o: 'chat', say: 'Scan to message us', a: 'Reef & Rye', b: 'Café and bakery', c: '501 600 0000', d2: 'Burns Avenue, San Ignacio', f: 'show', d: ['clean', 'block', 'fret', 'full', 'heart'], pic: 'sunset', back: 'Scan for the menu'},
    memory: {n: 'In memory', o: 'page', say: 'Scan to remember', a: 'Elsie Young', b: '1941 to 2026', f: 'classic', d: ['oval', 'wreath', 'sea', 'fade', 'palm', 'heart'], pic: 'sunset', back: 'Forever in our hearts'},
    pet: {n: 'Pet', o: 'chat', say: 'Scan to call my family', a: 'Coco', b: 'If I’m lost, scan me', f: 'show', d: ['paws', 'oval', 'full', 'heart'], pic: '', back: 'Scan to call my family'}
  };
  function back(g, S) {
    if (S.back === 'blank') return; const t = (S.msg || '').trim(), qr = S.back === 'qr', x = qr ? 6 : W / 2, room = qr ? 34 : 70, al = qr ? 'left' : 'center'; if (qr) code(g, S.url, t ? 62 : W / 2, 27.400, t ? 41 : 44); if (!t) return;
    const f = FACE[S.f] || FACE.script; let z = (qr ? 7 : 8.500) * f[3], L; for (; z > 2; z *= .93) { font(g, z, f[1], f[2]); L = ['']; for (const w of t.split(/\s+/)) { const n = L[L.length - 1]; if (n && g.measureText(n + ' ' + w).width > room) L.push(w); else L[L.length - 1] = n ? n + ' ' + w : w; } if (L.length * z * 1.08 < 36 && L.every(l => g.measureText(l).width <= room + .1)) break; }
    g.textAlign = al; const lh = z * (S.f === 'script' ? .98 : 1.150); L.forEach((l, i) => g.fillText(l, x, 27 + z * .32 + (i - (L.length - 1) / 2) * lh));
  }
  // white on clear: exactly what gets engraved. fine = laser dots; without it, soft greys for the little pictures.
  function art(S, face, s, fine = true) { const c = make(Math.round(W * s), Math.round(H * s)), g = c.getContext('2d'); g.scale(s, s); g.fillStyle = g.strokeStyle = '#fff'; g.save(); if (face === 'back') back(g, S); else (D[S.design] || D.palm).draw(g, S, {fine}); g.restore(); return c; }

  let grain; const metal = () => { if (grain) return grain; const r = rnd(3), a = make(256, 256), b = make(512, 128); for (const [c, k] of [[a, 9], [b, 26]]) { const g = c.getContext('2d'), d = g.createImageData(c.width, c.height); let v = 0; for (let i = 0; i < d.data.length; i += 4) { v = c === b ? v * .93 + (r() - .5) * k : (r() - .5) * k; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0 ? 255 : 0; d.data[i + 3] = Math.min(60, Math.abs(v) * 2.2); } g.putImageData(d, 0, 0); } return grain = [a, b]; };
  function look(cv, S, face, s = 20, fine = true) {
    const w = Math.round(W * s), h = Math.round(H * s), a = art(S, face, s, fine), [g1, g2] = metal(); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.save(); g.beginPath(); g.roundRect ? g.roundRect(0, 0, w, h, R * s) : g.rect(0, 0, w, h); g.clip();
    let k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#2c2b30'); k.addColorStop(.42, '#17161a'); k.addColorStop(1, '#0c0b0e'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = g.createPattern(g1, 'repeat'); g.globalAlpha = .5; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    const m = a.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-in'; k = m.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#fbfcfd'); k.addColorStop(.5, '#d3d8dc'); k.addColorStop(1, '#eef1f3'); m.fillStyle = k; m.fillRect(0, 0, w, h); m.globalCompositeOperation = 'source-atop'; m.globalAlpha = .55; m.fillStyle = m.createPattern(g2, 'repeat'); m.fillRect(0, 0, w, h); g.drawImage(a, 0, 0);
    g.restore(); g.lineWidth = .28 * s; k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#9aa0a5'); k.addColorStop(.5, '#3a3b40'); k.addColorStop(1, '#777c81'); g.strokeStyle = k; g.beginPath(); const e = .14 * s; g.roundRect ? g.roundRect(e, e, w - 2 * e, h - 2 * e, R * s) : g.rect(e, e, w - 2 * e, h - 2 * e); g.stroke();
  }
  // the engraving file: black where the laser marks, 508 dots per inch, 86 x 54 mm when LightBurn opens it
  async function file(S, face) {
    const a = art(S, face, 20), c = make(a.width, a.height), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); const m = a.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-in'; m.fillStyle = '#000'; m.fillRect(0, 0, a.width, a.height); g.drawImage(a, 0, 0);
    const b = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer()), T = Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }), ch = new Uint8Array(21), v = new DataView(ch.buffer); v.setUint32(0, 9); ch.set([112, 72, 89, 115], 4); v.setUint32(8, 20000); v.setUint32(12, 20000); ch[16] = 1; let x = -1; for (let i = 4; i < 17; i++) x = T[(x ^ ch[i]) & 255] ^ x >>> 8; v.setUint32(17, (x ^ -1) >>> 0);
    return new Blob([b.slice(0, 33), ch, b.slice(33)], {type: 'image/png'});
  }
  return {W, H, FACE, D, KINDS, look, art, file, paw, make};
})();
