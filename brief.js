// One wedding order, understood the same way everywhere: the questionnaire (/start), its live preview, and the order board.
window.SYBrief = (() => {
  const LOOKS = {boho: 'Boho', noir: 'Noir and gold', coast: 'Coast', new: 'A new one, just for them'};
  const WANT = {
    story: ['Our story, with photos', 'Signature'], songs: ['Song requests', 'Signature'], notes: ['Messages to us', 'Signature'], alerts: ['An app that goes off when someone replies', 'Signature'], stats: ['See who opened it', 'Signature'],
    door: ['Check guests in at the door', 'Luxe'], seats: ['Seating chart', 'Luxe'], drive: ['A photo drive for our guests', 'Luxe']
  };
  const EXTRA = {cards: 'Aluminum cards that open the invitation', keys: 'Wood keyrings with each guest’s name'};
  const YN = {yes: 'Yes', some: 'Some', no: 'No'};
  const list = x => Array.isArray(x) ? x : [], str = x => typeof x === 'string' ? x.trim() : '';
  const pack = w => { const T = list(w.want).map(k => WANT[k] && WANT[k][1]); return T.includes('Luxe') ? 'Luxe' : T.includes('Signature') || w.look === 'new' ? 'Signature' : 'Essential'; };
  const names = w => [str(w.a), str(w.b)].filter(Boolean).join(' & ');
  const day = (d, o = {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(str(d)); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString('en-GB', o) : ''; };
  const clock = t => { const m = /^(\d\d):(\d\d)$/.exec(str(t)); return m ? `${+m[1] % 12 || 12}:${m[2]} ${+m[1] < 12 ? 'AM' : 'PM'}` : ''; };
  const meals = w => str(w.meals).split(/[,\n]/).map(x => x.trim()).filter(Boolean).slice(0, 8);
  // Who takes the photos. People type @name, a pasted Instagram link or a website, so it's tidied to an Instagram name or an https address.
  const shotLink = x => { x = str(x).replace(/^@\s*/, '@'); const ig = /^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/@?([A-Za-z0-9._]{2,30})\/?(?:[?#].*)?$/i.exec(x) || /^@([A-Za-z0-9._]{2,30})$/.exec(x);
    if (ig) return ig[1]; if (/^[A-Za-z0-9._]{2,30}$/.test(x) && !/^www\.|\.(com|net|org|info|biz)$/i.test(x)) return /[A-Za-z0-9_]/.test(x) ? x : '';
    try { const u = new URL(/^https?:\/\//i.test(x) ? x.replace(/^http:/i, 'https:') : 'https://' + x); return !/[\s\\<>"'`]/.test(x) && !u.username && /\.[a-z][a-z0-9-]+$/i.test(u.hostname) && u.href.length <= 200 ? u.href : ''; } catch (e) { return ''; } };
  const credit = w => { const by = str(w.by).replace(/\s+/g, ' ').slice(0, 60).trim(), byl = by && shotLink(w.byl); return by ? {by, ...(byl ? {byl} : {})} : {}; };
  const shotBy = w => { const c = credit(w); return !c.by ? '' : !c.byl ? c.by : c.by + ', ' + (/^https:/.test(c.byl) ? c.byl.replace(/^https:\/\/|\/$/g, '') : 'Instagram @' + c.byl); };
  // The exact block of details the invitation template runs on.
  function wedding(w) {
    const next = new Date().getFullYear() + 1, d = /^\d{4}-\d\d-\d\d$/.test(str(w.date)) ? w.date : `${next}-06-12`, t = /^\d\d:\d\d$/.test(str(w.time)) ? w.time : '16:00', ini = n => (str(n).match(/\p{L}/u) || [''])[0].toUpperCase();
    const end = new Date(new Date(`${d}T${t}:00-06:00`).getTime() + 27e6), town = str(w.town);
    const o = {look: LOOKS[w.look] && w.look !== 'new' ? w.look : 'boho', a: str(w.a), b: str(w.b), monogram: ini(w.a) && ini(w.b) ? ini(w.a) + '&' + ini(w.b) : '', start: `${d}T${t}:00-06:00`, end: end.toISOString(), town: town && !/belize/i.test(town) ? town + ', Belize' : town, venue: str(w.venue) || town, dress: str(w.dress), rsvpBy: day(w.reply, {day: 'numeric', month: 'long'}), meals: meals(w),
      schedule: list(w.sched).filter(x => x && str(x.what)).map(x => { const [time, ampm] = (clock(x.time) || ' ').split(' '); return {time, ampm, what: str(x.what), where: str(x.where)}; }),
      story: [{yr: str(w.metYear), text: str(w.met), title: str(w.met) ? 'How we met' : ''}, {yr: str(w.askYear), text: str(w.ask), title: str(w.ask) ? 'The question' : ''}], ...credit(w)};
    if (o.schedule.length && !o.schedule[0].time) o.schedule.forEach(x => { x.time ||= ''; });
    return o;
  }
  // Everything they told us, in plain words, by section.
  function lines(w) {
    const S = [
      ['The couple', [['Names', names(w)], ['Date', str(w.date) ? day(w.date) : 'Not set yet'], ['Starts', clock(w.time)], ['Town', str(w.town)], ['Venue', str(w.venue)], ['Party somewhere else', str(w.party)]]],
      ['Guests', [['How many', str(String(w.guests || ''))], ['Kids', YN[w.kids]], ['Plus-ones', YN[w.plus]], ['Reply by', day(w.reply)]]],
      ['The invitation', [['Look', LOOKS[w.look]], ['Their idea', w.look === 'new' ? str(w.idea) : ''], ['Package', pack(w)], ['Wants', list(w.want).map(k => WANT[k] && WANT[k][0]).filter(Boolean).join(', ') || 'The essentials'], ['Extras', list(w.extra).map(k => EXTRA[k]).filter(Boolean).join(', ')]]],
      ['Their story', [['How they met', [str(w.metYear), str(w.met)].filter(Boolean).join('. ')], ['The question', [str(w.askYear), str(w.ask)].filter(Boolean).join('. ')], ['Photos', {yes: 'Ready, sending on WhatsApp', later: 'Coming later'}[w.photos]]]],
      ['The day', [['Schedule', list(w.sched).filter(x => x && str(x.what)).map(x => [clock(x.time), str(x.what), str(x.where)].filter(Boolean).join(', ')).join('\n')], ['Dress code', str(w.dress)], ['Meals', meals(w).join(', ')], ['Photos by', shotBy(w)], ['Gifts page', YN[w.gifts]]]],
      ['Getting in touch', [['Contact', str(w.who)], ['WhatsApp', str(w.phone)], ['Invitations go out', day(w.out)], ['Anything else', str(w.more)]]]
    ];
    return S.map(([t, L]) => [t, L.filter(x => x[1])]).filter(x => x[1].length);
  }
  const b64 = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return {LOOKS, WANT, EXTRA, pack, shotLink, shotBy, names, day, clock, wedding, lines, link: w => 'https://say-yes-bz.vercel.app/invite.html#d=' + b64(wedding(w))};
})();
