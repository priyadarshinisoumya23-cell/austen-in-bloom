"""Paints the 24 chapter scenes into public/images. Run after shoot.py. `python3 tools/scenes.py p05 s07` repaints only those."""
import sys, math, cv2, numpy as np
sys.path.insert(0,'tools'); from kit import *
base=lambda k:cv2.imread(f'/tmp/art/{k}_base.png')
DARCY=dict(coat='#26304a',hair='#33241d'); LIZ=dict(gown='#e9e3cf',hair='#5b3826'); JANE=dict(gown='#e7c9c4',hair='#c19a5c'); BING=dict(coat='#7a3f3c',hair='#a9743f')
ELI=dict(gown='#b9c6bb',hair='#a87b48'); MAR=dict(gown='#e3c6cc',hair='#7a4526'); WIL=dict(coat='#4e3b34',hair='#3a271c'); EDW=dict(coat='#57604f',hair='#4a3324'); BRA=dict(coat='#3d3f52',hair='#4c4038')
def p01():
    s=S(1); s.room('#93a089',880,stripe='#b7c0a4'); s.window(470,190,290,470,s.view(),curtain='#c9a78c'); s.light(470,200,290,900,-420)
    s.frame(110,200,150,190); s.ell(185,290,34,44,'#2e2a2a'); s.table(250,1060,330,250,cloth='#efe6d2'); s.vase(180,812,1.1); s.ell(300,806,34,11,'#f7f1e4'); s.path([(278,800),(282,770),(320,770),(324,800)],'#f7f1e4'); s.fine(300,790,60,50)
    s.chair(640,1110,1.05,'#b58d84'); s.sit(615,1105,610,**LIZ,arm='read',bow=.03,f=-1,lit=-1,sash='#6f8560'); s.paper(532,760,62,78,.15); return s
def p02():
    s=S(2); s.room('#b08a58',840,('#b88a55','#5a3a26'),'#dcc79a'); s.window(60,150,150,420,s.view('night'),2,5,curtain='#8e4a48'); s.window(690,150,150,420,s.view('night'),2,5,curtain='#8e4a48')
    s.path([(450,0),(450,150)],'#b9935a',1,False,6); s.glow(450,230,430,'#ffd88a',.8)
    for j,(r,y) in enumerate(((170,250),(110,190))):
        s.col('#d9b062'); s.c.set_line_width(7); s.c.save(); s.c.translate(450,y); s.c.scale(r,r*.2); s.c.arc(0,0,1,0,7); s.c.restore(); s.c.stroke()
        for i in range(10-3*j): t=i/(10-3*j)*6.28; s.candle(450+math.cos(t)*r,y+math.sin(t)*r*.2,30,46)
    s.fine(450,220,220,110)
    for i,(x,h) in enumerate(((90,400),(200,380),(700,390),(810,410))): s.woman(x,860+i%2*12,h,**(dict(gown=['#cfd5c6','#e8d2c2','#d8c4d4','#efe3c8'][i],hair=['#5a3a28','#b58a50'][i%2])),f=1 if i<2 else -1)
    s.man(150,872,430,'#8a3a38',hair='#8a6238',f=1); s.man(755,872,430,'#4a5546',f=-1)
    s.glow(450,1010,420,'#ffe2a0',.5,.3)
    s.woman(365,1090,560,**LIZ,f=1,arm='out',view='side',sash='#8d4454'); s.man(590,1100,610,**DARCY,f=1,arm='back'); return s
def p03():
    s=S(3,base=base('p03')); s.grad(0,820,900,380,[(0,'#4a5a3c'),(1,'#2c3a2a')],a=.45); s.path([(520,1200),(470,1040),(520,900),(600,800),(690,800),(680,900),(680,1040),(800,1200)],'#c9b791',.85)
    s.woman(470,1120,520,gown='#e4dcc6',hair='#5b3826',f=1,view='back',shawl='#8d4454',bonnet='#d9c08a',sash='#8d4454'); s.grass(1080,1210,['#4d6340','#7f9459','#b9c27e','#39503a'],160,['#f4ecda','#d9a0a6','#e8cf86']); return s
