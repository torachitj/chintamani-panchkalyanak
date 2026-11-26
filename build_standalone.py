#!/usr/bin/env python3
"""Create invitation-standalone.html: ONE file with CSS, JS and images inlined.
Run from the project folder:  python3 build_standalone.py
(The hosted .ics links are replaced by in-browser .ics generation, which also works from file://.)"""
import base64, mimetypes, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
def read(p, mode='r'):
    return open(os.path.join(HERE, p), mode, **({} if 'b' in mode else {'encoding': 'utf8'})).read()
def data_uri(path):
    mime = mimetypes.guess_type(path)[0] or 'application/octet-stream'
    if path.endswith('.webp'): mime = 'image/webp'
    return f'data:{mime};base64,' + base64.b64encode(read(path, 'rb')).decode()

html = read('index.html')
# <picture> logo: keep only the (smaller) WebP so the single file stays light
html = re.sub(r'<picture([^>]*)>\s*<source type="image/webp" srcset="([^"]+)">\s*<img ([^>]*?)src="[^"]+"([^>]*)>\s*</picture>',
              lambda m: f'<img {m.group(3)}src="{m.group(2)}"{m.group(4)}>', html)
# inline CSS + JS
html = html.replace('<link rel="stylesheet" href="styles.css" />', '<style>\n' + read('styles.css') + '\n</style>')
html = html.replace('<script src="script.js"></script>', '<script>\n' + read('script.js') + '\n</script>')
# calendar: no hosted files in a standalone copy -> always generate in the browser
html = re.sub(r'(data-ics) data-static="1" href="assets/calendar/[^"]+"', r'\1 href="#"', html)
# inline every local image / icon
def inline(m):
    return m.group(1) + data_uri(m.group(2)) + m.group(3)
html = re.sub(r'((?:src|href|srcset|data-full)=")(assets/images/[^"]+)(")', inline, html)
out = os.path.join(HERE, 'invitation-standalone.html')
open(out, 'w', encoding='utf8').write(html)
print('wrote', out, round(len(html) / 1e6, 2), 'MB')
