// The WhatsApp bot. It only speaks when it hears a keyword or someone taps one of its buttons, and passes everything else to Trey.
// Meta calls /hook with each message. Replies go out from whichever number was messaged, so an old and a new number can run side by side.
// Two keys from Meta make it work: one lets it reply, the other proves a message came from Meta.
// They're either in this project's settings (WA_TOKEN, WA_SECRET) or pasted on the bot page, which keeps them encrypted in a private file. They're never sent back out.
import {createCipheriv, createDecipheriv, createHash, createHmac, randomBytes} from 'node:crypto';
const SITE = 'https://say-yes-bz.vercel.app', GRAPH = 'https://graph.facebook.com/v25.0/', FILE = 'bot.json', TREY = '5016308373', DAY = 864e5;

const START = [
  // what each email and post tells people to send
  {id: 'quote', name: 'Free quote', hint: 'Names, date and guests', words: ['yes', 'quote', 'free quote'], say: 'You said yes 💍 Let’s get you a free quote today.\n\nSend me this in one message:\n• Both your names\n• Your date, or just the month\n• Where, and about how many guests\n\nWe’ll message you with your price.', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
  {id: 'packages', name: 'Wedding packages', hint: 'From BZ$300', words: ['package', 'packages', 'wedding', 'invitation', 'invitations', 'invite', 'invites'], say: 'Here’s how it works 💍 Your invitation opens like a letter right on WhatsApp, guests tap to answer, and your phone goes off every time one does.\n\nThere are three packages. Tap one to see what’s inside.', go: ['essential', 'signature', 'luxe', 'quote', 'trey']},
  {id: 'venue', name: 'For venues', hint: 'A real headcount, early', words: ['venue'], only: true, say: 'Good to hear from you 💍 Here’s what your venue gets:\n\n• Guests answer by name with meals and allergies, so your kitchen gets a real count\n• With our top package, the couple seats the whole room in 3D before anyone arrives\n• You pay nothing. The couple deals with us, from BZ$300\n\nTell me your name and about how many weddings you host a year. We’ll take it from there.', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
  {id: 'stay', name: 'For places to stay', hint: 'Proposals and honeymoons', words: ['stay'], only: true, say: 'Good to hear from you 💍 When a couple says yes at your place:\n\n• You send them our link, and their invitation starts with you\n• Your name goes right where every guest looks for directions\n• You pay nothing. The couple deals with us, from BZ$300\n\nTell me your name and whether you host weddings too, or just the proposal and honeymoon. We’ll take it from there.', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
  {id: 'planner', name: 'For planners', hint: 'Guests fill in the list for you', words: ['planner'], only: true, say: 'Good to hear from you 💍 Here’s what comes off your plate:\n\n• Yes or no by name, with meals and allergies, filled in by the guests\n• Song requests and messages for the couple, all in one place\n• With our top package, a 3D seating chart and check-in at the door\n\nThe couple deals with us, from BZ$300. Tell me your name and when your next wedding is. We’ll take it from there.', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
  {id: 'photo', name: 'For photographers', hint: 'Your work, your name, your link', words: ['photo', 'photographer'], only: true, say: 'Good to hear from you 📸 Here’s the idea:\n\n• Your photos go inside the invitation, so every guest sees your work before the dress\n• Your name and your link go on it too\n• Send us a couple and we’ll look after you. We’ll agree the referral with you directly\n\nTell me your name and your Instagram. We’ll take it from there.', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
  {id: 'partner', name: 'Work with us', hint: 'Flowers, music, decor and more', words: ['partner', 'partners', 'work with you', 'work together'], say: 'Good to hear from you 💍 We want every wedding in Belize on Say Yes in 2027, and we’d like to do it with you.\n\nSend us a couple and we’ll look after you. When a couple asks us who to call, we want your name ready.\n\nTell me your name and what you do. We’ll take it from there.', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
  {id: 'referral', name: 'Referrals', hint: 'Send a couple our way', words: ['referral', 'referrals', 'refer', 'commission'], say: 'Send us a couple and we’ll look after you 💍 We agree each referral one by one, so it fits what you do.\n\nTell me your name, what you do and how you’d like it to work.', go: ['sample', 'trey'], ask: true, tell: true},
  {id: 'features', name: 'What it does', hint: 'RSVP, seating, songs and more', words: ['features', 'seating', '3d seating', 'song requests', 'rsvp', 'guest list'], say: 'One link, the whole wedding:\n\n• RSVP by name on WhatsApp, with meals and allergies\n• A guest list that updates itself\n• Song requests and messages from guests\n• An app that goes off when someone answers\n• 3D seating and check-in at the door\n\nEvery package has the RSVP and guest list. The rest comes with Signature and Luxe.', go: ['packages', 'quote', 'sample']},
  {id: 'virtual', name: 'Get set up', hint: 'Names, date and guests', words: ['virtual', 'set up', 'setup', 'set me up', 'get started'], say: 'Let’s get you set up 💌\n\nSend me this in one message:\n• Both your names\n• Your wedding date\n• About how many guests\n\nWe’ll get back to you with your price.\n\nWant to see yours right now? Watch it come together with your names on it. It takes about five minutes:\nhttps://say-yes-bz.vercel.app/start', go: ['trey'], ask: true},
  {id: 'essential', name: 'Essential', hint: 'From BZ$300', words: ['essential'], say: '*Essential*, from BZ$300\n\n• Invitation website with the opening envelope\n• Your pick of our looks\n• A private link for every guest, couple or family\n• Replies per person, with meals and allergies\n• Live guest list and WhatsApp send list\n• Add to calendar', go: ['virtual', 'packages', 'trey']},
  {id: 'signature', name: 'Signature', hint: 'Custom quote, a look that’s only yours', words: ['signature'], say: '*Signature*, custom quote\n\nEverything in Essential, plus:\n• A look designed just for you\n• Your story with swipeable photos\n• Song requests and messages\n• Admin app with live alerts\n• See who opened it', go: ['virtual', 'packages', 'trey']},
  {id: 'luxe', name: 'Luxe', hint: 'Custom quote, seating and check-in too', words: ['luxe'], say: '*Luxe*, custom quote\n\nEverything in Signature, plus:\n• QR check-in at the door\n• Seating chart with a 3D room\n• A shared photo drive for your guests', go: ['virtual', 'packages', 'trey']},
  {id: 'sample', name: 'See a sample', hint: 'Break the seal on one', words: ['sample', 'demo', 'example', 'see one'], say: 'Go on, break the seal. It opens in your browser, no app and no login. Tap yes like a guest would and see what happens.', go: [], url: {label: 'Break the seal', href: SITE + '/invite.html?look=noir'}},
  {id: 'menu', name: 'Main menu', hint: '', words: ['menu', 'hi', 'hello', 'hey', 'start', 'good morning', 'good afternoon', 'good evening'], only: true, say: 'Hi, you’ve reached Say Yes Belize 💍 What are you here for?', go: ['quote', 'packages', 'cards', 'wood', 'price', 'track', 'trey']},
  {id: 'price', name: 'Prices', hint: 'The quick list', words: ['price', 'prices', 'cost', 'how much', 'pricing'], say: 'The quick list, in Belize dollars:\n\n💌 Wedding invitations, from $300\n💳 Aluminum cards, $10 each\n🐾 Wood pet tags, $8 to $10\n🔑 Wood keyrings, $5\n\nWant something custom? We’ll quote you.', go: ['packages', 'cards', 'wood']},
  {id: 'cards', name: 'Aluminum cards', hint: 'Your photo in metal, BZ$10', words: ['cards', 'aluminum', 'aluminium', 'metal card', 'photo card'], say: 'Your photo and your words, engraved in metal, with a heart that opens whatever you want when someone scans it. BZ$10 each, 15 designs.', go: [], url: {label: 'Design a card', href: SITE + '/aluminum'}},
  {id: 'wood', name: 'Wood gifts', hint: 'Keyrings, pet tags and more', words: ['wood', 'wooden', 'gift', 'gifts', 'keyring', 'keyrings', 'keychain', 'pet tag', 'dog tag'], say: 'Cut and engraved here in Belize. Keyrings are BZ$5 and pet tags are BZ$8 to $10. Type a name and see yours in 3D before you order.', go: [], url: {label: 'Open the wood shop', href: SITE + '/wood'}},
  {id: 'delivery', name: 'Delivery', hint: '', words: ['delivery', 'deliver', 'shipping', 'pickup', 'pick up'], say: 'Cards and wood gifts are delivered free in San Ignacio and Santa Elena. Anywhere else in Belize, you choose the carrier and pay them when it arrives.\n\nWedding invitations go out on WhatsApp, so there’s nothing to ship.', go: ['cards', 'wood', 'trey']},
  {id: 'time', name: 'How long it takes', hint: '', words: ['how long', 'how soon', 'turnaround', 'rush'], say: 'That depends on what you need. Send me what it is and the day you need it by, in one message, and we’ll tell you if we can make it.', go: [], ask: true},
  {id: 'track', name: 'Track my order', hint: 'Have your order code ready', words: ['track', 'tracking', 'my order', 'order status'], say: 'Got your order code? Type it in here and see what stage yours is at.', go: [], url: {label: 'Track it', href: SITE + '/track'}},
  {id: 'trey', name: 'Talk to us', hint: 'A real person', words: ['trey', 'human', 'person', 'agent', 'call me'], say: 'You got it. Tap below and you’re talking to a real person.', go: [], hand: true}
].map(r => ({url: null, only: false, ask: false, hand: false, tell: false, on: true, ...r}));
// Keywords added after the bot page was first saved. Each joins an older saved list once, unless its words are already in use there.
// what a bride's YES opens with, so she says who she is
const ASK = 'YES, I want a free quote!\n\nOur names: \nWedding date: \nWhere: \nGuests: ';
const NOW = 4, NEW = {3: [], 4: [], 2: ['quote', 'venue', 'stay', 'planner', 'photo', 'partner', 'referral', 'features', 'sample']};
// Dec 28: customers never read Trey's name or the word bot. Swaps the old lines in a list that was already saved.
const PLAIN = [
  ['Trey will take it from there.', 'We’ll take it from there.'],
  ['Trey will message you with your price.', 'We’ll message you with your price.'],
  ['Trey agrees the referral with you himself', 'We’ll agree the referral with you directly'],
  ['Trey agrees each referral himself, so it fits what you do.', 'We agree each referral one by one, so it fits what you do.'],
  ['Trey will get back to you with your price.', 'We’ll get back to you with your price.'],
  ['Trey will quote you.', 'We’ll quote you.'],
  ['and Trey will tell you if he can make it.', 'and we’ll tell you if we can make it.'],
  ['Hi, you’ve reached Say Yes Belize 💍 I’m the quick-answer bot. What are you here for?', 'Hi, you’ve reached Say Yes Belize 💍 What are you here for?'],
  ['You got it. Tap below and you’re talking to Trey.', 'You got it. Tap below and you’re talking to a real person.'],
  ['Talk to Trey', 'Talk to us'],
  ['That one’s for Trey. Tap below to ask him, your message is already typed in.', 'That one needs a person. Tap below to ask us, your message is already typed in.']
];
const grow = d => {
  for (let v = d.v || 1; v < NOW; v++) {
    // YES used to open the packages. Now it asks for what a quote needs.
    const p = d.rules.find(r => r.id === 'packages'); if (p && v === 1 && !d.rules.some(r => r.id === 'quote')) { p.words = p.words.filter(w => w !== 'yes'); if (!p.words.length) p.words = ['package']; if (p.say.startsWith('Yes! 💍')) p.say = START.find(r => r.id === 'packages').say; }
    for (const id of NEW[v + 1]) { const n = START.find(r => r.id === id), used = new Set(d.rules.flatMap(r => r.words.map(flat))), words = n.words.filter(w => !used.has(flat(w))); if (words.length && !d.rules.some(r => r.id === id)) d.rules.push({...n, words}); }
    const at = r => { const i = START.findIndex(x => x.id === r.id); return i < 0 ? 99 : i; }; d.rules.sort((a, b) => at(a) - at(b));
  }
  // an opening line Trey dropped, in case it was saved in an older list
  for (const r of d.rules) if (r.say) r.say = r.say.replace('You answered faster than Auntie Bev', 'Good to hear from you');
  // Dec 28: Say Yes moved to its own number. A number set by hand on the bot page stays.
  if ((d.v || 1) < 3) for (const k of ['num', 'human']) if (d[k] === '5016332' + '821') d[k] = TREY;
  if ((d.v || 1) < 4) { const fix = t => PLAIN.reduce((x, [a, b]) => x.split(a).join(b), t || ''); for (const r of d.rules) { r.say = fix(r.say); r.name = fix(r.name); } d.missSay = fix(d.missSay); }
  d.v = NOW; return d;
};
const fresh = () => ({v: NOW, rev: 0, num: TREY, human: TREY, miss: 'trey', missSay: 'That one needs a person. Tap below to ask us, your message is already typed in.', rules: START, leads: [], st: {}, taps: {}});

// ---- hearing the keyword
const flat = s => String(s).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const core = t => t.replace(/\b(please|pls|plz|thanks|thank you|hi|hello|hey|good (morning|afternoon|evening|night))\b/g, ' ').replace(/ +/g, ' ').trim();
const oneOff = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const j = a.length >= b.length ? 1 : 0, k = b.length >= a.length ? 1 : 0; return a.slice(i + j) === b.slice(i + k) || a.length === b.length && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2); };
function hear(rules, text) {
  const t = flat(text), W = rules.filter(r => r.on).flatMap(r => r.words.map(w => ({r, w: flat(w)}))); if (!t) return null;
  // the whole message is the keyword, give or take a "please" or one wrong letter
  for (const x of [t, core(t)]) { const h = W.find(e => e.w === x); if (h) return {...h, whole: true}; }
  // links type the keyword, a comma, and who it's from: "VENUE, Victoria House"
  const head = /^([^,\n]{2,40}),/.exec(String(text)), h1 = head && W.find(e => e.w === flat(head[1])); if (h1) return {...h1, whole: true};
  if (/^[a-z]{5,}$/.test(t)) { const h = W.find(e => e.w.length > 4 && oneOff(e.w, t)); if (h) return {...h, whole: true}; }
  // or it's somewhere in a sentence. Short words like "yes" and "hi" don't count there. The longest match wins.
  return W.filter(e => !e.r.only && e.w.length > 3 && ` ${t} `.includes(` ${e.w} `)).sort((a, b) => b.w.length - a.w.length)[0] || null;
}

// ---- deciding what to say. s is what we remember about this person: ask (we asked for details), hand (Trey has them), off (they said stop)
const pretty = n => /^501\d{7}$/.test(n) ? `+501 ${n.slice(3, 6)}-${n.slice(6)}` : '+' + n;
export function think(c, m, s = {}, me = '') {
  const said = (m.text || '').trim().slice(0, 600) || (m.odd ? `[${m.odd}]` : ''), same = me && me === c.human;
  const door = text => same ? null : {label: 'Message us', href: `https://wa.me/${c.human}${text ? '?text=' + encodeURIComponent(text.slice(0, 300)) : ''}`};
  const tap = m.id && c.rules.find(r => r.on && r.id === m.id), hit = tap ? {r: tap, whole: true} : m.text ? hear(c.rules, m.text) : null;
  if (m.text && flat(m.text) === 'stop') return {out: [{say: 'Okay, I’ll stay quiet. Send MENU any time to wake me up.', opts: []}], s: {off: 1}};
  if (s.ask && said && !(hit && hit.whole)) return {out: [{say: `Got it 💍 We’ll message you${same ? ' right here' : ' from ' + pretty(c.human)}. Talk soon!` + (m.hidden && !same ? '\n\nYour number is hidden from us, so tap below to make sure we can reach you.' : ''), opts: [], url: m.hidden ? door(said) : null}], s: {hand: 1}, lead: {kind: s.ask, said}};
  // Trey is typing to them himself: only a tapped button or MENU brings the bot back
  if (s.me && !tap && flat(m.text || '') !== 'menu') return {out: [], s: said ? {hand: 1, me: 1} : null, lead: said ? {kind: 'more', said} : null};
  if (hit && (hit.whole || !s.off)) {
    const r = hit.r; if (r.hand) return {out: [{say: same ? 'You got it. We’ll answer you right here.' : r.say, opts: [], url: door('Hi!')}], s: {hand: 1}, lead: {kind: r.id, said: tap ? '' : said}, rule: r.id};
    return {out: [{say: r.say, opts: r.go.map(id => c.rules.find(x => x.id === id && x.on)).filter(Boolean).map(x => ({id: x.id, name: x.name, hint: x.hint})), url: r.url}], s: r.ask ? (s.ask === r.id ? null : {ask: r.id}) : s.off ? {} : null, lead: r.tell ? {kind: r.id, said: tap ? '' : said} : null, rule: r.id};
  }
  if (s.off || c.miss === 'quiet' || !said) return {out: [], s: null};
  if (s.hand) return {out: [], s: null, lead: {kind: 'more', said}};
  return {out: [{say: same ? 'That one needs a person. We’ll answer you right here.' : c.missSay, opts: [], url: door(m.text ? said : '')}], s: {hand: 1}, lead: {kind: 'miss', said}};
}

// ---- the shape WhatsApp wants: up to 3 choices are buttons, more become a list, one link becomes a button
export function wire(who, m) {
  const to = {messaging_product: 'whatsapp', recipient_type: 'individual', ...(who.tel ? {to: who.tel} : {recipient: who.id})}, O = m.opts || [];
  if (!O.length && !m.url) return {...to, type: 'text', text: {body: m.say, preview_url: true}};
  const body = {text: O.length && m.url ? m.say + '\n\n' + m.url.href : m.say};
  const inside = !O.length ? {type: 'cta_url', body, action: {name: 'cta_url', parameters: {display_text: m.url.label, url: m.url.href}}}
    : O.length < 4 ? {type: 'button', body, action: {buttons: O.map(o => ({type: 'reply', reply: {id: o.id, title: o.name}}))}}
    : {type: 'list', body, action: {button: 'Choose one', sections: [{title: 'Say Yes Belize', rows: O.map(o => ({id: o.id, title: o.name, ...(o.hint ? {description: o.hint} : {})}))}]}};
  return {...to, type: 'interactive', interactive: inside};
}

export default ({Oops, J, read, change, push, admin, same, slow, BOT}) => {
  let kept = null, keptAt = 0; const done = new Set(); let moaned = 0;
  async function load(now) { if (now || !kept || Date.now() - keptAt > 3e4) { const r = await read(FILE); kept = r ? grow({...fresh(), v: 1, ...r.d}) : fresh(); keptAt = Date.now(); } return kept; }
  const edit = async fn => { const o = await change(d => fn(grow(d)), FILE, fresh); kept = null; return o; };
  const big = async q => { const b = Buffer.from(await q.arrayBuffer()); if (b.length > 9e4) throw new Oops('That’s too big.', 413); try { const o = JSON.parse(b); if (o && typeof o === 'object') return o; } catch (e) {} throw new Oops('Bad request'); };
  const word = async () => createHmac('sha256', (await read()).d.key).update('whatsapp hook').digest('hex').slice(0, 32);
  // ---- the two keys
  const KEYS = 'bot-keys.json'; let pair = null, pairAt = 0;
  const lock = async () => createHash('sha256').update('whatsapp keys ' + (await read()).d.key + (process.env.BLOB_READ_WRITE_TOKEN || '')).digest();
  async function creds(now) {
    if (process.env.WA_TOKEN && process.env.WA_SECRET) return {token: process.env.WA_TOKEN, secret: process.env.WA_SECRET, about: {}};
    if (now || !pair || Date.now() - pairAt > 6e4) { pair = {about: {}}; pairAt = Date.now(); const r = await read(KEYS); if (r && r.d.box) try { const b = Buffer.from(r.d.box, 'base64'), c = createDecipheriv('aes-256-gcm', await lock(), b.subarray(0, 12)); c.setAuthTag(b.subarray(12, 28)); pair = {...JSON.parse(c.update(b.subarray(28), null, 'utf8') + c.final('utf8')), about: r.d.about || {}}; } catch (e) { console.error('bot keys could not be opened'); } }
    return pair;
  }
  const meta = async (path, key, o = {}) => { const r = await fetch(GRAPH + path, {...o, headers: {authorization: 'Bearer ' + key, 'content-type': 'application/json'}, signal: AbortSignal.timeout(9000)}).catch(() => null); if (!r) throw new Oops('Meta isn’t answering. Try again in a minute.', 502); return {ok: r.ok, d: await r.json().catch(() => ({}))}; };
  const buzz = async (title, body, tag) => { const r = await read(), L = r ? r.d.subs.filter(s => s.boss) : []; if (!L.length) return; const {dead} = await push(r.d, L, {title, body, url: '/bot.html#people', tag}); if (dead.length) await change(d => { d.subs = d.subs.filter(s => !dead.includes(s.endpoint)); }); };

  // checks everything typed on the bot page before it's kept
  const str = (x, n) => (typeof x === 'string' ? x : '').replace(/\r/g, '').trim().slice(0, n), line = (x, n) => str(x, 999).replace(/\s+/g, ' ').slice(0, n).trim();
  const tel = (x, what) => { let n = String(x || '').replace(/\D/g, ''); if (n.length === 7) n = '501' + n; if (n.length < 10 || n.length > 15) throw new Oops(`Check the ${what} number. Use the country code, like 501 630 8373.`); return n; };
  function tidy(b) {
    if (!Array.isArray(b.rules) || b.rules.length > 40) throw new Oops('That’s too many keywords. 40 is the most.');
    const ids = new Set(), used = new Map(), rules = b.rules.map(x => {
      const r = {id: String(x.id || ''), name: line(x.name, 20), hint: line(x.hint, 72), words: [...new Set((Array.isArray(x.words) ? x.words : []).map(w => line(w, 40).toLowerCase()).filter(flat))].slice(0, 20), say: str(x.say, 900), go: (Array.isArray(x.go) ? x.go : []).map(String).slice(0, 9), url: null, only: x.only === true, ask: x.ask === true, hand: x.hand === true, tell: x.tell === true, on: x.on !== false};
      if (!/^[a-z0-9-]{1,30}$/.test(r.id) || ids.has(r.id)) throw new Oops('Bad request'); ids.add(r.id);
      const at = r.words[0] ? r.words[0].toUpperCase() : r.name || 'the new one'; if (!r.words.length) throw new Oops(`Give ${at} at least one keyword.`); if (!r.name) throw new Oops(`Give ${at} a button name.`); if (!r.say) throw new Oops(`Write the reply for ${at}.`);
      if (x.url && (str(x.url.href, 500) || line(x.url.label, 20))) { const h = str(x.url.href, 500); let ok = false; try { ok = new URL(h).protocol === 'https:'; } catch (e) {} if (!ok) throw new Oops(`The link for ${at} should start with https://`); r.url = {label: line(x.url.label, 20) || 'Open it', href: h}; }
      for (const w of r.words) { const k = flat(w); if (used.has(k)) throw new Oops(`Two keywords both use “${w}”. Take it out of one.`); if (k === 'stop') throw new Oops('STOP is already taken. It lets people turn the bot off.'); used.set(k, 1); }
      return r;
    });
    for (const r of rules) r.go = [...new Set(r.go)].filter(g => g !== r.id && ids.has(g));
    return {num: tel(b.num, 'bot'), human: tel(b.human, 'Talk to us'), miss: b.miss === 'quiet' ? 'quiet' : 'trey', missSay: str(b.missSay, 900) || fresh().missSay, rules};
  }

  async function say(phone, who, out) {
    const {token} = await creds(); if (!token) return false;
    for (const m of out) {
      const r = await fetch(GRAPH + phone + '/messages', {method: 'POST', headers: {authorization: 'Bearer ' + token, 'content-type': 'application/json'}, body: JSON.stringify(wire(who, m)), signal: AbortSignal.timeout(9000)}).catch(e => ({ok: false, status: 0, json: async () => ({error: {message: e.message}})}));
      if (r.ok) continue; const e = (await r.json().catch(() => ({}))).error || {}; console.error('whatsapp', r.status, e.code, e.message);
      if (Date.now() - moaned > 36e5) { moaned = Date.now(); await buzz('The bot couldn’t answer someone', e.code === 190 ? 'Its Meta access ran out. It needs a new token.' : 'Check who’s waiting for you.', 'bot-down'); }
      return false;
    }
    return true;
  }
  async function meet(v, m) {
    const phone = String(v.metadata && v.metadata.phone_number_id || ''), me = String(v.metadata && v.metadata.display_phone_number || '').replace(/\D/g, ''), num = String(m.from || '').replace(/\D/g, ''), uid = num || String(m.from_user_id || '');
    if (!/^\d{5,25}$/.test(phone) || !uid || uid.length > 80 || m.group_id || done.has(m.id)) return; done.add(m.id); if (done.size > 3000) done.clear();
    if (Date.now() - +m.timestamp * 1000 > 23 * 36e5) return; // too old for WhatsApp to let us answer
    const i = m.interactive, r = i && (i.button_reply || i.list_reply), T = {image: 'photo', audio: 'voice note', video: 'video', document: 'file', location: 'location', contacts: 'contact', sticker: 'sticker', order: 'order'};
    const got = m.type === 'text' ? {text: String(m.text && m.text.body || '')} : r ? {id: String(r.id), text: String(r.title || '')} : m.type === 'button' ? {text: String(m.button && m.button.text || '')} : T[m.type] ? {odd: T[m.type]} : null; if (!got) return;
    got.hidden = !num;
    const who = {tel: num, id: uid}, c = await load(true), s = Object.hasOwn(c.st, uid) && Date.now() - c.st[uid].at < (c.st[uid].off ? 180 : .5) * DAY ? c.st[uid] : {};
    const a = think(c, got, s, me), sent = a.out.length ? await say(phone, who, a.out) : true;
    const lead = sent ? a.lead : {kind: 'missed', said: got.text || `[${got.odd}]`}; if (!sent) a.s = null; if (!a.s && !lead) return;
    const name = line((v.contacts || []).find(x => (x.wa_id || '') === num || x.user_id === uid)?.profile?.name, 60) || 'Someone';
    const tell = await edit(d => {
      const now = Date.now(); for (const k in d.st) if (now - d.st[k].at > (d.st[k].off ? 180 : 1) * DAY) delete d.st[k];
      if (a.s) { if (Object.keys(a.s).length) d.st[uid] = {...a.s, at: now}; else delete d.st[uid]; }
      if (!lead) return null;
      let L = d.leads.find(x => x.who === uid); if (!L) d.leads.push(L = {id: randomBytes(4).toString('hex'), who: uid, tel: num, name, kind: lead.kind, said: [], at: now});
      if (lead.kind !== 'more') L.kind = lead.kind; if (lead.said && L.said.at(-1) !== lead.said) L.said = [...L.said, lead.said.slice(0, 600)].slice(-40); L.last = now; L.phone = phone; d.leads = d.leads.sort((x, y) => y.last - x.last).slice(0, 200);
      const rule = d.rules.find(x => x.id === lead.kind); return {title: `${name}: ${rule ? rule.name : 'needs you'}`, body: lead.said || 'Wants to talk to you.'};
    });
    if (tell) await buzz(tell.title, tell.body.slice(0, 160), 'bot-' + createHmac('sha256', 'tag').update(uid).digest('hex').slice(0, 12));
  }

  return {
    GETS: {
      // say-yes-bz.vercel.app/wa/virtual opens WhatsApp with VIRTUAL typed in, always on the number set on the bot page.
      async wa(q, ip) {
        const c = await load(), p = new URL(q.url, SITE).searchParams, b = p.get('b') || '', from = /^[a-z0-9-]{2,40}$/.test(b) ? ', ' + b.split('-').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ') : '', k = flat(p.get('k') || '').slice(0, 40), known = c.rules.some(r => r.on && r.words.some(w => flat(w) === k));
        if (known && !BOT.test(q.headers.get('user-agent') || 'bot')) try { slow('w' + ip, 20); const month = new Date().toISOString().slice(0, 7); if (!(c.m === month && c.n >= 500)) await edit(d => { if (d.m !== month) { d.m = month; d.n = 0; } d.n++; d.taps[k] = (d.taps[k] || 0) + 1; }); } catch (e) { if (!e.s) console.error(e); }
        return new Response(null, {status: 302, headers: {location: `https://wa.me/${c.num}?text=${encodeURIComponent(known ? (k.toLowerCase() === 'yes' && !from ? ASK : k.toUpperCase() + from) : 'MENU')}`, 'cache-control': 'no-store', 'x-robots-tag': 'noindex'}});
      },
      // Meta checks the address once, with the code from the bot page
      async hook(q) { const p = new URL(q.url, SITE).searchParams; if (p.get('hub.mode') !== 'subscribe' || !same(p.get('hub.verify_token') || '', await word())) throw new Oops('Not found', 404); return new Response(p.get('hub.challenge') || '', {headers: {'content-type': 'text/plain'}}); },
      async bot(q) { const d = await admin(q), K = await creds(true), {st, m, n, v, ...c} = await load(true); return J({...c, phones: d.subs.filter(s => s.boss).length, live: !!K.token, conn: K.about, hook: SITE + '/hook', code: await word()}); }
    },
    POSTS: {
      async hook(q) {
        const {token, secret} = await creds(); if (!token) throw new Oops('Not connected yet', 503);
        const raw = Buffer.from(await q.arrayBuffer()); if (raw.length > 1e6) throw new Oops('Too big', 413);
        if (!same((q.headers.get('x-hub-signature-256') || '').replace(/^sha256=/, ''), createHmac('sha256', secret).update(raw).digest('hex'))) throw new Oops('Not from Meta', 401);
        let o; try { o = JSON.parse(raw); } catch (e) { throw new Oops('Bad request'); }
        for (const e of o.entry || []) for (const x of e.changes || []) if (x.field === 'messages' && x.value) {
          for (const s of x.value.statuses || []) if (s.status === 'failed') console.error('whatsapp not delivered', JSON.stringify(s.errors || '').slice(0, 300));
          for (const m of x.value.messages || []) try { await meet(x.value, m); } catch (e) { console.error('bot', e); }
        }
        return J({ok: 1});
      },
      async botsave(q) { await admin(q); const b = await big(q), t = tidy(b); const rev = await edit(d => { if (d.rev !== b.rev) throw new Oops('You changed this somewhere else. Reload the page first.', 409); Object.assign(d, t); return ++d.rev; }); return J({ok: 1, rev, rules: t.rules, num: t.num, human: t.human, miss: t.miss, missSay: t.missSay}); },
      // the practice chat: same brain, nothing is sent or kept
      async bottry(q) { await admin(q); const b = await big(q), c = tidy(b), s = b.s && typeof b.s === 'object' ? b.s : {}, a = think(c, {id: typeof b.id === 'string' ? b.id : '', text: str(b.text, 600)}, {ask: typeof s.ask === 'string' ? s.ask : '', hand: !!s.hand, off: !!s.off}); return J({out: a.out, s: a.s, lead: a.lead || null}); },
      // Both keys are tried with Meta before anything is kept, so a wrong or old one never replaces a working one.
      async botkeys(q) {
        await admin(q); slow('keys', 20); const b = await big(q), token = String(b.token || '').trim(), secret = String(b.secret || '').trim() || (await creds(true)).secret || ''; // a new key alone is enough once the app secret is saved
        if (!/^[0-9a-f]{32}$/i.test(secret)) throw new Oops('That app secret doesn’t look right. It’s 32 letters and numbers.'); if (!/^EA[\w-]{40,600}$/.test(token)) throw new Oops('That access token doesn’t look right. It starts with EAA.');
        const app = await meta('app?fields=id', token); if (!app.ok) throw new Oops('Meta says that access token is wrong or has run out. Make a new one.');
        const look = await meta('debug_token?input_token=' + encodeURIComponent(token), app.d.id + '|' + secret), i = look.d.data || {}; if (!look.ok || !i.is_valid) throw new Oops('Those two don’t go together. Copy the app secret from the same app.');
        if (!(i.scopes || []).includes('whatsapp_business_messaging')) throw new Oops('That token can’t send WhatsApp messages. Make one with whatsapp_business_messaging ticked.');
        const ids = [...new Set((i.granular_scopes || []).filter(g => /^whatsapp_business/.test(g.scope)).flatMap(g => g.target_ids || []))].slice(0, 5), nums = []; let heard = 0;
        for (const id of ids) { const s = await meta(id + '/subscribed_apps', token, {method: 'POST'}); if (s.ok) heard++; const p = await meta(id + '/phone_numbers?fields=display_phone_number', token); for (const n of p.d.data || []) nums.push(String(n.display_phone_number).slice(0, 25)); }
        // tells Meta where to send messages, so nobody has to type the address and code into Meta by hand
        const hook = await meta(app.d.id + '/subscriptions', app.d.id + '|' + secret, {method: 'POST', body: JSON.stringify({object: 'whatsapp_business_account', callback_url: SITE + '/hook', verify_token: await word(), fields: 'messages', include_values: true})}); if (!hook.ok) console.error('hook link', hook.d.error && hook.d.error.code, hook.d.error && hook.d.error.message);
        const about = {link: hook.ok, nums, heard, until: i.expires_at ? i.expires_at * 1000 : 0, at: Date.now()}, iv = randomBytes(12), c = createCipheriv('aes-256-gcm', await lock(), iv), x = Buffer.concat([c.update(JSON.stringify({token, secret}), 'utf8'), c.final()]);
        await change(d => { d.box = Buffer.concat([iv, c.getAuthTag(), x]).toString('base64'); d.about = about; }, KEYS, () => ({})); pair = null; return J({ok: 1, conn: about});
      },
      // Trey's own answer, sent from the bot's number. WhatsApp allows it for 24 hours after their last message.
      async botsay(q) {
        await admin(q); const b = await big(q), text = str(b.text, 1500), c = await load(true), L = c.leads.find(x => x.id === b.id);
        if (!(await creds()).token) throw new Oops('The bot isn’t on WhatsApp yet.'); if (!L) throw new Oops('They’re not in the list any more. Reload the page.', 404); if (!text) throw new Oops('Type a message first.');
        if (!L.phone || Date.now() - L.last > DAY) throw new Oops('It’s been over 24 hours, so WhatsApp won’t let this number write first. Message them from your own phone.');
        if (!await say(L.phone, {tel: L.tel, id: L.who}, [{say: text, opts: []}])) throw new Oops('WhatsApp didn’t take it. Try again in a minute.', 502);
        const said = '\u2192 ' + text.slice(0, 600);
        await edit(d => { const l = d.leads.find(x => x.id === b.id); if (l) l.said = [...l.said, said].slice(-40); d.st[L.who] = {hand: 1, me: 1, at: Date.now()}; }); return J({ok: 1, said});
      },
      async botdone(q) { await admin(q); const {id} = await big(q); await edit(d => { d.leads = d.leads.filter(x => x.id !== id); }); return J({ok: 1}); }
    }
  };
};
