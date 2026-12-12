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

  /* ------------------------------------------------------------------------------------------------
     Everything below is built from the visible text of the page, so every name is written only ONCE in the HTML:
     section ids, menu chips, hourglass icons, search index, photo captions (alt) and the large photo file.
     ------------------------------------------------------------------------------------------------ */
  const txt1 = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
  const allSections = $$('.sub-section');
  allSections.forEach((sec, i) => {
    if (!sec.id) sec.id = 'sec-' + (i + 1);
    const h2 = $('h2', sec);
    if (h2) { if (!h2.id) h2.id = 'h-' + sec.id; sec.setAttribute('aria-labelledby', h2.id); }
  });
  $$('.pending-list li').forEach(li => { if (!$('svg', li)) li.insertAdjacentHTML('afterbegin', '<svg class="i" aria-hidden="true"><use href="#i-hourglass"/></svg>'); });
  const chipsHost = $('.chips');
  if (chipsHost && !$('.chip', chipsHost)) {
    allSections.forEach(sec => {
      const t = txt1($('.sh-title', sec));
      const a = document.createElement('a');
      a.className = 'chip'; a.href = '#' + sec.id; a.dataset.target = sec.id;
      a.textContent = sec.dataset.chip || (t.length > 16 ? t.split(' एवं ')[0] : t);
      chipsHost.appendChild(a);
    });
  }
  // one attribute on a list (data-label="उपेन्द्र") puts that label on every card of the list
  $$('.card-grid[data-label]').forEach(g => $$('.tile', g).forEach(t => {
    if ($('.t-label', t)) return;
    const l = document.createElement('span'); l.className = 't-label'; l.textContent = g.dataset.label;
    t.insertBefore(l, $('p', t));
  }));
  // a card that contains a photo is laid out as a photo card without having to remember the class
  $$('.tile, .stack-row').forEach(u => { if ($('.rp img', u)) u.classList.add('has-photo'); });
  // a photo whose file name contains "placeholder" is only a stand-in: not clickable, not in the viewer, no caption
  $$('.rp img').forEach(img => {
    if (/placeholder/i.test(img.getAttribute('src') || '')) { img.closest('.rp').classList.add('ph'); img.alt = ''; img.setAttribute('aria-hidden', 'true'); }
  });
  const largeOf = src => { for (const [a, b] of [['-s.', '-l.'], ['_small.', '_large.'], ['-small.', '-large.']]) if (src.includes(a)) return src.replace(a, b); return ''; };
  $$('.rp:not(.ph) img').forEach(img => {
    const unit = img.closest('.tile, .stack-row, .donor-card');
    const label = txt1($('.t-label', unit)) || txt1($('.sh-title', img.closest('.sub-section')));
    const names = txt1($('p', unit));
    if (!img.alt) img.alt = names ? label + ' — ' + names : label;
    if (!img.dataset.full) { const big = largeOf(img.getAttribute('src') || ''); if (big) img.dataset.full = big; }
  });

  // featured role cards (photo shown full width) use the large file as their picture so it stays sharp
  $$('.stack-row .rp:not(.ph) img').forEach(img => {
    const big = img.dataset.full, small = img.getAttribute('src');
    if (big && big !== small) { img.onerror = () => { img.onerror = null; img.src = small; }; img.src = big; }
  });
  const lbSelector = '.rp:not(.ph) img';
    /* ---------------------------------------------------------- photo viewer */
  (() => {
    const box = $('#lightbox');
    if (!box) return;
    const stage = $('#lbStage'), img = $('#lbImg'), cap = $('.lb-cap', box), count = $('.lb-count', box), hint = $('.lb-hint', box);
    const btnClose = $('.lb-close', box), btnPrev = $('.lb-prev', box), btnNext = $('.lb-next', box);
    const btnIn = $('.lb-in', box), btnOut = $('.lb-out', box), btnReset = $('.lb-reset', box);
    const thumbs = $$(lbSelector);
    if (!thumbs.length) return;
    const items = thumbs.map(t => ({ el: t, alt: t.alt || '' }));
    const MAX = 6;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    let idx = 0, s = 1, tx = 0, ty = 0, isOpen = false, lastFocus = null, pushed = false, hintShown = false, hintTimer = 0;
    const ptrs = new Map();
    let pinch = null, drag = null, moved = false, lastTap = { t: 0, x: 0, y: 0 };
    const srcOf = i => items[i].el.dataset.full || items[i].el.currentSrc || items[i].el.src;

    if (items.length < 2) box.classList.add('single');

    /* --- transform helpers --- */
    const render = animate => {
      if (animate && !reduceMotion) {
        img.classList.add('animating');
        window.clearTimeout(render.t);
        render.t = window.setTimeout(() => img.classList.remove('animating'), 340);
      } else img.classList.remove('animating');
      img.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
      btnReset.textContent = (Math.round(s * 10) / 10).toString().replace(/\.0$/, '') + '×';
      stage.classList.toggle('zoomed', s > 1.02);
    };
    const limits = () => ({
      mx: Math.max(0, (img.offsetWidth * s - stage.clientWidth) / 2),
      my: Math.max(0, (img.offsetHeight * s - stage.clientHeight) / 2)
    });
    const clampT = () => { const { mx, my } = limits(); tx = clamp(tx, -mx, mx); ty = clamp(ty, -my, my); };
    const center = () => { const r = stage.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    const zoomAt = (ns, px, py, animate) => {
      ns = clamp(ns, 1, MAX);
      const c = center();
      const qx = (px - c.x - tx) / s, qy = (py - c.y - ty) / s;
      s = ns; tx = px - c.x - s * qx; ty = py - c.y - s * qy;
      if (s <= 1.001) { s = 1; tx = 0; ty = 0; }
      clampT(); render(animate);
    };
    const resetZoom = animate => { s = 1; tx = 0; ty = 0; backdropFade(0); render(animate); };
    const backdropFade = dy => box.style.setProperty('--lbo', String(1 - Math.min(.65, Math.abs(dy) / 420)));

    /* --- show an image --- */
    function show(i, dir) {
      idx = (i + items.length) % items.length;
      img.src = srcOf(idx);
      const smallSrc = items[idx].el.currentSrc || items[idx].el.src;
      img.onerror = () => { if (img.src !== new URL(smallSrc, location.href).href) img.src = smallSrc; };
      img.alt = items[idx].alt;
      // caption: "title — details" -> bold title + smaller details
      cap.textContent = '';
      const parts = items[idx].alt.split(' — ');
      const t = document.createElement('b'); t.textContent = parts[0]; cap.appendChild(t);
      if (parts.length > 1) { const d = document.createElement('span'); d.textContent = parts.slice(1).join(' — '); cap.appendChild(d); }
      count.textContent = `${idx + 1} / ${items.length}`;
      s = 1; tx = 0; ty = 0; box.style.setProperty('--lbo', '1'); render(false);
      if (dir && !reduceMotion && img.animate) img.animate([{ opacity: 0, translate: `${dir * 48}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
      [idx + 1, idx - 1].forEach(j => { const n = new Image(); n.src = srcOf((j + items.length) % items.length); });
    }
    const go = dir => { if (items.length > 1) show(idx + dir, dir); };

    /* --- open / close --- */
    function flip(fromEl, reverse) {
      if (reduceMotion || !img.animate || !fromEl) return Promise.resolve();
      const r = fromEl.getBoundingClientRect(), f = img.getBoundingClientRect();
      const inView = r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
      if (!f.width || !inView) return Promise.resolve();
      const dx = (r.left + r.width / 2) - (f.left + f.width / 2), dy = (r.top + r.height / 2) - (f.top + f.height / 2);
      const sc = Math.max(r.width / f.width, .2);
      const from = { transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: .15 }, to = { transform: 'none', opacity: 1 };
      const a = img.animate(reverse ? [to, { ...from, opacity: 0 }] : [from, to], { duration: reverse ? 260 : 420, easing: 'cubic-bezier(.2,.8,.2,1)', fill: reverse ? 'forwards' : 'none' });
      return a.finished.catch(() => {});
    }
    function open(i) {
      if (isOpen) return;
      isOpen = true;
      lastFocus = document.activeElement;
      box.hidden = false;
      document.body.classList.add('lb-open');
      show(i, 0);
      const ready = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      ready.then(() => { box.classList.add('open'); flip(items[idx].el, false); });
      btnClose.focus({ preventScroll: true });
      try { history.pushState({ lb: 1 }, '', location.href); pushed = true; } catch (e) { pushed = false; }
      if (!hintShown) {
        hintShown = true;
        const coarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
        hint.textContent = coarse ? 'दो उँगलियों से ज़ूम करें · दो बार टैप करें' : 'स्क्रॉल या + / − से ज़ूम करें · ← → से अगला चित्र';
        window.setTimeout(() => hint.classList.add('show'), 500);
        hintTimer = window.setTimeout(() => hint.classList.remove('show'), 4200);
      }
    }
    function close(fromPop) {
      if (!isOpen) return;
      isOpen = false;
      window.clearTimeout(hintTimer); hint.classList.remove('show');
      document.body.classList.remove('lb-open');
      box.classList.remove('open');
      const el = items[idx].el;
      const done = () => { box.hidden = true; img.getAnimations && img.getAnimations().forEach(a => a.cancel()); s = 1; tx = 0; ty = 0; render(false); (lastFocus && lastFocus.focus ? el : el).focus({ preventScroll: true }); };
      s === 1 ? flip(el, true).then(() => window.setTimeout(done, 40)) : window.setTimeout(done, 260);
      if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) { /* ignore */ } }
      pushed = false;
    }
    window.addEventListener('popstate', () => { if (isOpen) close(true); });

    thumbs.forEach((t, i) => {
      t.setAttribute('role', 'button');
      t.tabIndex = 0;
      t.setAttribute('aria-label', 'बड़ा करके देखें: ' + (t.alt || ''));
      t.addEventListener('click', () => open(i));
      t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    });
    btnClose.addEventListener('click', () => close());
    btnPrev.addEventListener('click', () => go(-1));
    btnNext.addEventListener('click', () => go(1));
    btnIn.addEventListener('click', () => { const c = center(); zoomAt(s * 1.7, c.x, c.y, true); });
    btnOut.addEventListener('click', () => { const c = center(); zoomAt(s / 1.7, c.x, c.y, true); });
    btnReset.addEventListener('click', () => resetZoom(true));

    /* --- keyboard (+ focus trap) --- */
    document.addEventListener('keydown', e => {
      if (!isOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === '+' || e.key === '=') btnIn.click();
      else if (e.key === '-' || e.key === '_') btnOut.click();
      else if (e.key === '0') resetZoom(true);
      else if (e.key === 'Tab') {
        const f = $$('button', box).filter(b => b.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    /* --- mouse wheel / trackpad pinch --- */
    stage.addEventListener('wheel', e => {
      e.preventDefault();
      zoomAt(s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.002)), e.clientX, e.clientY, false);
    }, { passive: false });

    /* --- pointer gestures: pinch, pan, swipe, double-tap, tap-outside --- */
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    function startPinch() {
      const [a, b] = Array.from(ptrs.values());
      const c = center(), m = mid(a, b);
      pinch = { d0: dist(a, b) || 1, s0: s, qx: (m.x - c.x - tx) / s, qy: (m.y - c.y - ty) / s };
    }
    stage.addEventListener('pointerdown', e => {
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointers */ }
      img.classList.remove('animating');
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) { moved = false; drag = { x0: e.clientX, y0: e.clientY, tx0: tx, ty0: ty, t0: performance.now(), x: e.clientX, y: e.clientY, t: performance.now(), vx: 0 }; }
      else if (ptrs.size === 2) { startPinch(); drag = null; moved = true; }
    });
    stage.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && ptrs.size >= 2) {
        const [a, b] = Array.from(ptrs.values());
        const c = center(), m = mid(a, b);
        s = clamp(pinch.s0 * dist(a, b) / pinch.d0, .8, MAX);
        tx = m.x - c.x - s * pinch.qx; ty = m.y - c.y - s * pinch.qy;
        if (s > 1) clampT();
        render(false);
        return;
      }
      if (!drag) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
      const now = performance.now();
      drag.vx = (e.clientX - drag.x) / Math.max(1, now - drag.t); drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
      if (s > 1.02) { tx = drag.tx0 + dx; ty = drag.ty0 + dy; clampT(); render(false); }
      else if (moved) {
        if (drag.dir === undefined || drag.dir === null) drag.dir = Math.abs(dy) > Math.abs(dx) ? 'v' : 'h';
        tx = drag.dir === 'h' ? dx : dx * .25; ty = drag.dir === 'v' ? dy : dy * .25;
        if (drag.dir === 'v') backdropFade(dy);
        render(false);
      }
    });
    const endPtr = e => {
      if (!ptrs.has(e.pointerId)) return;
      const wasPinch = !!pinch;
      ptrs.delete(e.pointerId);
      try { stage.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (wasPinch) {
        if (ptrs.size < 2) pinch = null;
        if (s < 1) { resetZoom(true); }
        else if (s > 1) { clampT(); render(true); }
        if (ptrs.size === 1) { const p = Array.from(ptrs.values())[0]; drag = { x0: p.x, y0: p.y, tx0: tx, ty0: ty, t0: performance.now(), x: p.x, y: p.y, t: performance.now(), vx: 0, dir: null }; moved = true; }
        return;
      }
      if (!drag || ptrs.size) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0, vx = drag.vx;
      const d = drag; drag = null;
      if (!moved) {                                   // a tap
        const r = img.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) { close(); return; }
        const now = performance.now();
        if (now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 32) {
          lastTap.t = 0;
          s > 1.05 ? resetZoom(true) : zoomAt(2.6, e.clientX, e.clientY, true);
        } else lastTap = { t: now, x: e.clientX, y: e.clientY };
        return;
      }
      if (s > 1.02) { clampT(); render(true); return; }
      if (d.dir === 'v' && Math.abs(dy) > 100) { close(); return; }
      if (d.dir === 'h' && (Math.abs(dx) > 70 || Math.abs(vx) > .5) && items.length > 1) { go(dx < 0 ? 1 : -1); return; }
      resetZoom(true);
    };
    stage.addEventListener('pointerup', endPtr);
    stage.addEventListener('pointercancel', endPtr);
    window.__lightbox = { open, close, get state() { return { idx, s, tx, ty, isOpen, n: items.length }; } };
  })();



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
      $$('.tile, .stack-row, .donor-card, .meal li, .pending-list li', sec).forEach(u => {
        if (u._t === undefined) u._t = norm(u.textContent + ' ' + (u.dataset.en || ''));
        const hit = !q || u._t.includes(q);
        u.hidden = !hit;
        if (hit) { any++; if (u.classList.contains('sub-card')) u.classList.add('in'); }
      });
      $$('.stack', sec).forEach(st => { const n = $$('.stack-row:not([hidden])', st).length; st.hidden = n === 0; if (n) st.classList.add('in'); });
      $$('.meal', sec).forEach(m => { m.hidden = !$('li:not([hidden])', m); });
      $$('.meal-day', sec).forEach(d => { d.hidden = !$('.meal:not([hidden])', d); });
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
