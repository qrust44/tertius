"""The street in section, the desk from above, the wordmark and the seal."""
import numpy as np, math, random
from PIL import Image, ImageDraw
from lib import cap,smin,ink
SW,SH,OX,OY,GR=1120,300,400,120,272   # street picture, offset of the houses in it, ground line
class Pen:
    """Draws lightness, coverage and colour zone at once. Coordinates are those of the houses."""
    def __init__(s):s.im=[Image.new('L',(SW,SH),0) for _ in range(3)];s.d=[ImageDraw.Draw(i) for i in s.im]
    def _(s,f,pts,c,z):
        pts=[(x+OX,y+OY) for x,y in pts]
        for d,v in zip(s.d,(c,255,z)):getattr(d,f)(pts,fill=v)
    def R(s,x0,y0,x1,y1,c,z=0):s._('rectangle',[(x0,y0),(max(x0,x1),max(y0,y1))],c,z)
    def poly(s,p,c,z=0):s._('polygon',p,c,z)
    def line(s,p,c,z=0):s._('line',p,c,z)
    def dot(s,x,y,c,z=0):s._('point',[(x,y)],c,z)
    def disc(s,x,y,r,c,z=0):s._('ellipse',[(x-r,y-r),(x+r,y+r)],c,z)
    def arrays(s):return [np.array(i).astype(float) for i in s.im]
