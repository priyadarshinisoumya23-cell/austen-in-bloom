"""Takes the still pictures used where 3D is not available. Needs `npm run dev -- --port 5199`."""
import time,sys
from playwright.sync_api import sync_playwright
J="import('/src/walk.js').then(m=>m.walk.invalidate&&m.walk.invalidate())"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for h in('pemberley','barton','gallery'):
        pg=b.new_page(viewport={'width':1280,'height':760}); pg.on('pageerror',lambda e:print('ERR',str(e)[:400])); pg.on('console',lambda m:print(m.text[:500]) if m.type=='error' else None)
        pg.goto(f'http://localhost:5199/?still=1#{h}'); 
        for i in range(4 if h!='gallery' else 1):
            if i: pg.click(f'.rooms button:nth-child({i+1})')
            t=time.time()
            while time.time()-t<7: pg.evaluate(J); time.sleep(.2)
            pg.screenshot(path=f'/tmp/rm_{h}{i}.jpg',type='jpeg',quality=88)
            if 'posters' in sys.argv and h!='gallery':
                pg.add_style_tag(content='.hidehide .nav,.hidehide main,.hidehide .rooms{display:none!important}'); pg.evaluate("document.body.classList.add('hidehide')"); time.sleep(.4); pg.screenshot(path=f"/tmp/poster_{h}{i}.png"); pg.evaluate("document.body.classList.remove('hidehide')")
        pg.close()
    b.close()
