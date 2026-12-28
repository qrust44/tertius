"""The street in section, the desk from above, the wordmark and the seal."""
import numpy as np, math, random
from PIL import Image, ImageDraw, ImageFilter
from lib import cap,smin,ink,hx,PA,RE,BR
SW,SH,OX,OY,GR=2000,300,800,120,272   # street picture, offset of the houses in it, ground line
class Pen:
    """Draws lightness, coverage and colour zone at once. Coordinates are those of the houses."""
    def __init__(s):s.words=[];s.im=[Image.new('L',(SW,SH),0) for _ in range(3)];s.d=[ImageDraw.Draw(i) for i in s.im]
    def _(s,f,pts,c,z):
        pts=[(x+OX,y+OY) for x,y in pts]
        for d,v in zip(s.d,(c,255,z)):getattr(d,f)(pts,fill=v)
    def R(s,x0,y0,x1,y1,c,z=0):s._('rectangle',[(x0,y0),(max(x0,x1),max(y0,y1))],c,z)
    def poly(s,p,c,z=0):s._('polygon',p,c,z)
    def line(s,p,c,z=0):s._('line',p,c,z)
    def dot(s,x,y,c,z=0):s._('point',[(x,y)],c,z)
    def disc(s,x,y,r,c,z=0):s._('ellipse',[(x-r,y-r),(x+r,y+r)],c,z)
    def arrays(s):return [np.array(i).astype(float) for i in s.im]