def p04():
    s=S(4); s.room('#6f4f4a',880,('#7a5338','#38241c'),'#c8b08a',stripe='#8d6a58'); s.fire(205,884,250,250); s.frame(130,230,150,190,('#59654f','#cdb27c')); s.candle(95,552,50,120); s.candle(315,552,50,120)
    s.window(610,170,190,480,s.view('night'),2,5,curtain='#7a3f45'); s.frame(440,300,90,120)
    s.path([(560,740),(880,740),(890,800),(830,830),(560,815)],'#4b2f20'); s.path([(590,820),(585,1060)],'#3a2419',1,False,16); s.path([(850,820),(860,1060)],'#3a2419',1,False,16); s.rect(556,770,150,15,'#f5eeda'); s.path([(640,740),(660,640),(760,640),(780,740)],'#5d3c28',smooth=False); s.paper(705,690,86,70); s.candle(805,742,46,170)
    s.man(300,1080,640,**DARCY,f=1,arm='up',lit=-1); s.sit(500,1090,600,gown='#e9dfc6',hair='#5b3826',f=1,arm='read',lit=1,sash='#6f8560'); s.glow(240,860,420,'#ff9d4a',.22); return s
def p05():
    s=S(5); s.room('#7b8c86',880,('#7c5a42','#3a281f'),'#d5cab2'); s.window(330,150,260,500,s.view('rain'),3,5,curtain='#6f7f6a'); s.light(330,180,260,900,-160,'#dfe8ea',.16)
    s.table(120,1010,230,230); s.vase(90,784,.9,('#f1ead8','#c9b6d0')); s.candle(190,782,50,130); s.frame(720,220,110,150); s.chair(700,1100,1.1,'#8d4f55',-1)
    s.sit(715,1105,620,gown='#eee2c9',hair='#5b3826',f=-1,arm='lap',bow=.0,lit=1,sash='#8d4454'); s.man(330,1100,720,**DARCY,f=1,arm='heart',bow=.015); return s
def p06():
    s=S(6); s.sky([(0,'#c8d3cd'),(.5,'#f1e5c2'),(1,'#d7cf9d')]); s.glow(450,520,420,'#fff0c0',.8); s.hill(780,10,'#b9bf86','#5c7048')
    s.path([(390,1210),(440,900),(455,760),(475,760),(520,900),(640,1210)],'#d8c69c')
    for i,k in enumerate((.42,.55,.72,.98,1.35)):
        for sg in(-1,1): s.tree(455+sg*(70+k*300),770+k*250,900*k,(s.MISTY if i<1 else s.G),n=150+i*20)
    s.glow(470,640,300,'#fff2c8',.5)
    for i in range(6): s.path([(380+i*40,820+i*64),(620+i*34,806+i*66)],'#4a5a44',.25,False,16+i*5)
    s.woman(500,1120,600,gown='#ece4d0',hair='#5b3826',f=-1,arm='read',bow=.035,shawl='#a35f62',lit=1,sash='#a35f62'); s.paper(424,688,64,84,-.12); s.grass(1100,1210,['#3c5138','#6d8450','#a9b571'],180,['#8d86c2','#f0e7da']); return s
def p07():
    s=S(7,base=base('p07')); s.glow(650,120,420,'#ffe6ae',.5); s.hill(1105,12,'#8fa05e','#3c5236',1.3,1); s.grass(1130,1230,['#2f4633','#587247','#93a35f'],150,['#f4ecda','#d9a0a6']); s.woman(250,1180,360,gown='#d9d8ea',hair='#5b3826',f=1,view='back',bonnet='#e0c78e',sash='#8d4454'); s.woman(360,1186,350,gown='#b98f7a',hair='#7a6a58',f=-1,view='back',shawl='#5f6f58',bonnet='#cdb98f'); return s
