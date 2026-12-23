// The working sample of the couple's app (SYApp) and the small guest + couple pair (SYPair).
// Same screens as the real admin (Guests, Songs, WhatsApp, Seating, Stats), made-up guests, nothing is sent.
{
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const Y = 'yes', N = 'no', W = 'wait';
// name, kind, people [name, reply, table], opened?, sent?, song, message
const ROWS = [
  ['Gomez family', 'Family', [['Mr. Gomez', W], ['Mrs. Gomez', W], ['Sofia', W], ['Leo', W]], 1, 1],
  ['Aunt Rosa', 'Single', [['Rosa Castillo', Y, 1]], 1, 1, 'At Last by Etta James', 'I already have my dress!'],
  ['Jade + guest', 'Couple', [['Jade Usher', Y, 2], ['Omar Flores', Y, 2]], 1, 1, 'September by Earth, Wind & Fire'],
  ['Tun family', 'Family', [['Rene Tun', Y, 3], ['Alma Tun', Y, 3], ['Kai Tun', Y, 3]], 1, 1, '', 'Kai is practicing his dance moves.'],
  ['Mia Chan', 'Single', [['Mia Chan', N]], 1, 1, '', 'I’ll be off the island that week. Sending love.'],
  ['Uncle Will', 'Couple', [['Will Young', W], ['Dee Young', W]], 1, 1],
  ['Castillo family', 'Family', [['Hugo Castillo', Y, 1], ['Ines Castillo', Y, 1], ['Nina Castillo', Y, 1], ['Beto Castillo', Y, 1]], 1, 1, 'Could You Be Loved by Bob Marley'],
  ['Grandma Elsie', 'Single', [['Elsie Marin', Y]], 1, 1, 'Unforgettable by Nat King Cole', 'Save me a seat near the front.'],
  ['Pastor James', 'Single', [['James Reid', Y]], 1, 1],
  ['Bri + guest', 'Couple', [['Bri Moreno', Y], ['Alex Pott', Y]], 1, 1],
  ['Luis Perez', 'Single', [['Luis Perez', W]], 0, 1],
  ['DJ Kev', 'Single', [['Kevin Hall', W]], 0, 0],
];
const fresh = () => ROWS.map((p, i) => ({id: i, n: p[0], k: p[1], m: p[2].map(x => ({n: x[0], r: x[1], t: x[2] || 0})), open: !!p[3], sent: !!p[4], song: p[5] || '', msg: p[6] || '', fresh: 0}));
const T = [[1, 'Family', 20, 30], [2, 'Friends', 52, 22], [3, 'Neighbours', 82, 34], [4, 'By the ocean', 30, 74], [5, 'Work', 70, 76]].map(t => ({id: t[0], n: t[1], x: t[2], y: t[3]})), CAP = 8;
const VIEWS = {v: [18, 22, 31, 26, 40, 35, 29, 44, 52, 47, 38, 55, 61, 49]}; // page views, last 14 days
const FEED0 = [['Uncle Will', 'opened the RSVP page', '12 min ago'], ['Grandma Elsie', 'said yes', '1 hour ago'], ['Bri + guest', 'said yes for 2', '3 hours ago'], ['Pastor James', 'added the date to his calendar', 'yesterday']];
let uid = 0;
const ICON = {
  guests: '<path d="M16 19v-1.5A3.5 3.5 0 0 0 12.5 14h-5A3.5 3.5 0 0 0 4 17.5V19"/><circle cx="10" cy="7.5" r="3.5"/><path d="M20 19v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 4.3a3.5 3.5 0 0 1 0 6.4"/>',
  songs: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  whatsapp: '<path d="M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.2A8.5 8.5 0 1 1 20 11.5Z"/>',
  seating: '<circle cx="12" cy="12" r="4"/><circle cx="12" cy="3.5" r="1.5"/><circle cx="12" cy="20.5" r="1.5"/><circle cx="3.5" cy="12" r="1.5"/><circle cx="20.5" cy="12" r="1.5"/>',
  stats: '<path d="M3 20h18M6 16v-5M11 16V7M16 16v-8M21 16v-3"/>'};
const TABS = {guests: ['Guests', 'Every reply, name by name.'], songs: ['Songs', 'Song requests and notes from your guests.'], whatsapp: ['WhatsApp', 'Each guest’s own link, ready to send.'], seating: ['Seating', 'Tap a name, then tap a table.'], stats: ['Stats', 'Who opened it, and when.']};
const PACK = {guests: 'Comes with every package.', whatsapp: 'Comes with every package.', songs: 'Comes with Signature and Luxe.', stats: 'Comes with Signature and Luxe.', seating: 'Comes with Luxe.'};
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const tiles = a => `<dl class="tiles">${a.map(([l, v, c]) => `<div class="${c || ''}"><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

// ---- one sample app. Each one keeps its own guests, so the guided phone and the laptop never mix.
window.SYApp = (box, {quiet = false} = {}) => {
const me = ++uid, S = {}; let P, FEED;
const all = () => P.flatMap(p => p.m), num = r => all().filter(m => m.r === r).length, due = () => P.filter(p => p.sent).flatMap(p => p.m).filter(m => m.r === W).length, at = t => all().filter(m => m.t === t), st = p => p.m.some(m => m.r === Y) ? Y : p.m.every(m => m.r === N) ? N : W;
const pill = p => { const s = st(p), y = p.m.filter(m => m.r === Y).length; return !p.sent ? '<span class="pill off">Not invited</span>' : s === Y ? `<span class="pill yes">Yes · ${y}</span>` : s === N ? '<span class="pill no">No</span>' : '<span class="pill">Waiting</span>'; };
const person = (p, i) => `${p.id}-${i}`;

const V = {
  guests() {
    const F = [['all', 'All'], [Y, 'Yes'], [N, 'No'], [W, 'Waiting'], ['new', 'Not invited']], ok = p => S.f === 'all' || (S.f === 'new' ? !p.sent : p.sent && st(p) === S.f), L = P.filter(ok).sort((a, b) => b.fresh - a.fresh);
    return tiles([['Attending', num(Y), 'g'], ['Declined', num(N), 'r'], ['Awaiting reply', due(), 'w'], ['Not invited', P.filter(p => !p.sent).flatMap(p => p.m).length]]) +
      `<div class="chips" role="group" aria-label="Show guests">${F.map(([k, n]) => `<button data-f="${k}" aria-pressed="${S.f === k}">${n}</button>`).join('')}</div>
      <ul class="list">${L.map(p => `<li class="${p.fresh ? 'fresh' : ''}"><div><b>${esc(p.n)}</b><small>${p.k}, ${p.m.length} seat${p.m.length > 1 ? 's' : ''}. ${!p.sent ? 'Not sent yet' : st(p) !== W ? 'Replied' : p.open ? 'Opened, no reply yet' : 'Not opened yet'}</small></div>${pill(p)}${st(p) === W ? `<button class="nudge" data-wa-to="${p.id}">${p.sent ? 'Remind' : 'Invite'}</button>` : ''}</li>`).join('') || '<li><small>Nobody here.</small></li>'}</ul>`;
  },
  songs() {
    const L = P.filter(p => p.song), M = P.filter(p => p.msg);
    return `<div class="two"><section><h4>Requested songs <i>${L.length}</i></h4><button class="act dj" data-dj>Copy list for the DJ</button><ul class="list">${L.map(p => `<li><div><b>${esc(p.song)}</b><small>For ${esc(p.n)}</small></div></li>`).join('')}</ul></section><section><h4>Guest messages <i>${M.length}</i></h4><ul class="list">${M.map(p => `<li><div><b class="q">“${esc(p.msg)}”</b><small>${esc(p.n)}</small></div></li>`).join('')}</ul></section></div>`;
  },
  whatsapp() {
    const L = P.filter(p => !p.sent || st(p) === W), p = P[S.wa] && L.includes(P[S.wa]) ? P[S.wa] : L[0]; if (p) S.wa = p.id;
    return `<div class="two wa"><section><h4>To send <i>${L.length}</i></h4><ul class="list">${L.map(x => `<li><button class="pickp" data-wa-to="${x.id}" aria-pressed="${x === p}"><b>${esc(x.n)}</b><small>${x.sent ? x.nudged ? 'Reminder sent' : 'Invited, no reply yet' : 'Not invited yet'}</small></button></li>`).join('')}</ul></section>
      <section class="chat">${p ? `<p class="bub">${p.sent ? `Hi ${esc(p.n)}! A little reminder: we’d love to know if you can make it on 12 June.` : `Hi ${esc(p.n)}! You’re invited to our wedding on 12 June 2027.`}<br>Your own invitation:<br><u>your-wedding-link/${esc(p.n.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, ''))}</u><span>${p.nudged ? '✓✓' : ''}</span></p><button class="act" data-send="${p.id}"${p.nudged ? ' disabled' : ''}>${p.nudged ? 'Sent' : 'Send on WhatsApp'}</button>` : '<p>Everyone has replied.</p>'}</section></div>`;
  },
  seating() {
    const un = P.flatMap(p => p.m.map((m, i) => ({m, k: person(p, i)}))).filter(x => x.m.r === Y && !x.m.t), t = T.find(t => t.id === S.table), seated = at(t.id);
    return `<div class="seat"><section class="pool"><h4>Not seated yet <i>${un.length}</i></h4><div class="names">${un.map(x => `<button data-pick="${x.k}" aria-pressed="${S.pick === x.k}">${esc(x.m.n)}</button>`).join('') || '<small>Everyone attending has a seat.</small>'}</div>
      <h4>Table ${t.id} <small>${t.n}, ${seated.length} of ${CAP}</small></h4><div class="names in-t">${P.flatMap(p => p.m.map((m, i) => ({m, k: person(p, i)}))).filter(x => x.m.t === t.id).map(x => `<button data-up="${x.k}" aria-label="Take ${esc(x.m.n)} off table ${t.id}">${esc(x.m.n)} ×</button>`).join('') || '<small>Empty for now.</small>'}</div></section>
      <section class="room${S.top ? ' flat' : ''}${S.pick ? ' go' : ''}"><button class="flip" data-top>${S.top ? '3D view' : 'Top view'}</button><div class="floor">${T.map(t => { const n = at(t.id).length; return `<button class="tb" data-table="${t.id}" aria-pressed="${S.table === t.id}" aria-label="Table ${t.id}, ${t.n}, ${n} of ${CAP} seated" style="left:${t.x}%;top:${t.y}%">${Array.from({length: CAP}, (_, i) => `<i class="${i < n ? 'on' : ''}" style="transform:rotate(${i * 45}deg) translateY(-52px)"></i>`).join('')}<b>${t.id}</b><small>${n}/${CAP}</small></button>`; }).join('')}<span class="dance">Dance floor</span></div></section></div>`;
  },
  stats() {
    const max = Math.max(...VIEWS.v), sum = VIEWS.v.reduce((a, b) => a + b, 0), sent = P.filter(p => p.sent).length;
    return tiles([['Page views', sum], ['Invitations sent', sent], ['Opened', P.filter(p => p.open).length], ['Replied', P.filter(p => p.sent && st(p) !== W).length, 'g']]) +
      `<section class="card"><h4>Page views per day <small>Last 14 days</small></h4><div class="bars" role="img" aria-label="Page views per day, from ${VIEWS.v[0]} up to a peak of ${max}">${VIEWS.v.map(v => `<i style="height:${v / max * 100}%"></i>`).join('')}</div></section>
      <ul class="list">${FEED.map(f => `<li><div><b>${esc(f[0])}</b> ${esc(f[1])}</div><small class="when">${f[2]}</small></li>`).join('')}</ul>`;
  }
};

// ---- frame
box.innerHTML = `<div class="demo"><div class="side"><div class="mono"><span>A<em>&amp;</em>M</span><b>Ana &amp; Marco</b></div><div class="tabs" role="tablist" aria-label="App screens">${Object.entries(TABS).map(([k, v]) => `<button role="tab" id="t${me}-${k}" data-view="${k}" aria-controls="s${me}">${ico(k)}<span>${v[0]}</span></button>`).join('')}</div></div><div class="main"><div class="bar"><h3></h3><p></p></div><div class="screen" id="s${me}" role="tabpanel" tabindex="-1"></div><p class="toast" role="status"></p></div></div>`;
const at$ = q => box.querySelector(q);
let hush;
const say = t => { const e = at$('.toast'); e.textContent = t; e.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => e.classList.remove('on'), 2600); };
const NAME = {guests: 'Guest management', songs: 'Songs & messages', whatsapp: 'WhatsApp send list', stats: 'Link analytics', seating: 'Seating'};
const api = {S, box, say, onview: null};
function draw() {
  for (const b of box.querySelectorAll('[role=tab]')) b.setAttribute('aria-selected', b.dataset.view === S.view);
  at$('.bar h3').textContent = NAME[S.view]; at$('.bar p').textContent = TABS[S.view][1];
  const sc = at$('.screen'), y = sc.dataset.v === S.view ? sc.scrollTop : 0; sc.innerHTML = V[S.view](); sc.dataset.v = S.view; sc.scrollTop = y; sc.setAttribute('aria-labelledby', `t${me}-${S.view}`);
  api.onview && api.onview(S.view, PACK[S.view]);
}
api.draw = draw;
api.reset = view => { P = fresh(); FEED = FEED0.slice(); Object.assign(S, {view: view || 'guests', f: 'all', pick: null, table: 4, wa: 11, top: false}); at$('.toast').classList.remove('on'); draw(); };
api.show = view => { S.view = view; draw(); };
// the Gomez family's reply arrives
api.reply = (r = [Y, Y, Y, Y]) => { const G = P[0], n = r.filter(x => x === Y).length; G.m.forEach((m, i) => { m.r = r[i]; m.t = 0; }); G.fresh = 1; if (n) G.song = 'Is This Love by Bob Marley'; FEED.unshift(['Gomez family', n ? `said yes for ${n}` : 'said no', 'just now']); draw(); say('New RSVP: Gomez family'); G.fresh = 0; };
box.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; let focus = '';
  if (d.view) S.view = d.view;
  else if (d.f) { S.f = d.f; focus = `[data-f="${d.f}"]`; }
  else if (d.waTo) { S.wa = +d.waTo; S.view = 'whatsapp'; focus = `.pickp[data-wa-to="${d.waTo}"]`; }
  else if (d.send) { const p = P[d.send], first = !p.sent; p.sent = true; p.nudged = true; say(first ? `Marked as sent to ${p.n}` : `Reminder marked for ${p.n}`); focus = `.pickp[data-wa-to="${d.send}"]`; }
  else if (d.pick) { S.pick = S.pick === d.pick ? null : d.pick; focus = `[data-pick="${d.pick}"]`; }
  else if (d.up) { const [p, i] = d.up.split('-'); P[p].m[i].t = 0; }
  else if (d.table) { S.table = +d.table; focus = `[data-table="${d.table}"]`;
    if (S.pick) { const [p, i] = S.pick.split('-'), m = P[p].m[i]; if (at(S.table).length >= CAP) say(`Table ${S.table} is full`); else { m.t = S.table; S.pick = null; say(`${m.n} is at table ${S.table}`); } } }
  else if ('top' in d) { S.top = !S.top; focus = '[data-top]'; }
  else if ('dj' in d) { let ok = quiet; if (!quiet) try { await navigator.clipboard.writeText(P.filter(p => p.song).map(p => p.song).join('\n')); ok = true; } catch (x) {} say(ok ? 'Song list copied' : 'Copying is blocked here'); return; }
  draw(); if (focus && !quiet) at$(focus)?.focus({preventScroll: true});
});
api.reset();
return api;
};

