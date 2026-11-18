(() => {
  'use strict';
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;

  /* ------------------------------------------------------------------ menu */
  const menu = $('.menu-toggle'), nav = $('.nav-links');
  const setMenu = open => {
    if (!menu || !nav) return;
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'मेन्यू बंद करें' : 'मेन्यू खोलें');
    const use = $('use', menu);
    if (use) use.setAttribute('href', open ? '#i-close' : '#i-menu');
  };
  menu && menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav && $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ----------------------------------------- hero headline: word-by-word */
  function splitWords(host) {
    let i = 0;
    const walk = node => Array.from(node.childNodes).forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
          const w = document.createElement('span');
          w.className = 'w'; w.style.setProperty('--wi', i++); w.textContent = tok; frag.appendChild(w);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) walk(ch);
    });
    walk(host);
    host.classList.add('is-split');
  }
  const h1 = $('.sub-hero h1');
  if (h1) { splitWords(h1); h1.style.setProperty('--d', '.2s'); window.requestAnimationFrame(() => h1.classList.add('split-in')); }

  /* ----------------------------------------------------- progress + dock */
  const progress = $('#progress');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY || 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, y / max).toFixed(4)})`;
    root.classList.toggle('dock-on', y > window.innerHeight * 0.55);
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  const top = $('#toTop');
  top && top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ------------------------------------------------------ card reveal */
  const cards = $$('.sub-card');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      let n = 0;
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.style.setProperty('--n', String(Math.min(n++, 6)));
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    cards.forEach(c => io.observe(c));
  } else cards.forEach(c => c.classList.add('in'));

  /* ---------------------------------------------------- search (live filter) */
  const input = $('#subQuery'), count = $('#resultCount');
  const sections = $$('.sub-section');
  const chipFor = new Map($$('.chip').map(c => [c.dataset.target, c]));
  // normalise so "सेठिया" matches regardless of spacing / zero-width characters
  const norm = s => (s || '').normalize('NFC').toLowerCase().replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  const totalCards = cards.length;

  function applyFilter() {
    const q = norm(input ? input.value : '');
    let shown = 0;
    sections.forEach(sec => {
      let any = 0;
      $$('[data-s]', sec).forEach(u => {
        const hit = !q || norm(u.dataset.s).includes(q);
        u.hidden = !hit;
        if (hit) { any++; if (u.classList.contains('sub-card')) u.classList.add('in'); }
      });
      $$('.stack', sec).forEach(st => { const n = $$('.stack-row:not([hidden])', st).length; st.hidden = n === 0; if (n) st.classList.add('in'); });
      $$('.pending-block', sec).forEach(b => { b.hidden = $$('li:not([hidden])', b).length === 0; });
      sec.hidden = any === 0;
      shown += any;
      const chip = chipFor.get(sec.id);
      if (chip) chip.classList.toggle('dim', any === 0);
    });
    if (!count) return;
    count.textContent = !q ? '' : shown ? `${shown} परिणाम मिले` : 'कोई परिणाम नहीं मिला — कोई दूसरा नाम आज़माएँ';
  }
  input && input.addEventListener('input', applyFilter);
  input && input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });

  /* ------------------------------------------- section chips: active + scroll */
  const chipsRow = $('.chips');
  let activeId = '';
  function setActive(id) {
    if (id === activeId) return;
    activeId = id;
    chipFor.forEach((chip, key) => {
      const on = key === id;
      chip.classList.toggle('active', on);
      if (on) chip.setAttribute('aria-current', 'true'); else chip.removeAttribute('aria-current');
      if (on && chipsRow) {
        const left = chip.offsetLeft - (chipsRow.clientWidth - chip.offsetWidth) / 2;
        chipsRow.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
  }
  if ('IntersectionObserver' in window && sections.length) {
    const seen = new Map();
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => seen.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
      let best = '', bestR = 0;
      sections.forEach(sec => { const r = seen.get(sec.id) || 0; if (!sec.hidden && r > bestR) { bestR = r; best = sec.id; } });
      if (best) setActive(best);
    }, { rootMargin: '-110px 0px -45% 0px', threshold: [0, .05, .15, .3, .5, .8, 1] });
    sections.forEach(s => spy.observe(s));
  }
  $$('.chip').forEach(c => c.addEventListener('click', e => {
    const sec = document.getElementById(c.dataset.target);
    if (!sec) return;
    e.preventDefault();
    sec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    setActive(sec.id);
  }));
  applyFilter();
})();
