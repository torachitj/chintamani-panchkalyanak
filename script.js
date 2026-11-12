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

  /* ---------------------------------------------------------- opening gate */
  const gate = $('#invitationGate');
  const openBtn = $('#openInvitation');
  const envelope = $('#gateEnvelope');
  if (gate && openBtn && !document.documentElement.classList.contains('skip-gate')) {
    document.body.classList.add('gate-locked');
    openBtn.focus({ preventScroll: true });
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      envelope && envelope.classList.add('stop');
      gate.classList.add('is-opening');
      document.body.classList.remove('gate-locked');
      window.setTimeout(() => {
        gate.remove();
        const main = $('#main');
        if (main) main.focus({ preventScroll: true });
      }, reduceMotion ? 350 : 2350);
    };
    openBtn.addEventListener('click', open);
    envelope && envelope.addEventListener('click', open);
  } else if (gate) {
    gate.remove();
  }

  /* -------------------------------------------------------------- countdown */
  const target = new Date('2026-12-30T00:00:00+05:30').getTime();
  const ids = ['days', 'hours', 'minutes', 'seconds'];
  const countdownEl = $('#countdown');
  function tick() {
    const diff = Math.max(0, target - Date.now());
    const values = [Math.floor(diff / 86400000), Math.floor(diff / 3600000) % 24, Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60];
    ids.forEach((id, i) => { const el = document.getElementById(id); if (el) el.textContent = String(values[i]).padStart(2, '0'); });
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
  const shareBtn = $('#shareBtn');
  shareBtn && shareBtn.addEventListener('click', async () => {
    const data = { title: 'चिंतामणि पंचकल्याणक महोत्सव', text: shareText, url: location.href };
    if (navigator.share) {
      try { await navigator.share(data); } catch (e) { if (e && e.name !== 'AbortError') copyShare(); }
    } else {
      copyShare();
    }
  });

  /* ---------------------------------------------------------- scroll reveal */
  const revealTargets = $$('.section-pad');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.08 });
    revealTargets.forEach(el => observer.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('visible'));
  }

  /* ================================================================ CALENDAR
     Day data is read from the itinerary markup itself, so the page, the
     Google Calendar links and the .ics files can never drift apart.        */
  const eventTitle = 'श्री 1008 चिंतामणि पार्श्वनाथ भगवान पंचकल्याणक प्रतिष्ठा महामहोत्सव';
  const eventVenue = 'Yash Vihar Palace, Tilak Nagar, Bhilwara, Rajasthan, India';
  const mapsLink = 'https://maps.app.goo.gl/bR4Ah3rWFfK1ACgp6?g_st=ac';
  const contacts = '9829109625, 9414461370, 9950220981, 9314037273';
  const organizerDetails = 'पावन सानिध्य: पट्टाचार्य भगवन्त श्री विशुद्ध सागर जी यतिराज ससंघ\nनिर्देशन: श्रुतसंवेगी श्रमण श्री आदित्य सागर जी मुनिराज ससंघ\nआयोजक: श्री दिगंबर जैन पार्श्वनाथ मंदिर एवं सेवा ट्रस्ट\nनिवेदक: सकल दिगंबर जैन समाज, भीलवाड़ा\nसंपर्क: ' + contacts;
  const txt = el => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  const days = $$('.itinerary-day').map(el => ({
    date: el.dataset.date,
    end: el.dataset.end,
    title: txt($('.itinerary-title', el)),
    items: $$('li', el).map(li => [txt($('time', li)), txt($('.act', li))])
  }));
  const allStart = days.length ? days[0].date : '20261230';
  const allEnd = days.length ? days[days.length - 1].end : '20270105';

  /* ---- Google Calendar (Android / any browser): template URL, no file needed ---- */
  function googleUrl(day) {
    const title = day ? `${eventTitle} — ${day.title}` : eventTitle;
    let details;
    if (day) {
      // URL length is limited, so each line is "time — first ritual"; the full text is in the .ics and on the page.
      const lines = day.items.map(([time, what]) => `${time} — ${what.split(',')[0].trim()}`);
      details = `${day.title}\n\n${lines.join('\n')}\n\nपूरा विवरण आमंत्रण की इटिनरेरी में देखें।\nस्थान: ${eventVenue}\nGoogle Maps: ${mapsLink}\nसंपर्क: ${contacts}`;
    } else {
      details = `छह दिवसीय पंचकल्याणक प्रतिष्ठा महामहोत्सव\n30 दिसंबर 2026 से 4 जनवरी 2027\nदिनवार कार्यक्रम और समय आमंत्रण की इटिनरेरी में देखें।\n\nपावन सानिध्य: पट्टाचार्य भगवन्त श्री विशुद्ध सागर जी यतिराज ससंघ\nनिर्देशन: श्रुतसंवेगी श्रमण श्री आदित्य सागर जी मुनिराज ससंघ\n\nस्थान: ${eventVenue}\nGoogle Maps: ${mapsLink}\nसंपर्क: ${contacts}`;
    }
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${day ? day.date : allStart}/${day ? day.end : allEnd}`,
      details,
      location: eventVenue,
      ctz: 'Asia/Kolkata'
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }
  $$('[data-gcal]').forEach(a => {
    const day = a.dataset.gcal === 'all' ? null : days.find(d => d.date === a.dataset.gcal);
    if (a.dataset.gcal === 'all' || day) a.href = googleUrl(day);
  });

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
  function dayDescription(day) {
    return day.items.map(([time, what]) => `${time}: ${what}`).join('\n') + `\n\n${organizerDetails}\n\nस्थान: ${eventVenue}\nGoogle Maps: ${mapsLink}`;
  }
  function icsEvent(day, stamp) {
    return [
      'BEGIN:VEVENT',
      `UID:panchkalyanak-${day.date}@chintamani-invitation`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day.date}`,
      `DTEND;VALUE=DATE:${day.end}`,
      `SUMMARY:${icsEscape(`${eventTitle} — ${day.title}`)}`,
      `LOCATION:${icsEscape(eventVenue)}`,
      `DESCRIPTION:${icsEscape(dayDescription(day))}`,
      `URL:${mapsLink}`,
      'STATUS:CONFIRMED',
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsEscape('कल: ' + day.title)}`,
      'TRIGGER:-P1D',
      'END:VALARM',
      'END:VEVENT'
    ].map(foldIcsLine).join('\r\n');
  }
  function buildIcs(list) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Chintamani Panchkalyanak//Invitation//HI',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:चिंतामणि पंचकल्याणक महोत्सव',
      'X-WR-TIMEZONE:Asia/Kolkata',
      ...list.map(d => icsEvent(d, stamp)),
      'END:VCALENDAR'
    ].map(l => (l.startsWith('BEGIN:VEVENT') || l.includes('\r\n') ? l : foldIcsLine(l))).join('\r\n') + '\r\n';
  }
  function downloadCalendar(list, filename) {
    const blob = new Blob([buildIcs(list)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast('कैलेंडर फ़ाइल तैयार है। खुलने पर “Add to Calendar / सभी जोड़ें” चुनें; न खुले तो डाउनलोड/Files में फ़ाइल खोलें।', 6500);
  }
  /* When hosted over http(s) the buttons link to real .ics files (best for iOS Safari: it opens the
     native "Add to Calendar" sheet). When opened from a file / offline / standalone copy, build the file here. */
  const hosted = /^https?:$/.test(location.protocol);
  $$('[data-ics]').forEach(a => {
    a.addEventListener('click', e => {
      if (hosted && a.dataset.static === '1') return; // normal navigation to the hosted .ics
      e.preventDefault();
      if (a.dataset.ics === 'all') downloadCalendar(days, 'chintamani-panchkalyanak-2026-27.ics');
      else {
        const day = days.find(d => d.date === a.dataset.ics);
        if (day) downloadCalendar([day], `panchkalyanak-${day.date}.ics`);
      }
    });
  });
  // expose for automated checks
  window.__calendar = { days, googleUrl, buildIcs };
})();
