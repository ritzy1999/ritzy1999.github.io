"""Builds the standalone GitHub Pages site from the artifact page (portfolio-game/index.html)."""
import os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'source'); ASSETS = os.path.join(HERE, 'assets')
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(HERE)  # default: the repository root (the live site)
BASE = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else ''   # e.g. https://ritik.github.io/portfolio
page = open(f'{SRC}/index.html').read()
# Custom domain: build with the domain as the base URL (python3 build.py https://ritiksinha.dev OUT) and every
# "ritzy1999.github.io" link, the postcard/card URL and the QR code follow it; a CNAME file tells GitHub Pages the domain.
from urllib.parse import urlparse as _up
HOST = _up(BASE).hostname if BASE else None
CUSTOM = bool(HOST) and not HOST.endswith('github.io')
if CUSTOM: page = page.replace('https://ritzy1999.github.io', BASE).replace('ritzy1999.github.io', HOST)
split = page.index('<div id="stage">')
head_part, body_part = page[:split], page[split:]
desc = "Ritik Kumar Sinha, game developer. A playable, neon-lit portfolio: walk around the studio, play mini-demos of real work (Switch optimization, console porting, tile save systems) and find the secrets."
og = f'{BASE}/og.jpg' if BASE else 'og.jpg'
html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="{desc}">
<meta name="theme-color" content="#07081a">
<meta property="og:type" content="website">
<meta property="og:title" content="Ritik Kumar Sinha · Game Developer">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{og}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
{f'<meta property="og:url" content="{BASE}/">' if BASE else ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Ritik Kumar Sinha · Game Developer">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{og}">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Ritik's Studio">
<style>html,body{{margin:0}}img{{max-width:100%}}[hidden]{{display:none!important}}</style>
{head_part.replace("<title>Ritik's Workshop</title>", "<title>Ritik Kumar Sinha · Game Developer Portfolio</title>")}
</head>
<body>
{body_part}
</body>
</html>
'''
os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/index.html', 'w').write(html)
ROOT = os.path.dirname(HERE)  # img/ and vendor/ live in the repository root: copy them only when building somewhere else
for d in ['img', 'vendor']:
    if os.path.abspath(OUT) != os.path.abspath(ROOT):
        if os.path.exists(f'{OUT}/{d}'): shutil.rmtree(f'{OUT}/{d}')
        shutil.copytree(f'{ROOT}/{d}', f'{OUT}/{d}')
from urllib.parse import urlparse
home = (urlparse(BASE).path.rstrip('/') + '/') if BASE else '/'
for f in ['favicon.png', 'apple-touch-icon.png', 'og.jpg', 'Ritik-Kumar-Sinha-CV.pdf', 'stats.html', 'stars.js']:
    src = f'{ASSETS}/{f}'
    if os.path.exists(src): shutil.copy(src, f'{OUT}/{f}')
open(f'{OUT}/404.html', 'w').write(open(f'{ASSETS}/404.html').read().replace('{{HOME}}', home))
open(f'{OUT}/.nojekyll', 'w').write('')
if CUSTOM:
    open(f'{OUT}/CNAME', 'w').write(HOST + '\n')
    try:
        import segno; segno.make(BASE, error='m').save(f'{OUT}/img/qr-site.svg', scale=6, border=2, dark='#0b0a1c', light='#ffffff')
    except Exception as e: print('QR not regenerated (pip install segno):', e)
elif os.path.exists(f'{OUT}/CNAME'): os.remove(f'{OUT}/CNAME')
for f in ['stats.html', '404.html']:
    if CUSTOM and os.path.exists(f'{OUT}/{f}'): open(f'{OUT}/{f}', 'w').write(open(f'{OUT}/{f}').read().replace('https://ritzy1999.github.io', BASE).replace('ritzy1999.github.io', HOST))
# Install as an app (Add to Home Screen): opens full screen, in landscape
import json
open(f'{OUT}/manifest.webmanifest', 'w').write(json.dumps({
  "name": "Ritik Kumar Sinha · Playable portfolio", "short_name": "Ritik's Studio", "start_url": "./", "scope": "./",
  "display": "fullscreen", "orientation": "landscape", "background_color": "#07081a", "theme_color": "#07081a",
  "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}]
}, indent=2))
try:
  from PIL import Image
  base = Image.open(f'{ASSETS}/apple-touch-icon.png' if os.path.exists(f'{ASSETS}/apple-touch-icon.png') else f'{OUT}/apple-touch-icon.png').convert('RGB')
  for n in (192, 512): base.resize((n, n), Image.LANCZOS).save(f'{OUT}/icon-{n}.png')
except Exception as e: print('icons skipped:', e)
print('built', OUT, 'base', BASE or '(relative)')
