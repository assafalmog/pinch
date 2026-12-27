#!/usr/bin/env python3
"""Put src/ into index.html, then name the published copy by its content.

index.html holds the bundled game. Everything between the two <!--hebrew--> marks is
replaced from src/. sw.js is pointed at the new game-<hash>.html, so installed copies update.
"""
import base64, glob, hashlib, os, re

os.chdir(os.path.dirname(os.path.abspath(__file__)))
read = lambda p: open(p, encoding='utf8').read()
font = base64.b64encode(open('src/rubik-hebrew-800.woff2', 'rb').read()).decode()
face = ("@font-face{font-family:Rub;font-weight:800;unicode-range:U+0591-05F4,U+FB1D-FB4F;"
        f"src:url(data:font/woff2;base64,{font}) format('woff2')}}\n")
layer = (f"<!--hebrew-->\n<style>\n{face}{read('src/hebrew.css')}</style>\n{read('src/hebrew.html')}"
         f"<script>\n{read('src/hebrew.js')}</script>\n<!--/hebrew-->")
page, n = re.subn(r'<!--hebrew-->.*?<!--/hebrew-->', lambda _: layer, read('index.html'), flags=re.S)
assert n == 1, 'the <!--hebrew--> marks are missing from index.html'
tag = hashlib.sha256(page.encode()).hexdigest()[:12]
for old in glob.glob('game-*.html'):
    os.remove(old)
for name in ('index.html', f'game-{tag}.html'):
    open(name, 'w', encoding='utf8').write(page)
sw = re.sub(r"pinch-[0-9a-f]{12}", f'pinch-{tag}', read('sw.js'))
open('sw.js', 'w', encoding='utf8').write(re.sub(r'game-[0-9a-f]{12}', f'game-{tag}', sw))
print('built', f'game-{tag}.html')
