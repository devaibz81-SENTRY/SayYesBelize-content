// The aluminum card builder. card.js draws the card, this is the page around it: choices, photo, turning it, looking closer, ordering.
{
let PRICE = 10; // the real price comes from Settings on the order board
const MONEY = 'BZ$', SITE = 'https://say-yes-bz.vercel.app', {KINDS, D, FACE} = SYCard;
const OPENS = {
  link: ['My own link', 'Paste your link', 'instagram.com/yourname', 'A song, a photo album, your Instagram, menu or website.'],
  chat: ['A WhatsApp chat', 'WhatsApp number', '600-0000', 'Anyone who scans it lands in a chat with this number.'],
  invite: ['Our wedding invitation', '', '', 'If we’re making your invitation, the heart opens it. This sample heart opens our website.'],
  days: ['A date counter', 'Which date?', '', 'A day coming up counts down. A day that passed counts how long it’s been.'],
  page: ['A page we make', '', '', 'Photos, a story, a menu, a memorial. We build it with you. This sample heart opens our website.']
};
const BACKS = {qr: ['A heart that scans'], words: ['Just words'], blank: ['Nothing']};
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const S = {kind: 'couple', design: 'fade', a: '', b: '', c: '', d: '', f: 'script', back: 'qr', msg: '', mine: false, o: 'link', to: {chat: '', link: '', days: ''}, photo: null, px: 0, py: 0, pz: 1, pl: 0, two: {photo: null, px: 0, py: 0, pz: 1, pl: 0}, at: 0, later: false, q: 1, name: '', phone: '', ship: '', where: ''};
const radios = (id, set, cur) => $(id).innerHTML = Object.entries(set).map(([k, v]) => `<label><input type="radio" name="${id}" value="${k}"${k === cur ? ' checked' : ''}><span>${v.n || v[0]}</span></label>`).join('');
const slot = n => n ? S.two : S, set1 = (o, v) => { for (const k of ['px', 'py', 'pz', 'pl']) o[k] = v ? v[k] : k === 'pz' ? 1 : 0; };
const color = () => document.querySelector('[name=color]:checked').value, heartOn = () => S.back === 'qr' || !!D[S.design].qr, still = matchMedia('(prefers-reduced-motion:reduce)').matches;

function target() {
  if (S.o === 'chat') { let d = S.to.chat.replace(/\D/g, ''); if (d.length === 7) d = '501' + d; return d.length >= 9 ? 'https://wa.me/' + d : ''; }
  if (S.o === 'link') { const t = S.to.link.trim().replace(/\s+/g, ''); return /^(https?:\/\/)?[^\/.]+\.[^\/.]{2,}/i.test(t) ? (/^https?:/i.test(t) ? t : 'https://' + t) : ''; }
  if (S.o === 'days' && /^\d{4}-\d\d-\d\d$/.test(S.to.days)) return SITE + '/days.html?d=' + S.to.days + (S.a.trim() ? '&n=' + encodeURIComponent(S.a.trim().slice(0, 20)) : '');
  return '';
}
// what goes on the card. Until the big line is typed it shows sample words; after that, only what they typed.
const pics = {}, demo = () => !S.a.trim();
function card(design = S.design) {
  const K = KINDS[S.kind], t = (v, s) => v.trim() || (demo() ? s || '' : ''), logo = D[design].ph === 2, look = (o, n) => o.photo ? {photo: o.photo, px: o.px, py: o.py, pz: o.pz, pl: o.pl} : {photo: logo || n && S.photo ? null : pics[n || K.pic] || null, px: 0, py: 0, pz: 1, pl: 0};
  return {kind: S.kind, design, f: S.f, a: t(S.a, K.a), b: t(S.b, K.b), c: t(S.c, K.c), d: t(S.d, K.d2), ...look(S), second: look(S.two, K.pic2 || K.pic), logo, url: target() || SITE, back: S.back, msg: S.msg.trim() || (S.back === 'words' && demo() ? K.back : '')};
}

// ---- painting
let due = 0, late = 0; const paint = () => { due ||= requestAnimationFrame(show); };
function show() {
  due = 0; const c = card(), s = Math.min(26, Math.max(10, Math.ceil($('flip').offsetWidth * Math.min(3, devicePixelRatio || 1) / SYCard.W)));
  SYCard.look($('front'), c, 'front', s, false); SYCard.look($('back'), c, 'back', s, false); $('front').setAttribute('aria-label', `Front of your card. ${c.a}. ${c.b}`); $('back').setAttribute('aria-label', 'Back of your card. ' + (S.back === 'blank' ? 'Nothing on it' : c.msg)); mini(); clearTimeout(late); late = setTimeout(thumbs, 140);
}
const mini = () => { const m = $('mc'), g = m.getContext('2d'); g.clearRect(0, 0, m.width, m.height); g.imageSmoothingQuality = 'high'; g.drawImage($(side ? 'back' : 'front'), 0, 0, m.width, m.height); };
function thumbs() { for (const c of $('designs').querySelectorAll('canvas')) SYCard.look(c, card(c.dataset.d), 'front', 5, false); for (const [id, im] of [['pt', S.photo], ['pt2', S.two.photo]]) { const p = $(id).getContext('2d'); p.clearRect(0, 0, 184, 144); if (im) { const k = Math.max(184 / im.w, 144 / im.h); p.drawImage(im.img, (184 - im.w * k) / 2, (144 - im.h * k) / 2, im.w * k, im.h * k); } else { p.fillStyle = '#b3286b'; p.save(); p.translate(92, 74); p.scale(3.4, 3.4); p.fill(new Path2D('M-13-8h6l2-3h10l2 3h6v17h-26zM0-5a6 6 0 1 0 .1 0z'), 'evenodd'); p.restore(); } } }

const lacks = () => { const dz = D[S.design]; return dz.ph === 1 && (!S.photo || dz.two && !S.two.photo); };
function draw() {
  const dz = D[S.design], K = KINDS[S.kind], logo = dz.ph === 2, heart = heartOn(), url = target(), quote = heart && S.o === 'page';
  if (!S.mine) { S.msg = S.back === 'qr' ? K.say : ''; $('msg').value = S.msg; }
  $('pbox').hidden = !dz.ph; $('pl').textContent = logo ? 'Your logo' : dz.two ? 'Your two photos' : 'Your photo'; $('ph1').textContent = S.photo ? (logo ? 'Change the logo' : dz.two ? 'Change the first photo' : 'Change the photo') : logo ? 'Add your logo' : dz.two ? 'Add the first photo' : 'Add your photo'; $('ph2').textContent = S.photo ? S.photo.note : logo ? 'Dark on a plain background works best. Without one, we use your initials.' : 'Clear faces and good light engrave best. The one you see now is a sample.'; const both = S.photo && dz.two && S.two.photo; $('p2box').hidden = !dz.two; $('ph3').textContent = S.two.photo ? 'Change the second photo' : 'Add the second photo'; $('ph4').textContent = S.two.photo ? S.two.photo.note : 'It goes in the round frame on the right.'; if (!both) S.at = dz.two && S.two.photo && !S.photo ? 1 : 0; $('which').hidden = !both; $('tune').hidden = !slot(S.at).photo; $('lt').hidden = !lacks();
  if (both) radios('which', {0: ['Adjust the first'], 1: ['Adjust the second']}, String(S.at)); for (const [i, k] of [['px', 'px'], ['py', 'py'], ['pz', 'pz'], ['plr', 'pl']]) $(i).value = slot(S.at)[k];
  $('biz').hidden = !dz.more; $('cl').textContent = dz.more ? dz.more[0] : ''; $('dl').textContent = dz.more ? dz.more[1] : ''; $('ml').hidden = S.back === 'blank'; $('mt').textContent = S.back === 'qr' ? 'Words beside the heart' : 'Your words'; $('hbox').hidden = !heart;
  $('a').placeholder = K.a; $('b').placeholder = K.b; $('c').placeholder = K.c || ''; $('d').placeholder = K.d2 || ''; $('msg').placeholder = S.back === 'qr' ? '' : K.back;
  const c = card(), host = (url || 'yourlink.com').replace(/^https?:\/\//, '').replace(/\/$/, ''), num = S.to.chat.trim() || '600-0000', hi = {business: 'Hi! Are you open today?', pet: `Hi! I think I found ${c.a}.`}[S.kind] || 'Hi! I just scanned your card.';
  const html = S.o === 'invite' ? '<img src="img/film-boho.webp" alt="">' : S.o === 'page' ? `<div class="o1"><div class="ph1"></div><b>${esc(c.a)}</b><span>${esc(c.b)}</span><div><i></i><i></i><i></i></div></div>` : S.o === 'days' ? `<div class="o3"><p>${/^\d{4}-/.test(S.to.days) ? Math.abs(Math.round((Date.parse(S.to.days) - Date.parse(new Date().toLocaleDateString('en-CA'))) / 864e5)).toLocaleString('en-US') + ' days' : 'Pick a date'}</p><b>${esc(c.a)}</b><i></i><i></i></div>` : S.o === 'chat' ? `<div class="o2"><header><i>${esc(c.a[0] || 'S')}</i>${esc(num)}</header><p>${esc(hi)}</p></div>` : `<div class="o3"><p>${esc(host)}</p><b>${esc(c.a)}</b><i></i><i></i></div>`;
  if ($('shows').dataset.is !== html) { $('shows').dataset.is = html; $('shows').innerHTML = html; } $('shows').classList.toggle('lt', S.o === 'chat' || S.o === 'page');
  $('sum').textContent = quote ? 'Quote' : MONEY + (PRICE * S.q + (S.ship === 'out' ? 20 : 0)); $('send').textContent = quote ? 'Get a quote' : 'Place my order'; $('q').textContent = S.q;
  $('extra').hidden = !heart || !quote && S.o !== 'invite'; $('extra').innerHTML = quote ? `Cards are ${MONEY}${PRICE} each. The page is extra. We’ll send you the price on WhatsApp before you decide.` : 'Don’t have an invitation with us yet? <a href="/start">Start one here</a>.';
  const O = OPENS[S.o], type = S.o === 'days' ? 'date' : 'text'; if ($('to').type !== type) { $('to').type = type; $('to').value = S.to[S.o] || ''; }
  $('chat').href = 'https://wa.me/5016308373?text=' + encodeURIComponent([`Hi Say Yes Belize! No form, just a chat. I want a metal card (${KINDS[S.kind].n}). I’m sending my photo here.`, S.a.trim() && 'Big line: ' + S.a.trim(), S.b.trim() && 'Small line: ' + S.b.trim()].filter(Boolean).join('\n'));
  $('tol').hidden = !O[1]; $('tot').textContent = O[1]; $('to').placeholder = O[2]; $('ton').textContent = S.o === 'link' && url.length > 60 ? 'That’s a long link. We’ll shorten it so the heart stays easy to scan.' : O[3]; $('cn').hidden = color() === 'Black';
  paint();
}

// ---- choices
const sample = k => { for (const n of [KINDS[k].pic, KINDS[k].pic2]) fetchPic(n); };
const fetchPic = async n => { if (!n || pics[n]) return; const i = new Image(); i.src = `img/${n}.${n === 'rings' ? 'jpg' : 'webp'}`; try { await i.decode(); pics[n] = {id: n, img: i, w: i.naturalWidth, h: i.naturalHeight}; paint(); } catch (e) {} };
function designs() { const own = KINDS[S.kind].d, every = Object.keys(D), L = S.all ? [...own, ...every.filter(k => !own.includes(k))] : own; $('allb').hidden = !!S.all; $('allb').textContent = `Show all ${every.length} designs`; $('designs').innerHTML = (L.includes(S.design) ? L : [S.design, ...L]).map(k => `<label><input type="radio" name="design" value="${k}"${k === S.design ? ' checked' : ''}><canvas data-d="${k}" width="430" height="270"></canvas><span>${D[k].n}</span></label>`).join(''); }
function design(k) { const was = !!D[S.design].qr, now = !!D[k].qr; S.design = k; if (was !== now && S.back !== 'blank') { S.back = now ? 'words' : 'qr'; radios('backs', BACKS, S.back); } }
function kind(k) { S.kind = k; const K = KINDS[k]; S.f = K.f; S.o = K.o; design(K.d[0]); designs(); radios('faces', FACE, S.f); radios('opens', OPENS, S.o); $('to').value = S.to[S.o] || ''; sample(k); draw(); }

async function take(file, n = 0) {
  if (!file) return; $('err').textContent = ''; const u = URL.createObjectURL(file), i = new Image(); i.src = u;
  try { await i.decode(); } catch (e) { $('err').textContent = 'We couldn’t open that file. Try a normal photo, JPG or PNG.'; $('ph2').textContent = 'We couldn’t open that file. Try a normal photo, JPG or PNG.'; return; } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); }
  const k = Math.min(1, 1700 / Math.max(i.naturalWidth, i.naturalHeight)), c = SYCard.make(Math.round(i.naturalWidth * k), Math.round(i.naturalHeight * k)), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height);
  photo(c, n);
}
function photo(c, n = 0) { const o = slot(n); o.photo = {id: 'p' + n + Date.now(), img: c, w: c.width, h: c.height, sent: '', note: Math.min(c.width, c.height) < 600 ? 'This one is small, so it may look soft up close. Got a bigger one?' : 'Looking good. Tap to pick a different one.'}; set1(o); S.at = n; if (!lacks()) $('later').checked = S.later = false; turnTo(0); draw(); }
async function sendPhoto(p) {
  if (p.sent) return p.sent; let b; for (const q of [.88, .75, .6]) { b = await new Promise(r => p.img.toBlob(r, 'image/jpeg', q)); if (b.size < 1.1e6) break; }
  const r = await fetch('/api/photo', {method: 'POST', headers: {'content-type': 'image/jpeg'}, body: b, signal: AbortSignal.timeout(60000)}), o = await r.json().catch(() => ({})); if (!r.ok || !o.id) throw new Error(o.error || 'The photo didn’t upload. Try again, or tick the box to send it on WhatsApp.'); return p.sent = o.id;
}

