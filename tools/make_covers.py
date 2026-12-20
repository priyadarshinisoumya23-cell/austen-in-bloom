"""Builds public/images/<book>/cover.jpg. Needs `npm run dev -- --port 5199` and the cutouts from tools/cutouts.py in public/_tmp."""
import base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('http://localhost:5199/?flat'); pg.wait_for_timeout(2500)
    for k in('pride','sense'):
        d=pg.evaluate("k=>import('/tools/collage.js?'+Math.random()).then(m=>m.make(k))",k); open(f'public/images/{k}/cover.jpg','wb').write(base64.b64decode(d.split(',')[1]))
    b.close()
