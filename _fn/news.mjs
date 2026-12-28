// Deals and new products: customers turn on alerts, Dev sends one from /send, and the home page shows the latest.
// Everything lives in one private file in this project's own storage. No names or numbers are kept, only the phone's alert address.
import {get, put} from '@vercel/blob';
import webpush from 'web-push';
import {createHmac, randomBytes, timingSafeEqual} from 'node:crypto';
import whatsapp from './bot.mjs';
const SITE = 'https://say-yes-bz.vercel.app', SHOP = 'https://custom-wood-gifts.vercel.app/api/shop?op=login', FILE = 'news.json', MAX = 4000;
const A = {access: 'private'}, KINDS = {deal: 'Deal', new: 'New', news: 'News'}, WHERE = ['/', '/wood', '/wood/pets', '/wood/keyrings', '/wood/ornaments', '/wood/valentines', '/wood/fireplace', '/cards', '/weddings', '/track'];
const PUSHERS = /(^|\.)(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;
class Oops extends Error { constructor(m, s = 400) { super(m); this.s = s; } }
const J = (x, s = 200, h = {}) => new Response(JSON.stringify(x), {status: s, headers: {'content-type': 'application/json', 'cache-control': 'no-store', ...h}});
const text = (x, n) => (typeof x === 'string' ? x : '').replace(/\s+/g, ' ').trim().slice(0, n);

async function read(file = FILE) { const g = await get(file, {...A, useCache: false}); return g && g.statusCode !== 304 ? {d: JSON.parse(await new Response(g.stream).text()), tag: g.blob.etag.replace(/^W\//, '')} : null; }
const write = (d, tag, file = FILE) => put(file, JSON.stringify(d), {...A, contentType: 'application/json', ...(tag ? {ifMatch: tag} : {allowOverwrite: false})});
const blank = () => { const k = webpush.generateVAPIDKeys(); return {pub: k.publicKey, priv: k.privateKey, key: randomBytes(32).toString('hex'), subs: [], items: []}; };
// Every change rereads the file and only saves if nobody else saved in between.
async function change(fn, file = FILE, fresh = blank) { for (let i = 0; ; i++) { const r = await read(file), d = r ? r.d : fresh(), out = fn(d); try { await write(d, r && r.tag, file); return out; } catch (e) { if (i > 7 || !/precondition|already exists|conflict|etag/i.test(e.name + e.message)) throw e; await new Promise(y => setTimeout(y, 60 + Math.random() * 250 * (i + 1))); } } }

const hits = new Map(); function slow(k, n) { const t = Date.now(), L = (hits.get(k) || []).filter(x => t - x < 6e5); if (L.length >= n) throw new Oops('Too many tries. Wait ten minutes and try again.', 429); L.push(t); hits.set(k, L); if (hits.size > 5000) hits.clear(); }
const json = async q => { const b = Buffer.from(await q.arrayBuffer()); if (b.length > 6000) throw new Oops('That’s too big.', 413); try { const o = JSON.parse(b); if (o && typeof o === 'object') return o; } catch (e) {} throw new Oops('Bad request'); };
const sign = (e, k) => createHmac('sha256', k).update('send' + e).digest('hex'), same = (a, b) => { a = Buffer.from(a); b = Buffer.from(b); return a.length === b.length && timingSafeEqual(a, b); };
async function admin(q) { const m = /(?:^|; )send=(\d+)\.([0-9a-f]{64})/.exec(q.headers.get('cookie') || ''), r = m && +m[1] > Date.now() ? await read() : null; if (!r || !same(m[2], sign(m[1], r.d.key))) throw new Oops('login', 401); return r.d; }
const out = x => ({id: x.id, kind: x.kind, title: x.title, body: x.body, url: x.url, at: x.at});
const goodSub = x => { let h = ''; try { const u = new URL(x.endpoint); h = u.protocol === 'https:' ? u.hostname : ''; } catch (e) {} const k = x && x.keys || {}; return PUSHERS.test(h) && x.endpoint.length < 1000 && /^[\w-]{20,200}=*$/.test(k.p256dh) && /^[\w-]{8,100}=*$/.test(k.auth); };

async function push(d, subs, m) {
  const dead = []; let sent = 0; const L = subs.slice();
  await Promise.all(Array.from({length: Math.min(40, L.length)}, async () => { for (let x; x = L.pop();) try { await webpush.sendNotification(x, JSON.stringify(m), {TTL: 259200, urgency: 'normal', timeout: 8000, vapidDetails: {subject: SITE, publicKey: d.pub, privateKey: d.priv}}); sent++; } catch (e) { if ([403, 404, 410].includes(e.statusCode)) dead.push(x.endpoint); else console.error('push', e.statusCode || e.message); } }));
  return {sent, dead};
}
// Emails to wedding businesses: every business has its own link, so this knows who opened it, what they looked at, who said yes, and who sent a couple.
// Kept: the business's short name, page names, counts and times. Nothing about the person or where they are.
const TAPS = 'clicks.json', SEEN = ['home', 'invite', 'weddings', 'cards', 'start', 'yes', 'no'], BOT = /bot|crawl|spider|headless|preview|scan|facebookexternal|whatsapp\//i;
const named = s => s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
const GETS = {
  async clicks(q) { const d = await admin(q), r = await read(TAPS); return J({who: Object.entries(r ? r.d.who : {}).map(([id, x]) => ({id, name: named(id), ...x})), phones: d.subs.filter(s => s.boss).length}); },
  async list() { const r = await read(); return J({items: r ? r.d.items.slice(0, 6).map(out) : []}, 200, {'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300'}); },
  async key() { let r = await read(); if (!r) { await change(() => {}); r = await read(); } return J({key: r.d.pub}); },
  async desk(q) { const d = await admin(q); return J({phones: d.subs.length, items: d.items.map(x => ({...out(x), sent: x.sent || 0})), where: WHERE}); }
};
const POSTS = {
  async join(q, ip) { slow('j' + ip, 12); slow('jall', 400); const x = (await json(q)).sub; if (!x || !goodSub(x)) throw new Oops('This browser’s alerts aren’t supported.'); await change(d => { const was = d.subs.find(s => s.endpoint === x.endpoint); d.subs = [...d.subs.filter(s => s !== was), {endpoint: x.endpoint, keys: {p256dh: x.keys.p256dh, auth: x.keys.auth}, ...(was && was.boss ? {boss: 1} : {})}].slice(-MAX); }); return J({ok: 1}); },
  async leave(q, ip) { slow('j' + ip, 12); const {endpoint} = await json(q); if (typeof endpoint === 'string') await change(d => { d.subs = d.subs.filter(s => s.endpoint !== endpoint); }); return J({ok: 1}); },
  async tap(q, ip) {
    if (BOT.test(q.headers.get('user-agent') || 'bot')) return J({ok: 1}); slow('t' + ip, 40); slow('tall', 500);
    const b = await json(q), who = typeof b.from === 'string' && /^[a-z0-9-]{2,40}$/.test(b.from) ? b.from : '', w = SEEN.includes(b.w) ? b.w : '', say = w === 'yes' || w === 'no'; if (!who || !w) throw new Oops('Bad request');
    const month = new Date().toISOString().slice(0, 7), before = await read(TAPS), known = before && Object.hasOwn(before.d.who, who);
    // A busy month still counts every new business and every answer, but skips repeat visits so storage never runs out.
    if (before && before.d.m === month && before.d.n > 600 && known && !say) return J({ok: 1}); if (before && !known && Object.keys(before.d.who).length >= 600) return J({ok: 1});
    const tell = await change(d => {
      const now = new Date().toISOString(); if (d.m !== month) { d.m = month; d.n = 0; } d.n++;
      if (!Object.hasOwn(d.who, who)) d.who[who] = {}; const x = d.who[who], k = say || b.mail === true ? 'mail' : 'sent', first = !x[k], c = x[k] ||= {n: 0, first: now, pages: {}}; c.n++; c.last = now; c.pages[w] = (c.pages[w] || 0) + 1;
      if (say) { const was = x.say; x.say = w; x.sayAt = now; return w === 'yes' && was !== 'yes' ? [named(who) + ' said yes', 'They want to know more. Message them now.'] : null; }
      return !first ? null : k === 'mail' ? [(who === 'bride-email' ? 'A bride' : named(who)) + ' opened your link', {invite: 'Looking at the sample invitation.', weddings: 'Looking at the wedding page.'}[w] || 'Looking around the site.'] : [named(who) + ' sent you someone', 'A couple just opened the link they passed on.'];
    }, TAPS, () => ({who: {}}));
    if (tell) { const r = await read(), L = r ? r.d.subs.filter(s => s.boss) : []; if (L.length) { const {dead} = await push(r.d, L, {title: tell[0], body: tell[1], url: '/bot.html#clicks', tag: 'click-' + who}); if (dead.length) await change(d => { d.subs = d.subs.filter(s => !dead.includes(s.endpoint)); }); } }
    return J({ok: 1});
  },
  // Which phones buzz when a business clicks. Only after signing in.
  async mine(q) { await admin(q); const {endpoint, on} = await json(q); await change(d => { for (const s of d.subs) if (s.endpoint === endpoint) { if (on) s.boss = 1; else delete s.boss; } }); return J({ok: 1}); },
  // Same passcode as the order board: the shop checks it, this site never stores it.
  async login(q, ip) {
    slow('l' + ip, 6); slow('lall', 30); const pass = (await json(q)).pass; if (typeof pass !== 'string' || !pass || pass.length > 200) throw new Oops('Type your passcode.');
    const r = await fetch(SHOP, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({pass}), signal: AbortSignal.timeout(9000)}).catch(() => null);
    if (!r) throw new Oops('The order board isn’t answering. Try again in a minute.', 502);
    if (!r.ok) throw new Oops(r.status === 403 ? 'Wrong passcode. It’s the same one as your order board.' : r.status === 429 ? 'Too many tries. Wait ten minutes and try again.' : 'Set a passcode on your order board first, then use it here.', 403);
    await GETS.key(); const {d} = await read(), e = Date.now() + 30 * 864e5; return J({ok: 1}, 200, {'set-cookie': `send=${e}.${sign(e, d.key)}; Path=/api/news; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict`});
  },
  async send(q) {
    const d = await admin(q), b = await json(q), x = {id: randomBytes(4).toString('hex'), kind: Object.hasOwn(KINDS, b.kind) ? b.kind : 'news', title: text(b.title, 60), body: text(b.body, 160), url: WHERE.includes(b.url) ? b.url : '/', at: new Date().toISOString()};
    if (!x.title) throw new Oops('Give it a title first.');
    if (d.items.some(i => i.title === x.title && i.body === x.body && Date.now() - Date.parse(i.at) < 6e5)) throw new Oops('You just sent that one.', 409);
    await change(d => { d.items = [x, ...d.items].slice(0, 40); });
    const r = b.quiet === true ? {sent: 0, dead: []} : await push(d, d.subs, {title: x.title, body: x.body, url: x.url, tag: x.id});
    await change(d => { const i = d.items.find(i => i.id === x.id); if (i) i.sent = r.sent; if (r.dead.length) d.subs = d.subs.filter(s => !r.dead.includes(s.endpoint)); });
    return J({ok: 1, sent: r.sent});
  },
  async test(q) { const d = await admin(q), {endpoint} = await json(q), s = d.subs.filter(x => x.endpoint === endpoint); return J({sent: (await push(d, s, {title: 'It works!', body: 'This is how your deals will look.', url: '/send', tag: 'test'})).sent}); },
  async remove(q) { await admin(q); const {id} = await json(q); await change(d => { d.items = d.items.filter(i => i.id !== id); }); return J({ok: 1}); }
};
// The WhatsApp bot shares this file's sign-in, storage and phone alerts.
const bot = whatsapp({Oops, J, read, change, push, admin, same, slow, BOT}); Object.assign(GETS, bot.GETS); Object.assign(POSTS, bot.POSTS);
async function run(q, set) { try { const op = new URL(q.url, SITE).searchParams.get('op') || (q.method === 'GET' ? 'list' : ''); if (!Object.hasOwn(set, op)) throw new Oops('Not found', 404); return await set[op](q, (q.headers.get('x-forwarded-for') || '').split(',')[0]); } catch (e) { if (e.s) return J({error: e.message}, e.s); console.error(e); return J({error: 'Something broke on our side. Try again.'}, 500); } }
export const GET = q => run(q, GETS), POST = q => run(q, POSTS);
