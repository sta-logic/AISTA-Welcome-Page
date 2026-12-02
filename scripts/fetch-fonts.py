# -*- coding: utf-8 -*-
"""Download Google Fonts (Inter, JetBrains Mono) as local variable woff2 + CSS.

Requesting a weight RANGE (300..700) rather than a list (300;400;...) makes
Google serve one variable font file covering every weight, instead of a separate
static file per weight.
"""
import glob
import io
import os
import re
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_DIR = os.path.join(ROOT, 'assets', 'fonts')
CSS_DIR = os.path.join(ROOT, 'assets', 'css')
os.makedirs(FONT_DIR, exist_ok=True)
os.makedirs(CSS_DIR, exist_ok=True)

for stale in glob.glob(os.path.join(FONT_DIR, '*.woff2')):
    os.remove(stale)

UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')

CSS_URL = ('https://fonts.googleapis.com/css2'
           '?family=Inter:wght@300..700'
           '&family=JetBrains+Mono:wght@400..700'
           '&display=swap')


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


css = get(CSS_URL).decode('utf-8')

# latin-ext carries the Turkish glyphs (ğ ş İ ı) the interface copy uses.
KEEP = {'latin', 'latin-ext'}

blocks = re.findall(r'/\*\s*([\w\-\[\]]+)\s*\*/\s*(@font-face\s*\{.*?\})', css, re.S)

out = ['/* Self-hosted Google Fonts (Inter, JetBrains Mono), variable weight axis.',
       '   Vendored so the new tab renders offline and makes no third-party request',
       '   on every open. Licensed under the SIL Open Font License 1.1.',
       '   Regenerate with scripts/fetch-fonts.py. */',
       '']
total = 0
seen = set()

for subset, block in blocks:
    if subset not in KEEP:
        continue
    family = re.search(r"font-family:\s*'([^']+)'", block).group(1)
    weight = re.search(r'font-weight:\s*([^;]+);', block).group(1).strip()
    style = re.search(r'font-style:\s*(\w+)', block).group(1)
    url_match = re.search(r'url\((https://[^)]+\.woff2)\)', block)
    if not url_match:
        continue

    slug = '%s-%s.woff2' % (family.lower().replace(' ', '-'), subset)
    if slug in seen:
        continue
    seen.add(slug)

    data = get(url_match.group(1))
    with open(os.path.join(FONT_DIR, slug), 'wb') as fh:
        fh.write(data)
    total += len(data)

    unicode_range = re.search(r'unicode-range:\s*([^;]+);', block)
    out.append('@font-face {')
    out.append("  font-family: '%s';" % family)
    out.append('  font-style: %s;' % style)
    out.append('  font-weight: %s;' % weight)
    out.append('  font-display: swap;')
    out.append("  src: url('../fonts/%s') format('woff2');" % slug)
    if unicode_range:
        out.append('  unicode-range: %s;' % unicode_range.group(1).strip())
    out.append('}')
    out.append('')
    print('  %-34s weight %-10s %6.1f KB' % (slug, weight, len(data) / 1024.0))

io.open(os.path.join(CSS_DIR, 'fonts.css'), 'w', encoding='utf-8').write('\n'.join(out))
print('\n%d files, %.1f KB total -> assets/fonts/' % (len(seen), total / 1024.0))
