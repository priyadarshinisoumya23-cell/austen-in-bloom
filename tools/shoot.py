"""Photographs the 3D garden from chosen spots, as underpaintings for chapter scenes. Needs `npm run dev -- --port 5199`."""
import time, json
from playwright.sync_api import sync_playwright
S={
 'p03':dict(pos=[-9,2.3,-36],look=[3,8.5,-74],fov=44,mood=[.5,0,0]),
 'p07':dict(pos=[1.5,2.5,9.5],look=[0,4.6,-40],fov=36,mood=[.6,0,0]),
 'p08':dict(pos=[-5,2.0,-40],look=[2,8,-74],fov=42),
 'p09':dict(pos=[4.6,1.5,6.6],look=[-.6,2.5,-7],fov=44,mood=[.3,0,0]),
 'p12':dict(pos=[.1,1.8,25],look=[0,2.7,14],fov=44,mood=[.8,0,0]),
 's01':dict(pos=[2.2,1.7,9.2],look=[-7.5,3.0,-5],fov=46,mood=[0,.4,.3]),
 's05':dict(pos=[.6,1.8,32],look=[.1,2.3,14],fov=36,mood=[0,.9,0]),
 's12':dict(pos=[8.8,2.2,5.8],look=[-1,3.0,-9],fov=46,mood=[.3,0,.4]),
 'g1':dict(pos=[0,2.1,10.4],look=[0,1.4,-7],fov=44,w=1400,h=1000),
 'g2':dict(pos=[-5.5,1.4,5.5],look=[4,2.2,-8],fov=44,w=1400,h=1000,mood=[0,0,1]),
 'g3':dict(pos=[.3,1.7,27],look=[0,2.2,10],fov=40,w=1000,h=1300),
 'g4':dict(pos=[-14,3.2,36],look=[8,4,0],fov=44,w=1400,h=1000,mood=[1,0,0]),
}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':900,'height':1200}); pg.goto('http://localhost:5199/?still=1&bare')
    J="import('/src/walk.js').then(m=>m.walk.invalidate&&m.walk.invalidate())"
    for i in range(60):
        time.sleep(1); pg.evaluate(J)
        if pg.evaluate("!!document.querySelector('.phase-done')"): break
    pg.add_style_tag(content='.edge,.pins{display:none!important}.nav,main{visibility:hidden!important}')
    for k,v in S.items():
        pg.set_viewport_size({'width':v.get('w',900),'height':v.get('h',1200)}); pg.evaluate('q=>{window.__shot=q}',v)
        for _ in range(3): pg.evaluate(J); time.sleep(.9)
        pg.screenshot(path=f'/tmp/art/{k}_base.png')
    b.close()