// ---- turning it
let side = 0, ang = 0; const flip = $('flip').style, set = (y, x = 0) => { ang = y; flip.setProperty('--y', y + 'deg'); flip.setProperty('--x', x + 'deg'); const r = ((y % 180) + 270) % 180 - 90; flip.setProperty('--g', -46 + r * 1.5 + x + '%'); };
function turnTo(s, spin) { if (s !== side || spin) { const n = Math.round(ang / 180); set((Math.abs(n % 2) === s ? n : n + 1) * 180); } side = s; $('turn').textContent = s ? 'See the front' : 'See the back'; mini(); }
{ const st = $('stage'); let h = null; const cls = $('flip').classList;
  st.addEventListener('pointerdown', e => { if (e.button) return; h = {x: e.clientX, y: e.clientY, a: ang, id: e.pointerId, far: 0}; });
  st.addEventListener('pointermove', e => { if (h && e.pointerId === h.id) { const dx = e.clientX - h.x, dy = e.clientY - h.y; h.far = Math.max(h.far, Math.hypot(dx, dy)); if (h.far > 6) { if (!st.hasPointerCapture(h.id)) st.setPointerCapture(h.id); cls.add('held'); set(h.a + dx * .55, Math.max(-22, Math.min(22, -dy * .14))); } } else if (!h && e.pointerType === 'mouse' && !still) { const r = st.getBoundingClientRect(); cls.remove('held'); set(Math.round(ang / 180) * 180 + ((e.clientX - r.left) / r.width - .5) * 26, (.5 - (e.clientY - r.top) / r.height) * 14); } });
  const up = e => { if (!h || e.pointerId !== h.id) return; const far = h.far, base = h.a; h = null; cls.remove('held'); if (e.type === 'pointerup' && far < 7) { if (e.target.closest('#flip')) turnTo(side ? 0 : 1, true); return; } const n = Math.round((ang + (ang - base) * .35) / 180); set(n * 180); side = Math.abs(n % 2); $('turn').textContent = side ? 'See the front' : 'See the back'; mini(); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up); st.addEventListener('pointerleave', () => { if (!h) set(Math.round(ang / 180) * 180); }); }
