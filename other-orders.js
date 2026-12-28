// Weddings and aluminum cards on the order board, side by side with the wood orders.
// Loads after engine.js and before the board: it teaches the shared helpers (tidy, picture, PRODUCTS, PRICES) about the two new kinds,
// and gives the board window.SYO for the few places where they differ from wood.
{
const B = window.SYBrief, KIND = {wed: 'Weddings', wood: 'Wood', alu: 'Aluminum cards'}, X = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), str = (x, n) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : '';
const FACE = {script: ['Script'], classic: ['Classic'], show: ['Bold'], clean: ['Clean']}, SITE = 'https://say-yes-bz.vercel.app', DESIGN = {roses: 'Two photos and roses', fade: 'Photo fade', full: 'Full photo', oval: 'Portrait', palm: 'Palms', bloom: 'Hibiscus', sea: 'Sunset', letters: 'Initials', thread: 'One line', wreath: 'Laurel', paws: 'Paw prints', clean: 'Clean', block: 'Block', fret: 'Stone fret', heart: 'Heart in front'}, BACKS = {qr: 'A heart that scans', words: 'Just words', blank: 'Nothing'}, pic = w => /^[0-9a-f]{32}$/.test(w.photo) ? `${SITE}/api/photo?id=${w.photo}` : '', OPENS = {invite: 'Their wedding invitation', page: 'A page we make for them (needs a quote)', chat: 'A WhatsApp chat', link: 'Their own link'}, FOR = {valentine: 'Valentine’s', wedding: 'Wedding', couple: 'Anniversary', business: 'Business', memory: 'In memory', pet: 'Pet'};
PRODUCTS.wed = {name: 'Wedding invitation', styles: {boho: ['Boho'], noir: ['Noir and gold'], coast: ['Coast'], new: ['New design']}, icons: ['none'], make: () => { throw new Error('Not cut from wood'); }};
PRODUCTS.alu = {name: 'Aluminum card', styles: FACE, icons: ['none'], make: () => { throw new Error('Not cut from wood'); }};
PRICES.alu = 10;
const wood = {b: 'one', c: 'wood', e: 'line', r: 'm', m: 'none', f: 'script', k: 'green'}, kindOf = o => { const p = o.items[0] && o.items[0].p; return p === 'wed' || p === 'alu' ? p : 'wood'; };

const tidyWood = tidy;
tidy = function (o) {
  if (!o || o.p !== 'wed' && o.p !== 'alu') return tidyWood(o);
  const w = o.w && typeof o.w === 'object' && !Array.isArray(o.w) ? o.w : {};
  if (o.p === 'wed') return {...wood, p: 'wed', q: 1, s: Object.hasOwn(PRODUCTS.wed.styles, w.look) ? w.look : 'new', t: [str(w.a, 40), str(w.b, 40)].filter(Boolean), w};
  return {...wood, p: 'alu', q: Math.min(500, Math.max(1, Math.round(+o.q) || 1)), s: Object.hasOwn(FACE, w.face) ? w.face : 'script', t: [str(w.a, 40), str(w.b, 60)].filter(Boolean), w};
};

