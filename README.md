# चिंतामणि पंचकल्याणक महोत्सव — Royal Invitation (v6)

## Files
- `index.html` + `styles.css` + `script.js` + `assets/` — the full website (host these together: GitHub Pages / Netlify / any web host).
- `invitation-standalone.html` — the same invitation as ONE file. Rebuild any time with `python3 build_standalone.py`.
- `assets/calendar/*.ics` — one file per day + one for the whole mahotsav (iPhone / Apple Calendar buttons when hosted).

## What's animated (all of it switches off for people who ask their phone for reduced motion)
- **Opening:** envelope glides in on a spring curve, the wax seal pulses, sparks of gold light rise; tapping opens the flap, the letter rises and a shower of marigold/rose petals falls (a short haptic buzz on Android).
- **Hero:** words of the headline bloom in one by one, gold foil text shimmers, a band of light sweeps across the real logo (masked to its exact outline), the date cartouche has a travelling gold light, gold bokeh floats upward, the mandala drifts with scroll.
- **Scroll:** every section's elements rise in sequence, ornament rules draw outward from the lotus, portraits settle in and drift slowly (with a glowing gold edge), gallery cards sweep with light on hover, a gold progress line runs across the top, a quick-action dock (कार्यक्रम · स्थान · संपर्क · साझा) glides up after the hero.
- **Schedule:** days open smoothly, the gold timeline draws itself and each programme line slides in; the active day medal glows.
- **Countdown:** digits roll when they change.
- Pointer devices (desktop) also get a gentle 3D tilt on the envelope, logo and portrait frames.

## Typography
- Headings / greeting: **Yatra One** and **Amita** (calligraphic Devanagari), numerals: **Cinzel Decorative**, body: Noto Serif Devanagari. These load from Google Fonts; offline the phone's own Devanagari font is used.
- Animated headings are split by WORDS only — never letters, so Devanagari conjuncts stay intact.
- The Jain Om is written ꣽ (U+A8FD) everywhere; a tiny embedded font guarantees it renders on phones whose fonts lack it.

## Photo viewer (v6)
Tap any photo (both Muniraj, Bhagwan, the 3 gallery photos) to open it full screen, uncropped. Pinch with two fingers or double-tap to zoom (up to 6x), drag to pan while zoomed, swipe left/right for the next/previous photo, swipe down or tap the dark area to close. The phone's Back button closes the viewer first. On a computer: mouse wheel to zoom, arrow keys for next/previous, Esc to close. The viewer shows the original image files; they are never modified.

## Your content edits
This version is built from the index.html you edited (mantra line, "यश विहार", ॥ नमोस्तु शासन ॥ ॥ जयवंत हो ॥, the day-tile wording, संगीत संध्या, कमठ का प्रसंग, trimmed patra, no letterhead block, no song). Tile texts and calendar texts live in `HIGHLIGHTS` inside `build.py`; the itinerary text is in `src/itinerary.json`.

## Royal layer (v4)
- Marigold **torans** (garlands with hanging pendants) sway across the opening card, the hero and above the closing; a golden **sunburst** turns behind the envelope and the logo; a double gold frame with corner filigree surrounds the opening card; an **embroidered gold border** runs under every scalloped section edge; lotus **finials** crown the arched portraits; two flickering **diyas** flank the lotus in the closing.
- **Royal patra** in the "महोत्सव परिचय" section: event title, पावन सानिध्य / निर्देशन / आयोजक / निवेदक and four tap-to-call numbers, with a faint rotating trust seal.

## Schedule (less scrolling)
- The six days are shown as **highlight tiles in 2 rows x 3** (30 गर्भ · 31 गर्भ उत्तरार्ध · 1 जन्म कल्याणक · 2 कमठ का उपसर्ग · 3 रूपेश जैन संगीत निशा · 4 मोक्ष कल्याणक). Tap a tile to see only that day's full timings; "अगला / पिछला दिन" buttons and arrow keys also work. While the mahotsav is running the page opens on today's day.
- Both Muniraj sit in one row, the Bhagwan section is image + text side by side, the gallery is a swipeable carousel (3 equal cards), the map is shorter. Page length at 360px: about 6,200px (was about 9,900px).
- Day tile highlight texts live in `HIGHLIGHTS` inside `build.py` (generated from each day's own programme).

## Calendar — ONE event
- A single all-day event for the whole mahotsav (30 Dec 2026 - 4 Jan 2027), one Google Calendar button (Android) and one `.ics` button (iPhone / Apple Calendar).
- Google: prefilled event with the day-wise highlights, venue, Maps link and contacts. `.ics`: the same one event with the complete six-day timings in its description, plus a one-day-before reminder.
- Hosted over https the `.ics` button opens the real file `assets/calendar/chintamani-panchkalyanak-2026-27.ics` (Safari shows "Add to Calendar"); from a standalone / offline copy the file is generated in the browser.

## Notes
- All original photos/logo are byte-identical; portraits are framed with CSS only (the slow drift is a gentle zoom within the frame).
- `temple-side.jpg` has a black strip baked into its bottom; it is cropped in CSS, the file is unchanged.