$('turn').onclick = () => turnTo(side ? 0 : 1, true); $('mini').onclick = () => $('stage').scrollIntoView({block: 'center'});

// ---- looking closer: the real laser dots, a tenth of a millimetre each
{ const box = $('near'), pan = $('pan'), cv = $('nc'), P = new Map(); let px = 40, z = 1, x = 0, y = 0, min = 1, max = 48, face = 0, busy = 0;
  const {W, H} = SYCard, put = () => { const w = pan.clientWidth, h = pan.clientHeight, cw = W * z, ch = H * z; x = cw < w ? (w - cw) / 2 : Math.min(40, Math.max(w - cw - 40, x)); y = ch < h - 90 ? (h - 70 - ch) / 2 : Math.min(70, Math.max(h - ch - 90, y)); cv.style.transform = `translate(${x}px,${y}px) scale(${z / px})`; const n = [20, 10, 5, 2, 1, .5].find(v => v * z <= 130) || .5; $('bar').firstChild.style.width = n * z + 'px'; $('bar').lastChild.textContent = n + ' mm'; };
  const zoom = (k, cx = pan.clientWidth / 2, cy = pan.clientHeight / 2) => { const n = Math.min(max, Math.max(min, z * k)); x = cx - (cx - x) * n / z; y = cy - (cy - y) * n / z; z = n; put(); }, whole = () => { min = Math.min((pan.clientWidth - 32) / W, (pan.clientHeight - 190) / H); z = min; put(); };
  const render = () => { px = matchMedia('(pointer:coarse)').matches ? 30 : 40; SYCard.look(cv, card(), face ? 'back' : 'front', px, true); };
  const glide = k => { if (still) return zoom(k); cancelAnimationFrame(busy); const a = z, b = Math.min(max, Math.max(min, z * k)), t0 = performance.now(); const f = t => { const u = Math.min(1, (t - t0) / 260), e = 1 - (1 - u) ** 3; zoom(a * (b / a) ** e / z); if (u < 1) busy = requestAnimationFrame(f); }; busy = requestAnimationFrame(f); };
  $('closer').onclick = () => { face = side; render(); box.showModal(); document.documentElement.style.overflow = 'hidden'; whole(); glide(matchMedia('(max-width:900px)').matches ? 2.4 : 1.8); };
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; cv.width = cv.height = 0; P.clear(); turnTo(face); }); $('nx').onclick = () => box.close();
  box.querySelector('.nb').onclick = e => { const k = e.target.closest('[data-z]'); if (!k) return; const v = k.dataset.z; if (v === '+') glide(1.8); else if (v === '-') glide(1 / 1.8); else if (v === '0') whole(); else { face = face ? 0 : 1; render(); put(); } };
  pan.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018)), e.clientX, e.clientY); }, {passive: false});
  pan.addEventListener('pointerdown', e => { cancelAnimationFrame(busy); pan.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); });
  pan.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const L = [...P.values()], n = [e.clientX, e.clientY]; if (L.length === 1) { x += n[0] - o[0]; y += n[1] - o[1]; put(); } else { const t = L.find(v => v !== o), d0 = Math.hypot(o[0] - t[0], o[1] - t[1]), d1 = Math.hypot(n[0] - t[0], n[1] - t[1]); x += (n[0] - o[0]) / 2; y += (n[1] - o[1]) / 2; zoom(d1 / Math.max(1, d0), (n[0] + t[0]) / 2, (n[1] + t[1]) / 2); } P.set(e.pointerId, n); });
  for (const t of ['pointerup', 'pointercancel']) pan.addEventListener(t, e => P.delete(e.pointerId)); pan.addEventListener('dblclick', e => { if (z > max * .7) whole(); else zoom(2.4, e.clientX, e.clientY); });
  box.addEventListener('keydown', e => { const m = {'+': 1.4, '=': 1.4, '-': 1 / 1.4}[e.key], a = {ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60]}[e.key]; if (m) zoom(m); else if (a) { x += a[0]; y += a[1]; put(); e.preventDefault(); } }); addEventListener('resize', () => { if (box.open) whole(); }); }

