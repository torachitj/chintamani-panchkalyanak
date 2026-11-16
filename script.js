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

  /* ------------------------------------------------------------------ music */
  const audio = $('#devotionalAudio');
  const music = $('#musicToggle');
  const musicLabel = music && $('span:last-child', music);
  const setMusicLabel = text => { if (musicLabel) musicLabel.textContent = text; };
  music && music.addEventListener('click', async () => {
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
        music.setAttribute('aria-pressed', 'true');
        setMusicLabel('संगीत बंद करें');
      } catch (err) {
        music.setAttribute('aria-pressed', 'false');
        setMusicLabel('MP3 जोड़ें');
        toast('भक्ति संगीत फ़ाइल (assets/audio/devotional.mp3) अभी उपलब्ध नहीं है।');
      }
    } else {
      audio.pause();
      music.setAttribute('aria-pressed', 'false');
      setMusicLabel('भक्ति संगीत');
    }
  });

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
