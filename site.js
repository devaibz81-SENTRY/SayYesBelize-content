// Say Yes Belize — settings shared by every page. Edit here, not in the HTML.
{
  // WhatsApp: country code + number, digits only.
  const WHATSAPP = '5016332821';

  // Social handles (without @). Leave one empty and its link hides itself.
  const SOCIAL = {
    instagram: 'say.yes.bz',
    facebook: '',
  };

  // The counters on the home page and the Our weddings page.
  const STATS = { events: 5, weddings: 3 };

  const HELLO = "Hi Say Yes Belize! I have a question.";

  for (const a of document.querySelectorAll('[data-wa]')) {
    a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(a.dataset.wa || HELLO);
    a.target = '_blank';
    a.rel = 'noopener';
  }

  const URLS = {
    instagram: h => 'https://www.instagram.com/' + h + '/',
    facebook: h => 'https://www.facebook.com/' + h,
  };
  for (const a of document.querySelectorAll('[data-social]')) {
    const net = a.dataset.social, handle = SOCIAL[net];
    if (!handle) { a.hidden = true; continue; }
    a.href = URLS[net](handle);
    if (!a.dataset.keepText) a.textContent = (net === 'instagram' ? 'Instagram' : 'Facebook') + ' @' + handle;
  }

  for (const el of document.querySelectorAll('[data-year]')) el.textContent = new Date().getFullYear();

  // Count-up numbers, started when they scroll into view.
  const counters = [...document.querySelectorAll('[data-count]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const run = el => {
    const end = STATS[el.dataset.count] || 0;
    if (reduce) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 1400;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
    }, { threshold: 0.4 });
    counters.forEach(c => io.observe(c));
  } else counters.forEach(run);
}
