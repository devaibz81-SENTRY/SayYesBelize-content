// Runs last in the wood shop's build. Puts weddings and aluminum cards on the order board, answers order tracking, and says BZ$.
// It first checks that every shop file is exactly the known one, and stops the build if anything doesn't fit.
import fs from 'node:fs';import {createHash} from 'node:crypto';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), sum = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const KNOWN = {'public/index.html': 'f44a39e5795cf72d0a2f6ae7aee741b6e19d3c7c4157fe678336c9b27ea4e38e', 'public/engine.js': '749144978c4aa225cd83e346db700b41dcae6ccdb6a443773dc98c1101b1edff', 'public/fonts.js': 'e264248b7058593c503e349651134efc19b147e7fce2ac4c97a736c536d5b8b0', 'public/print.html': 'dc83a24483b296b0486178fd8f3b06e68fe7c11bf33118feab90c3372128e355', 'api/shop.js': '8eb7a0b39fc47989033b000f2d74d7c8ab252d0983f5d28ebcc1f5ffb539f0a1'};
for (const f in KNOWN) if (sum(f) !== KNOWN[f]) throw new Error(f + ' is not the shop file this was made for. Nothing was deployed.');
const swap = (f, L) => { let s = fs.readFileSync(f, 'utf8'); for (const [a, b] of L) { if (s.split(a).length !== 2) throw new Error(f + ' changed shape near: ' + a.slice(0, 60)); s = s.replace(a, () => b); } fs.writeFileSync(f, s); };

// the shop itself: the currency and the WhatsApp number
swap('public/index.html', [
  ["const money=n=>'$'+(", "const money=n=>'BZ$'+("],
  // Say Yes's own WhatsApp number, not Trey's
  ["whatsapp:'5016332821'", "whatsapp:'5016308373'"],
  // seasons: when ornaments end, and when Valentine's comes first (dates in season.js)
  ['</head>', `<script src="/season.js"></script><style>html.love #stage::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.13;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cg fill='%23ffd3dc'%3E%3Cpath transform='translate(14 18) rotate(-14)' d='M12 21C5 15.500 1 11.500 1 7a6 6 0 0 1 11-3.300A6 6 0 0 1 23 7c0 4.500-4 8.500-11 14z'/%3E%3Cpath transform='translate(78 70) rotate(12) scale(.75)' d='M12 21C5 15.500 1 11.500 1 7a6 6 0 0 1 11-3.300A6 6 0 0 1 23 7c0 4.500-4 8.500-11 14z'/%3E%3C/g%3E%3C/svg%3E")}</style></head>`],
  ["let S={p:'orn',", "let S={p:SEASON.first,"],
  [".filter(([k])=>k!=='val'||vals().length).map(([k,v])=>[k,v.name,", ".filter(([k])=>(k!=='val'||vals().length)&&!SEASON.gone(k)).sort(SEASON.order).map(([k,v])=>[k,v.name+SEASON.note(k),"],
  // sample names, never a customer's
  ["orn:[['Name','Elena',", "orn:[['Name','Kim',"], ["key:[['Name','Elena',", "key:[['Name','Kim',"], ["'Maria & Jose'", "'Kim & Leo'"], ['Mom, Dad, Elena, Coco', 'Mom, Dad, Kim, Coco'],
  // Valentine's gifts that are paused (season.js) can't be picked, and don't linger in a saved cart
  ["filter(s=>/[?&]preview/.test(location.search)||SHOP.prices['val_'+s]>0)", "filter(s=>!SEASON.off(s)&&(/[?&]preview/.test(location.search)||SHOP.prices['val_'+s]>0))"],
  ["p==='val'?Object.keys(VAL).map(", "p==='val'?Object.keys(VAL).filter(s=>!SEASON.off(s)).map("],
  ["val:{s:'tunnel',", "val:{s:'box',"],
  ['S={...S,...d};S.list=S.list.filter(o=>tidy(o)&&o.d)', "S={...S,...d};if(SEASON.gone(S.p))S.p=SEASON.first;if(!S.d.val)S.d.val=copy(START.val);if(SEASON.off(S.d.val.s))S.d.val.s='box';S.list=S.list.filter(o=>tidy(o)&&o.d&&!SEASON.gone(o.p)&&!(o.p==='val'&&SEASON.off(o.d.s)))"]
]);
swap('public/engine.js', [["cash=n=>'$'+(", "cash=n=>'BZ$'+("]]);

swap('api/shop.js', [
  ["val:['Valentine’s gift','Valentine’s gifts']},PUSHERS", "val:['Valentine’s gift','Valentine’s gifts'],wed:['wedding invitation','wedding invitations'],alu:['aluminum card','aluminum cards']},PUSHERS"],
  ["n.total===null?'':'$'+(", "n.total===null?'':'BZ$'+("],
  ['title:`New ${n.total===null', "title:n.items.some(i=>i?.p==='wed')?'New wedding order':n.items.some(i=>i?.p==='alu'&&i.w?.open==='page')?'Quote wanted':`New ${n.total===null"],
  ['val_ttt:25,val_box:30},costOf', 'val_ttt:25,val_box:30,alu:10},costOf'],
  ["if(typeof p!=='number')return null;t+=p*Math.min(20,Math.max(1,i.q|0))", "if(typeof p!=='number'||i.p==='alu'&&i.w?.open==='page')return null;t+=p*Math.min(i.p==='alu'?500:20,Math.max(1,i.q|0))"],
  ["'val_ttt','val_box'])if(typeof b[k]", "'val_ttt','val_box','alu'])if(typeof b[k]"],
  [' async setup(q,u,ip){', ` // Customers follow an order by its code. Only the stage, the dates and what it is go out: no name, number, address or price.
 async track(q,u,ip){slow('t'+ip,40);const id=s(u.get('id'),8).toUpperCase(),r=okId(id)?await read('db.json'):null,o=r&&Object.hasOwn(r.d.orders,id)?r.d.orders[id]:null;if(!o)return J({error:'No order'},404);return J({id,status:s(o.status,12),what:counted(o),log:[{s:'new',at:s(o.createdAt,30)},...(Array.isArray(o.log)?o.log:[]).slice(-20).map(x=>({s:s(x?.s,12),at:s(x?.at,30)}))]})},
 async setup(q,u,ip){`],
  ["const GETS=['prices','all','pushkey','stats','place'];", "const GETS=['prices','all','pushkey','stats','place','track'];"]
]);

