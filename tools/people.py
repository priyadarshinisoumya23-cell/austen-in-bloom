"""Cut-paper silhouettes for the portrait wall and dancers for the ballroom."""
import sys, numpy as np, cv2, os
sys.path.insert(0,'tools'); from kit import *
os.makedirs('public/images/portraits',exist_ok=True); os.makedirs('public/images/dancers',exist_ok=True)
def alpha(s): return np.frombuffer(s.sf.get_data(),np.uint8).reshape(s.h,s.w,4).copy()
INK='#201c22'
def cut(name,sex,nose=1,tilt=0,f=1,bits=(),chin=0,shape=None):
    """A cut-paper bust. `bits` are extra pieces of hair, hat or dress: ('e',x,y,rx,ry,rot) or ('p',points)."""
    s=S(1,960,1200); s.c.scale(2,2)
    if f<0: s.c.translate(480,0); s.c.scale(-1,1)
    s.c.translate(240,360); s.c.rotate(tilt); s.c.translate(-240,-360); n=nose
    if sex=='w':
        face=[(228,122),(276,128),(303,152),(313,184),(313,204),(308,217),(318,236),(312+24*n,258),(313+18*n,268),(318,273),(327,285),(318,294),(325,305),(313,317),(319+chin,338),(303+chin,355),(274,352),(258,366)]
        body=[(256,400),(266,430),(296,458),(336,498),(344,534),(318,566),(240,580),(160,566),(118,534),(126,492),(168,456),(193,424),(198,380)]
        back=[(186,344),(158,312),(142,262),(146,206),(174,152)]
    else:
        face=[(232,112),(284,112),(310,136),(314,168),(321,192),(313,208),(324,232),(317+27*n,262),(318+20*n,272),(322,278),(330,291),(320,300),(328,313),(316,325),(325+chin,348),(308+chin,370),(276,368),(272,384)]
        body=[(292,398),(284,420),(306,446),(352,486),(380,534),(350,566),(240,582),(128,566),(92,532),(104,480),(150,440),(184,414),(186,378)]
        back=[(184,340),(160,304),(148,252),(152,196),(180,140)]
    s.path(face+body+back,INK)
    if sex=='m': s.path([(170,424),(196,368),(262,384),(300,404),(290,432),(232,440)],INK)
    for b in bits:
        if b[0]=='e': s.ell(b[1],b[2],b[3],b[4],INK,1,b[5] if len(b)>5 else 0)
        else: s.path(b[1],INK)
    a=alpha(s)[:,:,3]; a=cv2.resize(a,(480,600),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    yy,xx=np.mgrid[0:600,0:480]; r=((xx-240)/205)**2+((yy-300)/262)**2; g=cv2.GaussianBlur(np.random.default_rng(3).normal(0,2.2,(600,480)),(0,0),1.2)*2
    paper=np.stack([184+g-r*16,219+g-r*13,236+g-r*9],2); ink=np.stack([44+g,36+g,40+g],2); sh=cv2.GaussianBlur(np.roll(a,(6,5),(0,1)),(0,0),2)
    im=paper*(1-.25*sh[...,None]*(1-a[...,None])); im=im*(1-a[...,None])+ink*a[...,None]
    cv2.imwrite(f'public/images/portraits/{name}.webp',np.clip(im,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
bun=lambda x=136,y=176,r=40:('e',x,y,r,r*.86,.4)
ring=lambda *q:tuple(('e',x,y,9,13,.2) for x,y in q)
frill=('p',[(170,448),(192,404),(224,420),(262,408),(284,446),(250,474),(200,474)])
crop=(('e',296,118,26,13,.5),('e',262,102,28,13,.1),('e',222,104,28,15,-.3),('e',184,126,24,17,-.7),('e',162,170,20,26,0))
cut('elizabeth','w',bits=(bun(134,168,44),('e',112,150,15,20,.5),*ring((300,146),(308,166),(290,130)),('e',206,122,40,9,.35)))
cut('darcy','m',1.08,0,-1,bits=(*crop,('e',300,128,16,12,.8)),chin=4)
cut('jane','w',.82,.05,-1,bits=(bun(160,134,38),('e',186,110,22,18,0),*ring((282,220),(278,244),(281,266)),frill))
cut('bingley','m',.86,-.04,1,bits=(*crop,('e',304,108,22,12,-.5),('e',270,88,20,11,-.4),('e',206,86,20,12,.5),('e',158,220,16,26,0)))
cut('lady-catherine','w',1.3,-.08,-1,chin=7,bits=(('p',[(120,240),(112,160),(150,92),(230,72),(300,96),(322,138),(300,158),(250,140),(196,160),(170,230)]),('e',176,46,13,66,-.45),('e',140,66,12,58,-.8),('e',206,36,10,52,-.1),frill,('e',150,470,50,30,0)))
cut('georgiana','w',.8,.1,1,bits=(bun(150,150,32),('e',142,214,12,50,.15),('e',160,250,10,44,-.1),*ring((300,150),(304,168))))
cut('elinor','w',.92,.02,1,bits=(bun(146,190,36),('e',206,120,46,9,.35),frill))
cut('marianne','w',.9,-.07,-1,bits=(bun(146,146,40),('e',132,232,15,58,.2),('e',150,292,13,60,-.1),('e',126,318,11,42,.25),*ring((300,146),(309,168),(284,128),(312,190))))
cut('margaret','w',.7,-.03,1,bits=(('e',150,250,26,86,.1),('e',140,336,22,60,.15),('e',204,118,50,10,.3),('e',168,124,18,12,-.5),('e',146,110,18,11,.6)))
cut('edward','m',.92,.05,1,bits=(*crop[1:],('e',304,130,20,12,1.0)))
cut('willoughby','m',1,-.05,-1,bits=(*crop[3:],('p',[(120,142),(160,152),(240,150),(310,150),(356,136),(330,128),(312,122),(312,50),(306,42),(180,42),(174,50),(174,124),(144,128)]),('p',[(178,46),(310,46),(310,134),(176,134)])))
cut('brandon','m',1.04,.03,-1,chin=2,bits=(*crop[:4],('e',160,210,20,40,.1),('e',168,262,16,30,0),('p',[(150,440),(168,374),(206,366),(196,430)])))
G=[('#e9dfc9','#5b3826','#8d4454'),('#cbb6d2','#a87b48','#7d7aa8'),('#d9b3ae','#3f2a22','#8a5a50'),('#b9c9b4','#7a4526','#6f8560')]; C=['#26304a','#6f3838','#47533f','#3d3550']
def sprite(name,draw):
    s=S(2,420,760); draw(s); a=alpha(s).astype(np.float32); al=a[:,:,3:]/255; rgb=np.where(al>0,a[:,:,:3]/np.maximum(al,.004),0)
    n=cv2.resize(np.random.default_rng(len(name)).normal(0,1,(95,52)).astype(np.float32),(420,760),interpolation=cv2.INTER_CUBIC)[...,None]; rgb=np.clip(rgb*(1+n*.045),0,255)
    cv2.imwrite(f'public/images/dancers/{name}.webp',np.dstack([rgb,a[:,:,3]]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
for i,(g,h,sa) in enumerate(G): sprite(f'lady-{i+1}',lambda s:s.woman(190,742,680,gown=g,hair=h,sash=sa,f=1,arm='out'))
for i,c in enumerate(C): sprite(f'gent-{i+1}',lambda s:s.man(230,742,690,coat=c,hair=['#33241d','#8a6238','#2a1c18','#5a4636'][i],f=-1,arm='out' if i%2==0 else 'back',lit=1))
