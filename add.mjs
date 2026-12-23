// Runs last in the wood shop's build. Adds weddings and order tracking on top, and refuses to build if the shop itself would change.
import fs from 'node:fs';import {createHash} from 'node:crypto';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), sum = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const SAME = {'public/index.html': 'f44a39e5795cf72d0a2f6ae7aee741b6e19d3c7c4157fe678336c9b27ea4e38e', 'public/engine.js': '749144978c4aa225cd83e346db700b41dcae6ccdb6a443773dc98c1101b1edff', 'public/fonts.js': 'e264248b7058593c503e349651134efc19b147e7fce2ac4c97a736c536d5b8b0'};
const swap = (f, L) => { let s = fs.readFileSync(f, 'utf8'); for (const [a, b] of L) { if (s.split(a).length !== 2) throw new Error(f + ' changed shape near: ' + a.slice(0, 60)); s = s.replace(a, () => b); } fs.writeFileSync(f, s); };
swap('api/shop.js', [
  ["val:['Valentine’s gift','Valentine’s gifts']},PUSHERS", "val:['Valentine’s gift','Valentine’s gifts'],wed:['wedding invitation','wedding invitations']},PUSHERS"],
  ['title:`New ${n.total===null', "title:n.items.some(i=>i?.p==='wed')?'New wedding order':`New ${n.total===null"],
  [' async setup(q,u,ip){', ` // Customers follow an order by its code. Only the stage, the dates and what it is go out: no name, number, address or price.
 async track(q,u,ip){slow('t'+ip,40);const id=s(u.get('id'),8).toUpperCase(),r=okId(id)?await read('db.json'):null,o=r&&Object.hasOwn(r.d.orders,id)?r.d.orders[id]:null;if(!o)return J({error:'No order'},404);return J({id,status:s(o.status,12),what:counted(o),log:[{s:'new',at:s(o.createdAt,30)},...(Array.isArray(o.log)?o.log:[]).slice(-20).map(x=>({s:s(x?.s,12),at:s(x?.at,30)}))]})},
 async setup(q,u,ip){`],
  ["const GETS=['prices','all','pushkey','stats','place'];", "const GETS=['prices','all','pushkey','stats','place','track'];"]
]);
swap('public/print.html', [['<script src="/engine.js"></script><script>\n// Maker only', '<script src="/engine.js"></script><script src="/brief.js"></script><script src="/weddings-board.js"></script><script>\n// Maker only']]);
for (const f of ['brief.js', 'weddings-board.js']) fs.copyFileSync(path.join(here, f), 'public/' + f);
for (const f in SAME) if (sum(f) !== SAME[f]) throw new Error(f + ' is not the live shop file. Nothing was deployed.');
console.log('Weddings and tracking added. Shop files unchanged.');