// little pictures for the order cards
const ENV = {boho: ['#c9a27a', '#b08660', '#a9522f', '#4a2e1f'], noir: ['#1b1713', '#0e0c0a', '#c9a14a', '#e9cf8f'], coast: ['#a9d2cd', '#7db4b1', '#d9634f', '#14474a'], new: ['#ff9db9', '#ff6a9b', '#fff', '#24122b']};
const HEART = 'M0 18C-26 0-22-20-10-20-4-20 0-15 0-11 0-15 4-20 10-20 22-20 26 0 0 18Z', pictureWood = picture;
picture = function (it, ...a) {
  if (it.p === 'wed') { const [p, d, wax, ink] = ENV[it.s] || ENV.new, i = n => X((str(n, 40).match(/\p{L}/u) || [''])[0].toUpperCase()); return `<svg viewBox="0 0 150 112" role="img" aria-label="Wedding invitation"><rect x="3" y="3" width="144" height="106" rx="6" fill="${p}"/><path d="M3 107L64 54M147 107L86 54" stroke="${d}" stroke-width="2.500"/><path d="M3 6L75 66 147 6" fill="${d}" fill-opacity=".45" stroke="${d}" stroke-width="2.500" stroke-linejoin="round"/><circle cx="75" cy="63" r="20" fill="${wax}"/><text x="75" y="69" text-anchor="middle" font-family="Georgia,serif" font-size="16" font-style="italic" fill="${it.s === 'new' ? ink : '#fff'}">${i(it.w.a)}&amp;${i(it.w.b)}</text></svg>`; }
  if (it.p === 'alu') { const [a, b] = [it.t[0] || '', it.t[1] || ''], w = it.w, photo = pic(w), heart = !w.design || w.design === 'heart', wide = !photo && !heart, room = wide ? 146 : 84, u = 'c' + Math.random().toString(36).slice(2, 8);
    const art = photo ? `<defs><linearGradient id="${u}"><stop stop-color="#000"/><stop offset=".45" stop-color="#fff"/></linearGradient><mask id="${u}m"><rect x="66" y="3" width="103" height="102" rx="7" fill="url(#${u})"/></mask></defs><image href="${photo}" x="66" y="3" width="103" height="102" preserveAspectRatio="xMidYMid slice" mask="url(#${u}m)" style="filter:grayscale(1) contrast(1.15)"/>` : heart ? `<g transform="translate(130 56) scale(1.600)"><path d="${HEART}" fill="#e3e7e9"/><path d="M-9-9h5v5h-5zM4-9h5v5h-5zM-3 2h5v5h-5zM-1-6h3v3h-3zM4 0h3v3h-3zM-8 0h3v3h-3z" fill="#17181a"/></g>` : `<text x="160" y="96" text-anchor="end" font-family="sans-serif" font-size="8" fill="#9aa1a5">${X(DESIGN[w.design] || '')}${w.photo === 'later' ? ', photo to come' : ''}</text>`;
    return `<svg viewBox="0 0 172 108" role="img" aria-label="Aluminum card"><rect x="2" y="2" width="168" height="104" rx="8" fill="#17181a"/>${art}<rect x="2" y="2" width="168" height="104" rx="8" fill="none" stroke="#8b9195" stroke-width="2"/><text x="12" y="54" font-family="${it.s === 'clean' ? 'sans-serif' : 'Georgia,serif'}" font-style="${it.s === 'script' ? 'italic' : 'normal'}" font-size="${Math.min(19, room * 1.7 / Math.max(5, a.length))}" fill="#fff">${X(a)}</text><text x="12" y="70" font-family="sans-serif" font-size="${Math.min(9, room * 1.7 / Math.max(9, b.length))}" fill="#c4cacd">${X(b)}</text></svg>`; }
  return pictureWood.call(this, it, ...a);
};

const b64 = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const away = w => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(w.date || ''); if (!m) return ''; const t = new Date(), n = Math.round((new Date(+m[1], m[2] - 1, +m[3]) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); return n < 0 ? 'Already happened' : n === 0 ? 'Today!' : n === 1 ? 'Tomorrow' : n < 90 ? n + ' days to go' : Math.round(n / 30.4) + ' months to go'; };
const lines = o => kindOf(o) === 'wed' ? B.lines(o.items[0].w) : o.items.filter(i => i.p === 'alu').map((i, n) => ['The card' + (o.items.length > 1 ? ' ' + (n + 1) : ''), [['For', FOR[i.w.kind]], ['Design', DESIGN[i.w.design]], ['Big line', i.w.a], ['Small line', i.w.b], [i.w.design === 'roses' ? 'Top line' : 'Phone or email', i.w.c], [i.w.design === 'roses' ? 'Place' : 'Address or website', i.w.d], ['Photo', i.w.photo === 'later' ? 'They’re sending it on WhatsApp' : pic(i.w) ? 'Theirs, on the card' : ''], ['Second photo', i.w.second && (i.w.second.photo === 'later' ? 'They’re sending it on WhatsApp' : pic(i.w.second) ? 'Theirs, on the card' : '')], ['Lettering', FACE[i.s][0]], ['Back', BACKS[i.w.back]], ['Words on the back', i.w.msg], ['The heart opens', OPENS[i.w.open]], ['Link or number', i.w.to], ['Color', i.w.color], ['How many', String(i.q)]].filter(x => str(x[1], 300))]);
const seeIt = o => { const i = o.items[0]; return i.p === 'wed' ? [B.link(i.w), 'See their invitation'] : [SITE + '/cards#d=' + b64({...i.w, face: i.s, q: i.q, id: o.id}), 'See the card and laser files']; };
let shown = '', again = () => {};