// ---- the first card. #business and friends pick a kind; #d=<base64 JSON> opens a card someone ordered, from the order board
let mine = null; try { const h = /^#d=([\w-]+)$/.exec(location.hash); if (h) mine = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); } catch (e) {}
{ const h = location.hash.slice(1), love = !!(window.SEASON && SEASON.love()), first = Object.hasOwn(KINDS, h) ? h : h === 'photo' ? 'wedding' : mine && Object.hasOwn(KINDS, mine.kind) ? mine.kind : love ? 'valentine' : 'couple';
  radios('kinds', Object.fromEntries(Object.entries(KINDS).filter(([k]) => k !== 'valentine' || love || first === k)), first); radios('backs', BACKS, 'qr'); kind(first);
  // #photo is where photographers land: one big photo, and a heart that opens their gallery
  if (h === 'photo') { S.o = 'link'; design('fade'); designs(); radios('opens', OPENS, 'link'); draw(); } }
if (mine) {
  const t = (x, n) => typeof x === 'string' ? x.slice(0, n) : '', n = (x, a, b, d) => typeof x === 'number' && isFinite(x) ? Math.min(b, Math.max(a, x)) : d;
  // cards ordered before the new designs had the heart on the front and nothing on the back
  S.design = Object.hasOwn(D, mine.design) ? mine.design : 'heart'; S.back = Object.hasOwn(BACKS, mine.back) ? mine.back : 'blank'; S.msg = t(mine.msg, 110); S.mine = true; for (const [i, k, m] of [['a', 'a', 26], ['b', 'b', 40], ['c', 'c', 40], ['d', 'd', 40]]) S[k] = $(i).value = t(mine[k], m); $('msg').value = S.msg;
  if (Object.hasOwn(FACE, mine.face)) S.f = mine.face; if (Object.hasOwn(OPENS, mine.open)) S.o = mine.open; if (S.o in S.to) S.to[S.o] = $('to').value = t(mine.to, 160); S.q = Math.min(500, Math.max(1, mine.q | 0)); radios('faces', FACE, S.f); radios('opens', OPENS, S.o); radios('backs', BACKS, S.back); designs(); draw();
  const ids = [mine, mine.second || {}].map((m, i) => /^[0-9a-f]{32}$/.test(m.photo) ? m.photo : ''), id = ids[0];
  ids.forEach((id, k) => { if (!id) return; const m = k ? mine.second : mine, i = new Image(); i.src = '/api/photo?id=' + id; i.decode().then(() => { const c = SYCard.make(i.naturalWidth, i.naturalHeight), o = slot(k); c.getContext('2d').drawImage(i, 0, 0); photo(c, k); o.photo.sent = id; set1(o, {px: n(m.px, -1, 1, 0), py: n(m.py, -1, 1, 0), pz: n(m.pz, 1, 3, 1), pl: n(m.pl, -1, 1, 0)}); draw(); }).catch(() => { $('err').textContent = 'A photo didn’t load. Refresh to try again.'; }); });
  if (typeof mine.id === 'string') { $('files').hidden = false; $('fh').textContent = 'Order ' + mine.id.replace(/[^A-Z0-9]/g, '').slice(0, 8); $('fp').hidden = !id; $('fp').href = '/api/photo?id=' + id; $('fp2').hidden = !ids[1]; $('fp2').href = '/api/photo?id=' + ids[1]; for (const e of document.querySelectorAll('.buy,#extra')) e.style.display = 'none'; $('files').onclick = async e => { const f = e.target.closest('[data-file]'); if (!f) return; await document.fonts.ready; const u = URL.createObjectURL(await SYCard.file(card(), f.dataset.file)), a = document.createElement('a'); a.href = u; a.download = `${$('fh').textContent} ${f.dataset.file}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); }; }
}
fetch('/api/shop?op=prices').then(r => r.ok ? r.json() : 0).then(p => { if (p && typeof p.alu === 'number' && p.alu > 0) { PRICE = p.alu; draw(); } }).catch(() => {});

$('allb').onclick = () => { const n = $('designs').children.length; S.all = true; designs(); paint(); $('designs').children[n]?.querySelector('input').focus({preventScroll: true}); };
const BACKSIDE = new Set(['msg', 'to']);
$('set').addEventListener('input', e => { const t = e.target; if ('abcd'.includes(t.id) && t.id) S[t.id] = t.value; else if (t.id === 'to') S.to[S.o] = t.value; else if (t.id === 'msg') { S.msg = t.value; S.mine = true; } else if (t.id === 'plr') slot(S.at).pl = +t.value; else if (t.id === 'px' || t.id === 'py' || t.id === 'pz') slot(S.at)[t.id] = +t.value; else return; $('err').textContent = ''; turnTo(BACKSIDE.has(t.id) && !(t.id === 'to' && S.back !== 'qr') ? 1 : 0); draw(); });
$('set').addEventListener('change', e => { const t = e.target; if (t.name === 'kinds') { kind(t.value); turnTo(0); } else if (t.name === 'design') { design(t.value); turnTo(0); draw(); } else if (t.name === 'faces') { S.f = t.value; draw(); } else if (t.name === 'backs') { S.back = t.value; if (t.value !== 'blank' && !S.mine) S.msg = ''; turnTo(1); draw(); } else if (t.name === 'opens') { S.o = t.value; $('to').value = S.to[S.o] || ''; draw(); } else if (t.name === 'color') draw(); else if (t.name === 'which') { S.at = +t.value; draw(); } else if (t.id === 'later') S.later = t.checked; else if (t.id === 'pf' || t.id === 'pf2') { take(t.files[0], t.id === 'pf2' ? 1 : 0); t.value = ''; } });
$('set').addEventListener('submit', e => e.preventDefault());
for (const el of [$('pbox'), $('stage')]) { el.addEventListener('dragover', e => { e.preventDefault(); $('pbox').classList.add('over'); }); el.addEventListener('dragleave', () => $('pbox').classList.remove('over')); el.addEventListener('drop', e => { e.preventDefault(); $('pbox').classList.remove('over'); const F = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/')), f = F[0]; if (f) { if (!D[S.design].ph) { const k = KINDS[S.kind].d.find(d => D[d].ph) || 'fade'; design(k); designs(); } const dz = D[S.design], n = dz.two && S.photo && !S.two.photo ? 1 : 0; take(f, n); if (dz.two && F[1] && !n) take(F[1], 1); } }); }
$('less').onclick = () => { S.q = Math.max(1, S.q - 1); draw(); }; $('more').onclick = () => { S.q = Math.min(200, S.q + 1); draw(); };
for (const [i, k] of [['nm', 'name'], ['ph', 'phone'], ['wh', 'where']]) $(i).addEventListener('input', e => { S[k] = e.target.value; $('err').textContent = ''; });
for (const x of document.querySelectorAll('[name=ship]')) x.addEventListener('change', () => { S.ship = x.value; $('whl').textContent = x.value === 'out' ? 'Town. We send it with EZY.' : 'Street or place'; draw(); });
const inView = new Set(), eye = new IntersectionObserver(L => { for (const e of L) e.isIntersecting ? inView.add(e.target) : inView.delete(e.target); $('mini').classList.toggle('off', inView.size > 0); }, {rootMargin: '-60px 0px 0px'}); for (const e of [$('stage'), document.querySelector('.pay'), document.querySelector('footer'), $('done')]) eye.observe(e);

const opensWords = () => S.o === 'page' ? 'a page you make for me' : S.o === 'invite' ? 'our wedding invitation' : target() || OPENS[S.o][0], quoted = () => heartOn() && S.o === 'page';
const words = () => [`Hi Say Yes Belize! I’d like ${S.q} aluminum card${S.q > 1 ? 's' : ''} (${quoted() ? 'with a page, please send me a quote' : MONEY + PRICE * S.q}).`, `Design: ${KINDS[S.kind].n}, ${D[S.design].n}`, `Big line: ${S.a.trim()}`, S.b.trim() && `Small line: ${S.b.trim()}`, lacks() && `My photo${D[S.design].two && !S.photo ? 's are' : ' is'} coming in this chat.`, heartOn() && `The heart opens: ${opensWords()}`, `Color: ${color()}`, S.ship === 'out' && 'Delivery: BZ$20 by EZY'].filter(Boolean).join('\n');
const makeId = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
let sent = '';
// the order goes to the same order board as everything else
$('send').addEventListener('click', async () => {
  const dz = D[S.design], bad = lacks() && !S.later ? S.photo ? ['pf2', 'Add the second photo too, or tick the box to send it on WhatsApp.'] : ['pf', `Add your photo${dz.two ? 's' : ''} first, or tick the box to send ${dz.two ? 'them' : 'it'} on WhatsApp.`] : !S.a.trim() ? ['a', 'Type the big line, so we know what to engrave.'] : heartOn() && OPENS[S.o][1] && !target() ? ['to', S.o === 'chat' ? 'Add the WhatsApp number the heart should open.' : S.o === 'days' ? 'Pick the date to count.' : 'Paste the link the heart should open.'] : S.back === 'words' && !S.msg.trim() ? ['msg', 'Type the words for the back, or choose Nothing.'] : !S.name.trim() ? ['nm', 'Add your name.'] : S.phone.replace(/\D/g, '').length < 7 ? ['ph', 'Add your WhatsApp number so we can reply.'] : !S.ship ? ['wh', 'Pick where it should go.'] : S.ship === 'out' && !S.where.trim() ? ['wh', 'Which town should it go to?'] : null;
  if (bad) { $('err').textContent = bad[1]; $(bad[0]).focus(); return; }
  const btn = $('send'), was = btn.textContent, quote = quoted(); btn.disabled = true; $('err').textContent = '';
  try {
    const w = {kind: S.kind, design: S.design, a: S.a.trim(), b: S.b.trim(), face: S.f, back: S.back, msg: S.back === 'blank' ? '' : S.msg.trim(), open: heartOn() ? S.o === 'days' ? 'link' : S.o : '', to: heartOn() ? S.o === 'days' ? target() : S.to[S.o] || '' : '', color: color() === 'Black' ? 'Black' : 'Another color, send the choices'};
    if (dz.more) { w.c = S.c.trim(); w.d = S.d.trim(); }
    if (dz.ph && S.photo) { btn.textContent = 'Sending your photo'; w.photo = await sendPhoto(S.photo); set1(w, S); } else if (dz.ph === 1) w.photo = 'later';
    if (dz.two) { const o = S.two; w.second = {photo: 'later'}; if (o.photo) { btn.textContent = 'Sending your photos'; w.second.photo = await sendPhoto(o.photo); set1(w.second, o); } }
    btn.textContent = 'Sending';
    for (let i = 0; ; i++) {
      sent ||= makeId();
      const r = await fetch('/api/shop?op=order', {method: 'POST', body: JSON.stringify({order: {id: sent, customer: {name: S.name.trim(), phone: S.phone.trim()}, needBy: '', note: '', ship: {to: S.ship, where: S.where.trim(), by: ''}, items: [{p: 'alu', q: S.q, w}]}}), signal: AbortSignal.timeout(20000)}), o = await r.json().catch(() => ({}));
      if (r.ok) break; if (r.status === 409 && i < 3) { sent = ''; continue; } throw new Error(o.error || 'That didn’t send. Try again.');
    }
    $('dh').textContent = quote ? 'Your quote is on the way.' : 'We’ve got it.'; $('code').textContent = sent; $('tr').href = '/track#track-' + sent; $('wa').href = 'https://wa.me/5016308373?text=' + encodeURIComponent(words() + `\nOrder code: ${sent}`); $('wa').textContent = w.photo === 'later' || w.second && w.second.photo === 'later' ? 'Send the photo on WhatsApp' : 'Say hi on WhatsApp';
    $('nxt').textContent = quote ? 'Next, we message you about the page and send you a price. Nothing is made until you say yes.' : 'Next, we message you to confirm the card and the payment. Then we engrave it.'; $('set').hidden = true; $('done').hidden = false; $('done').scrollIntoView({block: 'start'}); sent = '';
  } catch (e) { $('err').textContent = e.name === 'TimeoutError' || e.name === 'TypeError' ? 'That didn’t send. Check your signal and tap again.' : e.message; }
  btn.disabled = false; btn.textContent = was;
});
$('again').onclick = () => { $('done').hidden = true; $('set').hidden = false; for (const k of 'abcd') S[k] = $(k).value = ''; S.mine = false; S.photo = S.two.photo = null; S.at = 0; S.q = 1; draw(); scrollTo(0, 0); };
addEventListener('resize', paint); set(0);
document.fonts && Promise.all(['400 40px "Allura"', '600 40px "Cormorant Garamond"', '600 40px "Jost"', '500 40px "Jost"', '400 40px "Jost"', '400 40px "Yeseva One"', '500 40px "Bodoni Moda"', '400 40px "Great Vibes"', '400 40px "Parisienne"'].map(f => document.fonts.load(f).catch(() => 0))).then(paint);
}
