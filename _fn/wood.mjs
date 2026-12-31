// The wood shop, shown inside this site: same address, same menu. It fetches the live shop page
// (custom-wood-gifts.vercel.app) and swaps in this site's header, so there is only ever one shop to update.
// If anything about the shop page changes shape, visitors are sent to the shop itself instead.
const SHOP = 'https://custom-wood-gifts.vercel.app/';
const START = {pets: 'tag', keyrings: 'key', ornaments: 'orn', valentines: 'val', fireplace: 'fire'};
const HEADER = `<header class="syn"><a class="syb" href="/"><img src="/img/mark.png" alt="" width="44" height="41">Say Yes Belize</a><nav aria-label="Main"><a href="/weddings">Weddings</a><a href="/cards">Aluminum cards</a><a href="/wood" aria-current="page">Wood keepsakes</a></nav><small id="spot"></small><button class="pill" id="cart">Cart (0)</button></header><h1 class="sys">Wood gifts</h1>`;
const LOOK = `<meta name="description" content="Custom wood pet tags, keyrings and gifts. Type a name and see it in 3D."><meta name="theme-color" content="#141316"><link rel="icon" href="/img/mark.jpg"><link rel="manifest" href="/app.webmanifest"><link rel="apple-touch-icon" href="/img/app-180.png"><script src="/news.js" defer></script><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600&family=Yeseva+One&display=swap" rel="stylesheet"><style>
@view-transition{navigation:auto}
body{font-family:"Jost",system-ui,sans-serif}h1,h2,h3{font-family:"Yeseva One",Georgia,serif;font-weight:400;letter-spacing:-.01em}
.sys{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
header.syn{display:flex;align-items:center;justify-content:flex-start;gap:24px;height:68px;padding:0 max(5vw,16px);background:#fff;color:#24122b;border-bottom:1px solid #eadfe2;font:500 17px/1.2 "Jost",system-ui,sans-serif;view-transition-name:top}
.syn a{color:inherit;text-decoration:none}.syn .syb{display:flex;align-items:center;gap:10px;font:400 21px/1.1 "Yeseva One",Georgia,serif;white-space:nowrap}.syn img{width:44px;height:auto;display:block}
.syn nav{display:flex;gap:6px;margin-left:auto}.syn nav a{display:flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px}.syn nav a:hover{background:#f8eef0}.syn nav a[aria-current]{background:#f3e3e8}
html.love .syn .syb{position:relative}html.love .syn .syb::after{content:"";position:absolute;left:calc(100% + 7px);top:50%;margin-top:-8px;width:16px;height:15px;background:#e2335f;clip-path:path("M8 15C3 11 0 8 0 4.700A4.200 4.200 0 0 1 8 2.500 4.200 4.200 0 0 1 16 4.700C16 8 13 11 8 15z")}
.syn #spot{font:500 14px/1.2 "Jost",sans-serif;color:#54595c}.syn #spot:empty{display:none}
.syn #cart{min-height:44px;white-space:nowrap}
@media(max-width:760px){header.syn{flex-wrap:wrap;height:auto;gap:0 12px;padding:8px max(5vw,16px) 0}.syn #cart{margin-left:auto}.syn nav{order:3;flex:1 0 100%;margin:6px 0 0;gap:0}.syn nav a{flex:1;justify-content:center;border-radius:0;padding:0 4px;border-bottom:3px solid transparent}.syn nav a:hover{background:none}.syn nav a[aria-current]{background:none;border-color:#24122b}}
</style>`;

const VELVET = `<style>
/* black charcoal velvet, the same as the rest of the site */
html body{background:#141316}header.syn{background:#141316;color:#fff;border-color:transparent}.syn #spot{color:#c1b6ba}.syn nav a:hover{background:#ffffff1f}.syn img{filter:brightness(1.5)}.syn nav a[aria-current]{background:#ffffff24}
@media(max-width:760px){.syn nav a[aria-current]{border-color:#fff}}
@media(max-width:760px){.syn nav a{white-space:nowrap;font-size:15.5px;flex:auto;padding:0 3px}}@media(max-width:380px){.syn nav a{font-size:14px}}
#app #stage{background:radial-gradient(circle at 50% 45%,#c48a4a66,#0000 62%),#18171a url(/img/velvet.webp) 50% 30%/cover}
#app #panel{--ink:#f5eee9;--soft:#2e2925;--line:#534a40;--hot:#e8b472;color:var(--ink);background:#1d1a18}
#panel .pz,#panel .tz{color:#f0c58c}
#panel #tabs,#panel #bar{border-color:#35313a}#panel #tabs button{color:#b9adb3}#panel #tabs button[aria-selected=true]{color:var(--ink)}
#panel input:not([type=range]),#panel textarea{background:#242227}
#panel .g button[aria-pressed=true],#panel .pickr:has(:checked){background:#44321f}
#panel .hot{color:#1a181d}#panel #sv.ok{background:#d9f2e0}#panel #sv.no{background:#ffe1dc}
#panel .sw{box-shadow:0 0 0 1px #8d8592,inset 0 0 0 2px #fff}
</style>`;

export const inside = (html, page) => {
  const swap = (from, to) => { const n = html.split(from).length - 1; if (n !== 1) throw new Error('shop page changed'); html = html.replace(from, () => to); };
  const head = /<header><h1>Put a name on it<small id="spot"><\/small><\/h1><button class="pill" id="cart">Cart \(0\)<\/button><\/header>/.exec(html);
  if (!head) throw new Error('shop header changed');
  swap(head[0], HEADER);
  swap('</head>', LOOK + VELVET + '</head>');
  // the shop writes plain $; here it says BZ$ so visitors from abroad don't have to guess
  const cash = "const money=n=>'$'+"; if (html.split(cash).length === 2) html = html.replace(cash, () => "const money=n=>'BZ$'+");
  const go = '{const m=/^\\/go\\/([a-z0-9-]{2,30})\\/?$/i.exec(location.pathname);if(m)';
  if (START[page]) swap(go, `{S.p=${JSON.stringify(START[page])};S.tab='s'}` + go);
  return html;
};

export async function GET(req) {
  const page = new URL(req.url).searchParams.get('page') || '';
  // Christmas things came down at 11:59 pm on 23 December 2026, Belize time (same date as season.js)
  if ((page === 'ornaments' || page === 'fireplace') && Date.now() >= Date.parse('2026-12-24T00:00:00-06:00')) return new Response(null, {status: 302, headers: {location: '/wood/valentines', 'cache-control': 'no-store'}});
  try {
    const r = await fetch(SHOP, {signal: AbortSignal.timeout(8000)});
    if (!r.ok) throw new Error('shop is down');
    return new Response(inside(await r.text(), page), {headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=600', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin'}});
  } catch (e) {
    console.error(e.message);
    return new Response(null, {status: 302, headers: {location: page === 'pets' ? SHOP + 'go/pets' : SHOP, 'cache-control': 'no-store'}});
  }
}