const css = document.createElement('style'); css.textContent = `
.kinds{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:14px 0 4px}.kinds button{display:block;text-align:left;background:var(--dark);color:#fff;border:2px solid transparent;border-radius:16px;padding:10px 14px 11px;min-height:0;font-weight:600;font-size:15px;line-height:1.3}.kinds button b{display:block;font:400 26px/1.15 "Lilita One","Arial Black",sans-serif}.kinds button small{display:block;font-size:14px;font-weight:500;color:#d6cbdc}.kinds button[aria-pressed=true]{background:#fff;color:var(--ink)}.kinds button[aria-pressed=true] small{color:var(--mute)}
#pgT .kinds{margin-bottom:14px}@media(max-width:700px){.kinds{grid-template-columns:repeat(2,minmax(0,1fr))}.kinds button{padding:8px 12px 9px}.kinds button b{font-size:22px}}
.obig{background:radial-gradient(circle at 50% 45%,#6b5a75,#3b3340 58%,#2a262e);border-radius:18px;display:grid;place-items:center;min-height:240px;padding:26px}.obig svg{width:min(100%,400px);height:auto;filter:drop-shadow(0 18px 18px #0008)}
.odet section+section{margin-top:18px;padding-top:16px;border-top:1px solid var(--line)}.odet dl{display:block;margin:6px 0 0}.odet dl div{display:grid;grid-template-columns:150px minmax(0,1fr);gap:12px;padding:6px 0}.odet dd{white-space:pre-line}
@media(max-width:600px){.odet dl div{grid-template-columns:112px minmax(0,1fr)}}`;
document.head.append(css);

