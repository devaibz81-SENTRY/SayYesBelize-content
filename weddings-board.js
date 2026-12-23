// Weddings on the order board. The wood side ignores any order it can't cut, so weddings get their own page here.
// It listens to the same order list the board already loads, and saves through the same /api/shop.
{
const B = window.SYBrief, $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const STEPS = ['new', 'cutting', 'ready', 'sent', 'done', 'cancelled'], NAME = {new: 'New', cutting: 'Building', ready: 'Ready to show', sent: 'Invitations out', done: 'Done', cancelled: 'Cancelled'}, GO = {cutting: 'Start building', ready: 'Ready to show', sent: 'Invitations are out', done: 'Mark done'};
const isWed = o => o && Array.isArray(o.items) && o.items[0] && o.items[0].p === 'wed' && o.items[0].w && typeof o.items[0].w === 'object', of = o => o.items[0].w, cash = n => '$' + (n % 1 ? n.toFixed(2) : n);
let W = new Map(), busy = 0, all = false;
const F = window.fetch.bind(window);
window.fetch = async (...a) => { const r = await F(...a); try { if (r.ok && /\/api\/shop\?op=all/.test(String(a[0] && a[0].url || a[0]))) r.clone().json().then(j => { if (busy) return; W = new Map((j.orders || []).filter(isWed).map(o => [o.id, o])); draw(); }).catch(() => {}); } catch (e) {} return r; };

// ---- its place on the page
const css = document.createElement('style'); css.textContent = `
body.wed #pgM,body.wed #pgT,body.wed #pgS,body.wed #pgO,body.wed #rows,body.wed .help,body.wed .head>div:first-child{display:none!important}
body:not(.wed) #pgW{display:none}
body.wed .head{justify-content:flex-end}
body.wed nav a[aria-current]{background:var(--dark);color:#fff}body.wed nav a.wd{background:#fff;color:var(--ink)}
#wnew{width:100%;margin:12px 0 0;min-height:54px;font-size:17px;justify-content:flex-start;text-align:left;line-height:1.25}
#pgW h1{margin:4px 0 0}#wl{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,350px),1fr));margin-top:16px;align-items:start}
.wcard{background:#fff;color:var(--ink);border-radius:18px;padding:14px;display:grid;grid-template-columns:78px minmax(0,1fr);gap:10px 14px}.wcard img,.wone img.lk{width:100%;aspect-ratio:402/760;object-fit:cover;object-position:top;border-radius:12px;display:block}.wcard .nw{aspect-ratio:402/760;border-radius:12px;background:#ff6a9b;display:grid;place-items:center;font:400 40px/1 "Lilita One",sans-serif}
.wcard h2{font-size:24px}.wcard p{margin:0;line-height:1.35}.wcard .go{padding:0;background:none;min-height:0;display:block;text-align:left;font-weight:400;border-radius:0}.wcard .soon{font-weight:800;color:var(--pink)}
.wcard .pills,.wcard .acts{grid-column:1/-1}
.wone{display:grid;gap:16px;grid-template-columns:minmax(0,1fr) 320px;margin-top:14px;align-items:start}.wone .box{margin:0}.wone h2{font-size:30px}.wone section+section{margin-top:22px;padding-top:18px;border-top:1px solid var(--line)}
.wone dl{display:block;margin:8px 0 0}.wone dl div{display:grid;grid-template-columns:150px minmax(0,1fr);gap:12px;padding:6px 0}.wone dd{white-space:pre-line}
.wside{display:grid;gap:12px}.wside button,.wside a.btn{width:100%}.wside .pills{margin:0!important}.wside label{display:grid;gap:4px}
#wm{min-height:1.5em;font-weight:700;margin:10px 0 0;color:#ffd7e8}
@media(max-width:860px){.wone{grid-template-columns:minmax(0,1fr)}.wside{order:-1}.wone dl div{grid-template-columns:112px minmax(0,1fr)}}`;
document.head.append(css);
const link = document.createElement('a'); link.href = '#weddings'; link.className = 'wd'; link.innerHTML = 'Weddings <b></b>'; $('nav').children[0].after(link);
const pg = document.createElement('div'); pg.id = 'pgW'; $('pgO').before(pg);
const nudge = document.createElement('button'); nudge.id = 'wnew'; nudge.className = 'hot'; nudge.hidden = true; nudge.onclick = () => { const N = fresh(); location.hash = N.length === 1 ? N[0].id : 'weddings'; }; $('pgO').prepend(nudge);

// ---- reading an order
const fresh = () => [...W.values()].filter(o => o.status === 'new').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const away = w => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(w.date || ''); if (!m) return ''; const t = new Date(), n = Math.round((new Date(+m[1], m[2] - 1, +m[3]) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); return n < 0 ? 'Already happened' : n === 0 ? 'Today!' : n === 1 ? 'Tomorrow' : n < 90 ? n + ' days to go' : Math.round(n / 30.4) + ' months to go'; };
const pic = w => ['boho', 'noir', 'coast'].includes(w.look) ? `<img class="lk" src="https://say-yes-bz.vercel.app/img/look-${w.look}.webp" alt="${esc(B.LOOKS[w.look])}">` : '<span class="nw">+</span>';
const tel = p => { let d = String(p || '').replace(/\D/g, ''); if (d.length === 7) d = '501' + d; return d.length < 8 ? '' : d; };
const words = o => { const w = of(o), n = String(w.who || w.a || '').trim().split(/\s+/)[0] || 'there'; return {
  new: `Hi ${n}! We got your wedding order ${o.id}: ${B.names(w)}, ${B.day(w.date) || 'date not set yet'}. Let’s go over the package and the price.`,
  cutting: `Hi ${n}! We’re building your invitation now. We’ll show it to you before anyone else sees it.`,
  ready: `Hi ${n}! Your invitation is ready to look at. Tell us what you’d like to change.`,
  sent: `Hi ${n}! You’re live. Every guest’s link is ready to send from your app.`,
  done: `Hi ${n}! Congratulations to you both, from all of us at Say Yes Belize!`, cancelled: `Hi ${n}! About your wedding order ${o.id}: `}[o.status] || ''; };
const wa = o => { const t = tel(o.customer.phone); return t ? `https://wa.me/${t}?text=${encodeURIComponent(words(o))}` : ''; };
const st = o => `<div class="st s-${esc(o.status)}"><select data-w="status" aria-label="Stage of ${esc(o.id)}">${STEPS.map(k => `<option value="${k}"${k === o.status ? ' selected' : ''}>${NAME[k]}</option>`).join('')}</select></div>`, pay = o => `<button class="pay" data-w="paid" aria-pressed="${!!o.paidAt}">${o.paidAt ? '✓ Paid' : 'Not paid'}</button>`;
const card = o => { const w = of(o); return `<article class="wcard" data-id="${esc(o.id)}">${pic(w)}<button class="go" data-w="open"><h2>${esc(B.names(w))}</h2><p>${esc(B.day(w.date, {day: 'numeric', month: 'long', year: 'numeric'}) || 'No date yet')}${w.town ? ', ' + esc(w.town) : ''}</p><p class="soon">${away(w)}</p><p>${esc(B.pack(w))}${w.guests ? ', about ' + esc(w.guests) + ' guests' : ''}${typeof o.total === 'number' ? ', ' + cash(o.total) : ''}</p></button><div class="pills">${st(o)}${pay(o)}</div><div class="acts">${wa(o) ? `<a class="btn wa" style="flex:1" href="${esc(wa(o))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}<button class="hot" data-w="open">Open</button></div></article>`; };
const one = o => { const w = of(o), nx = STEPS[STEPS.indexOf(o.status) + 1], at = t => new Date(t).toLocaleString(undefined, {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}); return `<div class="row" style="margin-top:14px"><button data-w="back">Back</button><h1 style="margin:0">${esc(B.names(w))}</h1></div>
  <div class="wone" data-id="${esc(o.id)}"><div class="box"><p style="margin-top:0;font-size:18px">${esc(B.day(w.date) || 'No date yet')}. <b class="soon" style="color:var(--pink)">${away(w)}</b></p>${B.lines(w).map(([t, L]) => `<section><h3>${esc(t)}</h3><dl>${L.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>`).join('')}<p class="log">Order ${esc(o.id)}. Came in ${at(o.createdAt)}.${(o.log || []).map(x => `<br>${esc(NAME[x.s] || x.s)}: ${at(x.at)}`).join('')}</p></div>
  <div class="box wside"><div class="pills">${st(o)}${pay(o)}</div><label>Price<input data-w="total" type="number" inputmode="decimal" min="0" step="1" placeholder="Not set" value="${typeof o.total === 'number' ? o.total : ''}"></label>
  ${nx && GO[nx] ? `<button class="hot" data-w="next">${GO[nx]}</button>` : ''}${wa(o) ? `<a class="btn wa" href="${esc(wa(o))}" target="_blank" rel="noopener">WhatsApp ${esc(String(w.who || '').split(' ')[0])}</a>` : ''}
  <a class="btn" href="${esc(B.link(w))}" target="_blank" rel="noopener">See their invitation</a><button data-w="copy">Copy everything</button><button data-w="build">Copy the build file</button><button data-w="gone">Delete this order</button></div></div>`; };

// ---- drawing
let asked = '';
function draw() {
  const h = location.hash.slice(1), o = W.get(h), on = h === 'weddings' || !!o, N = fresh(); document.body.classList.toggle('wed', on);
  link.querySelector('b').textContent = N.length || ''; nudge.hidden = !N.length; nudge.textContent = N.length === 1 ? `New wedding order: ${B.names(of(N[0]))}` : `${N.length} new wedding orders`;
  if (!on) return; if (pg.contains(document.activeElement) && document.activeElement.matches('input')) return;
  if (o) pg.innerHTML = '<p id="wm" role="status"></p>' + one(o);
  else { const L = [...W.values()], live = L.filter(x => !['done', 'cancelled'].includes(x.status)).sort((a, b) => (of(a).date || '9').localeCompare(of(b).date || '9')), old = L.filter(x => !live.includes(x)); pg.innerHTML = `<h1>Weddings</h1><p id="wm" role="status"></p><div id="wl">${live.map(card).join('') || '<p>No wedding orders yet. They come in from say-yes-bz.vercel.app/start</p>'}</div>${old.length ? `<div class="row" style="margin-top:18px"><button data-w="old">${all ? 'Hide' : 'Show'} finished (${old.length})</button></div>${all ? `<div id="wl">${old.map(card).join('')}</div>` : ''}` : ''}`; }
}
const say = t => { const e = $('wm'); if (e) e.textContent = t; };
async function save(id, x, msg) {
  const was = W.get(id), o = {...was, ...x}; W.set(id, o); draw(); say('Saving…'); busy++;
  try { const r = await F('/api/shop?op=save', {method: 'POST', body: JSON.stringify({order: o, ui: 2})}), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(r.status === 401 ? 'Sign in again, then retry.' : j.error || 'That didn’t save. Try again.'); if (isWed(j)) W.set(id, j); draw(); say('✓ ' + msg); }
  catch (e) { W.set(id, was); draw(); say(e.name === 'TypeError' ? 'That didn’t save. Check your connection.' : e.message); }
  busy--;
}
const idOf = e => e.target.closest('[data-id]')?.dataset.id, put = async (t, m) => { try { await navigator.clipboard.writeText(t); say('✓ ' + m); } catch (e) { say('Copying is blocked here.'); } };
pg.addEventListener('change', e => { const id = idOf(e), k = e.target.dataset.w, o = W.get(id); if (!o) return; if (k === 'status') save(id, {status: e.target.value}, `${B.names(of(o))}: ${NAME[e.target.value]}.`); if (k === 'total') { const n = parseFloat(e.target.value); e.target.blur(); save(id, {total: n >= 0 ? n : null}, 'Price saved.'); } });
pg.addEventListener('click', e => {
  const b = e.target.closest('[data-w]'); if (!b || b.matches('select,input')) return; const k = b.dataset.w, id = idOf(e), o = W.get(id);
  if (k === 'back') location.hash = 'weddings'; else if (k === 'old') { all = !all; draw(); } else if (!o) return; else if (k === 'open') location.hash = id;
  else if (k === 'paid') save(id, o.paidAt ? {paidAt: null, paidHow: ''} : {paidAt: new Date().toISOString(), paidHow: 'cash'}, o.paidAt ? 'Marked not paid.' : 'Marked paid.');
  else if (k === 'next') { const n = STEPS[STEPS.indexOf(o.status) + 1]; save(id, {status: n}, `${B.names(of(o))}: ${NAME[n]}.`); }
  else if (k === 'copy') put(`Wedding order ${o.id}\n\n` + B.lines(of(o)).map(([t, L]) => t.toUpperCase() + '\n' + L.map(([a, v]) => `${a}: ${v}`).join('\n')).join('\n\n'), 'Everything copied.');
  else if (k === 'build') put(JSON.stringify(B.wedding(of(o)), null, 2), 'Build file copied. It drops straight into the invitation template.');
  else if (k === 'gone') { if (asked !== id) { asked = id; b.textContent = 'Really delete it?'; return; } asked = ''; busy++; F('/api/shop?op=remove', {method: 'POST', body: JSON.stringify({id})}).then(r => { if (!r.ok) throw 0; W.delete(id); location.hash = 'weddings'; draw(); say('Deleted.'); }).catch(() => say('That didn’t delete. Try again.')).finally(() => busy--); }
});
addEventListener('hashchange', () => { asked = ''; draw(); scrollTo(0, 0); });
}