// ---- the small pair on the home page: a guest replies, the couple hears about it
window.SYPair = (g, c) => {
  const NAMES = ['Mr. Gomez', 'Mrs. Gomez', 'Sofia', 'Leo'], REST = [['Aunt Rosa', 1], ['Tun family', 3], ['Uncle Will', -1], ['Mia Chan', 0]], base = {y: 14, n: 1, w: 3};
  let me, sent; const pill = n => n < 0 ? '<span class="pill">Waiting</span>' : n ? `<span class="pill yes">Yes · ${n}</span>` : '<span class="pill no">No</span>';
  const api = {quiet: false, reset() { me = [1, 1, 1, 1]; sent = false; draw(); }, done: () => sent};
  function draw() {
    const n = me.reduce((a, b) => a + b, 0);
    g.innerHTML = sent ? `<p class="scr">${n ? 'See you there!' : 'We’ll miss you'}</p><p class="mid">${n ? `${n} of 4 coming.` : 'Thanks for telling us.'}</p><button class="send ghost" data-again>Change it</button>`
      : `<p class="scr">Will you join us?</p>${NAMES.map((m, i) => `<div class="who"><span>${m}</span><button data-me="${i}" aria-pressed="${!!me[i]}" aria-label="${m}: ${me[i] ? 'yes' : 'no'}, tap to change">${me[i] ? 'Yes' : 'No'}</button></div>`).join('')}<button class="send" data-go>Send reply</button>`;
    c.innerHTML = `<div class="mh"><b>Guest list</b><span>Live</span></div><dl><div class="g"><dt>Yes</dt><dd>${base.y + (sent ? n : 0)}</dd></div><div class="r"><dt>No</dt><dd>${base.n + (sent ? 4 - n : 0)}</dd></div><div class="w"><dt>Waiting</dt><dd>${base.w + (sent ? 0 : 4)}</dd></div></dl><ul>${[['Gomez family', sent ? n : -1], ...REST].map(([a, b], i) => `<li class="${!i && sent ? 'fresh' : ''}"><b>${a}</b>${pill(b)}</li>`).join('')}</ul>${sent ? `<div class="ping"><i>A&amp;M</i><p><b>New RSVP: Gomez family</b>${n ? `${n} attending` : ''}${n && n < 4 ? ', ' : ''}${n < 4 ? `${4 - n} can’t come` : ''}</p></div>` : ''}`;
  }
  g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.me) me[d.me] = me[d.me] ? 0 : 1; if ('go' in d) sent = true; if ('again' in d) sent = false; draw(); if (!api.quiet) (d.me ? g.querySelector(`[data-me="${d.me}"]`) : g.querySelector('button')).focus({preventScroll: true}); });
  api.reset(); return api;
};
}
