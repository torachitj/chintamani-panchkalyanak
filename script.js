(() => {
  'use strict';
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ------------------------------------------------------------------ toast */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(message, ms = 4200) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
  }

  /* ------------------------------------------------- particles: sparks + petals */
  const fx = (() => {
    const cv = $('#fx');
    const none = { ambient() {}, petals() {} };
    if (!cv || reduceMotion || !cv.getContext) return none;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, parts = [], raf = 0, last = 0, ambientOn = false, petalUntil = 0, petalAcc = 0;
    const small = window.innerWidth < 700;
    const maxSparks = small ? 26 : 52, petalRate = small ? 20 : 34;
    const COLORS = ['#f5a623', '#ffbf3c', '#ee5a36', '#f27fa0', '#ffe9a8', '#e8b84f', '#ff8f4d'];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const rnd = (a, b) => a + Math.random() * (b - a);
    const mkPetal = () => ({ k: 'p', x: rnd(-20, W + 20), y: rnd(-40, -10), vx: rnd(-25, 25), vy: rnd(55, 120), r: rnd(5, 10), rot: rnd(0, 6.28), vr: rnd(-3, 3),
      flip: rnd(0, 6.28), vf: rnd(2, 5), ph: rnd(0, 6.28), sw: rnd(18, 46), c: COLORS[(Math.random() * COLORS.length) | 0], a: rnd(.8, 1) });
    const mkSpark = () => ({ k: 's', x: rnd(0, W), y: H + 10, vy: -rnd(14, 46), r: rnd(.8, 2.4), ph: rnd(0, 6.28), tw: rnd(2, 5), life: 0, max: rnd(5, 10), sway: rnd(6, 18) });
    function drawPetal(p) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.max(.2, Math.abs(Math.cos(p.flip))));
      ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.beginPath();
      ctx.moveTo(0, -p.r); ctx.bezierCurveTo(p.r * .95, -p.r * .5, p.r * .7, p.r * .85, 0, p.r); ctx.bezierCurveTo(-p.r * .7, p.r * .85, -p.r * .95, -p.r * .5, 0, -p.r); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(0, -p.r * .8); ctx.lineTo(0, p.r * .8); ctx.stroke();
      ctx.restore();
    }
    function drawSpark(p) {
      const a = Math.max(0, Math.sin(Math.min(1, p.life / p.max) * Math.PI)) * (.55 + .45 * Math.sin(p.ph));
      ctx.globalAlpha = a * .35; ctx.fillStyle = '#ffd979'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
      ctx.globalAlpha = a; ctx.fillStyle = '#fff6d2'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      ctx.clearRect(0, 0, W, H);
      if (t < petalUntil) { petalAcc += dt * petalRate; while (petalAcc >= 1) { parts.push(mkPetal()); petalAcc -= 1; } }
      let sparks = 0;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (p.k === 'p') {
          p.ph += dt * 1.6; p.x += (p.vx + Math.sin(p.ph) * p.sw) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
          if (p.y > H + 24) { parts.splice(i, 1); continue; }
          drawPetal(p);
        } else {
          sparks++; p.life += dt; p.ph += dt * p.tw; p.y += p.vy * dt; p.x += Math.sin(p.ph * .4) * p.sway * dt;
          if (p.life > p.max || p.y < -10) { parts.splice(i, 1); continue; }
          drawSpark(p);
        }
      }
      if (ambientOn && sparks < maxSparks && Math.random() < dt * 16) parts.push(mkSpark());
      ctx.globalAlpha = 1;
      if (!parts.length && !ambientOn && t > petalUntil) { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
    }
    const start = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (parts.length || ambientOn || performance.now() < petalUntil) start(); });
    return {
      ambient(on) { ambientOn = on; if (on) start(); },
      petals(ms) { petalUntil = performance.now() + ms; start(); }
    };
  })();

  /* ---------------------------------------------------------- opening gate */
  const root = document.documentElement;
  const gate = $('#invitationGate');
  const openBtn = $('#openInvitation');
  const envelope = $('#gateEnvelope');
  let heroStarted = false;
  function startHero() {
    if (heroStarted) return;
    heroStarted = true;
    const inner = $('.hero-inner');
    inner && Array.from(inner.children).forEach((c, i) => c.style.setProperty('--i', i));
    root.classList.add('hero-ready');
    $$('.hero .is-split').forEach(h => { h.style.setProperty('--d', '.45s'); h.classList.add('split-in'); });
  }
  const buzz = pattern => { try { navigator.vibrate && navigator.vibrate(pattern); } catch (e) { /* not supported */ } };
  if (gate && openBtn && !root.classList.contains('skip-gate')) {
    document.body.classList.add('gate-locked');
    openBtn.focus({ preventScroll: true });
    fx.ambient(true);
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      buzz([14, 50, 22]);
      envelope && envelope.classList.add('stop');
      gate.classList.add('is-opening');
      document.body.classList.remove('gate-locked');
      window.setTimeout(() => fx.petals(3600), reduceMotion ? 0 : 1000);   // pushpavarsha: shower of petals as the card appears
      window.setTimeout(() => fx.ambient(false), 2600);
      window.setTimeout(startHero, reduceMotion ? 50 : 1500);
      window.setTimeout(() => {
        gate.remove();
        const main = $('#main');
        if (main) main.focus({ preventScroll: true });
      }, reduceMotion ? 350 : 2350);
    };
    openBtn.addEventListener('click', open);
    envelope && envelope.addEventListener('click', open);
  } else {
    gate && gate.remove();
    window.setTimeout(startHero, 80);
  }

  /* ------------------------------------------- split headings into words */
  function splitWords(host) {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
            const w = document.createElement('span');
            w.className = 'w'; w.style.setProperty('--wi', i++); w.textContent = tok;
            frag.appendChild(w);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
      });
    };
    walk(host);
    host.classList.add('is-split');
  }
  const splitHosts = $$('h2, .hero h1');
  splitHosts.forEach(splitWords);

  /* -------------------------------------------------------------- countdown */
  const target = new Date('2026-12-30T00:00:00+05:30').getTime();
  const ids = ['days', 'hours', 'minutes', 'seconds'];
  const countdownEl = $('#countdown');
  let firstTick = true;
  function tick() {
    const diff = Math.max(0, target - Date.now());
    const values = [Math.floor(diff / 86400000), Math.floor(diff / 3600000) % 24, Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60];
    ids.forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      const v = String(values[i]).padStart(2, '0');
      if (el.textContent === v) return;
      el.textContent = v;
      if (!firstTick && !reduceMotion && el.animate) {
        el.animate([{ transform: 'translateY(60%)', opacity: 0, filter: 'blur(3px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1)' });
      }
    });
    firstTick = false;
    if (diff === 0 && countdownEl) countdownEl.setAttribute('aria-label', 'महोत्सव आरंभ हो चुका है');
  }
  tick();
  setInterval(tick, 1000);

  /* ------------------------------------------------------------------- menu */
  const menu = $('.menu-toggle');
  const nav = $('.nav-links');
  const setMenu = open => {
    if (!nav || !menu) return;
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'मेन्यू बंद करें' : 'मेन्यू खोलें');
    const use = $('use', menu);
    if (use) use.setAttribute('href', open ? '#i-close' : '#i-menu');
  };
  menu && menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav && $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ------------------------------------------------------------------ share */
  const shareText = 'सादर आमंत्रण 🙏\nश्री 1008 चिंतामणि पार्श्वनाथ भगवान पंचकल्याणक प्रतिष्ठा महामहोत्सव\n30 दिसंबर 2026 से 4 जनवरी 2027\nतिलक नगर, भीलवाड़ा, राजस्थान\n\nआप सपरिवार सादर आमंत्रित हैं।';
  function copyShare() {
    const full = shareText + '\n' + location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(full).then(() => toast('आमंत्रण कॉपी हो गया। अब WhatsApp पर साझा करें।')).catch(() => toast(shareText, 7000));
    } else {
      toast(shareText, 7000);
    }
  }
  const shareHandler = async () => {
    const data = { title: 'चिंतामणि पंचकल्याणक महोत्सव', text: shareText, url: location.href };
    if (navigator.share) {
      try { await navigator.share(data); } catch (e) { if (e && e.name !== 'AbortError') copyShare(); }
    } else {
      copyShare();
    }
  };
  $$('.js-share').forEach(b => b.addEventListener('click', shareHandler));

  /* ------------------------------------------- scroll reveal (staggered) */
  $$('.section-pad:not(.hero)').forEach(sec => Array.from(sec.children).forEach((c, i) => c.style.setProperty('--n', i)));
  const revealTargets = $$('.section-pad:not(.hero)');
  const heroSplit = new Set($$('.hero .is-split'));
  const splitLate = splitHosts.filter(h => !heroSplit.has(h));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.classList.contains('is-split')) { el.style.setProperty('--d', '.25s'); el.classList.add('split-in'); }
      else el.classList.add('visible');
      io.unobserve(el);
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach(el => io.observe(el));
    splitLate.forEach(el => io.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('visible'));
    splitLate.forEach(el => el.classList.add('split-in'));
  }

  /* ----------------------- scroll: progress bar, hero parallax, quick dock */
  const progress = $('#progress');
  const heroMandala = $('.hero-mandala');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = window.scrollY || 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, y / max).toFixed(4)})`;
    if (heroMandala && !reduceMotion && y < window.innerHeight * 1.6) heroMandala.style.setProperty('--py', `${(y * 0.22).toFixed(1)}px`);
    root.classList.toggle('dock-on', !$('#invitationGate') && y > window.innerHeight * 0.65);
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  window.setTimeout(onScroll, 2600); // gate has been removed by now

  /* ------------------------------------------ pointer tilt (mouse devices) */
  if (!reduceMotion && window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const tilt = (zone, el, rect = () => el.getBoundingClientRect()) => {
      if (!zone || !el) return;
      zone.addEventListener('pointermove', e => {
        const r = rect();
        const clamp = v => Math.max(-1, Math.min(1, v));
        el.style.setProperty('--tx', clamp(((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        el.style.setProperty('--ty', clamp(((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
      zone.addEventListener('pointerleave', () => { el.style.setProperty('--tx', 0); el.style.setProperty('--ty', 0); });
    };
    tilt(gate, envelope);
    tilt($('.hero'), $('.official-emblem'));
    $$('.photo-frame').forEach(f => tilt(f, f));
  }

  const lbSelector = '.photo-clip img, .tile-img img';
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



  /* ------------------------------------------------ day tabs (highlights) */
  const dayTabs = $$('.day-tab');
  const dayPanels = $$('.itinerary-day');
  if (dayTabs.length && dayPanels.length) {
    const list = $('.itinerary-list');
    list && list.classList.add('tabs-ready');
    const tabsWrap = $('.day-tabs');
    const activate = (date, focus) => {
      dayTabs.forEach(t => {
        const on = t.dataset.day === date;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus({ preventScroll: true });
      });
      dayPanels.forEach(p => p.classList.toggle('is-active', p.dataset.date === date));
    };
    dayTabs.forEach((t, i) => {
      t.addEventListener('click', () => activate(t.dataset.day));
      t.addEventListener('keydown', e => {
        const k = e.key;
        let j = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % dayTabs.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + dayTabs.length) % dayTabs.length;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = dayTabs.length - 1;
        if (j >= 0) { e.preventDefault(); activate(dayTabs[j].dataset.day, true); }
      });
    });
    $$('.day-go').forEach(b => b.addEventListener('click', () => {
      activate(b.dataset.go);
      const top = tabsWrap ? tabsWrap.getBoundingClientRect().top : 0;
      if (top < 70 || top > window.innerHeight * 0.6) tabsWrap.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }));
    // open on today's day while the mahotsav is running, otherwise on day 1
    const todayIst = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10).replace(/-/g, '');
    const today = dayPanels.find(p => p.dataset.date === todayIst);
    if (today) activate(today.dataset.date);
  }

  /* ------------------------------------------- gallery carousel dots */
  const gal = $('.gallery-grid');
  const dots = $$('.gallery-dots i');
  if (gal && dots.length) {
    const tiles = $$('.gallery-tile', gal);
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = gal.scrollLeft + gal.clientWidth / 2;
      let best = 0, bestD = Infinity;
      tiles.forEach((t, i) => { const d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - mid); if (d < bestD) { bestD = d; best = i; } });
      dots.forEach((d, i) => d.classList.toggle('on', i === best));
    };
    gal.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  }

  /* ================================================================ CALENDAR
     ONE event for the whole mahotsav (30 Dec 2026 - 4 Jan 2027). Day data is
     read from the itinerary markup so the page, Google link and .ics agree.   */
  const eventTitle = 'श्री 1008 चिंतामणि पार्श्वनाथ भगवान पंचकल्याणक प्रतिष्ठा महामहोत्सव';
  const eventVenue = 'Yash Vihar Palace, Tilak Nagar, Bhilwara, Rajasthan, India';
  const mapsLink = 'https://maps.app.goo.gl/bR4Ah3rWFfK1ACgp6?g_st=ac';
  const contacts = '9829109625, 9414461370, 9314037273, 9950220981';
  const organizerDetails = 'पावन सानिध्य: पट्टाचार्य भगवन्त श्री विशुद्ध सागर जी यतिराज ससंघ\nनिर्देशन: श्रुतसंवेगी श्रमण श्री आदित्य सागर जी मुनिराज ससंघ\nआयोजक: श्री दिगंबर जैन पार्श्वनाथ मंदिर एवं सेवा ट्रस्ट\nनिवेदक: सकल दिगंबर जैन समाज, भीलवाड़ा\nसंपर्क: ' + contacts;
  const txt = el => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  const days = dayPanels.map(el => ({
    date: el.dataset.date, end: el.dataset.end, label: el.dataset.label, short: el.dataset.short, hl: el.dataset.hl, sub: el.dataset.sub,
    title: txt($('.itinerary-title', el)),
    items: $$('li', el).map(li => [txt($('time', li)), txt($('.act', li))])
  }));
  const allStart = days.length ? days[0].date : '20261230';
  const allEnd = days.length ? days[days.length - 1].end : '20270105';

  /* ---- Google Calendar (Android / any browser) ---- */
  function googleUrl() {
    // URL length is limited, so Google gets the one-line highlight per day; the .ics carries the full timings.
    const lines = days.map(d => `${d.short} — ${d.hl} (${d.sub})`);
    const details = `छह दिवसीय पंचकल्याणक प्रतिष्ठा महामहोत्सव\n30 दिसंबर 2026 से 4 जनवरी 2027\n\nदिनवार झलक:\n${lines.join('\n')}\n\nसमय-सारणी आमंत्रण की इटिनरेरी में देखें।\n\nपावन सानिध्य: पट्टाचार्य भगवन्त श्री विशुद्ध सागर जी यतिराज ससंघ\nनिर्देशन: श्रुतसंवेगी श्रमण श्री आदित्य सागर जी मुनिराज ससंघ\n\nस्थान: ${eventVenue}\nGoogle Maps: ${mapsLink}\nसंपर्क: ${contacts}`;
    const params = new URLSearchParams({ action: 'TEMPLATE', text: eventTitle, dates: `${allStart}/${allEnd}`, details, location: eventVenue, ctz: 'Asia/Kolkata' });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }
  $$('[data-gcal]').forEach(a => { a.href = googleUrl(); });

  /* ---- ICS (iPhone / Apple Calendar / Outlook): RFC 5545, CRLF, escaped + folded ---- */
  const icsEscape = v => String(v).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n');
  function foldIcsLine(line) {
    const enc = new TextEncoder();
    const out = [];
    let chunk = '';
    let bytes = 0;
    for (const ch of Array.from(line)) {
      const size = enc.encode(ch).length;
      const limit = out.length === 0 ? 75 : 74; // continuation lines start with one space
      if (bytes + size > limit) { out.push(chunk); chunk = ch; bytes = size; }
      else { chunk += ch; bytes += size; }
    }
    out.push(chunk);
    return out.map((c, i) => (i ? ' ' + c : c)).join('\r\n');
  }
  function fullDescription() {
    const body = days.map(d => `${d.label} — ${d.title}\n` + d.items.map(([time, what]) => `${time}: ${what}`).join('\n')).join('\n\n');
    return `${body}\n\n${organizerDetails}\n\nस्थान: ${eventVenue}\nGoogle Maps: ${mapsLink}`;
  }
  function buildIcs() {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chintamani Panchkalyanak//Invitation//HI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:चिंतामणि पंचकल्याणक महोत्सव', 'X-WR-TIMEZONE:Asia/Kolkata',
      'BEGIN:VEVENT', 'UID:panchkalyanak-2026-27@chintamani-invitation', `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${allStart}`, `DTEND;VALUE=DATE:${allEnd}`,
      `SUMMARY:${icsEscape(eventTitle)}`, `LOCATION:${icsEscape(eventVenue)}`, `DESCRIPTION:${icsEscape(fullDescription())}`,
      `URL:${mapsLink}`, 'STATUS:CONFIRMED', 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape('कल से: ' + eventTitle)}`, 'TRIGGER:-P1D', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].map(foldIcsLine).join('\r\n') + '\r\n';
  }
  function downloadCalendar() {
    const blob = new Blob([buildIcs()], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chintamani-panchkalyanak-2026-27.ics';
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast('कैलेंडर फ़ाइल तैयार है। खुलने पर “Add to Calendar / सभी जोड़ें” चुनें; न खुले तो डाउनलोड/Files में फ़ाइल खोलें।', 6500);
  }
  /* Hosted over http(s): the button links to the real .ics file (best for iOS Safari: native "Add to Calendar" sheet).
     From a file / offline / standalone copy: build the same file here and download it. */
  const hosted = /^https?:$/.test(location.protocol);
  $$('[data-ics]').forEach(a => {
    a.addEventListener('click', e => {
      if (hosted && a.dataset.static === '1') return;
      e.preventDefault();
      downloadCalendar();
    });
  });
  window.__calendar = { days, googleUrl, buildIcs };
})();
