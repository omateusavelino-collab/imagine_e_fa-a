"""Gera index.html (arquivo único, com fontes embutidas) na raiz. Uso: python tools/build_html.py"""
import base64, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
rd = lambda p: open(os.path.join(SRC, p), encoding='utf-8').read()
css = rd('style.css')
css = re.sub(r'url\((fonts/[^)]+\.woff2)\)', lambda m: 'url(data:font/woff2;base64,%s)' % base64.b64encode(open(os.path.join(SRC, m.group(1)), 'rb').read()).decode(), css)
js = rd('data.js') + '\n' + rd('app.js') + '\n' + rd('map.js') + '\n' + rd('island.js')
assert '</script' not in js
html = rd('index.html')
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css + '\n</style>')
html = html.replace('<script src="data.js"></script>\n<script src="app.js"></script>\n<script src="map.js"></script>\n<script src="island.js"></script>', '<script>\n' + js + '\n</script>')
out = os.path.join(ROOT, 'index.html')
open(out, 'w', encoding='utf-8').write(html)
print('gerado', out, len(html), 'bytes')
