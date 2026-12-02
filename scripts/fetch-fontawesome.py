# -*- coding: utf-8 -*-
"""Vendor Font Awesome 6.4.0 Free (CSS + woff2) so the new tab needs no CDN.

The full Free icon set is kept on purpose: the edit modal lets the user type any
Font Awesome class, so subsetting to the icons currently in use would silently
break icons they pick later.
"""
import io
import os
import re
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSS_DIR = os.path.join(ROOT, 'assets', 'css')
WF_DIR = os.path.join(ROOT, 'assets', 'webfonts')
os.makedirs(CSS_DIR, exist_ok=True)
os.makedirs(WF_DIR, exist_ok=True)

VERSION = '6.4.0'
BASE = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/%s' % VERSION
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read()


css = get(BASE + '/css/all.min.css').decode('utf-8')
print('all.min.css: %.1f KB' % (len(css) / 1024.0))

refs = sorted(set(re.findall(r'\.\./webfonts/([\w\-.]+)', css)))
print('referenced font files: %s' % ', '.join(refs))

# Drop the .ttf fallbacks: every browser that can run an MV3 extension supports
# woff2, and keeping them would mean vendoring ~2x the bytes for nothing.
css = re.sub(r',\s*url\(\.\./webfonts/[\w\-.]+\.ttf\)\s*format\("truetype"\)', '', css)
css = re.sub(r',\s*url\(\.\./webfonts/[\w\-.]+\.ttf\)\s*format\(\'truetype\'\)', '', css)

kept = sorted(set(re.findall(r'\.\./webfonts/([\w\-.]+)', css)))
print('after stripping ttf: %s' % ', '.join(kept))

total = 0
for name in kept:
    data = get(BASE + '/webfonts/' + name)
    with open(os.path.join(WF_DIR, name), 'wb') as fh:
        fh.write(data)
    total += len(data)
    print('  saved %-28s %7.1f KB' % (name, len(data) / 1024.0))

header = ('/*! Font Awesome Free %s by @fontawesome - https://fontawesome.com\n'
          ' *  License: https://fontawesome.com/license/free\n'
          " *  (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT)\n"
          ' *  Vendored locally: the CDN copy made a third-party request on every\n'
          ' *  new tab and left the icons broken offline.\n'
          ' *  Regenerate with scripts/fetch-fontawesome.py */\n') % VERSION

io.open(os.path.join(CSS_DIR, 'fontawesome.css'), 'w', encoding='utf-8').write(header + css)
print('\ncss -> assets/css/fontawesome.css (%.1f KB)' % ((len(header) + len(css)) / 1024.0))
print('fonts: %.1f KB total' % (total / 1024.0))
