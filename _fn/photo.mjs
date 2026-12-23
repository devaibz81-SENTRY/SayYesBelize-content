// Photos for aluminum cards. The builder shrinks the picture first, this keeps it in private storage,
// and only someone with its long random id (the order) can open it.
import {get, put} from '@vercel/blob';
import {randomBytes} from 'node:crypto';
const J = (x, s = 200) => new Response(JSON.stringify(x), {status: s, headers: {'content-type': 'application/json', 'cache-control': 'no-store'}});
const hits = new Map(), slow = (k, n) => { const t = Date.now(), L = (hits.get(k) || []).filter(x => t - x < 6e5); if (L.length >= n) return true; L.push(t); hits.set(k, L); if (hits.size > 5000) hits.clear(); return false; };
export async function POST(q) {
  const ip = (q.headers.get('x-forwarded-for') || '').split(',')[0]; if (slow('p' + ip, 12) || slow('all', 150)) return J({error: 'Too many photos right now. Wait ten minutes and try again.'}, 429);
  try {
    const b = Buffer.from(await q.arrayBuffer()); if (b.length > 1.2e6) return J({error: 'That photo is too big.'}, 413);
    if (b.length < 200 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return J({error: 'That isn’t a photo we can read.'}, 400);
    const id = randomBytes(16).toString('hex'); await put(`cards/${id}.jpg`, b, {access: 'private', contentType: 'image/jpeg', allowOverwrite: false}); return J({id});
  } catch (e) { console.error(e); return J({error: 'The photo didn’t upload. Try again.'}, 500); }
}
export async function GET(q) {
  const id = new URL(q.url).searchParams.get('id') || ''; if (!/^[0-9a-f]{32}$/.test(id)) return J({error: 'Not found'}, 404);
  try { const g = await get(`cards/${id}.jpg`, {access: 'private'}); if (!g || !g.stream) return J({error: 'Not found'}, 404); return new Response(g.stream, {headers: {'content-type': 'image/jpeg', 'cache-control': 'private, max-age=86400', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex', 'content-security-policy': "default-src 'none'"}}); } catch (e) { return J({error: 'Not found'}, 404); }
}
