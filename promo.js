/* ==========================================================================
   promo.js - makes मुख्य पात्र / पुण्यार्जक impossible to miss on the main page.
   Install (two lines in index.html):
     <link rel="stylesheet" href="promo.css">          (after styles.css)
     <script src="promo.js" defer></script>            (before </body>)
   Remove those two lines to switch everything off. Safe to run twice (it checks before adding).
   What it does:
     1. two glowing buttons in the hero (and again in the closing section)
     2. moves the "पावन पात्र एवं पुण्यार्जक" section up (right after the countdown) and puts photos on its cards
     3. "अपना नाम खोजिए": searches both lists from the main page; results open the right page at that name
     4. a "पात्र" button in the bottom dock
     5. one gentle, dismissible nudge (shown once)
   ========================================================================== */
(() => {
  'use strict';
  if (window.__promoLoaded) return;
  window.__promoLoaded = true;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const ICON = {
    users: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M17 14c2.5.2 4 2 4 5"/></svg>',
    temple: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1.6 2 2.6 3.6 2.6 5.5H9.4C9.4 6.6 10.4 5 12 3zM7 20V10l5-2 5 2v10M4 20h16M10 20v-5h4v5"/></svg>',
    arrow: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    search: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></svg>'
  };
  const PAGES = [['mukhya-patra.html', 'मुख्य पात्र'], ['punyajaks.html', 'पुण्यार्जक']];

  /* ---------------------------------------------------------------- 1. buttons (hero + closing) */
  const linksHtml = extra => `<div class="hero-links ${extra}">` +
    `<a class="hero-link" href="mukhya-patra.html">${ICON.users}<span>मुख्य पात्र</span></a>` +
    `<a class="hero-link" href="punyajaks.html">${ICON.temple}<span>पुण्यार्जक</span></a></div>`;
  const heroDate = $('.hero .hero-date');
  if (heroDate && !$('.hero .hero-links')) heroDate.insertAdjacentHTML('afterend', linksHtml(''));
  const closingDate = $('.closing .closing-date');
  if (closingDate && !$('.closing .hero-links')) closingDate.insertAdjacentHTML('afterend', linksHtml('closing-links'));

  /* ---------------------------------------------------------------- 2. the section: create if missing, move up, photos */
  let sec = $('#punya');
  if (!sec) {
    sec = el('section', 'honour-section section-pad scallop');
    sec.id = 'punya';
    sec.innerHTML = '<div class="section-label">सादर वंदन · अनुमोदना</div><h2>पावन पात्र <em>एवं पुण्यार्जक</em></h2>' +
      '<div class="gold-rule"><i></i><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle r="1.7" cx="12" cy="12"/></svg><i></i></div>' +
      '<div class="honour-grid">' +
      '<a class="honour-card" href="mukhya-patra.html"><span class="hc-title">पंचकल्याणक के मुख्य पात्र</span><span class="hc-text">पंचकल्याणक महोत्सव की पावन धार्मिक विधियों एवं मंगल प्रसंगों के पात्रों का सादर परिचय।</span><span class="hc-go">पात्र देखें ' + ICON.arrow + '</span></a>' +
      '<a class="honour-card" href="punyajaks.html"><span class="hc-title">मंदिर निर्माण पुण्यार्जक</span><span class="hc-text">जिनमंदिर की पावन सेवा में समर्पित सभी पुण्यात्माओं के श्रीचरणों में सादर वंदन एवं अनुमोदना।</span><span class="hc-go">पुण्यार्जक देखें ' + ICON.arrow + '</span></a>' +
      '</div>';
    const anchor = $('.idol-section') || $('.schedule-section');
    if (anchor) anchor.before(sec);
  }
  const countdown = $('.countdown-section');
  if (countdown && countdown.nextElementSibling !== sec) countdown.after(sec);

  const FACES = {
    'mukhya-patra.html': [['assets/people/saudharma-indra-s.webp', '50% 8%'], ['assets/people/bhagwan_mata_pita_small.webp', '50% 12%'], ['assets/people/kuber-indra-s.webp', '50% 8%']],
    'punyajaks.html': [['assets/images/temple-front.jpg', '50% 40%'], ['assets/images/bhagwan-parshwanath-closeup.jpg', '50% 35%'], ['assets/images/temple-side.jpg', '50% 30%']]
  };
  $$('.honour-card', sec).forEach(card => {
    if ($('.hc-media', card)) return;
    const faces = FACES[(card.getAttribute('href') || '').split('?')[0]] || [];
    const media = el('span', 'hc-media');
    faces.forEach(([src, pos]) => {
      const img = el('img', 'hc-av');
      img.src = src; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.style.objectPosition = pos;
      img.onerror = () => img.remove();            // a missing photo simply disappears
      media.append(img);
    });
    const medal = $('.hc-medal', card);
    if (medal) medal.replaceWith(media); else card.prepend(media);
  });

  /* ---------------------------------------------------------------- 3. "अपना नाम खोजिए" */
  if (!$('#nameSearch')) {
    const form = el('form', 'name-search');
    form.id = 'nameSearch'; form.setAttribute('role', 'search'); form.autocomplete = 'off';
    form.innerHTML = '<p class="ns-hint">क्या आपका नाम इन सूचियों में है? खोजकर देखिए</p>' +
      '<div class="ns-row"><label class="ns-box">' + ICON.search + '<span class="sr-only">अपना या परिवार का नाम खोजें</span>' +
      '<input id="nsInput" type="search" enterkeyhint="search" placeholder="अपना या परिवार का नाम…"></label>' +
      '<button class="ns-btn" type="submit">खोजें</button></div><div class="ns-results" id="nsResults" aria-live="polite"></div>';
    const anchor = $('.gold-rule', sec) || $('h2', sec);
    if (anchor) anchor.after(form); else sec.prepend(form);

    const inp = $('#nsInput'), out = $('#nsResults');
    const norm = s => (s || '').normalize('NFC').toLowerCase().replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
    const cache = {};
    const load = async p => cache[p] || (cache[p] = new DOMParser().parseFromString(await (await fetch(p)).text(), 'text/html'));
    const href = (p, q) => p + '?q=' + encodeURIComponent(q);
    const fallback = q => {
      out.replaceChildren(el('p', 'ns-note', 'यहाँ खोज उपलब्ध नहीं है — सीधे सूची में खोजें:'));
      PAGES.forEach(([p, l]) => { const a = el('a', 'ns-hit'); a.href = href(p, q); a.append(el('b', '', l + ' में “' + q + '” खोजें →')); out.append(a); });
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const raw = inp.value.trim(), q = norm(raw);
      if (!q) { out.replaceChildren(); return; }
      out.replaceChildren(el('p', 'ns-note', 'खोज रहे हैं…'));
      try {
        const hits = [];
        for (const [p, label] of PAGES) {
          const doc = await load(p);
          doc.querySelectorAll('.tile, .stack-row, .donor-card, .meal li, .pending-list li').forEach(u => {
            if (!(norm(u.textContent) + ' ' + norm(u.dataset.en || '')).includes(q)) return;
            const s = u.closest('.sub-section'), l = u.querySelector('.t-label'), pp = u.querySelector('p');
            const secTitle = s && s.querySelector('.sh-title') ? s.querySelector('.sh-title').textContent.trim() : '';
            hits.push({ p, label, sec: secTitle, lab: l ? l.textContent.trim() : '', text: (pp || u).textContent.replace(/\s+/g, ' ').trim() });
          });
        }
        if (!hits.length) { out.replaceChildren(el('p', 'ns-note', 'इस नाम से कोई परिणाम नहीं मिला — कृपया नाम का कोई और हिस्सा लिखकर देखें।')); return; }
        const nodes = [el('p', 'ns-note ns-ok', hits.length + ' परिणाम मिले')];
        hits.slice(0, 5).forEach(h => {
          const a = el('a', 'ns-hit'); a.href = href(h.p, raw);
          a.append(el('b', '', h.label + ' · ' + (h.lab && h.lab !== h.sec ? h.sec + ' · ' + h.lab : h.sec)), el('span', '', h.text.length > 90 ? h.text.slice(0, 90) + '…' : h.text));
          nodes.push(a);
        });
        if (hits.length > 5) PAGES.forEach(([p, l]) => {
          const n = hits.filter(h => h.p === p).length;
          if (n) { const a = el('a', 'ns-more'); a.href = href(p, raw); a.textContent = l + ' में सभी ' + n + ' परिणाम देखें →'; nodes.push(a); }
        });
        out.replaceChildren(...nodes);
      } catch (err) { fallback(raw); }   // e.g. opened straight from a file: send them to the pages with the name filled in
    });
  }

  /* ---------------------------------------------------------------- 4. dock: "पात्र" */
  const dock = $('.dock');
  if (dock && !$('a[href="#punya"]', dock)) {
    const a = el('a'); a.href = '#punya'; a.innerHTML = ICON.users + '<span>पात्र</span>';
    const first = $('a[href="#schedule"]', dock);
    if (first) first.after(a); else dock.prepend(a);
  }

  /* ---------------------------------------------------------------- 5. one gentle nudge */
 /* ---------------------------------------------------------------- 5. one gentle nudge */

})();