def p08():
    s=S(8,base=base('p08')); s.grad(0,820,900,380,[(0,'#5d7248'),(1,'#36492f')],a=.4); s.man(270,1110,540,coat='#39434f',hair='#33241d',f=1,arm='rest'); s.woman(640,1120,500,gown='#eadfc8',hair='#5b3826',f=-1,bonnet='#e3cc95',shawl='#9c5a62',sash='#8d4454',arm='up'); s.grass(1110,1210,['#39503a','#6b8450','#a5b36c'],150,['#f4ecda','#e3b4b4']); return s
def p09():
    s=S(9,base=base('p09')); s.c.save(); s.c.rectangle(0,0,900,516); s.c.clip(); s.man(388,590,215,**DARCY,f=1,view='side'); s.woman(470,588,196,gown='#f2e8d4',hair='#5b3826',f=-1,shawl='#9c5a62'); s.c.restore(); s.glow(420,430,150,'#fff0cc',.35); s.glow(120,90,420,'#ffe2b0',.4); return s
def p10():
    s=S(10); s.sky([(0,'#8794a0'),(.5,'#c6c3b4'),(1,'#b3ab88')],clouds=['#6f7c8a','#dcd6c6','#97a0a4']); s.hill(690,24,'#8f9a78','#5a6b4a'); s.house(40,760,300,150,'#c9b497','#7b6257',5,2); s.hill(780,14,'#7c8c5a','#33452f',2)
    s.carriage(560,850,.82,'#4d2f3a',1,2); s.tree(880,960,720,s.G); s.tree(-10,1010,820,s.G)
    s.path([(250,1210),(380,1010),(600,890),(700,890),(560,1030),(640,1210)],'#bfae8a',.8)
    s.woman(345,1120,590,gown='#e8e0cc',hair='#5b3826',f=1,arm='down',sash='#6f8560',lit=-1)
    s.woman(590,1130,640,gown='#4b2c45',hair='#8d8680',f=-1,arm='out',shawl='#2b2430',bonnet='#5d3550',sash='#c9a45a',lit=1); s.path([(472,680),(468,1128)],'#3a2a20',1,False,8); s.path([(596,490),(632,452),(690,470)],'#d9c3d2',1,False,13); s.grass(1120,1210,['#31442f','#5f7648','#92a062'],160); return s
def p11():
    s=S(11); s.sky([(0,'#8fa3bd'),(.35,'#e6c3b2'),(.62,'#ffe0a0'),(1,'#f4d9a0')],clouds=['#f5cdb8','#fbe6c4','#b9a9c4']); s.glow(660,620,560,'#ffe9a8',.95); s.ell(690,640,34,34,'#fff7d8')
    s.hill(690,26,'#b7a9a6','#b3a884',1.3,1); s.hill(760,20,'#a8a678','#7d8a58',1.8,2)
    for i in range(9): s.foliage(40+i*105,745+12*math.sin(i*2),50,36,['#7d8466','#9a9b70','#cdbb80'],26,13)
    s.glow(450,790,560,'#fff0cb',.6,.22); s.hill(850,14,'#93985a','#3c4d31',1.2,.6); s.path([(400,1210),(430,1000),(455,850),(490,850),(520,1000),(600,1210)],'#e5cf9d',.8); s.tree(60,960,640,s.G); 
    s.man(400,1110,600,**DARCY,f=1,arm='out'); s.woman(556,1116,550,gown='#e8d6bb',hair='#5b3826',f=-1,arm='out',shawl='#7d8d68',lit=1,sash='#8d4454'); s.grass(1040,1210,['#44562f','#7c8a4a','#c7b96f','#2f4130'],320,['#fbeccb','#e2a6a2','#b9a6cf']); return s
