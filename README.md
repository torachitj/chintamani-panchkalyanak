# चिंतामणि पंचकल्याणक महोत्सव — Royal Invitation

## Files
- `index.html` + `styles.css` + `script.js` + `assets/` — the full website (host these together, e.g. GitHub Pages / Netlify).
- `invitation-standalone.html` — the same invitation as ONE file (CSS, JS and images inlined). Rebuild it any time with `python3 build_standalone.py`.
- `assets/calendar/*.ics` — one file per day + one for the whole mahotsav (used by the iPhone/Apple Calendar buttons when hosted).

## Calendar
- **Android / any browser:** "Google Calendar" buttons open a prefilled Google Calendar event (all-day, Asia/Kolkata).
- **iPhone / Apple Calendar / Outlook:** the `.ics` buttons. Hosted over https they open the real `.ics` files (Safari shows the native "Add to Calendar" sheet). From a standalone/offline copy the file is generated in the browser and downloaded.
- Each event has a 1-day-before reminder; UIDs are fixed, so re-importing updates rather than duplicates.
- In-app browsers (WhatsApp/Instagram) often block downloads; the page tells iPhone users to open the link in Safari.

## Devotional music
Put your MP3 at `assets/audio/devotional.mp3`. Until then the "भक्ति संगीत" button shows a short message instead of playing.

## Notes
- Official logo: the exact transparent emblem, shown on the FRONT of the envelope (above flap and pocket) and in the hero. `official-emblem-1000.webp` is only a lighter copy of the same artwork for faster loading; the original PNG is still the fallback.
- Both portraits are the original files, untouched (framed with CSS only). `temple-side.jpg` has a black strip baked into its bottom; it is cropped in CSS, the file itself is unchanged.
- Jain Om is written ꣽ (U+A8FD) everywhere. A tiny embedded font guarantees the glyph shows on phones whose system fonts lack it.
- Fonts (Tiro Devanagari Hindi, Noto Serif/Sans Devanagari, Cormorant Garamond) load from Google Fonts; offline, the phone's own Devanagari font is used.
