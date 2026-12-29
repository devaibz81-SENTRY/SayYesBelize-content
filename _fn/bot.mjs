// The WhatsApp bot. It only speaks when it hears a keyword or someone taps one of its buttons, and passes everything else to Trey.
// Meta calls /hook with each message. Replies go out from whichever number was messaged, so an old and a new number can run side by side.
// Two keys from Meta make it work: one lets it reply, the other proves a message came from Meta.
// They're either in this project's settings (WA_TOKEN, WA_SECRET) or pasted on the bot page, which keeps them encrypted in a private file. They're never sent back out.
import {createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomInt} from 'node:crypto';
const SITE = 'https://say-yes-bz.vercel.app', GRAPH = 'https://graph.facebook.com/v25.0/', FILE = 'bot.json', TREY = '5016308373', DAY = 864e5;

const START = [
  // what each email and post tells people to send
  {id: 'quote', name: 'Free quote', hint: 'Names, date and guests', words: ['yes', 'quote', 'free quote'], say: 'You said yes 💍 Let’s get you a free quote today.\n\nSend me this in one message:\n• Both your names\n• Your date, or just the month\n• Where, and about how many guests\n\nWe’ll message you with your price.', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
  {id: 'packages', name: 'Wedding packages', hint: 'From BZ$300', words: ['package', 'packages', 'wedding', 'invitation', 'invitations', 'invite', 'invites'], say: 'Here’s how it works 💍 Your invitation opens like a letter right on WhatsApp, guests tap to answer, and your phone goes off every time one does.\n\nThere are three packages. Tap one to see what’s inside.', go: ['essential', 'signature', 'luxe', 'quote', 'trey']},
  {id: 'venue', name: 'For venues', hint: 'A real headcount, early', words: ['venue'], only: true, say: 'Good to hear from you 💍 Here’s what your venue gets:\n\n• Guests answer by name with meals and allergies, so your kitchen gets a real count\n• With our top package, the couple seats the whole room in 3D before anyone arrives\n• You pay nothing. The couple deals with us, from BZ$300\n\nTell me your name and about how many weddings you host a year. We’ll take it from there.', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
  {id: 'stay', name: 'For places to stay', hint: 'Something for your couples', words: ['stay'], only: true, say: 'Hey, just so you know we exist 💍\n\nWhen a couple says yes at your place, hand them our link. Their invitation opens on WhatsApp with your name on it, and it costs you nothing.\n\nWhat’s your name, and do you host weddings too?', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
  {id: 'planner', name: 'For planners', hint: 'Guests fill in the list for you', words: ['planner'], only: true, say: 'Good to hear from you 💍 Here’s what comes off your plate:\n\n• Yes or no by name, with meals and allergies, filled in by the guests\n• Song requests and messages for the couple, all in one place\n• With our top package, a 3D seating chart and check-in at the door\n\nThe couple deals with us, from BZ$300. Tell me your name and when your next wedding is. We’ll take it from there.', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
  {id: 'photo', name: 'For photographers', hint: 'Your work, looking good', words: ['photo', 'photographer'], only: true, say: 'We make your work look good 📸\n\n• Your photos open full screen inside the wedding invitation, on every guest’s phone\n• Your name and your link go on them\n• It costs you nothing. The couple deals with us\n\nWhat’s your name and your Instagram?', go: ['sample', 'packages', 'trey'], ask: true, tell: true},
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
const NOW = 5, NEW = {3: [], 4: [], 5: [], 2: ['quote', 'venue', 'stay', 'planner', 'photo', 'partner', 'referral', 'features', 'sample']};
// Dec 28: customers never read Trey's name or the word bot. Swaps the old lines in a list that was already saved.
// Dec 28: photographers and stays got their own pitch. Only swapped where the old reply was never edited.
const WAS = {
  photo: 'Good to hear from you 📸 Here’s the idea:\n\n• Your photos go inside the invitation, so every guest sees your work before the dress\n• Your name and your link go on it too\n• Send us a couple and we’ll look after you. We’ll agree the referral with you directly\n\nTell me your name and your Instagram. We’ll take it from there.',
  stay: 'Good to hear from you 💍 When a couple says yes at your place:\n\n• You send them our link, and their invitation starts with you\n• Your name goes right where every guest looks for directions\n• You pay nothing. The couple deals with us, from BZ$300\n\nTell me your name and whether you host weddings too, or just the proposal and honeymoon. We’ll take it from there.'
};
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
  if ((d.v || 1) < 5) { for (const id in WAS) { const r = d.rules.find(x => x.id === id), n = START.find(x => x.id === id); if (r && r.say === WAS[id]) { r.say = n.say; r.hint = n.hint; } } for (const L of d.leads) if (!L.f) { const S = L.said.filter(t => !t.startsWith('\u2192')), at = S.map(t => /^(?:venue|stay|planner|photo|partner|referral),\s*([^\n@?]{2,80})$/i.exec(t)?.[1]), biz = at.find(Boolean); L.f = {...tidyUp(L.kind, S.filter((t, i) => !at[i] && !/^\w+$/.test(t)).join('\n'), 1), ...(biz ? {biz} : {})}; } }
  d.v = NOW; return d;
};
const fresh = () => ({v: NOW, rev: 0, num: TREY, human: TREY, miss: 'trey', missSay: 'That one needs a person. Tap below to ask us, your message is already typed in.', rules: START, leads: [], st: {}, taps: {}});

// ---- hearing the keyword
const flat = s => String(s).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const core = t => t.replace(/\b(please|pls|plz|thanks|thank you|hi|hello|hey|good (morning|afternoon|evening|night))\b/g, ' ').replace(/ +/g, ' ').trim();
const oneOff = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const j = a.length >= b.length ? 1 : 0, k = b.length >= a.length ? 1 : 0; return a.slice(i + j) === b.slice(i + k) || a.length === b.length && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2); };
const COST = /^(price|prices|pricing|cost|costs|how much)$/;
function hear(rules, text) {
  const t = flat(text), W = rules.filter(r => r.on).flatMap(r => r.words.map(w => ({r, w: flat(w)}))); if (!t) return null;
  // the whole message is the keyword, give or take a "please" or one wrong letter
  for (const x of [t, core(t)]) { const h = W.find(e => e.w === x); if (h) return {...h, whole: true}; }
  // links type the keyword, a comma, and who it's from: "VENUE, Victoria House"
  const head = /^([^,\n]{2,40}),/.exec(String(text)), h1 = head && core(flat(head[1])) && W.find(e => e.w === flat(head[1])); // "Hi, how much are cards" is about cards
  if (h1) return {...h1, whole: true};
  if (/^[a-z]{5,}$/.test(t)) { const h = W.find(e => e.w.length > 4 && oneOff(e.w, t)); if (h) return {...h, whole: true}; }
  // or it's somewhere in a sentence. Short words like "yes" and "hi" don't count there. The longest match wins.
  // A price word only decides when nothing else does, so "how much are pet tags" is about pet tags.
  return W.filter(e => (!e.r.only || COST.test(e.w)) && e.w.length > 3 && ` ${t} `.includes(` ${e.w} `)).sort((a, b) => COST.test(a.w) - COST.test(b.w) || b.w.length - a.w.length)[0] || null;
}

// ---- turning what someone typed into a tidy lead. Only what's clearly there is filled in, and their own words are always kept next to it.
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const M = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b\\.?', Y = '(?:,?\\s*(?:of\\s+)?(20\\d\\d)\\b)?';
const DATES = [
  [new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${M}${Y}`, 'i'), m => [m[2], m[1], m[3]]],
  [new RegExp(`\\b${M}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!\\d|\\s*(?:guests|people|ppl|pax))${Y}`, 'i'), m => [m[1], m[2], m[3]]],
  [new RegExp(`\\b${M}${Y}`, 'i'), m => /^may$/i.test(m[1]) && !m[2] && !/^\W*may\W*$/i.test(m.input) && !/\b(in|next|this|early|mid|late|by)\s+may\b|(^|[,\n]\s*)may\s*([,\n]|$)/i.test(m.input) ? null : [m[1], '', m[2]]]
];
const PLACES = /\b(san pedro|ambergris caye|secret beach|caye caulker|placencia|hopkins|maya beach|san ignacio|santa elena|belmopan|belize city|dangriga|corozal|orange walk|punta gorda|cayo|stann creek|toledo|spanish lookout|benque viejo|benque|bullet tree|sarteneja|ladyville|tobacco caye|south water caye|bella vista|independence|san antonio)\b/i;
const caps = t => t.trim().replace(/\s+/g, ' ').replace(/(^|[\s'’-])([a-zà-ÿ])/g, (x, a, b) => a + b.toUpperCase()).replace(/\bAnd\b/g, 'and').slice(0, 80);
const lead1 = t => t.replace(/^[\s•*\-–:,.!]+|[\s,.!;:–-]+$/g, '').replace(/^(?:hi|hello|hey|yes|ok|okay|so|sure|thanks)\b[\s,.!]*/i, '').replace(/^(?:we are|we’re|we're|were|i am|i’m|i'm|im|it’s|it's|its|this is|my name is|my name’s|my name's|our names are|names? (?:is|are))\s+/i, '').trim();
const NOTYET = /\b(not sure|dont know|don['’]t know|no date|not decided|undecided|tbd|no idea|haven['’]?t (?:decided|picked|set))\b/i, NONAME = /\b(guests?|people|ppl|wedding|weddings|beach|resort|hotel|venue|quote|price|package|invitation|invitations|instagram|insta|photos?|photographer|planner|how|what|when|where|much|please|thanks|want|need|looking|looks?|love|nice|good|great|year|about|around|send|call|info|interested|the|for|you|we|yes|no|ok|i|my|me|our|make|do|does|have|is|are|email|work|from|and|name)\b/i;
export function tidyUp(kind, text, loose, only) {
  const f = {}, bride = ['quote', 'virtual', 'packages'].includes(kind); let t = String(text || '').replace(/\r/g, '').replace(/\[[a-z ]+\]/g, ' ').slice(0, 2500);
  const take = (re, fn) => { const m = re.exec(t); if (!m) return; const v = fn(m); if (v) t = t.replace(m[0], ' , '); return v; };
  // a filled-in form: "Our names: Ana and Marco"
  for (const [k, re] of [['ref', 'sent by'], ['names', '(?:our |your |both (?:our |your )?)?names?'], ['date', '(?:wedding |our )?date|when'], ['place', 'where|place|venue|location'], ['guests', 'guests?|how many(?: guests)?|headcount'], ['insta', 'instagram|insta|ig']]) {
    const m = new RegExp(`(?:^|\\n)[ \\t•*-]*(?:${re})[ \\t]*[:=][ \\t]*([^\\n]*)`, 'i').exec(t); if (!m) continue; t = t.replace(m[0], '\n'); const v = m[1].trim().slice(0, 120); if (!v || k === 'names' && !bride) { if (v) f.person = caps(v); continue; }
    if (k === 'date') { const x = tidyUp('quote', v, 1, 'date').date; f.date = x || v; } else if (k === 'guests') f.guests = (/\d[\d,]*(?:\s*(?:-|–|to)\s*\d+)?/.exec(v) || [v])[0]; else if (k === 'insta') f.insta = v.replace(/^.*instagram\.com\//i, '').replace(/^@|[/?].*$/g, '').trim(); else f[k] = k === 'names' ? caps(v.replace(/\s*[&+]\s*|\s+(?:n|y)\s+/i, ' and ')) : v;
  }
  if (!only) {
    const mail = take(/[\w.+-]+@[\w-]+\.[\w.-]*\w/, m => m[0].toLowerCase()); if (mail) f.email = mail;
    const ig = take(/(?:https?:\/\/)?(?:www\.)?instagram\.com\/([\w.]{2,30})\/?\S*/i, m => m[1]) || take(/(?:^|[\s(,:])@([\w.]{2,30})/, m => m[1]) || take(/\b(?:instagram|insta|ig)\s*(?:is|:|-|=)?\s+(?!is\b|and\b|page\b|handle\b)([\w.]*[\w])/i, m => m[1]); if (ig && !f.insta) f.insta = ig.replace(/\.$/, '');
    t = t.replace(/https?:\/\/\S+/g, ' ').replace(/\+?\d[\d\s().-]{6,}\d(?!\d)/g, x => x.replace(/\D/g, '').length >= 7 && !/20\d\d/.test(x) && !/\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}/.test(x) ? ' , ' : x);
  }
  if (!f.date) {
    for (const [re, fn] of DATES) { const v = take(re, m => { const p = fn(m); if (!p) return; const mo = MON.find(n => n.toLowerCase().startsWith(p[0].slice(0, 3).toLowerCase())); if (p[1] && (+p[1] < 1 || +p[1] > 31)) return; return mo + (p[1] ? ' ' + +p[1] : '') + (p[2] ? (p[1] ? ', ' : ' ') + p[2] : ''); }); if (v) { f.date = v; break; } }
    if (!f.date) { const v = take(/\b(\d{1,4})[-/.](\d{1,2})[-/.](\d{2,4})\b/, m => { let [a, b, c] = [+m[1], +m[2], +m[3]]; if (m[1].length === 4) return b < 13 && c < 32 ? `${MON[b - 1]} ${c}, ${a}` : m[0]; if (c < 100) c += 2000; return a > 12 && b < 13 && b ? `${MON[b - 1]} ${a}, ${c}` : b > 12 && a < 13 && a && b < 32 ? `${MON[a - 1]} ${b}, ${c}` : m[0]; }) || take(/\b(?:(?:early|mid|late|end of|sometime)\s+)?(?:next|this)\s+(?:year|month|summer|spring|winter|fall|christmas|easter)\b/i, m => m[0].charAt(0).toUpperCase() + m[0].slice(1).toLowerCase()) || take(/\b20(?:2[6-9]|3\d)\b/, m => m[0]) || (loose && NOTYET.test(t) ? 'Not set yet' : ''); if (v) f.date = v; }
  }
  if (only === 'date') return f;
  if (!bride && !f.weddings) { const v = take(/\b(\d{1,3}(?:\s*(?:-|–|to)\s*\d{1,3})?)\s*\+?\s*(?:weddings|events|a year|per year|yearly|every year)\b(?:\s*(?:a|per|every)\s*year)?/i, m => m[1].replace(/\s*(-|–|to)\s*/, ' to ')); if (v) f.weddings = v; else if (loose && kind === 'venue') { const n = take(/(?:^|[\s,~])(\d{1,3}(?:\s*(?:-|–|to)\s*\d{1,3})?)(?=\s*(?:[,.;!?\n]|$))/, m => m[1].replace(/\s*(-|–|to)\s*/, ' to ')); if (n) f.weddings = n; } }
  if (!f.guests) { const v = take(/\b(\d{1,4}(?:\s*(?:-|–|to)\s*\d{1,4})?)\s*\+?\s*(?:guests?|people|ppl|persons?|pax|heads|invites?|invitees)\b/i, m => m[1].replace(/\s*(-|–|to)\s*/, ' to ')) || (loose && bride ? take(/(?:^|[\s,~])(\d{2,4}(?:\s*(?:-|–|to)\s*\d{2,4})?)(?=\s*(?:[,.;!?\n]|$))/, m => { const x = m[1].replace(/\s*(-|–|to)\s*/, ' to '); return parseInt(x) >= 8 && parseInt(x) <= 1500 ? x : ''; }) : ''); if (v) f.guests = v; }
  const bits = () => t.split(/[,;\n•?!]|\.\s|\s[-–]\s/).map(lead1).filter(Boolean);
  if (bride && !f.place) { const b = bits().find(x => PLACES.test(x)); if (b) { const at = /\b(?:at|in|on)\s+(?:the\s+)?(.+)$/i.exec(b), v = (at ? at[1] : b.split(' ').length > 6 ? PLACES.exec(b)[0] : b).trim(); f.place = v === v.toLowerCase() ? caps(v) : v.slice(0, 80); t = t.replace(b, ' , '); } else { const v = take(/(?:^|[\s,])(?:at|in)\s+(?:the\s+)?([A-Z][\w'’&]*(?:\s+(?:[A-Z][\w'’&]*|by|the|of))*)/, m => m[1]); if (v) f.place = v.slice(0, 80); } }
  if (bride && !f.names) {
    const W = "[\\p{L}][\\p{L}'’.-]*", pair = new RegExp(`^(${W}(?: ${W}){0,2})(?:\\s*[&+]\\s*|\\s+(?:and|n|y)\\s+)(${W}(?: ${W}){0,2})$`, 'iu'), fi = /\b(?:i['’]?m|i am)\s+([\p{L}'’-]+).{0,12}\bmy (?:fianc[eé]e?|partner|boyfriend|girlfriend|husband|wife)(?:['’]s name is|['’]s| is| name is| is called)?\s+([\p{L}'’-]+)/iu.exec(String(text)); if (fi && !NONAME.test(fi[1] + ' ' + fi[2])) f.names = caps(fi[1]) + ' and ' + caps(fi[2]);
    if (!f.names) for (const b of bits()) { const x = b.replace(/\s+(?:getting|wedding|on|for|around|about|in|at)\b.*$/i, ''), m = pair.exec(x); if (m && !NONAME.test(m[1]) && !NONAME.test(m[2])) { f.names = caps(m[1]) + ' and ' + caps(m[2]); break; } }
  }
  if (bride && !f.place && loose) { const b = bits().map(x => f.names ? x.replace(new RegExp(f.names.split(' and ').map(n => n.replace(/[^\p{L} ]/gu, '.')).join('\\s*(?:&|\\+|and|n|y)\\s*'), 'i'), '').trim() : x).find(x => x.split(' ').length < 7 && /\b(lodge|resort|hotel|house|island|farm|church|hall|inn|villas?|gardens?|cabanas?|cabañas?|beach club|ranch|marina|chapel|cathedral)\b/i.test(x)); if (b) f.place = b === b.toLowerCase() ? caps(b) : b.slice(0, 80); }
  if (!bride && !f.person) {
    const T0 = String(text), in1 = /\b(?:i am|i’m|i'm|im|my name is|my name’s|my name's|name is|this is|it’s|it's)\s+/i.exec(T0), m = in1 && /^([\p{L}'’-]+(?: \p{Lu}[\p{L}'’-]+)?)/u.exec(T0.slice(in1.index + in1[0].length)) || /^\s*([\p{L}'’-]+(?: \p{Lu}[\p{L}'’-]+)?) here\b/u.exec(T0); if (m && !NONAME.test(m[1])) f.person = caps(m[1]);
    else if (loose) { const b = bits().find(x => { x = x.replace(/\s+(?:and|from|here)\b.*$/i, ''); return /^[\p{L}'’.-]+(?: [\p{L}'’.-]+){0,2}$/u.test(x) && !NONAME.test(x) && !/^(both|just|weddings?|proposals?|honeymoons?|sometimes|not|none|nope|yep|yeah|yup)\b/i.test(x); }); if (b) f.person = caps(b.replace(/\s+(?:and|from|here)\b.*$/i, '')); }
  }
  if (kind === 'stay') { const x = String(text).toLowerCase(); f.hosts = /\b(just|only)\b.*\b(proposal|honeymoon|stay)|\bno\b|\bnot? weddings?\b|don['’]?t host/.test(x) ? 'No, just proposals and honeymoons' : /\b(both|too|yes|yeah|yep|yup|sure|we do|host weddings|weddings as well|also)\b/.test(x) ? 'Yes' : ''; }
  if (!bride) delete f.guests; if (!bride && kind !== 'planner') delete f.date;
  for (const k in f) if (!f[k]) delete f[k]; return f;
}
const NEED = {quote: ['names', 'date', 'guests'], virtual: ['names', 'date', 'guests'], venue: ['weddings'], stay: ['hosts'], planner: ['date'], photo: ['insta']};
const ASKFOR = {names: 'both your names', date: 'your date, or just the month', place: 'where it is', guests: 'about how many guests', weddings: 'about how many weddings you host a year', hosts: 'whether you host weddings too', insta: 'your Instagram'};
const both = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1), slug = t => String(t || '').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

// ---- deciding what to say. s is what we remember about this person: ask (we asked for details), n (we already asked for what was missing), f (what they told us so far), hand (Trey has them), off (they said stop)
const pretty = n => /^501\d{7}$/.test(n) ? `+501 ${n.slice(3, 6)}-${n.slice(6)}` : '+' + n;
export function think(c, m, s = {}, me = '') {
  const said = (m.text || '').trim().slice(0, 600) || (m.odd ? `[${m.odd}]` : ''), same = me && me === c.human;
  const door = text => same ? null : {label: 'Message us', href: `https://wa.me/${c.human}${text ? '?text=' + encodeURIComponent(text.slice(0, 300)) : ''}`};
  const tap = m.id && c.rules.find(r => r.on && r.id === m.id), hit = tap ? {r: tap, whole: true} : m.text ? hear(c.rules, m.text) : null;
  if (m.text && flat(m.text) === 'stop') return {out: [{say: 'Okay, we’ll stay quiet. Send YES any time to start again.', opts: []}], s: {off: 1}};
  // Sent from a "no form" button on the site: a person takes it from here
  if (!s.me && /^hi say yes belize! no form, just a chat/i.test(said)) { const w = /wedding invitation/i.test(said); return {out: [{say: w ? 'Got it 💍 We’ll message you right here with your price. Got a photo you love? Send that too.' : 'Got it 👍 Send your photo right here and we’ll message you with your price.', opts: []}], s: {hand: 1}, lead: {kind: w ? 'quote' : 'cards', said}}; }
  const answer = (kind, f, words, n) => {
    const bride = kind === 'quote' || kind === 'virtual', gone = (NEED[kind] || []).filter(k => !f[k]), who = bride ? f.names : f.person ? f.person.split(' ')[0] : '', hi = `Got it${who ? ', ' + who : ''} 💍 `;
    // one friendly nudge for what's missing, never two. A business with a question goes straight to a person.
    if (gone.length && !n && m.text && (bride || !m.text.includes('?'))) {
      const miss = bride && !f.place ? [...gone, 'place'].sort((a, b) => Object.keys(ASKFOR).indexOf(a) - Object.keys(ASKFOR).indexOf(b)) : gone, list = both(miss.map(k => kind === 'planner' && k === 'date' ? 'when your next wedding is' : ASKFOR[k]));
      return {out: [{say: hi + (bride ? `Just missing ${list}. Send me that and we’ll get your price ready.` : `One more thing: ${list}?`), opts: []}], s: {ask: kind, n: 1, f}, lead: {kind, said: words, f}};
    }
    const facts = bride ? [f.date === 'Not set yet' ? '' : f.date, f.place, f.guests && (/^\d/.test(f.guests) ? f.guests + ' guests' : f.guests)].filter(Boolean).join(', ') : '', id = !bride && slug(f.biz || f.insta);
    const text = hi + (facts ? facts + '.\n\n' : '') + `We’ll message you${same ? ' right here' : ' from ' + pretty(c.human)}${bride ? ' with your price. If any of that’s off, just tell us here.' : '. Talk soon!'}` + (id && id.length > 1 ? `\n\nThis one’s your own link for couples. When they use it, we know you sent them:\n${SITE}/weddings?from=${id}&c=1` : '') + (m.hidden && !same ? '\n\nYour number is hidden from us, so tap below to make sure we can reach you.' : '');
    return {out: [{say: text, opts: [], url: m.hidden ? door(said) : null}], s: {hand: 1}, lead: {kind, said: words, f}};
  };
  if (s.ask && said && !(hit && hit.whole)) {
    const old = s.f || {}, got = tidyUp(s.ask, m.text || '', 1), gone = (NEED[s.ask] || []).filter(k => !old[k] && !got[k]), t = (m.text || '').trim();
    // we asked for one thing, so a short answer is that thing
    if (s.n && gone.length === 1 && t && t.length < 70 && !t.includes('?')) { if (gone[0] !== 'insta') got[gone[0]] = t; else if (/^[\w.]{3,30}$/.test(t) && !/^(no|none|nope|nah|yes)$/i.test(t)) got.insta = t; }
    if (s.n && old.person) delete got.person; return answer(s.ask, {...old, ...got}, said, s.n);
  }
  // Trey is typing to them himself: only a tapped button or MENU brings the bot back
  if (s.me && !tap && flat(m.text || '') !== 'menu') return {out: [], s: said ? {hand: 1, me: 1} : null, lead: said ? {kind: 'more', said, more: m.text || ''} : null};
  if (hit && (hit.whole || !s.off)) {
    const r = hit.r; if (r.hand) return {out: [{say: same ? 'You got it. We’ll answer you right here.' : r.say, opts: [], url: door('Hi!')}], s: {hand: 1}, lead: {kind: r.id, said: tap ? '' : said}, rule: r.id};
    // what came after the keyword: the business an email link typed in, or a form that's already filled in
    let f = {}; if (r.ask && !tap && hit.whole) { const rest = /^[^,\n]{2,40},\s*([\s\S]*)$/.exec((m.text || '').trim())?.[1] || ''; if (rest && r.id !== 'quote' && r.id !== 'virtual' && !/[\n@?]|\b(i|im|my|name|is|we)\b/i.test(rest) && rest.split(' ').length < 9) f = {biz: rest.slice(0, 80)}; else if (rest) { f = tidyUp(r.id, rest.replace(/^I want a free quote!?/i, ''), 0); if (Object.keys(f).filter(k => k !== 'ref').length) return answer(r.id, f, said, 0); } }
    const keep = Object.keys(f).length ? {f} : {};
    return {out: [{say: r.say, opts: r.go.map(id => c.rules.find(x => x.id === id && x.on)).filter(Boolean).map(x => ({id: x.id, name: x.name, hint: x.hint})), url: r.url}], s: r.ask ? (s.ask === r.id && !keep.f ? null : {ask: r.id, ...keep}) : s.off ? {} : null, lead: r.tell ? {kind: r.id, said: tap ? '' : said, ...keep} : null, rule: r.id};
  }
  if (s.off || c.miss === 'quiet' || !said) return {out: [], s: null};
  if (s.hand) return {out: [], s: null, lead: {kind: 'more', said, more: m.text || ''}};
  return {out: [{say: same ? m.odd === 'photo' ? 'Got your photo 📸 Is it for a metal card or your invitation? We’ll answer you right here.' : 'That one needs a person. We’ll answer you right here.' : c.missSay, opts: [], url: door(m.text ? said : '')}], s: {hand: 1}, lead: {kind: 'miss', said}};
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
  const keep = async ({token, secret, pins}, about) => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', await lock(), iv), x = Buffer.concat([c.update(JSON.stringify({token, secret, ...(pins ? {pins} : {})}), 'utf8'), c.final()]); await change(d => { d.box = Buffer.concat([iv, c.getAuthTag(), x]).toString('base64'); d.about = about; }, KEYS, () => ({})); pair = null; };
  const meta = async (path, key, {wait = 9000, ...o} = {}) => { const r = await fetch(GRAPH + path, {...o, headers: {authorization: 'Bearer ' + key, 'content-type': 'application/json'}, signal: AbortSignal.timeout(wait)}).catch(() => null); if (!r) throw new Oops('Meta isn’t answering. Try again in a minute.', 502); return {ok: r.ok, d: await r.json().catch(() => ({}))}; };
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
    const lead = sent ? a.lead : {kind: 'missed', said: got.text || `[${got.odd}]`, f: a.lead?.f}; if (!sent) a.s = null; const spoke = sent && a.out.length; if (!a.s && !lead && !spoke) return;
    const name = line((v.contacts || []).find(x => (x.wa_id || '') === num || x.user_id === uid)?.profile?.name, 60) || 'Someone';
    const tell = await edit(d => {
      const now = Date.now(); for (const k in d.st) if (now - d.st[k].at > (d.st[k].off ? 180 : 1) * DAY) delete d.st[k];
      if (a.s) { if (Object.keys(a.s).length) d.st[uid] = {...a.s, at: now}; else delete d.st[uid]; }
      let L = d.leads.find(x => x.who === uid); if (!L && !lead && !spoke) return null;
      // Every chat is kept, both sides. One the replies handled by themselves is quiet: it shows in the list, and nobody gets buzzed.
      if (!L) d.leads.push(L = {id: randomBytes(4).toString('hex'), who: uid, tel: num, name, kind: lead ? lead.kind : a.rule || '', said: [], f: {}, at: now, ...(lead ? {} : {quiet: 1, done: 1})});
      L.log = [...(L.log || []), {i: (got.text || `[${got.odd}]`).slice(0, 600), t: now}, ...(sent ? a.out.map(o => ({o: o.say.slice(0, 400), t: now})) : [])].slice(-60); L.last = now; L.phone = phone;
      if (!lead) { if (L.quiet && a.rule) L.kind = a.rule; d.leads = d.leads.sort((x, y) => y.last - x.last).slice(0, 1500); return null; }
      delete L.quiet;
      if (lead.kind !== 'more') L.kind = lead.kind; if (lead.said && L.said.at(-1) !== lead.said) L.said = [...L.said, lead.said.slice(0, 600)].slice(-40); L.last = now; L.phone = phone; delete L.done;
      // new facts fill the card. Anything Trey typed in himself is never changed, and chat after that only fills blanks.
      const fact = lead.more ? tidyUp(L.kind, lead.more, 0) : lead.f || {}; L.f = L.f || {}; for (const k in fact) if (!(L.own || []).includes(k) && !(lead.more && L.f[k])) L.f[k] = String(fact[k]).slice(0, 120);
      d.leads = d.leads.sort((x, y) => y.last - x.last).slice(0, 1500);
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
        return new Response(null, {status: 302, headers: {location: `https://wa.me/${c.num}?text=${encodeURIComponent(known ? (k.toLowerCase() === 'yes' ? ASK + (from ? '\nSent by: ' + from.slice(2) : '') : k.toUpperCase() + from) : 'Hi Say Yes Belize!')}`, 'cache-control': 'no-store', 'x-robots-tag': 'noindex'}});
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
      async bottry(q) { await admin(q); const b = await big(q), c = tidy(b), s = b.s && typeof b.s === 'object' ? b.s : {}, a = think(c, {id: typeof b.id === 'string' ? b.id : '', text: str(b.text, 600)}, {ask: typeof s.ask === 'string' ? s.ask : '', n: s.n ? 1 : 0, f: s.f && typeof s.f === 'object' ? Object.fromEntries(Object.entries(s.f).filter(([k, v]) => /^[a-z]{1,9}$/.test(k) && typeof v === 'string').map(([k, v]) => [k, v.slice(0, 120)])) : {}, hand: !!s.hand, off: !!s.off}); return J({out: a.out, s: a.s, lead: a.lead || null}); },
      // Both keys are tried with Meta before anything is kept, so a wrong or old one never replaces a working one.
      async botkeys(q) {
        await admin(q); slow('keys', 20); const b = await big(q), old = await creds(true), token = String(b.token || '').trim(), secret = String(b.secret || '').trim() || old.secret || ''; // a new key alone is enough once the app secret is saved
        if (!/^[0-9a-f]{32}$/i.test(secret)) throw new Oops('That app secret doesn’t look right. It’s 32 letters and numbers.'); if (!/^EA[\w-]{40,600}$/.test(token)) throw new Oops('That access token doesn’t look right. It starts with EAA.');
        const app = await meta('app?fields=id', token); if (!app.ok) throw new Oops('Meta says that access token is wrong or has run out. Make a new one.');
        const look = await meta('debug_token?input_token=' + encodeURIComponent(token), app.d.id + '|' + secret), i = look.d.data || {}; if (!look.ok || !i.is_valid) throw new Oops('Those two don’t go together. Copy the app secret from the same app.');
        if (!(i.scopes || []).includes('whatsapp_business_messaging')) throw new Oops('That token can’t send WhatsApp messages. Make one with whatsapp_business_messaging ticked.');
        const ids = [...new Set([...(i.granular_scopes || []).filter(g => /^whatsapp_business/.test(g.scope)).flatMap(g => g.target_ids || []), ...(old.about.wabas || [])])].slice(0, 5), nums = []; let heard = 0; // a key that covers everything doesn't list its accounts, so the known ones are kept
        for (const id of ids) { const s = await meta(id + '/subscribed_apps', token, {method: 'POST'}); if (s.ok) heard++; const p = await meta(id + '/phone_numbers?fields=display_phone_number', token); for (const n of p.d.data || []) nums.push(String(n.display_phone_number).slice(0, 25)); }
        // tells Meta where to send messages, so nobody has to type the address and code into Meta by hand
        const hook = await meta(app.d.id + '/subscriptions', app.d.id + '|' + secret, {method: 'POST', body: JSON.stringify({object: 'whatsapp_business_account', callback_url: SITE + '/hook', verify_token: await word(), fields: 'messages', include_values: true})}); if (!hook.ok) console.error('hook link', hook.d.error && hook.d.error.code, hook.d.error && hook.d.error.message);
        const about = {link: hook.ok, nums, heard, wabas: ids, until: i.expires_at ? i.expires_at * 1000 : 0, at: Date.now()}; await keep({token, secret, pins: old.pins}, about); return J({ok: 1, conn: about});
      },
      // The business number itself: see what's in the account, add one, confirm it with the code Meta texts to its SIM, and switch it on for the bot.
      async botnum(q) {
        await admin(q); slow('num', 40); const b = await big(q), K = await creds(true), id = String(b.waba || '').replace(/\D/g, ''), post = o => ({method: 'POST', body: JSON.stringify(o)}); if (!K.token) throw new Oops('Connect the access token first.');
        const no = (r, t) => { const e = r.d.error || {}; console.error('number', e.code, e.error_subcode, e.message); throw new Oops(`${t} Meta says: ${line(e.error_user_msg || e.message || 'no reason given', 260)}`); };
        if (b.waba && !/^\d{8,25}$/.test(id)) throw new Oops('That account ID doesn’t look right. It’s a long number.');
        const all = async () => { const A = [...new Set([id, ...(K.about.wabas || [])].filter(Boolean))].slice(0, 5), out = []; if (!A.length) throw new Oops('Type the messaging account ID first.');
          for (const w of A) { const p = await meta(w + '/phone_numbers?fields=id,display_phone_number,verified_name,code_verification_status,status', K.token); const row = n => ({id: String(n.id), show: line(n.display_phone_number, 25), name: line(n.verified_name, 60), sure: n.code_verification_status === 'VERIFIED', on: n.status === 'CONNECTED'});
            // A number that isn't in a messaging account yet answers only to its own ID
            if (!p.ok) { const g = await meta(w + '?fields=id,display_phone_number,verified_name,code_verification_status,status', K.token); if (g.ok && g.d.display_phone_number) out.push({waba: w, solo: 1, nums: [row(g.d)]}); else if (w === id) no(p, 'I can’t open that account.'); continue; } out.push({waba: w, nums: (p.d.data || []).map(row)}); }
          return out; };
        let A = await all(); const mine = A.flatMap(a => a.nums.map(n => ({...n, waba: a.waba}))).find(n => n.id === String(b.phone));
        if (b.do === 'add') { const n = tel(b.number, 'new'), r = await meta(A[0].waba + '/phone_numbers', K.token, post({cc: n.startsWith('501') ? '501' : n.slice(0, -10), phone_number: n.startsWith('501') ? n.slice(3) : n.slice(-10), verified_name: line(b.name, 60) || 'Say Yes Belize', ...(b.move ? {migrate_phone_number: true} : {})})); if (!r.ok) no(r, 'That number wasn’t added.'); }
        else if (b.do !== 'see' && !mine) throw new Oops('That number isn’t in the account.', 404);
        else if (b.do === 'code') { const r = await meta(mine.id + '/request_code', K.token, post({code_method: b.call ? 'VOICE' : 'SMS', language: 'en_US'})); if (!r.ok) no(r, 'The code wasn’t sent.'); }
        else if (b.do === 'sure') { const code = String(b.code || '').replace(/\D/g, ''); if (code.length !== 6) throw new Oops('The code has 6 digits.'); const r = await meta(mine.id + '/verify_code', K.token, post({code})); if (!r.ok) no(r, 'That code didn’t work.'); }
        else if (b.do === 'on') {
          // The PIN is saved before Meta gets it, so a slow answer can't lose it. A number that's already on only gets the PIN again and the hook-up.
          const pin = K.pins?.[mine.id] || String(randomInt(0, 1e6)).padStart(6, '0'); K.pins = {...K.pins, [mine.id]: pin}; await keep(K, K.about);
          if (mine.on) await meta(mine.id, K.token, {...post({pin}), wait: 25000}).then(r => r.ok || console.error('pin', r.d.error?.code, r.d.error?.message), () => 0);
          else { const r = await meta(mine.id + '/register', K.token, {...post({messaging_product: 'whatsapp', pin}), wait: 25000}); if (!r.ok) no(r, 'It didn’t switch on.'); }
          if (mine.waba === mine.id) throw new Oops('The number is on. It still needs its messaging account before the replies work.');
          const h = await meta(mine.waba + '/subscribed_apps', K.token, {method: 'POST'}); if (!h.ok) no(h, 'It’s on, but messages aren’t reaching the bot yet.');
        }
        if (b.do !== 'see') A = await all();
        const full = new Set(A.filter(a => !a.solo).flatMap(a => a.nums.map(n => n.id))); A = A.filter(a => !a.solo || !full.has(a.waba)); const about = {...K.about, wabas: A.map(a => a.waba), nums: A.flatMap(a => a.nums.filter(n => n.on).map(n => n.show))}; await keep(K, about); return J({ok: 1, list: A, conn: about});
      },
      // Trey's own answer, sent from the bot's number. WhatsApp allows it for 24 hours after their last message.
      async botsay(q) {
        await admin(q); const b = await big(q), text = str(b.text, 1500), c = await load(true), L = c.leads.find(x => x.id === b.id);
        if (!(await creds()).token) throw new Oops('The bot isn’t on WhatsApp yet.'); if (!L) throw new Oops('They’re not in the list any more. Reload the page.', 404); if (!text) throw new Oops('Type a message first.');
        if (!L.phone || Date.now() - L.last > DAY) throw new Oops('It’s been over 24 hours, so WhatsApp won’t let this number write first. Message them from your own phone.');
        if (!await say(L.phone, {tel: L.tel, id: L.who}, [{say: text, opts: []}])) throw new Oops('WhatsApp didn’t take it. Try again in a minute.', 502);
        const said = '\u2192 ' + text.slice(0, 600);
        await edit(d => { const l = d.leads.find(x => x.id === b.id); if (l) { l.said = [...l.said, said].slice(-40); l.log = [...(l.log || []), {o: text.slice(0, 600), me: 1, t: Date.now()}].slice(-60); delete l.quiet; } d.st[L.who] = {hand: 1, me: 1, at: Date.now()}; if (l && (l.stage || 'new') === 'new') l.stage = 'talk'; }); return J({ok: 1, said});
      },
      async botdone(q) { await admin(q); const {id} = await big(q); await edit(d => { const l = d.leads.find(x => x.id === id); if (l) l.done = 1; }); return J({ok: 1}); },
      // Trey fixes a lead by hand, moves it along, or deletes everything we hold on that person
      async botlead(q) {
        await admin(q); const b = await big(q), KEYS_ = ['biz', 'person', 'names', 'date', 'place', 'guests', 'insta', 'email', 'weddings', 'hosts', 'ref'];
        const lead = await edit(d => {
          const l = d.leads.find(x => x.id === b.id); if (!l) throw new Oops('They’re not in the list any more. Reload the page.', 404);
          if (b.drop === true) { d.leads = d.leads.filter(x => x !== l); delete d.st[l.who]; return null; }
          if (b.stage !== undefined) { if (!['new', 'talk', 'quote', 'won', 'no'].includes(b.stage)) throw new Oops('Bad request'); l.stage = b.stage; }
          if (b.note !== undefined) l.note = str(b.note, 800);
          if (b.f && typeof b.f === 'object') { l.f = l.f || {}; const own = new Set(l.own || []); for (const k of KEYS_) if (typeof b.f[k] === 'string') { const v = line(b.f[k], 120).replace(k === 'insta' ? /^@/ : /^$/, ''); if (v !== (l.f[k] || '')) { own.add(k); if (v) l.f[k] = v; else delete l.f[k]; } } l.own = [...own]; }
          return l;
        }); return J({ok: 1, lead});
      }
    }
  };
};
