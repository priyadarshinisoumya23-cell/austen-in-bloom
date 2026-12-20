"""Drawing kit for the chapter scenes: rooms, landscapes, carriages and people, drawn flat, then repainted in strokes."""
import cairocffi as cairo, numpy as np, math, random, subprocess, cv2, os
W,H=900,1200
def rgb(h):
    if not isinstance(h,str): return h
    h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def mix(a,b,t): a,b=rgb(a) if isinstance(a,str) else a, rgb(b) if isinstance(b,str) else b; return tuple(x+(y-x)*t for x,y in zip(a,b))
class S:
    def __init__(s,seed=1,w=W,h=H,base=None):
        s.w,s.h=w,h; s.r=random.Random(seed); s.seed=seed
        s.sf=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); s.c=cairo.Context(s.sf)
        s.det=cairo.ImageSurface(cairo.FORMAT_A8,w,h); s.d=cairo.Context(s.det)
        if base is not None:
            a=cv2.resize(base,(w,h)); b=np.dstack([a,np.full((h,w),255,np.uint8)]); s.buf=b.copy()
            im=cairo.ImageSurface.create_for_data(bytearray(s.buf.tobytes()),cairo.FORMAT_ARGB32,w,h); s.c.set_source_surface(im); s.c.paint()
    # --- primitives
    def col(s,c,a=1): s.c.set_source_rgba(*(rgb(c) if isinstance(c,str) else c),a)
    def rect(s,x,y,w,h,c,a=1): s.col(c,a); s.c.rectangle(x,y,w,h); s.c.fill()
    def grad(s,x,y,w,h,stops,ang='v',a=1):
        g=cairo.LinearGradient(x,y,x if ang=='v' else x+w,y+h if ang=='v' else y)
        for t,c in stops: g.add_color_stop_rgba(t,*(rgb(c) if isinstance(c,str) else c),a)
        s.c.set_source(g); s.c.rectangle(x,y,w,h); s.c.fill()
    def glow(s,x,y,r,c,a=.6,sy=1):
        s.c.save(); s.c.translate(x,y); s.c.scale(1,sy); g=cairo.RadialGradient(0,0,0,0,0,r); k=rgb(c) if isinstance(c,str) else c
        g.add_color_stop_rgba(0,*k,a); g.add_color_stop_rgba(.4,*k,a*.42); g.add_color_stop_rgba(1,*k,0); s.c.set_source(g); s.c.arc(0,0,r,0,7); s.c.fill(); s.c.restore()
    def ell(s,x,y,rx,ry,c,a=1,rot=0): s.c.save(); s.c.translate(x,y); s.c.rotate(rot); s.c.scale(rx,ry); s.c.arc(0,0,1,0,7); s.c.restore(); s.col(c,a); s.c.fill()
    def path(s,pts,c,a=1,close=True,w=0,smooth=True,ctx=None):
        k=ctx or s.c; n=len(pts)
        if smooth and n>2:
            g=lambda i: pts[i%n] if close else pts[max(0,min(n-1,i))]
            k.move_to(*pts[0])
            for i in range(n if close else n-1):
                p0,p1,p2,p3=g(i-1),g(i),g(i+1),g(i+2)
                k.curve_to(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,*p2)
        else:
            k.move_to(*pts[0]); [k.line_to(*p) for p in pts[1:]]
            if close: k.close_path()
        if ctx: return
        if c is None: return
        if isinstance(c,(str,tuple)): s.col(c,a)
        else: s.c.set_source(c)
        if w: s.c.set_line_width(w); s.c.set_line_cap(1); s.c.set_line_join(1); s.c.stroke()
        else: s.c.fill()
    def fine(s,x,y,rx,ry,a=1): # ask the painter for small brushes here
        s.d.save(); s.d.translate(x,y); s.d.scale(rx,ry); g=cairo.RadialGradient(0,0,.6,0,0,1); g.add_color_stop_rgba(0,0,0,0,a); g.add_color_stop_rgba(1,0,0,0,0); s.d.set_source(g); s.d.arc(0,0,1,0,7); s.d.fill(); s.d.restore()
    # --- landscape
    def sky(s,stops,y=H,clouds=None,n=16,band=(0,.6)):
        s.grad(0,0,s.w,y,stops)
        for _ in range(n if clouds else 0):
            x=s.r.uniform(-60,s.w+60); yy=s.r.uniform(*band)*y; r=s.r.uniform(60,190)
            for _ in range(5): s.glow(x+s.r.gauss(0,r*.6),yy+s.r.gauss(0,r*.16),r*s.r.uniform(.5,1),s.r.choice(clouds),s.r.uniform(.25,.5),.42)
    def hill(s,y,amp,c1,c2,f=1.5,ph=0,depth=None):
        pts=[(x,y-amp*(math.sin(x/s.w*f*3.1+ph)+.35*math.sin(x/s.w*f*8+ph*2))) for x in range(-40,s.w+60,40)]
        g=cairo.LinearGradient(0,y-amp*1.3,0,y+(depth or 260)); g.add_color_stop_rgb(0,*rgb(c1)); g.add_color_stop_rgb(1,*rgb(c2))
        s.path([(-60,s.h+60)]+[(-60,pts[0][1])]+pts+[(s.w+80,pts[-1][1]),(s.w+80,s.h+60)],g,smooth=False)
    def foliage(s,x,y,rx,ry,cols,n=90,sz=20,light=(.6,-.7)):
        for i in range(n):
            a=s.r.uniform(0,6.28); d=s.r.random()**.5; px,py=math.cos(a)*d,math.sin(a)*d
            l=.5+.42*(px*light[0]+py*light[1])+s.r.gauss(0,.13); l=max(0,min(.999,l)); k=l*(len(cols)-1); i0=int(k)
            q=sz*s.r.uniform(.6,1.4); s.ell(x+px*rx,y+py*ry,q,q*.6,mix(cols[i0],cols[min(i0+1,len(cols)-1)],k-i0),1,s.r.uniform(-.8,.8))
    G=['#22332f','#36503f','#587050','#86975f','#c3c487']; AUT=['#3a2a26','#6d4530','#a3683c','#d19a55','#ebcb85']; MISTY=['#8c9ba0','#a0aca8','#b7beb0','#d0d0bd']
    def tree(s,x,y,h,cols=None,trunk='#3b302b',n=170,lean=0):
        cols=cols or s.G; w=h*.05
        s.path([(x-w,y),(x-w*.5,y-h*.3),(x-w*.5+lean,y-h*.6),(x+w*.5+lean,y-h*.6),(x+w*.6,y-h*.3),(x+w,y)],trunk,smooth=False); s.path([(x-w*1.5,y+w*.3),(x-w*.8,y-w*.9),(x+w*.8,y-w*.9),(x+w*1.5,y+w*.3)],trunk,smooth=False); s.fine(x,y-h*.7,h*.5,h*.42,.42)
        for a,b,r in ((0,.72,.27),(-.17,.6,.19),(.18,.62,.2),(-.08,.88,.17),(.12,.86,.16),(.02,.52,.2)): s.foliage(x+lean+a*h,y-b*h,r*h,r*h*.8,cols,n//4,h*.026)
    def grass(s,y0,y1,cols,n=500,fl=None):
        for _ in range(n):
            t=s.r.random(); y=y0+(y1-y0)*t**.8; k=.35+t*1.1; x=s.r.uniform(0,s.w); L=s.r.uniform(14,40)*k
            s.path([(x,y),(x+s.r.gauss(0,6),y-L*.5),(x+s.r.gauss(0,11),y-L)],s.r.choice(cols),.8,False,2.2*k)
        for _ in range(n//3 if fl else 0):
            t=s.r.random(); y=y0+(y1-y0)*t; k=.35+t; x=s.r.uniform(0,s.w); s.ell(x,y-s.r.uniform(8,30)*k,5*k,4.2*k,s.r.choice(fl))
    def house(s,x,y,w,h,wall,roof,nx=5,ny=2,win='#5b6672',lit=None,door=True,chim=2):
        s.rect(x,y-h,w,h,wall); s.grad(x,y-h,w,h,[(0,'#ffffff'),(1,'#000000')],'h',.0)
        s.path([(x-w*.02,y-h),(x+w*.07,y-h*1.32),(x+w*.93,y-h*1.32),(x+w*1.02,y-h)],roof,smooth=False)
        for i in range(chim): cx=x+w*(.14+.72*i/max(1,chim-1)); s.rect(cx-w*.025,y-h*1.5,w*.05,h*.24,mix(wall,'#6a4a3c',.5))
        cw=w/nx
        for j in range(ny):
            for i in range(nx):
                if j==ny-1 and door and i==nx//2: s.rect(x+cw*(i+.3),y-h/ny*.78,cw*.42,h/ny*.78,'#3d4b42'); continue
                c=lit if lit and s.r.random()<.45 else win; wx,wy=x+cw*(i+.28),y-h+h/ny*(j+.2); s.rect(wx-3,wy-3,cw*.44+6,h/ny*.56+6,mix(wall,'#ffffff',.5)); s.rect(wx,wy,cw*.44,h/ny*.56,c); s.rect(wx+cw*.21,wy,2,h/ny*.56,'#efe8d8'); s.rect(wx,wy+h/ny*.27,cw*.44,2,'#efe8d8')
        s.rect(x+w*.82,y-h,w*.18,h,'#2b3040',.16)
    def rain(s,n=260,c='#e9eef2',a=.28,ang=.2):
        for _ in range(n): x=s.r.uniform(-80,s.w);y=s.r.uniform(-40,s.h);L=s.r.uniform(30,90); s.path([(x,y),(x+L*ang,y+L)],c,a*s.r.uniform(.4,1),False,1.6,smooth=False)
    # --- interiors
    def room(s,wall,fy=860,floor=('#8a6a4c','#4c3526'),dado='#d8ccb4',panel=True,stripe=None):
        s.grad(0,0,s.w,fy,[(0,mix(wall,'#1c1a20',.38)),(.35,wall),(1,mix(wall,'#2a2226',.22))])
        if stripe:
            for x in range(0,s.w,46): s.rect(x,0,14,fy,stripe,.28)
        s.rect(0,0,s.w,46,mix(dado,'#4a4038',.35)); s.rect(0,42,s.w,7,mix(dado,'#ffffff',.2))
        dy=fy-190; s.grad(0,dy,s.w,190,[(0,dado),(1,mix(dado,'#3a3230',.35))]); s.rect(0,dy,s.w,8,mix(dado,'#ffffff',.45)); s.rect(0,fy-26,s.w,26,mix(dado,'#4a4038',.25))
        for x in range(24,s.w,176): s.col(mix(dado,'#4a4038',.4)); s.c.set_line_width(3); s.c.rectangle(x,dy+30,140,112); s.c.stroke()
        s.grad(0,fy,s.w,s.h-fy,[(0,floor[0]),(1,floor[1])])
        for i in range(9): x=s.w/2+(i-4)*95; s.path([(x,fy),(s.w/2+(x-s.w/2)*2.1,s.h)],mix(floor[1],'#000000',.3),.5,False,3,smooth=False)
    def window(s,x,y,w,h,view,nx=3,ny=5,arch=False,curtain=None,frame='#e9e0cc',bar=6):
        s.rect(x-20,y-20,w+40,h+40,mix(frame,'#6a6055',.25)); s.c.save()
        if arch: s.c.move_to(x,y+h); s.c.line_to(x,y+w/2); s.c.arc(x+w/2,y+w/2,w/2,math.pi,0); s.c.line_to(x+w,y+h); s.c.close_path()
        else: s.c.rectangle(x,y,w,h)
        s.c.clip(); view(x,y,w,h); s.c.restore()
        for i in range(nx+1): s.rect(x+w*i/nx-bar/2,y,bar,h,frame)
        for j in range(ny+1): s.rect(x,y+h*j/ny-bar/2,w,bar,frame)
        s.rect(x-30,y+h+14,w+60,16,mix(frame,'#ffffff',.3)); s.fine(x+w/2,y+h/2,w*.7,h*.6,.45)
        if curtain:
            for sg in (-1,1):
                ex=x-34 if sg<0 else x+w+34
                for k in range(7):
                    t=k/6; cx=ex+sg*(-t*w*.27+16); c=mix(curtain,'#fff6e0' if k%2 else '#241a22',.2 if k%2 else .32); s.path([(cx,y-52),(cx+sg*-t*14,y+h*.45),(ex+sg*(8-t*26),y+h*.62),(ex+sg*(6-t*46),y+h+120)],c,1,False,w*.075+9)
            s.path([(x-60,y-64),(x+w+60,y-64),(x+w+60,y-18),(x+w*.75,y+26),(x+w*.5,y-4),(x+w*.25,y+26),(x-60,y-18)],mix(curtain,'#241a22',.12)); s.rect(x-70,y-74,w+140,14,'#b89a5e')
    def view(s,kind='garden'):
        def f(x,y,w,h):
            if kind=='night': s.grad(x,y,w,h,[(0,'#1d2a44'),(1,'#51658a')]); s.glow(x+w*.7,y+h*.2,w*.5,'#dfe6f2',.6); s.ell(x+w*.7,y+h*.2,w*.07,w*.07,'#f4f0e0'); s.foliage(x+w*.3,y+h*.85,w*.6,h*.25,['#131e2c','#22324a','#3a4e69'],60,w*.07)
            elif kind=='rain':
                s.grad(x,y,w,h,[(0,'#7e8d99'),(.6,'#b1babc'),(1,'#7d8c80')]); s.foliage(x+w*.2,y+h*.62,w*.35,h*.2,['#5b6c6c','#72837a','#8d9a8b'],50,w*.06); s.foliage(x+w*.85,y+h*.7,w*.35,h*.25,['#4c5f5d','#697b70','#86947f'],50,w*.06)
                for _ in range(40): a=x+s.r.random()*w;b=y+s.r.random()*h; s.path([(a,b),(a+4,b+s.r.uniform(14,60))],'#eef2f3',.45,False,2.2,smooth=False)
            else:
                d=kind=='dusk'; s.grad(x,y,w,h,[(0,'#b3a3bd' if d else '#a9c6d2'),(.55,'#f2cfa4' if d else '#f3ead0'),(1,'#a9905f' if d else '#b9c08a')])
                s.foliage(x+w*.1,y+h*.55,w*.34,h*.24,s.AUT if d else s.G[1:],60,w*.06); s.foliage(x+w*.95,y+h*.5,w*.36,h*.3,s.AUT if d else s.G[1:],70,w*.06); s.grad(x,y+h*.72,w,h*.28,[(0,'#c4c68c'),(1,'#6f8655')])
                for _ in range(26): s.ell(x+s.r.random()*w,y+h*s.r.uniform(.76,.98),w*.02,w*.017,s.r.choice(['#e6b3b2','#f5eee0','#c67886']))
        return f
    def light(s,x,y,w,h,dx=-260,c='#ffe9b8',a=.2):
        s.path([(x,y),(x+w,y),(x+w+dx,y+h),(x+dx-60,y+h)],c,a,smooth=False); s.path([(x+10,y),(x+w*.5,y),(x+w*.5+dx,y+h),(x+dx-30,y+h)],c,a*.5,smooth=False)
    def frame(s,x,y,w,h,c=('#7d8f7a','#c9b98c')): s.rect(x-16,y-16,w+32,h+32,'#8e6d38'); s.rect(x-11,y-11,w+22,h+22,'#d2ae66'); s.rect(x-3,y-3,w+6,h+6,'#6d5230'); s.grad(x,y,w,h,[(0,c[1]),(1,c[0])])
    def candle(s,x,y,h=60,g=120): s.glow(x,y-h-8,g,'#ffcf7a',.75); s.rect(x-5,y-h,10,h,'#f3e6c8'); s.ell(x,y-h-11,4.5,12,'#fff3c4'); s.ell(x,y-h-7,3,6,'#ffb44e'); s.rect(x-15,y-4,30,7,'#c9a45a')
    def fire(s,x,y,w=230,h=230):
        s.rect(x-w*.68,y-h*1.22,w*1.36,h*1.22,'#e4dac6'); s.rect(x-w*.78,y-h*1.32,w*1.56,h*.12,'#f1e9d8'); s.rect(x-w*.42,y-h*.92,w*.84,h*.92,'#1c1514'); s.glow(x,y-h*.2,w*.62,'#ff9a3c',.95)
        for i in range(9): a=x+s.r.uniform(-.24,.24)*w; s.ell(a,y-h*s.r.uniform(.12,.36),w*.045,h*.17,s.r.choice(['#ffd27a','#ff9f43','#f2702e']))
        s.rect(x-w*.3,y-h*.1,w*.6,h*.07,'#3a241c'); s.glow(x,y+10,w*1.2,'#ffac5a',.35,.4)
    def vase(s,x,y,k=1,fl=('#e6b1b0','#f4e7dc','#b9738a')):
        s.foliage(x,y-92*k,50*k,42*k,s.G[1:],40,12*k)
        for _ in range(15): a=s.r.uniform(0,6.28);r=s.r.random()**.5; px,py=x+math.cos(a)*r*50*k,y-98*k+math.sin(a)*r*42*k; c=s.r.choice(fl); q=s.r.uniform(8,15)*k; s.ell(px,py,q,q*.9,c); s.ell(px+q*.2,py-q*.2,q*.5,q*.4,mix(c,'#ffffff',.45))
        s.path([(x-13*k,y-56*k),(x-24*k,y-28*k),(x-13*k,y),(x+13*k,y),(x+24*k,y-28*k),(x+13*k,y-56*k)],'#e8e6de'); s.ell(x-7*k,y-30*k,5*k,16*k,'#8ea3b5',.7)
    def chair(s,x,y,k=1,c='#8d9c86',f=1):
        X=lambda a:x+a*k*f
        for a in(-66,62): s.path([(X(a),y-110*k),(X(a*.98),y)],'#5d4128',1,False,9*k,smooth=False)
        s.path([(X(-80),y-120*k),(X(-98),y-260*k),(X(-72),y-340*k),(X(-46),y-330*k),(X(-48),y-200*k),(X(-40),y-110*k)],mix(c,'#20222a',.18)); s.path([(X(-74),y-150*k),(X(70),y-150*k),(X(80),y-112*k),(X(-70),y-92*k)],c); s.path([(X(-72),y-210*k),(X(40),y-206*k),(X(56),y-150*k)],'#6f4e30',1,False,9*k)
    def table(s,x,y,w,h,c='#6e4a2e',cloth=None):
        s.ell(x,y-h,w/2,w*.1,mix(c,'#f2c98a',.25)); s.path([(x-w*.46,y-h),(x-w*.44,y)],c,1,False,11,smooth=False); s.path([(x+w*.46,y-h),(x+w*.44,y)],mix(c,'#000000',.3),1,False,11,smooth=False)
        if cloth: s.path([(x-w*.5,y-h),(x-w*.52,y-h*.2),(x-w*.3,y-h*.08),(x,y-h*.16),(x+w*.3,y-h*.08),(x+w*.52,y-h*.2),(x+w*.5,y-h)],cloth,smooth=False); s.ell(x,y-h,w/2,w*.1,mix(cloth,'#ffffff',.3))
    def paper(s,x,y,w,h,rot=0,lines=True):
        s.c.save(); s.c.translate(x,y); s.c.rotate(rot); s.rect(-w/2,-h/2,w,h,'#f3e8cd')
        if lines:
            for i in range(int(h/11)-1): s.path([(-w*.4,-h/2+10+i*11),(-w*.1,-h/2+8+i*11),(w*s.r.uniform(.2,.4),-h/2+10+i*11)],'#5c4a44',.75,False,1.8)
        s.c.restore(); s.fine(x,y,w*.7,h*.7)
    def carriage(s,x,y,k=1,c='#39414f',f=1,horses=2):
        X=lambda a:x+a*k*f
        for hx in range(horses):
            o=250+hx*46; b=['#4a342a','#6b4a36'][hx%2]
            s.ell(X(o),y-88*k,66*k,29*k,b); s.path([(X(o+44),y-104*k),(X(o+80),y-162*k),(X(o+112),y-152*k),(X(o+120),y-138*k),(X(o+88),y-132*k),(X(o+64),y-82*k)],b)
            s.path([(X(o-64),y-96*k),(X(o-84),y-54*k)],mix(b,'#000000',.4),1,False,9*k)
            for a,q in((-44,-60),(-30,-18),(36,60),(50,34)): s.path([(X(o+a),y-74*k),(X(o+(a+q)/2+4),y-38*k),(X(o+q),y)],mix(b,'#000000',.2),1,False,9*k)
        s.path([(X(90),y-70*k),(X(290),y-86*k)],'#2b211c',1,False,5*k)
        s.path([(X(-105),y-190*k),(X(84),y-190*k),(X(98),y-120*k),(X(64),y-56*k),(X(-80),y-56*k),(X(-118),y-120*k)],c); s.path([(X(-112),y-188*k),(X(90),y-188*k)],mix(c,'#000000',.5),1,False,11*k)
        wx=min(X(-56),X(40)); s.rect(wx,y-172*k,96*k,58*k,'#c9ccb9'); s.rect(wx+45*k,y-172*k,5*k,58*k,c); s.path([(X(-108),y-112*k),(X(92),y-112*k)],'#c9a45a',1,False,3.5*k)
        s.path([(X(84),y-150*k),(X(128),y-152*k),(X(124),y-92*k)],'#4b3527',1,False,11*k); s.path([(X(96),y-160*k),(X(92),y-206*k),(X(116),y-222*k),(X(134),y-196*k),(X(138),y-156*k)],'#4d4046'); s.ell(X(114),y-234*k,11*k,13*k,'#d9ad8d'); s.rect(min(X(101),X(127)),y-268*k,26*k,25*k,'#26242a')
        for a,r in((-76,50),(72,39)):
            s.col('#2a211d'); s.c.set_line_width(7*k); s.c.arc(X(a),y-r*k,r*k,0,7); s.c.stroke(); s.c.set_line_width(3*k)
            for i in range(5): t=i*.628; s.c.move_to(X(a)-math.cos(t)*r*k,y-r*k-math.sin(t)*r*k); s.c.line_to(X(a)+math.cos(t)*r*k,y-r*k+math.sin(t)*r*k); s.c.stroke()
        s.fine(x+90*k*f,y-110*k,320*k,150*k,.8)
    # --- people. h is height in px, f faces right (1) or left (-1)
    def _g(s,x,w,c,f,lit=1):
        g=cairo.LinearGradient(x-w,0,x+w,0); a,b=mix(c,'#fff8e4',.34),mix(c,'#2c2840',.42)
        if lit<0: a,b=b,a
        g.add_color_stop_rgb(0,*a); g.add_color_stop_rgb(.45,*rgb(c)); g.add_color_stop_rgb(1,*b); return g
    def woman(s,x,y,h,gown='#efe6d6',hair='#5a3a28',f=1,view='side',shawl=None,bonnet=None,lit=-1,arm='rest',sash=None,skin='#e8bd9f',bow=0):
        X=lambda a:x+a*h*f; Y=lambda b:y-b*h; P=lambda l:[(X(a),Y(b)) for a,b in l]; L=lit; sh=mix(skin,'#7a4a48',.35)
        s.ell(x,y+2,h*.2,h*.025,'#1b1a24',.35)
        if view=='side': sk=[(-.052,.735),(-.085,.6),(-.13,.35),(-.2,.07),(-.23,.0),(-.05,-.012),(.1,.0),(.085,.25),(.068,.5),(.058,.735)]
        else: sk=[(-.062,.735),(-.095,.5),(-.14,.2),(-.17,.0),(0,-.02),(.17,.0),(.14,.2),(.095,.5),(.062,.735)]
        s.path(P(sk),s._g(x,h*.16,gown,f,L))
        for i in range(7):
            t=i/6; a0=-.045+.09*t; a1=(-.19 if view=='side' else -.145)+(.27 if view=='side' else .29)*t
            s.path(P([(a0,.72),((a0+a1)/2+.004,.4),(a1,.015)]),mix(gown,'#2c2840' if i%2 else '#fffaf0',.3),.75,False,h*.011)
        if arm=='back': s.path(P([(0,.8),(-.07,.68),(-.03,.6)]),skin,1,False,h*.03)
        bd=[(-.052,.73),(-.056,.8),(-.03,.852),(.02,.852),(.052,.81),(.066,.775),(.058,.73)] if view=='side' else [(-.06,.73),(-.068,.82),(-.04,.858),(.04,.858),(.068,.82),(.06,.73)]
        s.path(P(bd),s._g(x,h*.07,mix(gown,'#ffffff',.08),f,L)); s.path(P([(-.056,.735),(0,.727),(.058,.735)]),sash or mix(gown,'#8a6a6a',.45),1,False,h*.017)
        hx,hy=(.012+bow,.93-abs(bow)*.35)
        s.path(P([(-.002,.84),(hx*.6,.895)]),sh if view=='side' else mix(skin,hair,.1),1,False,h*.036)
        if view=='side':
            s.path(P([(hx-.034,hy+.02),(hx-.02,hy+.052),(hx+.02,hy+.05),(hx+.036,hy+.018),(hx+.047,hy-.004),(hx+.036,hy-.013),(hx+.037,hy-.03),(hx+.018,hy-.046),(hx-.012,hy-.03)]),skin); s.ell(X(hx+.022),Y(hy-.014),h*.009,h*.007,'#d98a80',.4)
            s.path(P([(hx+.034,hy+.026),(hx+.018,hy+.06),(hx-.028,hy+.064),(hx-.06,hy+.028),(hx-.05,hy-.02),(hx-.02,hy-.024),(hx-.004,hy+.012),(hx+.014,hy+.03)]),hair); s.ell(X(hx-.066),Y(hy+.03),h*.027,h*.025,mix(hair,'#e0a868',.12)); s.path(P([(hx-.03,hy+.05),(hx+.012,hy+.046)]),mix(hair,'#f0c080',.45),.8,False,h*.007); s.ell(X(hx+.0),Y(hy-.002),h*.006,h*.015,hair)
            s.path(P([(hx+.022,hy+.008),(hx+.031,hy+.007)]),'#3a2622',1,False,h*.005); s.path(P([(hx+.034,hy-.024),(hx+.027,hy-.025)]),'#b25f5c',1,False,h*.005)
        else:
            s.ell(X(hx),Y(hy),h*.042,h*.05,hair); s.ell(X(hx),Y(hy+.036),h*.031,h*.026,mix(hair,'#e0a868',.16)); s.path(P([(hx-.025,hy+.012),(hx+.0,hy+.022),(hx+.026,hy+.01)]),mix(hair,'#f0c080',.4),.8,False,h*.008); s.ell(X(hx),Y(.872),h*.02,h*.022,skin)
        if bonnet:
            if view=='side': s.path(P([(hx-.07,hy+.02),(hx-.05,hy+.072),(hx+.0,hy+.08),(hx+.03,hy+.06),(hx+.078,hy+.05),(hx+.06,hy+.012),(hx+.016,hy+.026),(hx-.02,hy-.03),(hx-.055,hy-.025)]),bonnet); s.path(P([(hx+.018,hy+.066),(hx-.004,hy+.01),(hx+.004,hy-.05)]),sash or '#b9738a',1,False,h*.011)
            else: st=mix(bonnet,'#9a6f34',.45); s.ell(X(hx),Y(hy+.022),h*.088,h*.03,st); s.ell(X(hx),Y(hy+.024),h*.08,h*.02,mix(st,'#fff0c8',.3)); s.ell(X(hx),Y(hy+.05),h*.045,h*.036,mix(st,'#fff0c8',.14)); s.path(P([(hx-.046,hy+.034),(hx,hy+.024),(hx+.046,hy+.034)]),sash or '#b9738a',1,False,h*.014); s.path(P([(hx+.012,hy+.028),(hx+.026,hy-.03),(hx+.018,hy-.085)]),sash or '#b9738a',.95,False,h*.01)
        if view=='side':
            s.ell(X(-.002),Y(.81),h*.036,h*.034,mix(gown,'#ffffff',.2)); A={'rest':[(-.004,.79),(-.012,.68),(.062,.632)],'out':[(0,.79),(.06,.7),(.17,.715)],'up':[(0,.79),(.05,.69),(.052,.86)],'read':[(0,.79),(.02,.68),(.105,.725)],'down':[(-.004,.79),(-.008,.66),(.016,.54)],'back':[(0,.79),(.02,.67),(.05,.6)]}[arm]
            s.path(P(A),sh,1,False,h*.031); s.path(P(A),skin,1,False,h*.023)
        else:
            for sg in(-1,1): s.ell(X(sg*.064),Y(.815),h*.03,h*.032,mix(gown,'#ffffff',.14)); s.path(P([(sg*.07,.79),(sg*.092,.66),(sg*.05 if arm!='link' or sg<0 else .13,.6)]),skin,1,False,h*.024)
        if shawl: s.path(P([(-.07,.845),(-.085,.7),(-.1,.5),(-.075,.46),(-.045,.6),(-.02,.75),(.03,.80),(.02,.845)] if view=='side' else [(-.08,.84),(-.12,.7),(-.1,.52),(0,.62),(.1,.5),(.12,.7),(.08,.84),(0,.8)]),s._g(x,h*.1,shawl,f,L)); 
        s.fine(x,y-h*.5,h*.26,h*.56,.62); s.fine(X(hx),Y(hy),h*.12,h*.12)
    def man(s,x,y,h,coat='#2c3446',hair='#33241d',f=1,view='side',hat=False,lit=-1,arm='rest',skin='#dcab8b',breech='#d9cba9',bow=0):
        X=lambda a:x+a*h*f; Y=lambda b:y-b*h; P=lambda l:[(X(a),Y(b)) for a,b in l]
        s.ell(x,y+2,h*.15,h*.02,'#1b1a24',.35)
        for o,sd in(((-.05,.25),(.04,0)) if view=='side' else ((-.04,.2),(.04,0))):
            s.path(P([(o*.45-.042,.56),(o*.8-.038,.42),(o-.028,.27),(o+.028,.27),(o*.8+.036,.42),(o*.45+.044,.56)]),mix(breech,'#3a3040',sd+.06)); s.path(P([(o-.028,.28),(o-.024,.1),(o-.028,.005),(o+(.06 if view=='side' else .028),.0),(o+.026,.045),(o+.029,.28)]),'#231d1f'); s.path(P([(o-.012,.25),(o-.01,.1)]),'#6a5a58',.7,False,h*.008)
        t=[(-.07,.835),(-.092,.74),(-.072,.6),(-.095,.45),(-.135,.3),(-.07,.27),(-.035,.42),(.0,.545),(.058,.56),(.078,.64),(.086,.75),(.062,.835),(.02,.868),(-.035,.866)] if view=='side' else [(-.1,.82),(-.098,.7),(-.07,.56),(-.08,.28),(-.004,.29),(0,.45),(.004,.29),(.08,.28),(.07,.56),(.098,.7),(.1,.82),(.03,.868),(-.03,.868)]
        s.path(P(t),s._g(x,h*.1,coat,f,lit))
        hx,hy=.012+bow,.935-abs(bow)*.4
        if view=='side':
            s.path(P([(.03,.855),(.068,.8),(.084,.7),(.074,.57),(.045,.565),(.04,.72),(.02,.84)]),'#e6dcc4'); s.path(P([(-.012,.86),(hx*.7+.004,.89)]),'#f5efe2',1,False,h*.05); s.path(P([(.03,.868),(.046,.83),(.04,.79)]),'#f5efe2',1,False,h*.024)
            s.path(P([(hx-.034,hy+.02),(hx-.02,hy+.05),(hx+.02,hy+.05),(hx+.036,hy+.018),(hx+.049,hy-.004),(hx+.037,hy-.013),(hx+.04,hy-.034),(hx+.02,hy-.052),(hx-.014,hy-.032)]),skin); s.ell(X(hx+.014),Y(hy-.02),h*.012,h*.016,mix(skin,'#8a4a40',.5),.28)
            s.path(P([(hx+.042,hy+.03),(hx+.03,hy+.062),(hx-.02,hy+.07),(hx-.056,hy+.036),(hx-.054,hy-.016),(hx-.03,hy-.034),(hx-.008,hy-.018),(hx-.002,hy+.014),(hx+.02,hy+.03)]),hair); s.path(P([(hx-.03,hy+.052),(hx+.02,hy+.052)]),mix(hair,'#d09a68',.4),.8,False,h*.008); s.path(P([(hx+.022,hy+.009),(hx+.033,hy+.008)]),'#2a1c1a',1,False,h*.006)
            A={'rest':[(-.012,.8),(-.03,.67),(-.02,.53)],'back':[(-.012,.8),(-.06,.68),(-.07,.58)],'out':[(0,.8),(.05,.69),(.15,.71)],'up':[(0,.8),(.05,.7),(.05,.84)],'heart':[(0,.8),(.0,.67),(.07,.73)]}[arm]
            s.path(P(A),mix(coat,'#0c0c14',.4),1,False,h*.052); s.path(P(A),mix(coat,'#e8d8c0',.12),1,False,h*.038); s.ell(X(A[-1][0]),Y(A[-1][1]),h*.016,h*.016,skin)
        else:
            s.ell(X(hx),Y(hy),h*.042,h*.052,hair); s.path(P([(-.03,.878),(.03,.878)]),'#f0e8d8',1,False,h*.014); s.path(P([(0,.84),(0,.5)]),mix(coat,'#000000',.5),.7,False,h*.006)
            for sg in(-1,1): s.path(P([(sg*.08,.81),(sg*.1,.68),(sg*.075 if arm!='link' or sg>0 else -.15,.57)]),mix(coat,'#0c0c14',.25 if sg>0 else .0),1,False,h*.042); s.ell(X(sg*.073),Y(.555),h*.015,h*.017,skin) if arm!='link' or sg>0 else None
        if hat: s.rect(X(hx)-h*.036,Y(hy+.13),h*.072,h*.1,'#25232b'); s.ell(X(hx),Y(hy+.032),h*.066,h*.012,'#1b1a21')
        s.fine(x,y-h*.5,h*.2,h*.55,.62); s.fine(X(hx),Y(hy),h*.12,h*.13)
    def sit(s,x,y,h,gown='#efe6d6',hair='#5a3a28',f=1,arm='lap',shawl=None,bow=.01,skin='#e8bd9f',lit=-1,sash=None):
        # y is the floor, h the standing height
        X=lambda a:x+a*h*f; Y=lambda b:y-b*h; P=lambda l:[(X(a),Y(b)) for a,b in l]; s.ell(X(.1),y+2,h*.24,h*.022,'#1b1a24',.35)
        s.path(P([(-.06,.5),(-.1,.36),(-.1,.27),(-.06,.12),(.02,.0),(.3,-.005),(.31,.05),(.27,.2),(.255,.33),(.2,.385),(.05,.40),(.052,.5)]),s._g(X(.1),h*.2,gown,f,lit))
        for i in range(6): t=i/5; s.path(P([(.03+.02*t,.42),(.14+.1*t,.33),(.05+.23*t,.02)]),mix(gown,'#2c2840' if i%2 else '#fffaf0',.28),.75,False,h*.011)
        k=s.woman.__func__; o=.25 # upper body: reuse by drawing over with clip
        s.c.save(); s.c.rectangle(x-h,y-h*.9,h*2,h*.9-h*.475); s.c.clip(); s.woman(x,y+h*.25,h,gown,hair,f,'side',None,None,lit,'read' if arm=='read' else 'up' if arm=='up' else 'rest',sash,skin,bow); s.c.restore()
        if arm=='lap': s.path(P([(-.004,.54),(.02,.44),(.11,.41)]),skin,1,False,h*.024)
        if shawl: s.path(P([(-.065,.6),(-.09,.45),(-.1,.3),(-.05,.3),(-.02,.48),(.03,.56),(.02,.6)]),s._g(x,h*.1,shawl,f,lit))
    # --- finish
    def arr(s): return np.frombuffer(s.sf.get_data(),np.uint8).reshape(s.h,s.w,4)[:,:,:3].copy()
    def paint(s,out,warm=1.0,contrast=1.12,vig=.34,lift=0,scale=1.0,q=84):
        a=s.arr().astype(np.float32)/255
        d=np.frombuffer(s.det.get_data(),np.uint8).reshape(s.h,-1)[:,:s.w].copy()
        yy,xx=np.mgrid[0:s.h,0:s.w]; v=1-vig*np.clip(((xx/s.w-.5)**2+(yy/s.h-.5)**2)*2.1,0,1)[...,None]**1.3
        l=a.mean(2,keepdims=True); a=np.clip((a-.5)*contrast+.5+lift,0,1); a=a*np.array([.95,1.0,1.04])*(warm)+(1-warm)*a; a=np.clip(l+(a-l)*1.1,0,1)*v
        rgbb=(np.clip(a,0,1)[:,:,::-1]*255).astype(np.uint8).copy()
        rgbb.tofile('/tmp/art/i.raw'); d.tofile('/tmp/art/d.raw'); subprocess.run(['/tmp/strokes',str(s.w),str(s.h),'/tmp/art/i.raw','/tmp/art/d.raw','/tmp/art/o.raw',str(s.seed)],check=True)
        o=np.fromfile('/tmp/art/o.raw',np.uint8).reshape(s.h,s.w,3)
        if out: os.makedirs(os.path.dirname(out),exist_ok=True); cv2.imwrite(out,o[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,q])
        return o