def p12():
    s=S(12,base=base('p12')); s.glow(450,330,420,'#ffe9b0',.6); s.man(395,1120,600,coat='#2b3754',hair='#33241d',view='back',f=1); s.woman(525,1126,552,gown='#faf4e6',hair='#5b3826',view='back',arm='rest',f=1,bonnet=None,sash='#d9b7b0'); s.path([(525,640),(500,800),(470,1000),(440,1130),(560,1150),(600,1000),(556,780)],'#fffaf0',.35)
    for _ in range(90): s.ell(s.r.uniform(60,840),s.r.uniform(350,1190),s.r.uniform(4,9),s.r.uniform(3,6),s.r.choice(['#f6d6d2','#fff3ea','#e3a0a6']),.95,s.r.random()*3)
    return s
def s01():
    s=S(21,base=base('s01')); s.hill(1010,8,'#70805a','#2f402f',1.4); s.woman(330,1120,580,**ELI,f=1,arm='read',bow=.02,sash='#7d7aa8'); s.paper(402,694,66,50,-.1); s.woman(560,1126,570,**MAR,f=-1,arm='up',sash='#8f86b4',lit=1,shawl='#b9a4cc'); s.woman(745,1120,440,gown='#f0e8da',hair='#c08a4e',f=-1,arm='out',sash='#d9a0a6',lit=1); s.grass(1060,1210,['#35493a','#647a58','#9aa878'],260,['#f2e9df','#c3b0d8','#e3b4ba']); return s
def s02():
    s=S(22); s.sky([(0,'#a7a4ba'),(.6,'#ead0bd'),(1,'#d8c3a0')],clouds=['#c9bccb','#f0ddca','#8f90aa']); s.hill(640,18,'#a9a594','#8a8f68'); s.house(190,700,460,200,'#d6c3a6','#7d6a6e',7,3,lit='#f2d48e',chim=4); s.hill(730,10,'#9a9862','#5d6540',1.4)
    s.path([(430,720),(400,820),(470,940),(620,1030),(760,1210),(320,1210),(330,1040),(350,900),(395,800)],'#d5bf95',.9)
    for x,y,h in((90,790,560),(800,800,600),(-20,1020,900),(930,1010,860)): s.tree(x,y,h,s.AUT)
    s.carriage(330,960,.85,'#4a4a63',1,2); s.woman(640,1130,470,**MAR,f=-1,view='side',shawl='#8f86b4',bonnet='#d8c6dd',sash='#8f86b4',arm='out',lit=1); s.woman(770,1136,480,**ELI,f=-1,shawl='#7c8a78',bonnet='#e0d2b0',sash='#7d7aa8',lit=1)
    for _ in range(110): s.ell(s.r.uniform(0,900),s.r.uniform(300,1190),9,5,s.r.choice(['#d19a55','#a3683c','#ebcb85','#8d4a38']),.95,s.r.random()*3)
    return s
def s03():
    s=S(23); s.sky([(0,'#a9bdcb'),(.6,'#f1e7d6'),(1,'#e4dfc0')],clouds=['#fbf4e8','#d5cfdc','#eef0ee']); s.hill(560,60,'#a9b5a8','#8fa07c',1.1,.4); s.hill(650,40,'#9fae80','#7b9160',1.6,2.2); s.house(270,800,380,170,'#e7dcc4','#8d7468',4,2); s.path([(430,800),(430,700),(465,672),(500,700),(500,800)],'#cdbba0',.4)
    for x in(300,640): s.foliage(x,740,44,70,s.G[1:],60,13); [s.ell(x+s.r.gauss(0,22),740+s.r.gauss(0,34),6,5,s.r.choice(['#e3b4ba','#f5ebdf'])) for _ in range(18)]
    s.hill(812,8,'#8ea066','#3f5638',1.3,1); s.path([(440,815),(470,900),(380,1010),(430,1210),(660,1210),(560,1020),(560,900),(500,815)],'#dccba4',.95)
    for i in range(13): x=40+i*68; (x<380 or x>590) and (s.rect(x,884,11,78,'#efe9dc'), s.rect(x-28,902,68,7,'#efe9dc'), s.rect(x-28,936,68,7,'#dcd6ca'))
    s.tree(60,850,460,s.G); s.tree(850,870,540,s.G)
    for i in range(34): x=s.r.choice([s.r.uniform(0,350),s.r.uniform(620,900)]); h=s.r.uniform(90,170); y=s.r.uniform(1060,1210); c=s.r.choice(['#b7a6d6','#d7a3b4','#f0e3ec','#8f9fca']); [s.ell(x+s.r.gauss(0,6),y-h*k/9,9-k*.5,8-k*.5,mix(c,'#ffffff',s.r.random()*.35)) for k in range(2,10)]
    s.woman(520,1080,330,**MAR,f=1,view='back',bonnet='#e6d8c0',sash='#8f86b4'); s.woman(440,1070,335,**ELI,f=1,view='back',sash='#7d7aa8'); s.grass(1060,1210,['#3b5238','#6f8752','#aab778'],240,['#f4ecda','#d8b1c8','#b9a9da']); return s