// the order board
swap('public/print.html', [
  ["t:['Elena','First Christmas','2026']", "t:['Kim','First Christmas','2026']"],
  ['<script src="/engine.js"></script><script>\n// Maker only', '<script src="/engine.js"></script><script src="/brief.js"></script><script src="/other-orders.js"></script><script>\n// Maker only'],
  ["fire:'Fireplace',key:'Keyring or bag tag',", "fire:'Fireplace',key:'Keyring or bag tag',alu:'Aluminum card',"],
  ["val:['gift','gifts']},kinds=", "val:['gift','gifts'],wed:['wedding invitation','wedding invitations'],alu:['aluminum card','aluminum cards']},kinds="],
  ["$('sm').value=SAY[sK][1](o)", "$('sm').value=SYO.say(o,sK)||SAY[sK][1](o)"],
  ["if(o.total===null&&o.status==='new')o.total=totalOf(", "if(o.total===null&&o.status==='new'&&!SYO.quote(o))o.total=totalOf("],
  ['const what=o=>o.items', 'const what=o=>SYO.is(o)?SYO.what(o):o.items'],
  ["${files&&['new','cutting']", "${files&&!SYO.is(o)&&['new','cutting']"],
  ['function render(){const A=[...O.values()],', 'function render(){SYO.begin([...O.values()],render);const A=[...O.values()].filter(SYO.show),'],
  ['<td data-time="${o.id}"></td>', "<td${SYO.is(o)?'>Not cut':` data-time=\"${o.id}\">`}</td>"],
  ['<td><button data-a="files">Get files</button></td>', "<td>${SYO.is(o)?'':'<button data-a=\"files\">Get files</button>'}</td>"],
  ['const L=A.filter(o=>o.status===cutOf)', 'const L=A.filter(o=>o.status===cutOf&&!SYO.is(o))'],
  // separate totals for weddings, wood and cards, and one for everything
  ["$('nw').textContent=n('new')||''", "$('nw').textContent=[...O.values()].filter(o=>is('new',o)).length||''"],
  ["A=[...O.values()].filter(o=>o.status!=='cancelled'&&day(o)>=from),amt=o=>o.total??totalOf(o.items,prices)??0,", "ALL=[...O.values()].filter(o=>o.status!=='cancelled'&&day(o)>=from),A=ALL.filter(SYO.show),amt=SYO.amt,"],
  ["</button>`).join('')}</div><div class=\"kpis\">", "</button>`).join('')}</div>${SYO.tiles(ALL)}<div class=\"kpis\">"],
  ["Cancelled orders are left out.</p>`}", "Cancelled orders are left out.</p>`;SYO.stats($('pgT'))}"],
  ["[['Code','Ordered',", "[['Code','Kind','Ordered',"],
  ["...L.map(o=>[o.id,day(o),", "...L.map(o=>[o.id,SYO.kind(o),day(o),"],
  ["save('wood-orders-'+today()+'.csv',new Blob([csv([...O.values()].sort(newest))]", "save(SYO.file()+'-'+today()+'.csv',new Blob([csv([...O.values()].filter(SYO.show).sort(newest))]"],
  // the WhatsApp bot lives on the main site; from here it's one more tab
  ['<a href="#map" data-p="map">Map</a>', '<a href="https://say-yes-bz.vercel.app/bot">Bot</a><a href="#map" data-p="map">Map</a>'],
  ['function jobPage(o){const n=', "function jobPage(o){if(SYO.is(o)){shown='';return SYO.page(o,{box:$('job'),ask,tell,NAME,SAY,fromTag,stPill,payPill,prog,acts,shipCell,stamp,dueText,isLate})}const n="]
]);
// lets the private Say Yes Admin app open the order board full screen
fs.mkdirSync('public/.well-known', {recursive: true});
fs.writeFileSync('public/.well-known/assetlinks.json', JSON.stringify([{relation: ['delegate_permission/common.handle_all_urls'], target: {namespace: 'android_app', package_name: 'bz.sayyesbelize.admin', sha256_cert_fingerprints: ['C7:49:35:54:89:E7:B5:86:92:B5:2F:31:6D:5A:57:65:00:32:EC:26:D8:98:0B:F5:4F:58:20:EF:CF:CB:4D:4A']}}]));
for (const f of ['brief.js', 'other-orders.js', 'season.js']) fs.copyFileSync(path.join(here, f), 'public/' + f);
console.log('Weddings, cards, tracking and BZ$ added.');