def city(day=False):
    """Sky and skyline: some American-looking city between 1990 and 2005, nowhere in particular."""
    yy,xx=np.mgrid[0:SH,0:SW];random.seed(23);Z=60
    v=np.clip((.20 if day else .03)+(.45 if day else .34)*(yy/GR)**1.6,0,1)
    if day:v+=.05*np.sin(xx/47.+3*np.sin(yy/31.))*(yy<150)
    im=Image.fromarray((np.clip(v,0,1)*255).astype('uint8'));d=ImageDraw.Draw(im);z=Image.new('L',(SW,SH),0);dz=ImageDraw.Draw(z)
    for depth,(lo,hi,shade) in enumerate(((120,235,62 if not day else 118),(90,180,46 if not day else 96),(62,135,18 if not day else 62))):
        x=-4
        while x<SW:
            w=random.randint(14,34);h=random.randint(lo,hi);t=GR-h;d.rectangle([x,t,x+w,GR],fill=shade);d.line([x,t,x,GR],fill=min(255,shade+22))
            k=random.random()
            if k<.25 and w>18:d.rectangle([x+4,t-8,x+w-4,t],fill=shade);d.rectangle([x+8,t-14,x+w-8,t-8],fill=shade)
            elif k<.4:d.line([x+w//2,t-22,x+w//2,t],fill=shade)
            elif k<.52 and w>16:d.polygon([(x,t),(x+w//2,t-18),(x+w,t)],fill=shade)
            elif k<.68 and depth==2:
                m=x+w//2;d.rectangle([m-6,t-15,m+6,t-5],fill=shade);d.polygon([(m-7,t-15),(m,t-21),(m+7,t-15)],fill=shade)
                for q in(-5,0,5):d.line([m+q,t-5,m+q,t],fill=shade)
            for wx in range(x+2,x+w-1,3):
                for wy in range(t+4,GR,5):
                    if random.random()<(.05 if day else .11+.03*depth):
                        b=random.random()<.4;d.rectangle([wx,wy,wx,wy+1],fill=random.choice([110,150,200]));dz.rectangle([wx,wy,wx,wy+1],fill=2*(b and random.random()<.2))
            x+=w+random.randint(-2,4)
    d.rectangle([0,Z+100,SW,Z+103],fill=0);d.line([0,Z+100,SW,Z+100],fill=120)          # elevated railway
    for x in range(6,SW,38):d.rectangle([x,Z+103,x+3,GR],fill=0);d.line([x+3,Z+104,x+14,Z+103],fill=0)
    for x in range(0,SW,5):d.line([x,Z+103,x+5,Z+107],fill=0)
    return Image.fromarray(ink(np.array(im)/255.,np.array(z)))
def snow(front):
    """White on every roof and ledge of the street, and on the ground."""
    c=np.array(front)[...,3]>0;o=np.zeros((SH,SW,4),np.uint8);rng=np.random.RandomState(3)
    top=c.copy();top[1:]&=~c[:-1];top[GR-2:]=False;o[top]=(240,233,216,255);u=np.roll(top,1,0)&c&(rng.uniform(0,1,c.shape)<.7);o[u]=(240,233,216,255)
    from lib import bayer
    y=np.arange(SH)[:,None];g=(y>=GR)&((.62-.012*(y-GR)+.12*np.sin(np.arange(SW)[None]/23.+y/3.))>bayer(SW,SH));o[g]=(201,194,178,255);o[GR-1]=(240,233,216,255);return Image.fromarray(o)
A35={'D':'110101101101110','W':'101101111111101','V':'101101101101010','G':'011100101101011','I':'111010010010111','K':'101101110101101','Y':'101101010010010','U':'101101101101111','M':'101111111101101','A':'010101111101101','B':'110101110101110','C':'011100100100011','E':'111100110100111','F':'111100110100100','H':'101101111101101','L':'100100100100111','N':'101111111111101','O':'010101101101010','P':'110101110100100','R':'110101110101101','S':'011100010001110','T':'111010010010010','X':'101101010101101'}
def word(R,x,y,w,c,z=0,down=False):
    """Letters three by five for the signs in the street."""
    for i,ch in enumerate(w):
        for k,b in enumerate(A35[ch]):
            if b=='1':X=x+k%3+(0 if down else i*4);Y=y+k//3+(i*7 if down else 0);R(X,Y,X,Y,c,z)
def street(theo="lit",cafe="lit"):
    p=Pen();R=p.R;random.seed(11);G=152;rooms=[]
    def house(x0,x1,top,roof,wall=64,z=0):
        if roof=='gable':p.poly([(x0-4,top),((x0+x1)//2,top-20),(x1+4,top)],20);p.line([(x0-4,top),((x0+x1)//2,top-20)],128)
        elif roof=='mans':p.poly([(x0-5,top),(x0+12,top-17),(x1-12,top-17),(x1+5,top)],20);p.line([(x0-5,top),(x0+12,top-17),(x1-12,top-17)],128)
        else:R(x0-2,top-4,x1+2,top,14);p.line([(x0-2,top-4),(x1+2,top-4)],128)
        R(x0,top,x1,G,wall,z)
        for y in range(top+2,G,4):
            for x in range(x0+((y//4)%2)*4,x1,8):p.dot(x,y,0)
    def room(x0,y0,x1,y1,wall,light,z=0):
        R(x0-1,y0-1,x1+1,y1+1,4);R(x0,y0,x1,y1,wall,z);R(x0,y1-1,x1,y1,70,2);rooms.append((x0,y0,x1,y1,light))
    # neighbours at the edges: a hotel with a fire escape, a bar, a billboard
    house(-86,4,20,'flat',52);house(300,400,84,'flat',50)
    for y in(30,54,78,102):
        for x in(-78,-58,-38,-18):
            on=random.random()<.35;R(x,y,x+10,y+13,190 if on else 14,2 if on and x==-38 else 0);R(x,y+6,x+10,y+6,20)
    for y in(48,72,96,120):R(-62,y,-24,y+1,150);[p.line([(x,y-6),(x,y)],110) for x in range(-62,-22,4)];p.line([(-60,y+1),(-30,y+24)],120) if y<120 else None
    for i,(x,y) in enumerate(((-78,30),(-58,54),(-18,30),(-78,78),(-18,78))):            # curtains, a lamp, somebody at the window
        if i in(1,3):R(x+1,y+8,x+3,y+13,60);R(x+7,y+8,x+9,y+13,60)
    for x,y in((-79,44),(-19,92),(-59,92)):R(x,y,x+11,y+5,95);[R(x+1+k*2,y+1,x+1+k*2,y+4,30) for k in range(5)];R(x,y+6,x+1,y+8,60)   # air conditioners
    for x in(-68,-28):R(x-3,124-104,x-3,124,30)
    R(-6,40,4,78,30);R(-6,40,4,40,130);R(-6,78,4,78,130);word(R,-3,43,'HOTEL',225,0,True);R(-10,44,-7,45,90);R(-10,72,-7,73,90)
    R(-86,14,-60,19,40);R(-50,4,-30,16,30);R(-52,2,-28,5,60);[R(x,16,x+1,20,60) for x in(-48,-33)];p.line([(-20,16),(-20,-8)],100);p.line([(-25,-4),(-15,-4)],100);p.line([(-23,0),(-17,0)],100)
    R(-80,126,-12,G,26);R(-76,130,-50,148,170);[R(-76+k*6,130,-76+k*6,148,60) for k in range(1,5)];R(-72,140,-70,148,40);R(-73,137,-69,140,30);R(-62,143,-54,148,60);R(-82,124,-10,126,110);[R(x,127,x+3,129,150) for x in range(-82,-12,8)];R(-44,128,-30,G,10);R(-42,130,-32,150,90)
    R(308,104,344,146,24);R(312,110,340,134,40);[R(*q,170,1) for q in((314,112,339,112),(314,132,339,132),(314,112,314,132),(339,112,339,132))];[R(319+i*6+x,117+y*2,319+i*6+x,118+y*2,190,1) for i,g in enumerate((('1110','1001','1110','1001','1110'),('0110','1001','1111','1001','1001'),('1110','1001','1110','1010','1001'))) for y,r in enumerate(g) for x,b in enumerate(r) if b=='1'];R(350,106,364,G,8);R(352,110,362,150,60);R(306,96,366,102,90)
    for i,l in enumerate(("10101","11011")):pass
    R(376,40,378,84,90);R(318,40,320,84,90);R(306,14,394,48,215);R(306,14,394,15,60);R(306,47,394,48,60)
    um=[(337,34),(338,28),(343,23),(350,21),(357,23),(362,28),(363,34)];p.poly(um,130,2);R(350,34,350,42,20);p.line([(350,42),(353,43),(354,40)],20);R(350,18,350,21,20)
    for x in(343,350,357):p.line([(x,34),(350,22)],60,2)
    for x,w in((370,18),(370,12)):R(x,26 if w==18 else 32,x+w,28 if w==18 else 34,40)
    house(14,84,58,'gable');house(100,212,52,'mans');house(228,284,66,'flat')
    R(118,24,126,42,30);R(190,26,197,44,30);p.line([(118,24),(126,24)],128)
    p.line([(232,62),(232,46)],110);p.disc(236,52,4,150);p.line([(236,52),(241,48)],200)       # dish
    room(20,106,78,148,140,(49,110,1.0));room(20,62,78,100,120,(36,74,.95 if theo!='dark' else 0))
    room(106,106,176,148,165,(141,110,1.1 if cafe=='lit' else .22));room(106,58,176,100,150,(136,74,1.35));room(184,58,206,148,95,(195,74,1.0))
    room(234,112,278,148,120,(256,116,.9));room(234,72,278,106,130,(256,76,.6))
    # ---- further left: a lodging house, the depot, the market
    def win(x0,y0,cols,rows,dx=14,dy=18,w=7,h=10,on=.4,seed=1):
        rr=random.Random(seed)
        for j in range(rows):
            for i in range(cols):
                x,y=x0+i*dx,y0+j*dy;l=rr.random()<on;R(x-1,y-1,x+w,y+h,30);R(x,y,x+w-1,y+h-1,rr.choice([150,190,215]) if l else 14,2 if l and rr.random()<.12 else 0);R(x-2,y+h+1,x+w+1,y+h+1,120)
                if l and rr.random()<.45:R(x+2,y+4,x+4,y+h-1,40);R(x+2,y+2,x+4,y+4,60)          # somebody stands there
                elif l and rr.random()<.5:R(x,y,x+1,y+h-1,90);R(x+w-2,y,x+w-1,y+h-1,90)
                if rr.random()<.18:R(x-1,y+h+2,x+w,y+h+4,70);[p.dot(x+k,y+h+1,150) for k in(0,2,5)]    # window boxes
    house(-178,-92,-6,'flat',46);win(-170,6,6,2,on=.3,seed=5);win(-170,102,2,1,on=.5,seed=6);win(-114,102,2,1,on=1,seed=7)
    room(-150,54,-108,94,130,(-122,72,.8));room(-142,106,-124,150,70,(-133,112,.9))
    R(-128,80,-110,82,60);R(-126,82,-125,93,60);R(-112,82,-111,93,60);R(-124,70,-114,79,30);R(-123,71,-115,77,235);R(-120,79,-118,80,60);R(-148,84,-134,92,170);R(-148,80,-146,92,60);R(-146,62,-138,72,80);[R(-108-k*4,58,-106-k*4,64,[200,90,150][k]) for k in range(3)]   # Milo's room
    word(R,-153,-4,'ROOMS',200);R(-146,-22,-124,-8,30);[R(x,-8,x,-5,60) for x in(-144,-126)];p.poly([(-148,-22),(-135,-30),(-122,-22)],40)
    # depot: a long hall with a round window and a clock
    p.poly([(-318,58),(-312,36),(-296,20),(-272,10),(-250,8),(-228,10),(-204,20),(-190,36),(-184,58)],38);p.line([(-318,58),(-312,36),(-296,20),(-272,10),(-250,8),(-228,10),(-204,20),(-190,36),(-184,58)],140)
    R(-316,58,-186,G,56);[p.line([(-250,56),(-250+int(60*math.cos(q)),56-int(42*math.sin(q)))],110) for q in(.35,.8,1.2,1.57,1.94,2.34,2.8)];p.disc(-250,38,11,20);p.disc(-250,38,9,235);p.line([(-250,38),(-250,32)],20);p.line([(-250,38),(-246,40)],20)
    for x in range(-312,-190,2):p.dot(x,60,120)
    room(-306,76,-256,148,120,(-281,80,1.0));room(-246,76,-196,148,120,(-221,80,.95));word(R,-262,64,'DEPOT',235)
    for x,y,w,h,c in((-302,132,12,16,90),(-289,138,10,10,160),(-302,120,10,11,140),(-276,128,14,20,70),(-240,136,10,12,150),(-229,130,12,18,80),(-214,140,12,8,170),(-229,122,9,7,120)):R(x,y,x+w,y+h,c);R(x,y,x+w,y,min(255,c+60));R(x+w//2,y,x+w//2,y+h,c//2)
    [R(x,76,x,80,30) or R(x-4,81,x+4,82,30) or R(x-3,83,x+3,83,255) for x in(-281,-221)];R(-262,96,-257,110,215);[R(-261,98+k*3,-258,98+k*3,60) for k in range(4)]
    # market under the railway
    for i,(x,z0) in enumerate(((-398,0),(-370,0),(-342,0))):
        R(x,112,x+1,G,90);R(x+22,112,x+23,G,90)
        for k in range(6):R(x-2+k*5,102,x+2+k*5,112,[210,70][k%2]);R(x-2+k*5,112,x+1+k*5,114,[210,70][k%2])
        R(x-1,132,x+24,G,60);R(x-1,131,x+24,131,170);[p.disc(x+3+k*4,129-(k%2),1,[200,150,230][(k+i)%3],1 if i==1 and k==2 else 0) for k in range(5)];R(x+11,114,x+12,117,30);R(x+9,117,x+14,119,250);R(x+3,140,x+10,150,110);R(x+13,138,x+20,150,80)
    # ---- further right: a news stand, Sureguard, the hall of Codex, Ironhold
    R(404,118,426,G,60);R(401,114,429,118,190);[R(406+k*5,122,409+k*5,128,[230,120,200,160][k]) for k in range(4)];R(406,131,424,140,200);word(R,407,133,'NEWS',30);R(404,142,426,142,130)
    house(434,506,8,'flat',60);[ (R(440+i*16,16+j*22,452+i*16,30+j*22,random.choice([180,205,150]) if (i+j*3)%4!=1 else 20),R(446+i*16,16+j*22,446+i*16,30+j*22,50),R(442+i*16,24+j*22,444+i*16,30+j*22,60) if (i*2+j)%3==0 else 0) for i in range(4) for j in range(4)]
    R(450,-24,490,4,30);[R(x,4,x+1,8,60) for x in(456,483)];p.poly([(457,-7),(459,-14),(464,-19),(470,-21),(476,-19),(481,-14),(483,-7)],150,2);R(470,-8,470,1,200);p.line([(470,2),(473,2),(474,0)],200);R(436,106,504,114,170);word(R,453,108,'SUREGUARD',30);R(462,118,478,G,200);R(470,118,470,G,60);R(440,118,456,146,120);R(484,118,500,146,120)
    p.poly([(518,56),(572,30),(626,56)],90);p.line([(518,56),(572,30),(626,56)],210);p.disc(572,47,5,200);R(516,56,628,64,130);word(R,561,58,'CODEX',20);R(520,64,624,140,34)
    for k in range(6):x=524+k*18;R(x,66,x+8,140,170);R(x+1,66,x+1,140,230);R(x+6,66,x+8,140,90);R(x-1,64,x+9,66,200);R(x-1,138,x+9,140,200)
    R(562,88,582,140,16);R(564,90,580,140,150,2);R(572,90,572,140,30);[R(514-k*3,140+k*4,630+k*3,143+k*4,[170,140,110][k]) for k in range(3)]
    house(646,720,-62,'flat',40);win(654,-52,5,7,dx=13,dy=20,w=8,h=12,on=.45,seed=9);R(664,-104,702,-66,20);R(666,-102,700,-68,165,1);R(672,-92,694,-72,250,1);[R(x,-98,x+4,-92,250,1) for x in(672,681,690)];R(680,-82,686,-72,120,1);[R(x,-66,x+1,-62,90) for x in(668,697)]
    R(650,96,716,104,150,1);word(R,667,98,'IRONHOLD',250);R(668,110,698,G,14);R(670,112,682,150,60);R(684,112,696,150,60);[R(x,114,x+3,124,190,1) for x in(656,707)];R(652,126,664,146,90);R(702,126,714,146,90)
    # trees and lamps out there
    for x in(-88,-322,428,508,638):p.line([(x,G),(x,118)],70);[p.line([(x,132-q*5),(x+dx,122-q*6)],70) for q,dx in((0,6),(0,-6),(1,5),(1,-5),(2,3),(2,-3))]
    for x in(-180,-330,512,634):R(x,112,x,G,70);R(x-3,110,x+3,111,70);R(x-2,112,x+2,113,250)
    # details on the walls and roofs: pipes, vents, wires, a pigeon or two
    R(12,60,13,G,105);[R(11,y,14,y+1,140) for y in(76,100,124)];R(214,84,215,G,40);[R(213,y,216,y+1,100) for y in(96,120,142)]
    R(262,58,274,65,60);R(262,58,274,58,150);[R(264+k*3,60,264+k*3,63,20) for k in range(4)];R(252,54,254,65,70);R(250,52,256,54,120)
    R(62,44,66,54,40);R(61,42,67,44,90);[p.dot(x,y,170) for x,y in((150,34),(151,34),(152,33),(158,34),(159,34),(160,33),(244,61),(245,60))]
    for (x0,y0),(x1,y1),sag in(((93,109),(226,64),26),((4,60),(16,66),5),((226,66),(306,30),12),((-20,14),(120,28),16)):
        P=[(x0+(x1-x0)*k/16,y0+(y1-y0)*k/16+sag*4*(k/16)*(1-k/16)) for k in range(17)];p.line(P,55)
    # washing between the houses that nobody took in
    for x,c in((86,170),(90,90),(95,140)):R(x,92,x+3,98,c)
    p.line([(84,91),(100,91)],110)
    # workshop
    R(22,108,46,121,95);[R(x,110,x,110+h,c) for x,h,c in((25,7,230),(28,5,200),(31,8,60),(43,6,220))];R(49,107,49,114,60);R(46,114,52,115,60);R(47,116,51,116,250)
    [p.disc(72,143-k*0,4,20) or p.disc(72,143,2,110) for k in(0,)];R(20,112,22,147,60);R(55,140,61,147,80);R(55,143,61,143,30);R(56,136,60,139,170)
    R(24,132,52,134,60);R(26,135,28,147,60);R(48,135,50,147,60);R(30,129,46,131,230)
    for i in range(5):R(64+i*3,112+i%2*4,65+i*3,147,[200,90,220,110,190][i])
    p.line([(25,116),(33,122)],230);R(38,114,39,122,60);R(36,114,41,116,60)
    # Theo's flat: bed, television, poster
    R(24,92,44,98,170);R(24,88,26,98,60);R(24,90,31,92,240);R(58,91,76,93,60);R(60,94,61,99,60);R(73,94,74,99,60);R(61,80,73,90,14);R(63,82,70,88,120);R(46,68,54,80,60);R(47,69,53,75,150)
    R(34,64,41,72,200);R(35,65,40,71,90);p.line([(35,70),(38,67),(40,70)],220);R(26,64,30,69,60)                         # pictures
    R(20,76,23,98,150);R(20,83,23,83,40);R(21,78,21,81,60);R(50,86,56,98,60);R(49,85,57,86,120);R(52,82,54,84,200)       # fridge, bedside table, clock
    R(22,97,56,99,90);p.line([(70,62),(70,66)],30);R(67,66,73,67,220)
    # cafe
    R(140,113,158,127,20);R(141,114,157,126,45);[R(143,116+k*3,143+w,116+k*3,220) for k,w in enumerate((9,6,11))];R(154,122,155,123,170,1)   # menu board
    for sy in(118,124):R(109,sy,111,sy+1,60);[R(x,sy-3,x+1,sy-1,c) for x,c in((124,230),(127,160),(130,230),(133,90))];R(123,sy,137,sy,60)
    for x in(122,146,166):R(x,106,x,113,30);R(x-3,113,x+3,114,30);R(x-2,115,x+2,115,255)
    R(168,116,175,126,40);word(R,160,117,'',200)
    R(170,132,174,134,20);R(169,130,171,132,20)                                                                          # a cat on the stool
    for x in range(106,176,8):R(x,106,x+3,110,240);R(x+4,106,x+7,110,150)
    R(110,132,136,147,60);R(108,130,138,132,240);R(113,122,121,129,30);R(115,124,119,125,240)
    for t in(148,164):R(t,135,t+9,136,20);R(t+4,137,t+5,147,20);R(t+3,133,t+4,134,240)
    # office
    R(108,62,122,84,60)
    for sy in(68,75,82):
        x=109
        while x<121:w=random.randint(1,2);R(x,sy-4,x+w-1,sy,random.choice([90,120,190,220]));x+=w
        p.line([(108,sy+1),(122,sy+1)],15)
    R(152,62,170,78,20);R(153,63,160,77,70);R(162,63,169,77,70)
    R(128,89,152,91,70);R(130,92,131,99,50);R(149,92,150,99,50);R(134,87,141,88,255);R(146,86,150,88,110,1);R(137,81,138,88,15)
    p.poly([(132,81),(143,81),(140,75),(135,75)],205);p.line([(132,81),(143,81)],255)
    R(162,84,174,98,60);[R(163,y,173,y+3,110) or R(167,y+1,169,y+1,230) for y in(85,90,95)];R(163,80,167,83,170);R(169,81,172,83,90)          # filing cabinet
    p.line([(174,64),(174,78)],50);R(172,66,176,67,50);R(172,68,174,78,90)                                              # coat on a hook
    R(140,64,147,71,230);R(141,65,146,70,250);p.line([(143,67),(143,65)],20);p.line([(143,67),(145,68)],20)             # clock
    R(124,96,160,99,95);R(126,70,130,76,200);R(127,71,129,75,90)
    R(186,108,192,120,60);[R(187,110+k*4,191,111+k*4,170) for k in range(3)];R(194,60,194,68,60);R(192,68,196,69,250);p.disc(203,130,1,170)   # letter boxes, bulb
    for i in range(11):R(184+i*2,146-i*4,206,148-i*4,60);p.line([(184+i*2,145-i*4),(186+i*2,145-i*4)],210)
    R(184,100,197,101,40)
    for x in(238,246,254):R(x,120,x+4,134,40);R(x+1,121,x+3,124,190,1)
    R(236,140,258,147,60);p.line([(236,140),(258,140)],220);R(240,98,258,104,60);R(262,84,274,104,60)
    R(262,116,276,130,60);[R(263+(k%3)*5,117+(k//3)*4,266+(k%3)*5,119+(k//3)*4,[200,120,230,90,180,210,150,220,100][k]) for k in range(9)]      # notices
    R(268,136,275,142,60);R(269,137,274,141,190);R(267,143,276,143,120);R(236,74,256,96,50);[R(237+(k%4)*5,75+(k//4)*7,240+(k%4)*5,80+(k//4)*7,110) for k in range(12)]
    R(208,100,212,G,44);R(300,118,304,130,150);word(R,382,100,'',0)
    # bar: bottles behind the glass, a lamp over the door, posters
    [R(x,140-h,x+1,140,c) for x,h,c in((313,4,90),(316,5,120),(320,3,80),(332,5,120),(335,4,90),(338,5,80))];R(354,98,360,100,230);[R(x,112,x+7,122,c) or R(x+1,113,x+6,117,c-90) for x,c in((370,170),(380,130))];R(371,126,378,136,140);R(372,128,377,129,50)
    a,cv,zo=p.arrays();a/=255;yy,xx=np.mgrid[0:SH,0:SW];X,Y=xx-OX,yy-OY
    for x0,y0,x1,y1,(lx,ly,q) in rooms:
        m=(X>=x0)&(X<=x1)&(Y>=y0)&(Y<=y1);r=np.hypot(X-lx,Y-ly);a[m]*=np.clip(q*1.25-r[m]/62*(q>0),.10 if q else .16,1.2)
    m=(Y>81)&(Y<100)&(X>=106)&(X<=176)&(np.abs(X-137.5)<6+(Y-81)*1.6);a[m]=np.clip(a[m]*1.25+.05,0,1)
    # wet ground
    ref=a[GR-27:GR][::-1];rz=zo[GR-27:GR][::-1]
    for k in range(27):
        sh=int(1.5*math.sin(k*1.7));a[GR+1+k]=np.maximum(.03,np.roll(ref[k],sh)*(.62-.018*k));zo[GR+1+k]=np.roll(rz[k],sh)
    a[GR]=.34;zo[GR]=0;cv[GR:]=255
    q=Pen();q.im=[Image.fromarray((np.clip(a,0,1)*255).astype('uint8')),Image.fromarray(cv.astype('uint8')),Image.fromarray(zo.astype('uint8'))];q.d=[ImageDraw.Draw(i) for i in q.im];R=q.R
    # things standing on the pavement
    for x in(-20,222):R(x,138,x+8,151,70);R(x-1,136,x+9,138,130);[R(x+k,140,x+k,150,40) for k in(2,5)]                  # bins
    R(-52,135,-44,151,110);R(-52,133,-44,135,170);R(-50,138,-46,139,20);R(-51,151,-50,153,60);R(-46,151,-45,153,60)       # letter box
    for x in(84,180,236,276):R(x,140,x,152,90);R(x-1,134,x+1,139,160);R(x,135,x,136,30)                                  # parking meters
    R(368,136,376,151,60);R(369,138,375,144,200);R(369,146,375,147,130)                                                  # newspapers
    R(284,100,284,152,60);R(281,92,287,106,40);R(283,94,285,95,150,1);R(283,98,285,99,60);R(283,102,285,103,60)
    for x in range(-396,716,46):q.line([(x,154),(x-5,166)],70)
    for x in range(-390,700,58):R(x,171,x+22,171,120)
    R(150,164,164,165,70);R(152,163,162,163,40);R(-40,160,-30,160,150);R(110,168,128,168,90)
    # street lamp, agency sign, phone box, hydrant, wires
    R(92,112,92,152,70);R(89,110,95,111,70);R(90,112,94,113,250)
    R(214,60,214,61,120);R(213,62,226,78,170,1);R(216,68,223,75,250,1);[R(x,66,x+1,67,250,1) for x in(216,219,222)];R(219,72,220,75,90,1)
    R(288,124,299,152,40);R(290,127,297,148,190);R(293,132,295,139,20);R(288,121,299,124,60)
    R(6,145,10,152,170,1);R(5,147,11,148,170,1)
    v,cv,zo=q.arrays();o=np.zeros((SH,SW,4),np.uint8);o[...,:3]=ink(v/255,zo.astype(int));o[...,3]=(cv>0)*255;return Image.fromarray(o)
def cars():
    """The two cars of the first day, cut out: they are towed away later."""
    q=Pen();R=q.R
    def car(x,y,c,fl,z):
        m=lambda k:x+(k if fl>0 else 42-k)
        q.poly([(m(0),y-5),(m(0),y-11),(m(9),y-12),(m(13),y-19),(m(29),y-19),(m(33),y-12),(m(41),y-10),(m(42),y-4)],c,z)
        q.poly([(m(12),y-12),(m(15),y-17),(m(20),y-17),(m(20),y-12)],8);q.poly([(m(22),y-12),(m(22),y-17),(m(27),y-17),(m(30),y-12)],8)
        q.line([(m(13),y-19),(m(29),y-19)],min(255,c+90),z);q.line([(m(1),y-8),(m(41),y-8)],max(0,c-50),z);a,b=sorted((m(0),m(1)));R(a,y-10,b,y-8,220,1)
        for k in(9,32):q.disc(m(k),y-4,4,5);q.disc(m(k),y-4,1,110)
    car(16,170,95,1,0);car(56,173,190,-1,0)
    v,cv,zo=q.arrays();o=np.zeros((SH,SW,4),np.uint8);o[...,:3]=ink(v/255,zo.astype(int));o[...,3]=(cv>0)*255;return Image.fromarray(o).crop((412,272,502,296))
def seal():
    n=30;yy,xx=np.mgrid[0:n,0:n];cx=14.5;a=np.arctan2(yy-cx,xx-cx);r=np.hypot(xx-cx,yy-cx);R0=12.6+.9*np.sin(a*5+1)+.6*np.sin(a*3)
    o=np.zeros((n,n,4),np.uint8);o[r<R0]=(168,18,36,255);o[(r<R0)&(r>R0-1.4)&((xx+yy)<28)]=(226,70,84,255);o[(r<R0)&(r>R0-1.5)&((xx+yy)>32)]=(98,8,22,255);o[np.abs(r-9)<.5]=(110,10,26,255)
    for x0,y0,x1,y1 in((13,9,16,20),(11,9,18,9),(11,20,18,20)):o[y0:y1+1,x0:x1+1]=(246,214,200,255)
    return Image.fromarray(o)