def s04():
    s=S(24); s.sky([(0,'#7c86a0'),(.5,'#b9b3c4'),(1,'#d3c8c0')],clouds=['#626d8a','#d8d0da','#8c90a8','#eee2dc'],n=24); s.hill(760,70,'#8b95a0','#7f8c78',1.1,.4); s.hill(850,60,'#78886a','#54684a',1.3,2.4); s.hill(930,30,'#70845a','#2f4433',1.0,1)
    s.man(520,1090,640,**WIL,f=-1,hat=False,arm='out',lit=1); s.woman(370,1100,580,**MAR,f=1,arm='out',sash='#8f86b4',shawl='#c6b9d3'); s.rain(330,a=.3); s.grass(1040,1210,['#35493a','#5f7653','#94a277'],340,['#c3b0d8','#e8dce8','#d29aa8']); return s
def s05():
    s=S(25,base=base('s05')); s.man(380,1110,560,**EDW,view='back'); s.woman(545,1116,515,**ELI,view='back',sash='#7d7aa8',bonnet='#e6d8b8'); s.glow(450,380,400,'#f4f2dc',.35); return s
def s06():
    s=S(26); s.sky([(0,'#4e5470'),(.55,'#a98f9c'),(1,'#dcb492')],clouds=['#6c6b88','#c9a6a4']); s.house(-60,900,330,560,'#8c7a7a','#4f4a5c',4,4,'#4a5064','#f6cf80',True,3); s.house(270,850,240,390,'#9c8a88','#5a5464',4,4,'#545a6c','#f6cf80',False,3); s.house(510,850,200,350,'#8f8086','#575266',3,4,'#545a6c','#f6cf80',False,2); s.house(700,900,300,580,'#7e7078','#484456',3,4,'#4a5064','#f6cf80',True,2)
    s.grad(0,850,900,350,[(0,'#9b8c90'),(1,'#4a4552')])
    for _ in range(70): y=s.r.uniform(900,1190); s.ell(s.r.uniform(0,900),y,s.r.uniform(20,80),3+(y-880)*.016,s.r.choice(['#c8a58e','#5d5868','#e9c48e','#7c7480']),.55)
    for x,y,k in((70,1010,1),(830,1010,1),(330,890,.5),(610,890,.5)): s.path([(x,y),(x,y-380*k)],'#25222b',1,False,12*k); s.glow(x,y-410*k,190*k,'#ffd382',.95); s.rect(x-20*k,y-436*k,40*k,52*k,'#ffe6a6'); s.path([(x-28*k,y-436*k),(x,y-470*k),(x+28*k,y-436*k)],'#25222b',smooth=False)
    s.carriage(360,1070,1.15,'#3a3450',1,2); s.man(150,1010,260,'#33303c',hat=True,f=1); s.woman(730,1030,260,gown='#b9a4c0',hair='#5a3a28',f=-1,shawl='#6b4a5c',bonnet='#8f7a98'); s.rain(140,a=.18); return s
