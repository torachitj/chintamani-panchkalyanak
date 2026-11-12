# Design brief for Claude — Chintamani Panchkalyanak Invitation

You are redesigning the attached `invitation-standalone.html`, a working Hindi mobile-first religious event invitation.

IMPORTANT: Return a COMPLETE, SINGLE HTML FILE with all CSS and JavaScript embedded. The official logo is now a transparent PNG with the black background removed, embedded as a base64 data URI; preserve the exact emblem and transparent edges. Do not invent or modify religious portraits. No build tools required. Keep all existing functions operational.

Design direction: exceptional luxury Indian heritage invitation — deep burgundy, antique gold, ivory, delicate Jain-inspired geometry, subtle elegant motion, layered typography, sophisticated section transitions, and editorial hierarchy. Avoid generic SaaS gradients, heavy particle effects, or gaudy glitter. Optimize for 360px mobile screens and good performance. Honor prefers-reduced-motion.

STRICT: Replace every Devanagari Om (U+0950) with the Jain Om ꣽ (U+A8FD). Never use the U+0950 form.

Event: Chintamani Panchkalyanak Pratishtha Mahamahotsav, 30 December 2026–4 January 2027, Yash Vihar Palace, Tilak Nagar, Bhilwara, Rajasthan.
Venue Maps link: https://maps.app.goo.gl/bR4Ah3rWFfK1ACgp6?g_st=ac
Under the auspicious presence of युगप्रधान पट्टाचार्य 108 श्री विशुद्ध सागर जी महाराज.
Under the direction of श्रुत संवेगी मुनि श्री 108 आदित्य सागर जी महाराज ससंघ.
All six days of official itinerary and their times MUST be preserved exactly as present in HTML.
Special programmes:
- 2 Jan 2027, 8 PM: पार्श्वनाथ-कमठ उपसर्ग नाटिका
- 3 Jan 2027, 8 PM: रूपेश जैन संगीत निशा

Preserve countdown, all-day ICS calendar downloads for each day and the full programme, Google Maps and directions links, share button, responsive navigation, and audio controls. Do not claim music works until the MP3 file is provided.

Official logo must be large and prominent in the hero, visible without external files. Approved original assets are now included: Bhagwan Parshwanath full view and close-up, Acharya Shri Vishuddha Sagar Ji Maharaj portrait, and the temple exterior elevation. Preserve these source images; do not alter faces, idol or temple architecture. No verified temple-side photograph was found, so do not invent one. Do not create inaccurate Acharya or idol faces.

Deliver a production-quality single HTML document, plus a short note about any changes. Do not remove any existing itinerary text or event times.

## Latest gallery and venue correction
The Mahotsav Darshan section must show exactly three aligned image cards: temple front view, temple side-angle view, and Bhagwan Parshwanath full vedi photograph. Use equal card dimensions, consistent image aspect ratios and aligned captions. Venue section label and heading must have strong ivory/white contrast against the burgundy background; do not use low-contrast gold/brown text. Preserve the supplied images.

## Calendar cross-platform behavior and event contact details
- Android users must have direct Google Calendar template URLs using `calendar.google.com/calendar/render?action=TEMPLATE`; do not depend on the browser opening a downloaded .ics file.
- iPhone users must retain standards-compliant `.ics` downloads for Apple Calendar. Use CRLF line endings, RFC5545 escaping and line folding.
- Keep separate add-to-Google-Calendar and download-ICS controls for each day, and for the whole six-day programme.
- Venue section is deep burgundy with ivory/white high-contrast text and gold accents; never pale text on pale background.
- Include exact supplied details: title, pavan saanidhya, direction, organizer, nivedak, and all four clickable phone numbers.

## Reference-inspired opening
Add a cinematic clickable invitation envelope as the first screen. It should open with a tasteful flap/seal animation, then reveal the existing full invitation. Maintain Jain devotional restraint: burgundy, antique gold, parchment, and the exact official transparent logo. No U+0950 Om; use ꣽ. Keep mobile-first, accessible, and preserve all existing event content, maps, social links, itinerary, and calendar integrations.

## Updated original spiritual leader photographs (user-supplied)
- Acharya Shri Vishuddha Sagar Ji: use `assets/images/acharya-vishuddha-sagar-transparent.png` (transparent cutout, no added/changed face). Keep prominent on invitation landing/inside section.
- Munishree Shri Aditya Sagar Ji: use `assets/images/muni-aditya-sagar.jpg` directly after Acharya's photo. Preserve the original photo and face.
- Keep the official Chintamani transparent logo prominently on the envelope/landing page and inside invitation. Do not replace it with text or generated art.


## Latest requested corrections
- Keep the exact official transparent Chintamani Panchkalyanak emblem prominently visible on the opening envelope/cover AND inside the invitation. Do not substitute text or another logo.
- Use `assets/images/acharya-vishuddha-sagar-portrait.png` (the latest user-uploaded Acharya photograph) in the Acharya portrait grid. Fill the portrait frame cleanly with responsive `object-fit: cover`, centered on Acharya Shri. Do not alter or regenerate his face/photo.
- Keep Munishree Aditya Sagar Ji's supplied photo directly after Acharya Shri's photo, with matching premium gold framing and equal visual prominence.
- Use luxurious but restrained Jain invitation styling: deep burgundy, warm ivory, antique gold, fine ornamental borders and polished typography. Avoid excessive glow or low-contrast pale text.
