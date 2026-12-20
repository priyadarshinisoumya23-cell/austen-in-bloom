"""Painted figures with the background cut away, for the book covers."""
import sys, numpy as np, cv2
sys.path.insert(0,'tools'); from kit import *
def cut(name,draw,bg):
    m=S(5,1000,1300); draw(m); a=np.frombuffer(m.sf.get_data(),np.uint8).reshape(1300,1000,4)[:,:,3].copy()
    s=S(5,1000,1300); s.rect(0,0,1000,1300,bg); draw(s); s.fine(500,650,700,800,.75); im=s.paint(None,vig=0,contrast=1.08)
    a=cv2.GaussianBlur(((a>200)*255).astype(np.uint8),(0,0),1.2); os.makedirs('public/_tmp',exist_ok=True); cv2.imwrite(f'public/_tmp/{name}.webp',np.dstack([im[:,:,::-1],a]),[cv2.IMWRITE_WEBP_QUALITY,95])
def noshadow(s): e=s.ell; s.ell=lambda x,y,rx,ry,c,a=1,rot=0: None if c=='#1b1a24' else e(x,y,rx,ry,c,a,rot); return s
def pair(s): noshadow(s); s.man(340,1270,1190,coat='#26304a',hair='#33241d',f=1,arm='out',bow=.012); s.woman(650,1272,1090,gown='#eee4cf',hair='#5b3826',f=-1,arm='out',sash='#8d4454',shawl='#9c5a62',lit=1,bow=.008)
def sisters(s): noshadow(s); s.woman(370,1270,1150,gown='#b9c6bb',hair='#a87b48',view='back',sash='#7d7aa8',arm='link',shawl='#8d9c8c'); s.woman(640,1270,1110,gown='#e3c6cc',hair='#7a4526',view='back',sash='#8f86b4',f=-1,arm='link',bonnet='#eadcc6')
cut('cut_pair',pair,'#8a8f6a'); cut('cut_sisters',sisters,'#b7a9c0')