def s07():
    s=S(27); s.room('#7d7690',900,('#6b5148','#31242a'),'#c9bfc8',stripe='#948da6'); s.window(300,130,330,560,s.view('rain'),3,5,curtain='#9c8ba8'); s.light(300,160,330,900,-120,'#dfe6ee',.2)
    s.path([(180,1080),(170,900),(230,860),(700,860),(760,900),(750,1080)],'#8c6a7c'); s.path([(200,860),(230,740),(330,730),(340,860)],'#9c7a8c'); s.rect(190,900,560,60,'#a98799')
    s.sit(410,1120,650,gown='#e9dde4',hair='#7a4526',f=1,arm='up',bow=.04,shawl='#b9a4cc',lit=1)
    for x,y,r in((640,1120,.3),(720,1060,-.2),(560,1160,-.5),(250,1140,.4),(690,880,.1)): s.paper(x,y,88,60,r)
    s.ell(620,846,8,8,'#f3ead8'); return s
def s08():
    s=S(28); s.room('#57506a',900,('#5a4238','#261c20'),'#8d8494'); s.window(90,170,190,470,s.view('night'),2,5,curtain='#6a5a7c'); s.table(760,1040,240,280); s.candle(760,762,74,360); s.vase(830,758,.7,('#d8c8e0','#efe6da')); s.frame(480,220,130,160)
    s.chair(330,1110,1.15,'#7c6a84'); s.sit(345,1115,620,gown='#d9bcc6',hair='#7a4526',f=1,arm='up',bow=.05,lit=-1); s.woman(580,1110,620,**ELI,f=-1,arm='out',bow=.01,lit=1,sash='#7d7aa8',shawl='#8d9c8c'); s.glow(720,700,460,'#ffc978',.28); return s
def s09():
    s=S(29); s.room('#3f4260',900,('#4a3733','#1d171d'),'#6f6b80'); s.window(600,150,210,470,s.view('night'),2,5,curtain='#4f4a6c'); s.light(600,180,210,820,-330,'#b9c8e6',.14)
    s.path([(30,1110),(30,560),(60,520),(90,560),(90,1110)],'#4b3226'); s.path([(60,620),(200,610),(230,760),(90,800)],'#5f4232')
    s.path([(80,860),(240,800),(640,820),(720,880),(730,1080),(80,1090)],'#d9d2dc'); s.path([(250,850),(420,800),(640,830),(720,890),(730,1080),(300,1090)],'#9a8cb0'); s.path([(90,830),(130,730),(270,740),(290,820),(200,860)],'#f3eee8')
    s.ell(206,772,62,50,'#7a4526'); s.path([(150,770),(130,820),(150,872),(176,868),(170,810)],'#7a4526'); s.ell(236,778,35,38,'#efc7b2',1,-.2); s.path([(200,748),(232,734),(262,752)],'#8d5532',1,False,11); s.ell(248,792,11,8,'#e09088',.55); s.path([(228,776),(238,781),(248,777)],'#5a3428',1,False,3); s.path([(252,806),(262,805)],'#b25f5c',1,False,3); s.path([(250,810),(360,850),(430,870)],'#efc7b2',1,False,18); s.fine(220,770,110,90)
    s.sit(560,1150,640,gown='#aebcb2',hair='#a87b48',f=-1,arm='read',bow=.04,lit=-1,shawl='#6c6a88'); s.table(810,1090,170,230); s.candle(810,862,64,330); s.glow(700,800,460,'#ffbf6e',.25); return s