def city(day=False,near=False):
    """Sky and skyline: some American-looking city between 1990 and 2005, nowhere in particular. near: the last row of houses and the elevated railway, cut out."""
    yy,xx=np.mgrid[0:SH,0:SW];random.seed(31 if near else 23);Z=60
    v=np.clip((.20 if day else .03)+(.45 if day else .34)*(yy/GR)**1.6,0,1)
    if day:v+=.05*np.sin(xx/47.+3*np.sin(yy/31.))*(yy<150)
    im=Image.fromarray((np.clip(v,0,1)*255).astype('uint8'));d=ImageDraw.Draw(im);z=Image.new('L',(SW,SH),0);dz=ImageDraw.Draw(z);m=Image.new('L',(SW,SH),0);dm=ImageDraw.Draw(m)
    def R(q,f):d.rectangle(q,fill=f);dm.rectangle(q,fill=255)
    def L(q,f):d.line(q,fill=f);dm.line(q,fill=255)
    def P(q,f):d.polygon(q,fill=f);dm.polygon(q,fill=255)
    rows=[(62,135,18 if not day else 62)] if near else [(120,235,62 if not day else 118),(90,180,46 if not day else 70)]
    for lo,hi,shade in rows:
        x=128 if near else -4
        while x<SW:
            w=random.randint(14,34);h=random.randint(lo,hi);t=GR-h;R([x,t,x+w,GR],shade);L([x,t,x,GR],min(255,shade+22));k=random.random()
            if k<.25 and w>18:R([x+4,t-8,x+w-4,t],shade);R([x+8,t-14,x+w-8,t-8],shade)
            elif k<.4:L([x+w//2,t-22,x+w//2,t],shade)
            elif k<.52 and w>16:P([(x,t),(x+w//2,t-18),(x+w,t)],shade)
            elif k<.68 and near:
                c=x+w//2;R([c-6,t-15,c+6,t-5],shade);P([(c-7,t-15),(c,t-21),(c+7,t-15)],shade)
                for q in(-5,0,5):L([c+q,t-5,c+q,t],shade)
            for wx in range(x+2,x+w-1,3):
                for wy in range(t+4,GR,5):
                    if random.random()<(.05 if day else .13+.04*near):
                        b=random.random()<.4;d.rectangle([wx,wy,wx,wy+1],fill=random.choice([110,150,200]));dz.rectangle([wx,wy,wx,wy+1],fill=2*(b and random.random()<.2))
            x+=w+random.randint(-2,4)
    if near:
        # the elevated railway, over the river it becomes a bridge
        R([0,Z+100,SW,Z+103],0);L([0,Z+100,SW,Z+100],120)
        for x in range(130,SW,38):R([x,Z+103,x+3,GR],0);L([x+3,Z+104,x+14,Z+103],0)
        for x in range(120,SW,5):L([x,Z+103,x+5,Z+107],0)
        R([0,Z+116,112,Z+118],0);R([106,Z+100,113,GR],0);R([0,Z+100,4,GR],0)
        for x in range(4,106,17):L([x,Z+103,x,Z+117],0);L([x,Z+117,x+17,Z+103],0);L([x,Z+103,x+17,Z+117],0)
    o=ink(np.array(im)/255.,np.array(z))
    return Image.fromarray(np.dstack([o,np.array(m)]))
def level(c):return min(4,max(0,int(c/64+.5)))
RAMPS=[[hx(c) for c in q] for q in(PA,RE,BR)]
def snow(front):
    """White on every roof and ledge of the street, and on the ground."""
    c=np.array(front)[...,3]>0;[c.__setitem__((slice(a,b),slice(x,x+94)),False) for x,a,b in((1103,166,196),(1785,211,236))];o=np.zeros((SH,SW,4),np.uint8);rng=np.random.RandomState(3)
    top=c.copy();top[1:]&=~c[:-1];top[GR-2:]=False;o[top]=(240,233,216,255);u=np.roll(top,1,0)&c&(rng.uniform(0,1,c.shape)<.7);o[u]=(240,233,216,255)
    from lib import bayer
    y=np.arange(SH)[:,None];g=(y>=GR)&((.62-.012*(y-GR)+.12*np.sin(np.arange(SW)[None]/23.+y/3.))>bayer(SW,SH));o[g]=(201,194,178,255);o[GR-1]=(240,233,216,255);return Image.fromarray(o)
A35={'D':'110101101101110','W':'101101111111101','V':'101101101101010','G':'011100101101011','I':'111010010010111','K':'101101110101101','Y':'101101010010010','U':'101101101101111','M':'101111111101101','A':'010101111101101','B':'110101110101110','C':'011100100100011','E':'111100110100111','F':'111100110100100','H':'101101111101101','L':'100100100100111','N':'110101101101101','O':'010101101101010','P':'110101110100100','R':'110101110101101','S':'011100010001110','T':'111010010010010','X':'101101010101101','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100110101010','7':'111001010010010','8':'010101010101010','9':'010101011001110','.':'000000000000010','Q':'010101101111011','J':'001001001101010','!':'010010010000010'}
def word(p,x,y,w,c,z=0,down=False,k=1):
    """Letters three by five for the signs in the street. They are painted after the dither, so they stay sharp."""
    for i,ch in enumerate(w):
        if ch==' ':continue
        for n,b in enumerate(A35[ch]):
            if b=='1':p.words.append((x+(n%3+(0 if down else i*4))*k,y+(n//3+(i*7 if down else 0))*k,k,level(c),z))
def write(p,o):
    for x,y,k,c,z in p.words:o[y+OY:y+OY+k,x+OX:x+OX+k]=RAMPS[z][c]+((255,) if o.shape[2]==4 else ())
def street(theo="lit",cafe="lit"):
    p=Pen();R=p.R;random.seed(11);G=152;rooms=[]
    def house(x0,x1,top,roof,wall=64,z=0):
        if roof=='gable':p.poly([(x0-4,top),((x0+x1)//2,top-20),(x1+4,top)],20);p.line([(x0-4,top),((x0+x1)//2,top-20)],128)
        elif roof=='mans':p.poly([(x0-5,top),(x0+12,top-17),(x1-12,top-17),(x1+5,top)],20);p.line([(x0-5,top),(x0+12,top-17),(x1-12,top-17)],128)
        else:R(x0-2,top-4,x1+2,top,14);p.line([(x0-2,top-4),(x1+2,top-4)],128)
        R(x0,top,x1,G,wall,z)
        # bricks show only where the plaster has come off, under a cornice, with a darker foot
        rb=random.Random(x0*7+top);wide=x1-x0;dark=max(0,wall-64) if wall>64 else 0
        for _ in range(max(3,wide*(G-top)//900)):
            cx,cy=rb.randint(x0+3,x1-8),rb.randint(top+8,G-10);w,h=rb.randint(5,13),rb.randint(2,4)
            for j in range(h):
                e=rb.randint(0,3)
                for x in range(cx+e+(j%2)*3,min(x1-3,cx+w-rb.randint(0,3)),6):p.line([(x,cy+j*3),(x+3,cy+j*3)],dark)
        if roof=='flat':R(x0-1,top,x1+1,top+1,wall+64);R(x0,top+3,x1,top+3,dark);[R(x,top+2,x+1,top+3,dark) for x in range(x0+3,x1-2,6)]
        R(x0,G-5,x1,G,dark);R(x0,G-5,x1,G-5,wall+64)
        R(x0,top+2,x0,G-6,wall+64)
    def room(x0,y0,x1,y1,wall,light,z=0):
        R(x0-1,y0-1,x1+1,y1+1,4);R(x0,y0,x1,y1,wall,z);R(x0,y1-1,x1,y1,70,2);rooms.append((x0,y0,x1,y1,light,wall))
    def hoarding(x,y,legs,foot):
        """Where the billboards hang: iron legs with braces, a walkway for whoever pastes them, three lamps."""
        for a,b in zip(legs,legs[1:]):p.line([(a+1,y+40),(b+1,foot)],60);p.line([(b+1,y+40),(a+1,foot)],45)
        for a in legs:R(a,y+38,a+2,foot,75);R(a,y+38,a,foot,115);R(a-2,foot-1,a+4,foot,95)
        R(x,y,x+92,y+38,55);R(x,y,x+92,y,115);R(x+2,y+2,x+90,y+36,0)
        R(x-4,y+41,x+96,y+42,100);R(x-4,y+43,x+96,y+43,20);[R(a,y+37,a,y+41,85) for a in range(x-4,x+97,20)];R(x-4,y+37,x,y+37,85);R(x+92,y+37,x+96,y+37,85)
        for a in(18,45,72):R(x+a,y-4,x+a+1,y,90);R(x+a-3,y-6,x+a+4,y-4,120);R(x+a-3,y-6,x+a+4,y-6,150)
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
    R(-6,40,4,78,30);R(-6,40,4,40,130);R(-6,78,4,78,130);word(p,-3,43,'HOTEL',225,0,True);R(-10,44,-7,45,90);R(-10,72,-7,73,90)
    R(-86,14,-60,19,40);R(-50,4,-30,16,30);R(-52,2,-28,5,60);[R(x,16,x+1,20,60) for x in(-48,-33)];p.line([(-20,16),(-20,-8)],100);p.line([(-25,-4),(-15,-4)],100);p.line([(-23,0),(-17,0)],100)
    R(-80,126,-12,G,26);R(-76,130,-50,148,170);[R(-76+k*6,130,-76+k*6,148,60) for k in range(1,5)];R(-72,140,-70,148,40);R(-73,137,-69,140,30);R(-62,143,-54,148,60);R(-82,124,-10,126,110);[R(x,127,x+3,129,150) for x in range(-82,-12,8)];R(-44,128,-30,G,10);R(-42,130,-32,150,90)
    R(308,104,344,146,24);R(312,110,340,134,40);[R(*q,170,1) for q in((314,112,339,112),(314,132,339,132),(314,112,314,132),(339,112,339,132))];[R(319+i*6+x,117+y*2,319+i*6+x,118+y*2,190,1) for i,g in enumerate((('1110','1001','1110','1001','1110'),('0110','1001','1111','1001','1001'),('1110','1001','1110','1010','1001'))) for y,r in enumerate(g) for x,b in enumerate(r) if b=='1'];R(350,106,364,G,8);R(352,110,362,150,60);R(306,96,366,102,90)
    for i,l in enumerate(("10101","11011")):pass
    for x in(318,346,376):R(x,48,x+2,84,90);p.line([(x,60),(x+14,84)],64)
    R(304,12,396,50,64);R(304,12,396,12,128);R(306,14,394,48,0);hoarding(304,12,(318,348,380),77)
    house(14,84,58,'gable');house(100,212,52,'mans');house(228,284,66,'flat')
    R(118,24,126,42,30);R(190,26,197,44,30);p.line([(118,24),(126,24)],128)
    p.line([(232,62),(232,46)],110);p.disc(236,52,4,150);p.line([(236,52),(241,48)],200)       # dish
    room(20,106,78,148,140,(49,110,1.0));room(20,62,78,100,120,(36,74,.95 if theo!='dark' else 0))
    room(106,106,176,148,165,(141,110,1.1 if cafe=='lit' else .22));room(106,58,176,100,150,(136,74,1.35));room(184,58,206,148,95,(195,74,1.0))
    room(234,112,278,148,120,(256,116,.9));room(234,72,278,106,130,(256,76,.95))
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
    word(p,-153,-4,'ROOMS',200);R(-146,-22,-124,-8,30);[R(x,-8,x,-5,60) for x in(-144,-126)];p.poly([(-148,-22),(-135,-30),(-122,-22)],40)
    # depot: a long hall with a round window and a clock
    p.poly([(-318,58),(-312,36),(-296,20),(-272,10),(-250,8),(-228,10),(-204,20),(-190,36),(-184,58)],38);p.line([(-318,58),(-312,36),(-296,20),(-272,10),(-250,8),(-228,10),(-204,20),(-190,36),(-184,58)],140)
    R(-316,58,-186,G,56);[p.line([(-250,56),(-250+int(60*math.cos(q)),56-int(42*math.sin(q)))],110) for q in(.35,.8,1.2,1.57,1.94,2.34,2.8)];p.disc(-250,38,11,20);p.disc(-250,38,9,235);p.line([(-250,38),(-250,32)],20);p.line([(-250,38),(-246,40)],20)
    for x in range(-312,-190,2):p.dot(x,60,120)
    room(-306,76,-256,148,120,(-281,80,1.0));room(-246,76,-196,148,120,(-221,80,.95));word(p,-262,64,'DEPOT',235)
    for x,y,w,h in((-304,134,14,13),(-289,134,14,13),(-297,120,14,13),(-273,138,11,9)):R(x,y,x+w,y+h,128);R(x,y,x+w,y,191);R(x,y+h,x+w,y+h,64);R(x,y,x,y+h,64);p.line([(x+1,y+h-1),(x+w-1,y+1)],64);R(x+3,y+3,x+7,y+6,191)
    [R(x,76,x,80,64) or R(x-4,81,x+4,82,64) or R(x-3,83,x+3,83,255) for x in(-281,-221)];R(-264,100,-257,111,191);R(-263,101,-258,105,0);R(-262,102,-262,103,255);R(-263,107,-258,107,64);R(-269,102,-267,110,255);[R(-269,y,-267,y,64) for y in(103,105,107,109)]
    R(-242,96,-206,144,128);R(-242,96,-206,97,191);R(-232,99,-216,104,0);word(p,-230,99,'N 8',255);R(-239,107,-209,124,0);R(-238,108,-225,123,64);R(-223,108,-210,123,64);p.line([(-236,121),(-228,110)],128);p.line([(-221,121),(-213,110)],128);R(-240,130,-235,134,255);R(-213,130,-208,134,255);R(-230,129,-218,135,64);[R(-229,y,-219,y,0) for y in(131,133)];R(-243,138,-205,140,64);R(-239,144,-233,148,0);R(-215,144,-209,148,0);R(-246,110,-244,117,64);R(-204,110,-202,117,64)
    # market under the railway
    for i,x in enumerate((-398,-370,-342)):
        R(x,112,x+1,G,64);R(x+22,112,x+23,G,64);R(x-2,101,x+26,102,128)
        for k in range(6):R(x-2+k*5,103,x+2+k*5,111,[255,64][k%2]);R(x-1+k*5,112,x+1+k*5,113,[255,64][k%2])
        R(x+11,112,x+11,115,64);R(x+9,116,x+13,117,255)
        for j,(y,c) in enumerate(((126,191),(134,128))):                               # two shelves of fruit, each in a slanted crate
            R(x+2,y,x+21,y+5,64);R(x+2,y+5,x+21,y+5,128);[R(x+3+n*3,y-1-(n%2),x+4+n*3,y+1,[255,c,191][(n+i)%3],1 if (i,j)==(1,0) else 0) for n in range(6)]
        R(x+2,143,x+10,150,128);R(x+2,143,x+10,143,191);R(x+12,143,x+21,150,64);R(x+12,143,x+21,143,128);p.line([(x+3,149),(x+9,144)],64)
    R(-363,118,-357,120,191);p.line([(-360,113),(-360,118)],128);R(-362,121,-358,122,64)                                # scales on a hook
    # ---- further right: a news stand, Sureguard, the hall of Codex, Ironhold
    R(404,118,426,G,60);R(401,114,429,118,190);[R(406+k*5,122,409+k*5,128,[230,120,200,160][k]) for k in range(4)];R(406,131,424,140,200);word(p,407,133,'NEWS',30);R(404,142,426,142,130)
    house(434,506,8,'flat',60);[ (R(440+i*16,16+j*22,452+i*16,30+j*22,random.choice([180,205,150]) if (i+j*3)%4!=1 else 20),R(446+i*16,16+j*22,446+i*16,30+j*22,50),R(442+i*16,24+j*22,444+i*16,30+j*22,60) if (i*2+j)%3==0 else 0) for i in range(4) for j in range(4)]
    R(450,-24,490,4,30);[R(x,4,x+1,8,60) for x in(456,483)];p.poly([(457,-7),(459,-14),(464,-19),(470,-21),(476,-19),(481,-14),(483,-7)],150,2);R(470,-8,470,1,200);p.line([(470,2),(473,2),(474,0)],200);R(436,106,504,114,170);word(p,453,108,'SUREGUARD',30);R(462,118,478,G,200);R(470,118,470,G,60);R(440,118,456,146,120);R(484,118,500,146,120);R(441,136,455,146,64);R(447,127,451,130,255);R(446,131,452,136,128);R(486,121,498,132,191);p.poly([(488,127),(492,123),(496,127)],128,2);R(492,127,492,130,0);R(490,140,494,146,64);[p.line([(492,140),(492+q,134)],191) for q in(-3,0,3)]
    p.poly([(518,56),(572,30),(626,56)],90);p.line([(518,56),(572,30),(626,56)],210);p.disc(572,47,5,200);R(516,56,628,64,130);word(p,561,58,'CODEX',20);R(520,64,624,140,34)
    for k in range(6):x=524+k*18;R(x,66,x+8,140,170);R(x+1,66,x+1,140,230);R(x+6,66,x+8,140,90);R(x-1,64,x+9,66,200);R(x-1,138,x+9,140,200)
    R(562,88,582,140,16);R(564,90,580,140,150,2);R(572,90,572,140,30);[R(514-k*3,140+k*4,630+k*3,143+k*4,[170,140,110][k]) for k in range(3)]
    house(646,720,-62,'flat',40);win(654,-52,5,7,dx=13,dy=20,w=8,h=12,on=.45,seed=9);R(664,-104,702,-66,20);R(666,-102,700,-68,165,1);R(672,-92,694,-72,250,1);[R(x,-98,x+4,-92,250,1) for x in(672,681,690)];R(680,-82,686,-72,120,1);[R(x,-66,x+1,-62,90) for x in(668,697)]
    R(650,96,716,104,150,1);word(p,667,98,'IRONHOLD',250);R(668,110,698,G,14);R(670,112,682,150,60);R(684,112,696,150,60);[R(x,114,x+3,124,190,1) for x in(656,707)];R(652,126,664,146,90);R(702,126,714,146,90)
    # ======== the far left: the river, the sawmill, a laundry, the pawnbroker, Pennywatch
    R(-800,116,-690,G,64);R(-800,116,-690,117,0);rr=random.Random(8)
    for y in range(119,G,3):
        x=-800+rr.randint(0,9)
        while x<-692:l=rr.randint(3,12);R(x,y,min(-691,x+l),y,[128,0,128][rr.randint(0,2)]);x+=l+rr.randint(5,18)
    R(-800,150,-690,G,128);R(-800,138,-690,138,191);R(-800,144,-690,144,128);[R(x,137,x+1,150,191) for x in range(-798,-690,12)]
    R(-690,112,-686,G,64);[R(x,146,x+4,151,0) or R(x-1,144,x+5,146,128) for x in(-776,-732)]                       # railing and bollards
    # harbour crane
    p.line([(-704,150),(-704,66)],64);p.line([(-698,150),(-698,66)],64);[p.line([(-704,y),(-698,y+8)],64) for y in range(66,146,8)];p.line([(-712,78),(-698,66),(-756,52)],64);p.line([(-698,60),(-756,52)],64);R(-708,60,-694,70,64);R(-704,62,-699,66,191);R(-694,64,-686,72,128)
    # sawmill
    for x in(-684,-651,-618):p.poly([(x,92),(x,72),(x+33,92)],40);p.line([(x,92),(x,72),(x+33,92)],140);R(x+2,78,x+7,90,128)
    R(-684,92,-585,G,64);[R(x,93,x,G,0) for x in range(-680,-585,6)];R(-596,50,-589,92,64);R(-597,48,-588,51,128);R(-664,94,-620,102,191);word(p,-653,96,'TIMBER',0)
    room(-678,106,-592,148,130,(-636,108,1.1));R(-660,130,-606,132,191);[R(x,133,x+1,147,64) for x in(-658,-634,-609)];p.disc(-630,130,9,0);p.disc(-630,130,8,255);p.disc(-630,130,2,0);R(-660,130,-606,132,191);R(-654,126,-642,129,128)
    for j,row in enumerate(((-674,-667),(-671,))):[p.disc(x,144-j*6,3,191) or p.disc(x,144-j*6,1,64) for x in row]
    for k in range(7):R(-604,143-k*3,-594,144-k*3,[191,255][k%2])
    R(-637,106,-637,109,64);R(-641,110,-633,111,255);R(-676,112,-664,124,64);[R(-674+k*4,114,-673+k*4,122,191) for k in range(3)]
    # laundry with flats above
    house(-578,-515,18,'flat',52);win(-572,28,4,4,dx=15,dy=20,w=8,h=12,on=.45,seed=14);R(-576,102,-517,110,191);word(p,-560,104,'LAUNDRY',0)
    room(-574,113,-530,148,191,(-552,114,1.25));[R(x,126,x+12,147,255) or R(x,126,x+12,126,128) or R(x+2,128,x+4,128,0) or p.disc(x+6,138,5,0) or p.disc(x+6,138,4,128) for x in(-573,-559)];R(-544,143,-532,144,64);R(-543,145,-542,147,64);R(-534,145,-533,147,64);R(-527,114,-518,G,0);R(-526,116,-519,140,128);R(-573,117,-560,122,128);word(p,-572,117,'20',255)
    # pawnbroker: three balls and whatever somebody needed less than money
    house(-508,-463,62,'mans',58);win(-502,70,3,1,dx=14,w=8,h=12,on=.6,seed=3);R(-506,96,-465,104,0);word(p,-494,98,'PAWN',255);[p.line([(x,104),(x,107)],128) or p.disc(x,109,2,191) for x in(-461,-457,-459)];R(-463,103,-456,104,128)
    room(-504,110,-482,146,120,(-493,110,1.2));R(-503,130,-483,131,191);R(-501,120,-492,129,64);R(-500,121,-494,127,191);R(-493,122,-493,123,255);p.disc(-487,126,3,191);R(-488,112,-487,123,191);p.disc(-487,126,1,0);R(-501,136,-496,145,191);p.disc(-499,140,2,0);R(-491,138,-484,145,128);R(-490,139,-485,142,255);R(-478,112,-466,G,20);R(-476,114,-468,136,90)
    # Pennywatch: the smallest agency, its patrol rides a bicycle
    house(-456,-404,88,'flat',50);R(-455,91,-405,101,191);word(p,-445,94,'PENNYWATCH',0);R(-454,95,-447,100,0);R(-452,92,-449,92,0);R(-453,93,-453,95,0);R(-448,93,-448,95,0);R(-451,97,-450,98,255)
    room(-452,106,-424,146,130,(-438,106,1.05));R(-450,134,-432,135,191);R(-449,136,-448,145,64);R(-434,136,-433,145,64);R(-446,130,-441,133,0);R(-430,110,-425,124,64);[R(-429+k%2*2,112+k//2*3,-429+k%2*2,113+k//2*3,255) for k in range(8)];R(-450,109,-442,117,255);[R(-449,y,-444,y,64) for y in(111,113,115)]
    R(-420,110,-409,G,16);R(-418,112,-411,134,80)
    # ======== the far right: Libra, Candor, a cinema, the car park, the radio, a small park
    house(734,806,6,'flat',88);R(732,0,808,5,191);R(732,5,808,6,64)
    for x in(736,753,770,787,802):R(x,8,x+2,100,140);R(x,8,x,100,200)
    for j in range(3):
        for i in range(3):x=742+i*17;y=16+j*28;R(x,y,x+8,y+19,0);R(x+1,y+1,x+7,y+18,[191,64,255,64,191,191,64,64,191][j*3+i]);R(x+4,y,x+4,y+19,0);R(x-1,y+21,x+9,y+21,191)
    R(752,-26,788,0,30);R(769,-22,770,-4,255);R(758,-20,781,-19,255);[p.line([(x,-19),(x-4,-12)],255) or p.line([(x,-19),(x+4,-12)],255) or R(x-4,-12,x+4,-11,255) for x in(760,779)];R(765,-4,774,-3,255)      # scales on the roof
    R(740,102,800,110,191);word(p,760,104,'LIBRA',0);room(738,114,782,148,150,(760,114,1.3));[R(x,139,x+6,140,64) or R(x,133,x,139,64) or R(x,141,x,147,64) or R(x+6,141,x+6,147,64) for x in(752,762,772)];R(740,134,748,146,255);[R(740+k*2,135,740+k*2,146,128) for k in range(5)];R(742,117,754,126,64);R(743,118,753,125,191);p.line([(745,124),(748,120),(752,124)],0);R(786,114,800,G,0);R(788,116,798,140,128);R(793,116,793,140,0)
    house(812,860,94,'flat',44);[R(x,74,x+1,90,64) for x in(822,848)];R(814,62,858,78,0);R(814,62,858,62,128);word(p,825,68,'CANDOR',255);p.poly([(852,80),(860,86),(852,92)],191);R(818,85,852,87,191)
    room(816,104,842,146,170,(829,104,1.3));R(818,132,838,134,64);R(820,135,821,145,64);R(835,135,836,145,64);R(819,108,839,117,0);word(p,822,110,'1200',255);R(846,106,857,G,12);R(848,108,855,132,100)
    # cinema
    house(866,962,34,'flat',58);R(866,34,962,37,128);[R(x,42,x+6,88,40) or R(x,42,x,88,128) for x in(888,904,920,936)];R(868,14,880,82,0);[R(868,y,868,y+1,255) or R(880,y,880,y+1,255) for y in range(16,82,4)];word(p,873,22,'CINEMA',250,1,True)
    R(862,92,966,110,0);R(864,94,964,108,255);R(866,111,962,113,64)
    room(870,116,958,148,120,(914,114,1.2));R(905,118,923,147,64);R(907,121,921,134,191);R(912,126,916,129,255);R(911,130,917,134,0);R(903,116,925,119,191);[R(x,119,x+13,139,255) or R(x+1,120,x+12,138,0) for x in(874,889,927,942)]
    p.disc(880,126,3,191);R(876,131,884,136,191);R(891,130,900,134,191);R(893,127,898,130,191);[p.disc(x,135,1,128) for x in(893,898)];p.poly([(929,136),(933,123),(937,136)],191);R(944,123,953,125,191);R(944,128,953,136,128);p.disc(948,131,2,255)
    # car park
    R(968,118,1080,119,128);[R(x,118,x,G,64) for x in range(968,1080,7)];[p.line([(x,120),(x+7,150)],64) for x in range(968,1076,14)];[R(x,120,x+1,G,128) for x in(968,1002,1036,1078)]
    R(972,84,973,G,128);R(966,72,980,86,255);R(967,73,979,85,64);word(p,970,75,'P',255,k=2);hoarding(986,46,(1000,1030,1061),117)
    room(1046,122,1066,148,190,(1056,120,1.3));R(1043,118,1069,121,64);R(1042,117,1070,118,191);R(1048,139,1064,140,0);R(1046,141,1066,148,64);[R(1048+k*4,126,1049+k*4,128,0) for k in range(5)]
    # the radio
    house(1086,1146,-6,'flat',50);win(1094,6,4,1,dx=13,w=8,h=12,on=.5,seed=21);win(1094,88,4,1,dx=13,w=8,h=12,on=.4,seed=22);p.line([(1108,-10),(1116,-104)],128);p.line([(1124,-10),(1116,-104)],128);[p.line([(1108+k*.8,-10-k*9.4),(1124-k*.8-.8,-19-k*9.4)],90) for k in range(10)]
    room(1092,32,1140,78,120,(1116,34,1.15));R(1094,62,1122,64,191);R(1096,65,1097,77,64);R(1119,65,1120,77,64);R(1113,54,1114,61,0);R(1112,51,1115,54,255);R(1096,57,1106,61,64);p.disc(1099,59,1,255);p.disc(1103,59,1,255);R(1126,46,1138,77,64);[[R(1127+k*2,47+j*8,1127+k*2,52+j*8,[255,128,191,0,255][(k+j)%5]) for k in range(5)] for j in range(4)];R(1096,36,1110,42,0)
    R(1088,108,1144,118,0);word(p,1096,110,'RADIO',255);word(p,1122,110,'88.7',250,1);R(1108,122,1124,G,12);R(1110,124,1115,148,110);R(1117,124,1122,148,110)
    # a park where the street ends
    for x,h in((1160,84),(1188,70)):
        R(x,h+30,x+3,G,64);p.line([(x+1,h+44),(x-8,h+26)],64);p.line([(x+2,h+40),(x+11,h+22)],64)
        for dx,dy,q in((0,0,13),(-10,10,9),(11,8,10),(1,14,12)):p.disc(x+1+dx,h+14+dy,q,64)
        for k in range(26):a0=k*2.4;p.dot(x+1+int(math.cos(a0)*(4+k%11)),h+14+int(math.sin(a0)*(3+k%9)),128)
    R(1166,140,1184,141,191);R(1166,134,1184,135,191);[R(x,136,x,151,64) for x in(1168,1182)];[R(x,138,x,G,128) for x in range(1150,1200,4) if not 1164<x<1186]
    # trees out there; the fourteen lamps are drawn by the game
    for x in(-88,-322,428,508,728,863,1083):p.line([(x,G),(x,118)],70);[p.line([(x,132-q*5),(x+dx,122-q*6)],70) for q,dx in((0,6),(0,-6),(1,5),(1,-5),(2,3),(2,-3))]
    # details on the walls and roofs: pipes, vents, wires, a pigeon or two
    R(12,60,13,G,105);[R(11,y,14,y+1,140) for y in(76,100,124)];R(214,84,215,G,40);[R(213,y,216,y+1,100) for y in(96,120,142)]
    R(262,58,274,65,60);R(262,58,274,58,150);[R(264+k*3,60,264+k*3,63,20) for k in range(4)];R(252,54,254,65,70);R(250,52,256,54,120)
    R(62,44,66,54,40);R(61,42,67,44,90);[p.dot(x,y,170) for x,y in((150,34),(151,34),(152,33),(158,34),(159,34),(160,33),(244,61),(245,60))]
    for (x0,y0),(x1,y1),sag in(((93,109),(226,64),26),((4,60),(16,66),5),((226,66),(306,30),12),((-20,14),(120,28),16)):
        P=[(x0+(x1-x0)*k/16,y0+(y1-y0)*k/16+sag*4*(k/16)*(1-k/16)) for k in range(17)];p.line(P,55)
    # washing between the houses that nobody took in
    p.line([(84,90),(100,90)],128);R(86,91,92,93,191);R(87,93,91,98,191);R(95,91,98,93,128);R(95,93,96,99,128);R(98,93,98,99,128)       # a shirt and trousers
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
    R(168,116,175,126,40);word(p,160,117,'',200)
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
    R(268,136,275,142,60);R(269,137,274,141,190);R(267,143,276,143,120);R(238,75,258,92,191);R(239,76,257,91,64);[p.line(q,191) for q in([(239,81),(257,81)],[(245,76),(245,91)],[(239,87),(257,86)],[(252,76),(252,91)])];[R(x,y,x+1,y+1,250,1) for x,y in((242,78),(248,84),(254,88))];R(262,94,274,95,128);R(263,96,264,104,64);R(272,96,273,104,64);R(265,86,272,93,64);R(266,87,271,92,191)
    R(208,100,212,G,44);R(300,118,304,130,150);word(p,382,100,'',0)
    # bar: bottles behind the glass, a lamp over the door, posters
    R(311,136,343,148,191);R(312,137,342,147,0);R(312,137,342,142,128);[R(x,137,x+3,140,0) or R(x-1,141,x+4,147,0) for x in(315,323,335)];R(329,141,330,146,255);R(328,139,331,140,191);R(312,146,342,147,64);R(354,98,360,100,230);R(367,108,377,122,191);p.disc(372,112,2,0);R(369,115,375,117,0);R(369,119,375,120,64);R(380,107,392,121,255);R(383,111,389,117,0);p.poly([(383,111),(383,108),(385,111)],0);p.poly([(389,111),(389,108),(387,111)],0);R(384,113,384,113,255);R(388,113,388,113,255);R(382,119,390,119,128)
    R(368,126,378,140,128);R(370,129,376,130,255);R(370,132,376,133,255);R(370,135,374,136,255);R(381,125,391,139,191);p.line([(386,127),(386,134)],0);p.disc(384,135,1,0);p.line([(386,127),(389,129)],0)
    a,cv,zo=p.arrays();a/=255;yy,xx=np.mgrid[0:SH,0:SW];X,Y=xx-OX,yy-OY
    for x0,y0,x1,y1,(lx,ly,q),wall in rooms:
        m=(X>=x0)&(X<=x1)&(Y>=y0)&(Y<=y1);r=np.hypot(X-lx,Y-ly);f=np.clip(q*1.25-r/70*(q>0),.18 if q else .16,1.2);thing=m&(np.abs(a*255-wall)>1.5);soft=m&~thing
        a[soft]*=f[soft];b=a[thing]*np.clip(f[thing],.55 if q>.4 else .2,1.05);a[thing]=np.clip(np.round(b*4+.12),0,4)/4
    m=(Y>81)&(Y<100)&(X>=106)&(X<=176)&(np.abs(X-137.5)<6+(Y-81)*1.6);a[m]=np.clip(a[m]*1.25+.05,0,1)
    # wet ground
    ref=a[GR-27:GR][::-1];rz=zo[GR-27:GR][::-1]
    for k in range(27):
        sh=int(1.5*math.sin(k*1.7));a[GR+1+k]=np.maximum(.03,np.roll(ref[k],sh)*(.62-.018*k));zo[GR+1+k]=np.roll(rz[k],sh)
    a[GR]=.34;zo[GR]=0;cv[GR:]=255
    q=Pen();q.im=[Image.fromarray((np.clip(a,0,1)*255).astype('uint8')),Image.fromarray(cv.astype('uint8')),Image.fromarray(zo.astype('uint8'))];q.d=[ImageDraw.Draw(i) for i in q.im];R=q.R
    # things standing on the pavement
    for x in(-20,222):R(x,138,x+8,151,70);R(x-1,136,x+9,138,130);[R(x+k,140,x+k,150,40) for k in(2,5)]                  # bins
    [R(x,138,x+8,151,64) or R(x-1,136,x+9,138,128) for x in(-590,-400,848,1072)];p.disc(-422,147,4,191);p.disc(-422,147,3,0);p.disc(-411,147,4,191);p.disc(-411,147,3,0);p.line([(-422,147),(-418,141),(-412,141),(-411,147)],191);p.line([(-418,141),(-416,147),(-412,141)],191);R(-420,139,-416,140,255);p.line([(-412,141),(-413,137),(-410,137)],191)
    R(-52,135,-44,151,110);R(-52,133,-44,135,170);R(-50,138,-46,139,20);R(-51,151,-50,153,60);R(-46,151,-45,153,60)       # letter box
    for x in(84,180,236,276):R(x,140,x,152,90);R(x-1,134,x+1,139,160);R(x,135,x,136,30)                                  # parking meters
    R(368,136,376,151,60);R(369,138,375,144,200);R(369,146,375,147,130)                                                  # newspapers
    R(284,100,284,152,60);R(281,92,287,106,40);R(283,94,285,95,150,1);R(283,98,285,99,60);R(283,102,285,103,60)
    for x in range(-796,1200,46):q.line([(x,154),(x-5,166)],70)
    for x in range(-790,1190,58):R(x,171,x+22,171,120)
    R(150,164,164,165,70);R(152,163,162,163,40);R(-40,160,-30,160,150);R(110,168,128,168,90)
    # agency sign, phone box, hydrant, wires
    R(214,60,214,61,120);R(213,62,226,78,170,1);R(216,68,223,75,250,1);[R(x,66,x+1,67,250,1) for x in(216,219,222)];R(219,72,220,75,90,1)
    R(285,114,300,152,64);R(284,112,301,117,128);word(p,285,112,'TEL',255);R(287,119,298,150,191);R(287,134,298,134,64);R(292,119,292,150,64);R(294,123,297,130,0);R(295,124,296,125,255);R(294,131,294,137,0);R(287,143,298,150,128)
    R(6,145,10,152,170,1);R(5,147,11,148,170,1)
    v,cv,zo=q.arrays();o=np.zeros((SH,SW,4),np.uint8);o[...,:3]=ink(v/255,zo.astype(int));o[...,3]=(cv>0)*255;write(p,o);return Image.fromarray(o)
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
    v,cv,zo=q.arrays();o=np.zeros((SH,SW,4),np.uint8);o[...,:3]=ink(v/255,zo.astype(int));o[...,3]=(cv>0)*255;return Image.fromarray(o).crop((812,272,902,296))
W1,H1=86,32
def boards():
    """One picture under another, left by lamplight, right by day. The first eight take turns, the others only come up when the city has a reason."""
    names="sureguard coffee ironhold cinema penny radio free taxi tolet glass door libra list snow peace books".split();o=Image.new('RGB',(W1*2,H1*len(names)))
    for n,name in enumerate(names):
        p=Pen();X,Y=-OX,-OY;R=lambda a,b,c,d,v,z=0:p.R(a+X,b+Y,c+X,d+Y,v,z);D=lambda a,b,q,v,z=0:p.disc(a+X,b+Y,q,v,z);L=lambda q,v,z=0:p.line([(a+X,b+Y) for a,b in q],v,z);P=lambda q,v,z=0:p.poly([(a+X,b+Y) for a,b in q],v,z);T=lambda x,y,w,c=0,z=0,k=1:word(p,x+X,y+Y,w,c,z,False,k)
        dark=name in("cinema","radio","list","glass");R(0,0,85,31,0 if dark else 255)
        if name=="sureguard":P([(6,17),(8,10),(13,6),(18,5),(23,6),(28,10),(30,17)],150,2);[L([(x,17),(18,6)],60,2) for x in(12,18,24)];L([(18,17),(18,25)],0);L([(18,25),(21,26),(22,24)],0);T(38,9,"SUREGUARD");T(38,18,"RAIN",128);T(58,18,"OR",128);T(38,25,"SHINE",128)
        if name=="coffee":P([(10,12),(30,12),(27,26),(13,26)],0);R(8,27,32,28,128);L([(30,14),(35,15),(34,20),(28,21)],0);[L([(x,10),(x+1,8),(x,6),(x+1,4)],128) for x in(15,20,25)];T(41,6,"HOT",0,0,2);T(41,20,"COFFEE",128)
        if name=="ironhold":R(8,6,26,26,170,1);[R(x,3,x+3,6,170,1) for x in(8,15,23)];R(15,17,19,26,255);R(11,10,13,13,255);R(21,10,23,13,255);T(36,8,"IRONHOLD",170,1);T(36,18,"SLEEP",0);T(60,18,"WELL",0)
        if name=="cinema":D(17,15,11,255);D(21,13,10,0);[p.dot(a+X,b+Y,255) for a,b in((34,5),(6,4),(39,24),(80,6),(74,27))];R(3,24,34,27,64);T(42,7,"NIGHT",255);T(42,15,"BUS",255);T(42,23,"TONIGHT",250,1)
        if name=="penny":R(9,13,25,27,0);D(17,11,6,0);D(17,11,4,255);R(10,14,24,26,64);R(16,18,18,22,255);T(33,6,"40",0,0,2);T(52,11,"A",128);T(58,11,"MONTH",128);T(33,21,"PENNYWATCH",0)
        if name=="radio":D(16,16,10,191);D(16,16,8,0);D(16,16,3,250,1);[L([(26+k*4,16-k*4),(28+k*4,16),(26+k*4,16+k*4)],191) for k in(1,2)];T(46,6,"88.7",255,0,2);T(46,21,"ALL",191);T(62,21,"NIGHT",191)
        if name=="free":R(0,0,85,31,191);[R(x,0,x+q,31,128) for x,q in((13,3),(47,8),(70,2))];P([(0,0),(22,0),(9,12),(0,16)],128);P([(85,31),(60,31),(72,20),(85,17)],64);T(24,8,"YOUR",0);T(44,8,"AD",0);T(24,17,"HERE",0)
        if name=="taxi":R(6,15,38,23,0);R(13,9,30,15,0);R(15,10,21,14,255);R(23,10,28,14,255);R(18,5,26,8,64);[R(x,17,x+1,18,255) for x in range(8,37,4)];[D(x,24,3,64) or D(x,24,1,255) for x in(13,31)];T(46,8,"TAXI",0,0,2) if False else T(46,7,"HOME",0);T(46,15,"BEFORE",0);T(46,23,"DAWN",128)
        if name=="tolet":R(8,9,30,27,0);P([(5,10),(19,2),(33,10)],0);R(16,17,22,27,255);R(10,13,14,17,128);T(40,6,"TO",0,0,2);T(58,6,"LET",0,0,2);T(40,21,"WORKSHOP",128)
        if name=="glass":R(6,4,32,28,191);R(8,6,30,26,64);[L([(19,16),q],255) for q in((8,8),(22,6),(30,12),(28,26),(14,26),(8,20))];T(40,7,"GLASS",255);T(40,15,"WHILE",191);T(40,23,"YOU WAIT",191)
        if name=="door":R(10,3,27,29,0);R(12,5,25,28,128);R(14,7,23,14,191);R(14,17,23,26,191);R(23,15,24,16,0);T(38,6,"NEW",0,0,2);T(38,20,"DOORS",128)
        if name=="libra":L([(18,5),(18,27)],0);L([(7,8),(29,8)],0);[L([(x,8),(x-4,17)],0) or L([(x,8),(x+4,17)],0) or R(x-5,17,x+5,18,0) for x in(8,28)];R(12,27,24,28,0);T(40,6,"LIBRA",0,0,2);T(40,21,"SETTLED",128)
        if name=="list":D(18,11,6,191);P([(6,29),(9,20),(27,20),(30,29)],191);R(15,18,21,21,191);T(40,7,"DO YOU",255);T(40,15,"KNOW",255);T(40,23,"THIS MAN",250,1)
        if name=="snow":[L([(18,16),(18+int(11*math.cos(q)),16+int(11*math.sin(q)))],0) or D(18+int(11*math.cos(q)),16+int(11*math.sin(q)),1,128) for q in[k*math.pi/3 for k in range(6)]];T(38,9,"WARM",0);T(56,9,"COATS",0);T(38,18,"THIRD",128);T(60,18,"STREET",128)
        if name=="peace":R(6,4,28,28,170,1);[R(x,4,x+4,9,255) for x in(11,19)];R(13,17,21,28,255);D(17,22,2,0);T(34,6,"PEACE",0,0,2);T(36,21,"200",170,1);T(52,21,"A",0);T(58,21,"MONTH",0)
        if name=="books":[R(5+k*6,4+(k*5)%7,9+k*6,27,[0,128,64,191,0][k%5]) for k in range(5)];R(4,28,36,29,0);T(40,5,"NOTHING",0);T(40,13,"IS EVER",128);T(40,21,"CLOSED",170,1)
        v,cv,zo=p.arrays();v=v[:H1,:W1].astype(float);zo=zo[:H1,:W1].astype(int);quiet=np.zeros((H1,W1),bool)
        for x,y,k,c,z in p.words:x-=X;y-=Y;quiet[max(0,y-1):y+k+1,max(0,x-1):x+k+1]=True
        for day in(False,True):o.paste(Image.fromarray(pasted(v,zo,quiet,p.words,X,Y,dark,n,day)),(day*W1,n*H1))
    return o
def pasted(v,zo,quiet,words,X,Y,dark,n,day):
    """Print on old paper: sheets with seams, damp from the top, soot at the edges, light only where the lamps reach. Around letters the paper stays plain."""
    rr=random.Random(40+n);yy,xx=np.mgrid[0:H1,0:W1];lamp=sum(np.exp(-((xx-c)/13)**2-((yy+3)/17)**2) for c in(18,45,72))
    f=np.full((H1,W1),186.) if day else 134+104*lamp-yy*.7
    f-=26*np.clip(1-np.minimum(np.minimum(xx,W1-1-xx),H1-1-yy)/5,0,1)                          # soot
    for _ in range(5):c,w,l=rr.randint(2,83),rr.randint(1,3),rr.randint(6,24);f[:l,c:c+w]-=26   # damp
    for _ in range(4):cx,cy,q=rr.randint(0,85),rr.randint(0,31),rr.randint(4,9);f-=22*(((xx-cx)/1.6)**2+(yy-cy)**2<q*q)
    near=np.array(Image.fromarray((quiet*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(3)))/255
    f+=(191-f)*np.clip(near*1.25,0,1);flat=np.where(quiet,191.,np.clip(f,60,222))
    if dark:a=np.where(quiet|(v<9),0 if day else np.where(quiet,0,26*lamp),v*f/215)
    else:a=np.where(v>=250,flat,v*np.clip(f,90,200)/200)
    for c in(28,57):a[near[:,c]<.5,c]*=.72                                                      # the sheets
    a[15][near[15]<.5]*=.8
    if n%3!=2:                                                                                 # one corner has let go
        k=rr.randint(4,7);m=xx+(H1-1-yy)<k if n%2 else (W1-1-xx)+(H1-1-yy)<k;a[m]=30;zo=np.where(m,0,zo);e=(xx+(H1-1-yy)==k) if n%2 else ((W1-1-xx)+(H1-1-yy)==k);a[e]=110
    a=ink(np.clip(a,0,255)/255,zo)
    for x,y,k,c,z in words:
        x-=X;y-=Y;a[max(0,y):y+k,max(0,x):x+k]=RAMPS[z][(3 if c>2 else 2) if dark and not z else c if z else 0 if c<2 else 1]
    return a
def seal():
    n=30;yy,xx=np.mgrid[0:n,0:n];cx=14.5;a=np.arctan2(yy-cx,xx-cx);r=np.hypot(xx-cx,yy-cx);R0=12.6+.9*np.sin(a*5+1)+.6*np.sin(a*3)
    o=np.zeros((n,n,4),np.uint8);o[r<R0]=(168,18,36,255);o[(r<R0)&(r>R0-1.4)&((xx+yy)<28)]=(226,70,84,255);o[(r<R0)&(r>R0-1.5)&((xx+yy)>32)]=(98,8,22,255);o[np.abs(r-9)<.5]=(110,10,26,255)
    for x0,y0,x1,y1 in((13,9,16,20),(11,9,18,9),(11,20,18,20)):o[y0:y1+1,x0:x1+1]=(246,214,200,255)
    return Image.fromarray(o)
