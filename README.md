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

## अष्टकुमारिका photos (v13)
7 photos are placed on the first 7 अष्टकुमारिका cards on the मुख्य पात्र page in the order they were sent (a placeholder order - the photo-to-name pairing still has to be arranged). Each card shows a face-centred thumbnail (assets/people/ashtakumari-N-s.webp); tapping opens the whole photo (…-l.webp) in the viewer with the card's names as the caption. Borders (black/white bars) were trimmed; no retouching of faces.

## प्रतिष्ठाचार्य (v11)
A small card under the two Maharaj portraits on the main page: प्रतिष्ठाचार्य — बा. ब्र. पीयूष भैया, सतना, with his photo (face-centred crop on the card; tapping opens the whole photo in the viewer).

## Role photos on मुख्य पात्र (v10)
- Couple photos appear **only on the मुख्य पात्र page** (never in the main page's photo viewer). In the combined card the photo sits to the left of the names (no extra height); in 2-per-row tiles it is a short band above the names; roles whose photo has not arrived yet show a soft dashed placeholder. Tap/click a photo to open it large: pinch or double-tap to zoom, swipe to the next role's photo (caption = role + names), Back button closes.
- Photos are listed in `people.json` (source images in `people/`): each entry says which card it belongs to (a piece of the role name or of the names). The build makes a ~35 KB thumbnail for the page and a large version that loads only when opened.
- Photos that arrive with a fake "transparent" checkerboard baked in are cut out automatically; ordinary photos are used as they are.

## Two more pages (v8): मुख्य पात्र and मंदिर निर्माण पुण्यार्जक
- `mukhya-patra.html` and `punyajaks.html` are generated from the two files you supplied (every card, name, location and note is kept word-for-word). Same royal look as the invitation: toran, sunburst, ivory patra-cards, quick dock.
- **Every name is always visible — no "view more".** To keep the pages short: sections with only 2–3 names (प्रमुख मंगल पात्र, जिन प्रतिमाएँ, वेदी, शिखर, चक्रवर्ती…) are combined into **one card**; long lists (इन्द्र मंडल, उपेन्द्र, अष्टकुमारिका, लोकांतिक देव, नवग्रह, चौबीसी, अन्य) show **two per row on a phone** (three on tablets, four on desktop). The small label on each tile (role / what was donated) is tiny so the names lead, and a label that only repeats the section heading (e.g. "अष्टकुमारिका" on all 8 tiles) is not repeated.
- "पात्र का विवरण शीघ्र जोड़ा जाएगा" is written once at the top; each such slot is a small chip with an hourglass (identical slots are merged, e.g. "लोकांतिक देव ×2").
- **Search** ("नाम या परिवार खोजें…") filters live; **section chips** are sticky and highlight as you scroll.
- The first donor card's Devanagari Om (U+0950) was changed to the Jain Om ꣽ.
- The main page has a new section "पावन पात्र एवं पुण्यार्जक" (after the schedule) and menu links to both pages.
- Keep `index.html`, `mukhya-patra.html`, `punyajaks.html`, `styles.css`, `script.js`, `subpage.js` and `assets/` in the same folder. `invitation-standalone.html` is the main page only; its two links need the two page files beside it.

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