def s10():
    s=S(30); s.sky([(0,'#9aa7c4'),(.4,'#dcbccb'),(.7,'#f8d9b8'),(1,'#f5e3c4')],clouds=['#f3d0cd','#fbe8d6','#b3a8cc']); s.glow(640,640,420,'#ffe7b4',.8); s.grad(0,690,900,90,[(0,'#c9b9c6'),(1,'#93a3b8')]); [s.path([(x:=s.r.uniform(400,880),y:=s.r.uniform(700,770)),(x+s.r.uniform(20,70),y)],'#ffe9c4',.8,False,3) for _ in range(26)]
    s.hill(770,46,'#a3a08c','#75865c',1.0,2.6); s.hill(880,26,'#8d9a68','#3b5037',1.1,.5); s.path([(420,1210),(470,1040),(440,930),(470,870),(500,870),(490,930),(540,1040),(600,1210)],'#e0cca6',.85); s.tree(70,960,620,s.G)
    s.woman(445,1120,560,**ELI,view='back',sash='#7d7aa8',arm='link',shawl='#8d9c8c'); s.woman(560,1120,545,**MAR,view='back',sash='#8f86b4',f=-1,arm='link',bonnet='#eadcc6'); s.grass(1040,1210,['#3d5238','#718653','#b5ba7c'],320,['#f4e6da','#c3b0d8','#e0a6b2']); return s
def s11():
    s=S(31); s.room('#a9a6b2',880,('#957358','#523b30'),'#e2d9cc',stripe='#bdb8c4'); s.window(70,190,230,460,s.view(),3,5,curtain='#c6a9b4'); s.light(70,210,230,900,260,'#fff0cc',.24)
    s.rect(560,170,270,712,'#efe8da'); s.rect(580,190,230,692,'#cfd9c6'); s.grad(580,190,230,400,[(0,'#b9d0d6'),(1,'#f4ecd2')]); s.foliage(640,560,90,110,s.G[1:],90,16); s.foliage(790,520,80,130,s.G[1:],90,16); s.grad(580,640,230,242,[(0,'#b6bd84'),(1,'#dcc9a0')])
    s.man(665,1060,650,**EDW,f=-1,arm='heart',bow=.02,lit=-1); s.table(130,1020,200,220); s.vase(130,804,1,('#c6b9d3','#f4e7dc','#d9a0a6')); s.chair(345,1110,1.1,'#9c8fb0',1); s.sit(360,1112,620,**ELI,f=1,arm='up',bow=.02,lit=-1,sash='#7d7aa8'); return s
def s12():
    s=S(32,base=base('s12')); s.hill(1000,6,'#7c8a5c','#394c34',1.2); s.man(250,1120,530,**EDW,f=1,arm='rest'); s.woman(375,1126,490,**ELI,f=-1,bonnet='#eadfc4',sash='#7d7aa8',arm='out'); s.man(700,1120,545,**BRA,f=-1,arm='rest',lit=1); s.woman(580,1126,495,gown='#f5ece4',hair='#7a4526',f=1,sash='#b98fc0',shawl='#c6b9d3',arm='out'); s.glow(600,150,460,'#ffe9c8',.5); s.grass(1080,1210,['#3d5238','#718653','#b5ba7c'],240,['#f6ece0','#c3b0d8','#e6b0ba']); return s
def originals():
    for k,n in (('g1','lily-pond'),('g2','lavender-evening'),('g3','rose-arch'),('g4','golden-lawn')):
        b=base(k); h,w=b.shape[:2]; s=S(50+int(k[1]),w,h,base=b); s.fine(w/2,h/2,w,h,.36); s.paint(f'public/images/paintings/{n}.webp',contrast=1.3,lift=-.06,vig=.15); print(n)
if __name__=='__main__':
    if sys.argv[1:]==['originals']: originals(); sys.exit()
    want=sys.argv[1:] or [f'p{i:02}' for i in range(1,13)]+[f's{i:02}' for i in range(1,13)]
    for k in want:
        o=dict(p02=dict(vig=.45),p04=dict(vig=.5,contrast=1.1),p06=dict(contrast=1.15),s07=dict(warm=.5),s08=dict(vig=.5,warm=.6),s09=dict(vig=.5,warm=.4),s04=dict(warm=.5)).get(k,{})
        if k in('p03','p07','p08','p09','p12','s01','s05','s12'): o=dict(contrast=1.35,lift=-.07,vig=.4)
        globals()[k]().paint(f"public/images/{'pride' if k[0]=='p' else 'sense'}/{k[1:]}.webp",**o); print(k,flush=True)
