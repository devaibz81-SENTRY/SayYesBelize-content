// Order tracking. Reads the stage Dev sets on the order board (/print). Shows no name, number or price.
{
const SHOP = '/api/shop?op=track&id=';
const STAGE = [['new', 'We got it'], ['cutting', 'Being made'], ['ready', 'Ready'], ['sent', 'On the way'], ['done', 'Delivered']];
const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const PIECE = [[/wedding/, 'envelope'], [/aluminum/, 'card-heart'], [/dog tag/, 'wood-tag'], [/keyring/, 'wood-kim'], [/ornament/, 'wood-santa'], [/fireplace/, 'wood-hearth'], [/Valentine/, 'wood-heart']], WED = {cutting: 'Being built', ready: 'Ready for you to see', sent: 'Invitations going out', done: 'All done'};
const day = x => { const d = new Date(x); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}); };
function show(o) {
  const at = STAGE.findIndex(s => s[0] === o.status), when = Object.fromEntries((o.log || []).map(x => [x.s, x.at]));
  $('tid').textContent = o.id; $('twhat').textContent = o.status === 'cancelled' ? 'Cancelled' : o.what || '';
  const pic = 'img/' + ((PIECE.find(p => p[0].test(o.what)) || [0, 'wood-tag'])[1]) + '.webp', sc = $('tscene'); sc.dataset.s = at < 0 ? 'new' : o.status; for (const i of sc.querySelectorAll('img')) if (i.getAttribute('src') !== pic) i.src = pic;
  $('tpath').innerHTML = STAGE.map(([k, n], i) => `<li class="${i <= at ? 'ok' : ''}${i === at ? ' now' : ''}"${i === at ? ' aria-current="step"' : ''}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><span>${/wedding/.test(o.what) && WED[k] || n}</span><small>${when[k] && i <= at ? day(when[k]) : ''}</small></li>`).join('');
}
// the sample walks through the stages by itself while it's on screen
let step = 0, timer = 0, live = false;
const sample = () => show({id: 'COCO7', status: STAGE[step][0], what: 'Sample order: 1 dog tag'});
const walk = on => { clearInterval(timer); if (on && !live) timer = setInterval(() => { step = (step + 1) % STAGE.length; sample(); }, 3000); };
if (calm) { step = 1; sample(); } else { sample(); new IntersectionObserver(e => walk(e[0].isIntersecting), {threshold: .4}).observe($('tcard')); }
$('tf').addEventListener('submit', async e => {
  e.preventDefault(); const id = $('tc').value.trim().toUpperCase(), say = $('ts');
  if (id === 'COCO7') { live = false; step = 0; sample(); walk(!calm); say.textContent = 'That’s the sample order.'; return; }
  if (!/^[A-Z2-9]{4,8}$/.test(id)) { say.textContent = 'Codes are 4 to 8 letters and numbers, like COCO7.'; $('tc').focus(); return; }
  say.textContent = 'Checking…';
  try {
    const r = await fetch(SHOP + id, {signal: AbortSignal.timeout(9000)}), o = await r.json();
    if (r.ok) { live = true; walk(false); show(o); if (innerWidth <= 860) $('tcard').scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'center'}); say.textContent = o.status === 'cancelled' ? 'This order was cancelled. Message us if that’s a surprise.' : ''; return; }
    say.textContent = o.error === 'No order' ? 'We can’t find that code. Check it, or message us on WhatsApp.' : 'Tracking isn’t answering right now. Message us on WhatsApp and we’ll tell you.';
  } catch (x) { say.textContent = 'Tracking isn’t answering right now. Message us on WhatsApp and we’ll tell you.'; }
});
// a code typed on the landing page arrives as #track-CODE
const from = /^#track-([A-Z2-9]{4,8})$/.exec(location.hash); if (from) { $('tc').value = from[1]; $('tf').requestSubmit(); }
}