window.SYO = {
  is: o => kindOf(o) !== 'wood',
  // a page or site made for the card is priced by hand
  quote: o => o.items.some(i => i.p === 'alu' && i.w.open === 'page'),
  show: o => !shown || kindOf(o) === shown,
  // what an order is worth: the price you set, or the price list. Weddings and pages count once you set their price.
  amt: o => o.total ?? (window.SYO.is(o) && (kindOf(o) === 'wed' || window.SYO.quote(o)) ? 0 : totalOf(o.items, prices) ?? 0),
  shown: () => shown,
  // four totals: everything together, then weddings, wood and cards on their own. Tap one to see only those.
  tiles(all) {
    const T = (k, name) => { const L = all.filter(o => o.status !== 'cancelled' && (!k || kindOf(o) === k)), sum = L => L.reduce((s, o) => s + window.SYO.amt(o), 0), owed = sum(L.filter(o => !o.paidAt)), bare = L.filter(o => !window.SYO.amt(o)).length;
      return `<button data-y="${k}" aria-pressed="${k === shown}">${name}<b>${cash(sum(L))}</b><small>${L.length} order${L.length === 1 ? '' : 's'}${owed ? ', ' + cash(owed) + ' owed' : ''}${bare ? ', ' + bare + ' to price' : ''}</small></button>`; };
    return `<div class="kinds" role="group" aria-label="Kind of order">${T('', 'All together')}${Object.keys(KIND).map(k => T(k, KIND[k])).join('')}</div>`;
  },
  begin(all, render) {
    again = render; let el = document.getElementById('kinds'); if (!el) { el = document.createElement('div'); el.id = 'kinds'; document.getElementById('tools').before(el); for (const box of [el, document.getElementById('pgT')]) box.addEventListener('click', e => { const b = e.target.closest('.kinds [data-y]'); if (b) { shown = b.dataset.y; again(); } }); }
    const html = window.SYO.tiles(all); if (el.innerHTML !== html) el.innerHTML = html;
  },
  // on Stats: the shop visits are about the wood shop, so they step aside for weddings and cards
  stats(box) { if (shown !== 'wed' && shown !== 'alu') return; const V = ['Visits', 'Visits each day', 'From visit to order', 'Scans by location', 'Most looked at', 'Where visitors came from', 'Phone or computer', 'Country']; for (const e of box.querySelectorAll('.box, .kpi')) if (V.includes(e.querySelector('h3, p')?.textContent)) e.remove(); box.querySelector(':scope > p:last-child')?.remove(); },
  kind: o => KIND[kindOf(o)],
  file: () => ({'': 'all-orders', wed: 'wedding-orders', wood: 'wood-orders', alu: 'card-orders'})[shown],
  what: o => { const i = o.items[0], w = i.w; return i.p === 'wed' ? `Wedding, ${B.day(w.date, {day: 'numeric', month: 'short', year: 'numeric'}) || 'no date yet'}. ${PRODUCTS.wed.styles[i.s][0]}, ${B.pack(w)}${w.guests ? ', ' + str(String(w.guests), 6) + ' guests' : ''}` : `${o.items.reduce((s, i) => s + i.q, 0)} aluminum card${o.items.reduce((s, i) => s + i.q, 0) > 1 ? 's' : ''}: ${i.t[0] || ''}${window.SYO.quote(o) ? '. Wants a page, needs a quote' : ''}`; },
  // words for the WhatsApp button; empty means the board's own words fit
  say: (o, k) => { if (window.SYO.quote(o) && k === 'got') return `Hi ${(o.customer.name.trim().split(/\s+/)[0]) || 'there'}! We got your request ${o.id} for ${o.items[0].q} aluminum card${o.items[0].q > 1 ? 's' : ''} with a page behind the heart. Tell us what you’d like on the page and we’ll send you a price.`; if (kindOf(o) !== 'wed') return ''; const w = o.items[0].w, n = (str(w.who, 40) || str(w.a, 40)).split(' ')[0] || 'there'; return {
    got: `Hi ${n}! We got your wedding order ${o.id}: ${B.names(w)}, ${B.day(w.date) || 'date not set yet'}. Let’s go over the package and the price.`,
    making: `Hi ${n}! We’re building your invitation now. You’ll see it before anyone else does.`,
    ready: `Hi ${n}! Your invitation is ready to look at. Tell us what you’d like to change.`,
    sent: `Hi ${n}! You’re live. Every guest’s link is ready to send from your app.`,
    here: `Hi ${n}! Congratulations to you both, from all of us at Say Yes Belize!`}[k] || ''; },
  page(o, H) {
    const w = o.items[0].w, wed = kindOf(o) === 'wed', [href, label] = seeIt(o), fact = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`, at = t => new Date(t).toLocaleString(undefined, {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'});
    const log = [...o.log.map(x => [x.at, H.NAME[x.s] || x.s]), ...Object.entries(o.said).filter(([k]) => H.SAY[k]).map(([k, t]) => [t, 'Messaged: ' + H.SAY[k][0].toLowerCase()]), ...(o.paidAt ? [[o.paidAt, 'Paid']] : [])].sort((a, b) => a[0] < b[0] ? -1 : 1);
    H.box.dataset.id = o.id; H.box.innerHTML = `<div class="row" style="margin-top:14px"><button data-a="back">Back</button><a class="btn hot" href="${X(href)}" target="_blank" rel="noopener">${label}</a><button data-y="copy">Copy everything</button>${wed ? '<button data-y="build">Copy the build file</button>' : ''}</div>
    <div class="two"><div class="obig">${picture(o.items[0])}</div><div class="box">${H.fromTag(o)}<p class="who" style="font-size:24px;margin:8px 0 0">${X(o.customer.name || 'No name')}<span style="font-size:30px">${o.total === null ? '' : cash(o.total)}</span></p>${wed && away(w) ? `<p class="due" style="margin:2px 0 0;color:var(--pink)">${away(w)}</p>` : ''}${o.needBy ? `<p class="due${H.isLate(o) ? ' late' : ''}" style="margin:2px 0 0">${wed ? 'Invitations go out. ' : ''}${H.dueText(o)}</p>` : ''}<div class="pills">${H.stPill(o)}${H.payPill(o)}</div>${H.prog(o)}${H.acts(o)}<dl>${fact('Ordered', H.stamp(o))}${fact('WhatsApp', X(o.customer.phone) || 'None')}${wed ? '' : fact('Delivery', H.shipCell(o))}${fact('Price', `<label class="row" for="t${o.id}">BZ$<input id="t${o.id}" data-a="total" inputmode="decimal" value="${o.total ?? ''}" placeholder="Not set"></label>`)}${o.note ? fact('Note', X(o.note)) : ''}</dl>${log.length ? `<p class="log">${log.map(([t, s]) => `${X(s)}, ${at(t)}`).join('<br>')}</p>` : ''}</div></div>
    <div class="box odet">${lines(o).map(([t, L]) => `<section><h3>${X(t)}</h3><dl>${L.map(([k, v]) => `<div><dt>${X(k)}</dt><dd>${X(v)}</dd></div>`).join('')}</dl></section>`).join('')}</div>
    <div class="row" style="margin-top:20px">${o.status === 'cancelled' ? `<button data-a="del">${H.ask === o.id ? 'Tap again to delete for good' : 'Delete this order'}</button>` : `<button data-a="cancel">${H.ask === o.id ? 'Tap again to cancel' : 'Cancel this order'}</button>`}</div>`;
    const put = async (t, m) => { try { await navigator.clipboard.writeText(t); H.tell(m); } catch (e) { H.tell('Copying is blocked here.'); } };
    H.box.querySelector('[data-y=copy]').onclick = () => put(`Order ${o.id}\n${o.customer.name}, ${o.customer.phone}\n\n` + lines(o).map(([t, L]) => t.toUpperCase() + '\n' + L.map(([a, v]) => `${a}: ${v}`).join('\n')).join('\n\n'), 'Everything copied.');
    if (wed) H.box.querySelector('[data-y=build]').onclick = () => put(JSON.stringify(B.wedding(w), null, 2), 'Build file copied. It drops straight into the invitation template.');
  }
};
}
