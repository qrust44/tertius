"""The street in section, the desk from above, the wordmark and the seal."""
import numpy as np, math, random
from PIL import Image, ImageDraw
from lib import cap,smin,ink
SW,SH,OX,OY,GR=480,240,80,60,212   # street picture, offset of the houses in it, ground line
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
    yy,xx=np.mgrid[0:SH,0:SW];random.seed(23)
    v=np.clip((.20 if day else .03)+(.45 if day else .34)*(yy/GR)**1.6,0,1);im=Image.fromarray((v*255).astype('uint8'));d=ImageDraw.Draw(im);z=Image.new('L',(SW,SH),0);dz=ImageDraw.Draw(z)
    for depth,(lo,hi,shade) in enumerate(((95,178,52 if not day else 105),(62,132,18 if not day else 62))):
        x=-4
        while x<SW:
            w=random.randint(14,32);h=random.randint(lo,hi);t=GR-h;d.rectangle([x,t,x+w,GR],fill=shade)
            k=random.random()
            if k<.3 and w>18:d.rectangle([x+4,t-8,x+w-4,t],fill=shade);d.rectangle([x+8,t-14,x+w-8,t-8],fill=shade)
            elif k<.5:d.line([x+w//2,t-22,x+w//2,t],fill=shade)
            elif k<.7 and depth:
                m=x+w//2;d.rectangle([m-6,t-15,m+6,t-5],fill=shade);d.polygon([(m-7,t-15),(m,t-21),(m+7,t-15)],fill=shade)
                for q in(-5,0,5):d.line([m+q,t-5,m+q,t],fill=shade)
            for wx in range(x+2,x+w-1,3):
                for wy in range(t+4,GR,5):
                    if random.random()<(.05 if day else .17):
                        b=random.random()<.4;d.rectangle([wx,wy,wx,wy+1],fill=random.choice([110,150,200]));dz.rectangle([wx,wy,wx,wy+1],fill=2*(b and random.random()<.2))
            x+=w+random.randint(-2,4)
    # elevated railway
    d.rectangle([0,100,SW,103],fill=0);d.line([0,100,SW,100],fill=120)
    for x in range(6,SW,38):d.rectangle([x,103,x+3,GR],fill=0);d.line([x+3,104,x+14,103],fill=0)
    for x in range(0,SW,5):d.line([x,103,x+5,107],fill=0)
    return Image.fromarray(ink(np.array(im)/255.,np.array(z)))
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
    R(-80,126,-12,G,26);R(-76,130,-50,148,170);R(-44,128,-30,G,10);R(-42,130,-32,150,90)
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
    # workshop
    R(24,132,52,134,60);R(26,135,28,147,60);R(48,135,50,147,60);R(30,129,46,131,230)
    for i in range(5):R(64+i*3,112+i%2*4,65+i*3,147,[200,90,220,110,190][i])
    p.line([(25,116),(33,122)],230);R(38,114,39,122,60);R(36,114,41,116,60)
    # Theo's flat: bed, television, poster
    R(24,92,44,98,170);R(24,88,26,98,60);R(24,90,31,92,240);R(58,91,76,93,60);R(60,94,61,99,60);R(73,94,74,99,60);R(61,80,73,90,14);R(63,82,70,88,120);R(46,68,54,80,60);R(47,69,53,75,150)
    # cafe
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
    for i in range(11):R(184+i*2,146-i*4,206,148-i*4,60);p.line([(184+i*2,145-i*4),(186+i*2,145-i*4)],210)
    R(184,100,197,101,40)
    for x in(238,246,254):R(x,120,x+4,134,40);R(x+1,121,x+3,124,190,1)
    R(236,140,258,147,60);p.line([(236,140),(258,140)],220);R(240,98,258,104,60);R(262,84,274,104,60)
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
    # street lamp, agency sign, phone box, hydrant, wires
    R(92,112,92,152,70);R(89,110,95,111,70);R(90,112,94,113,250)
    R(214,60,214,61,120);R(213,62,226,78,170,1);R(216,68,223,75,250,1);[R(x,66,x+1,67,250,1) for x in(216,219,222)];R(219,72,220,75,90,1)
    R(288,124,299,152,40);R(290,127,297,148,190);R(293,132,295,139,20);R(288,121,299,124,60)
    R(6,145,10,152,170,1);R(5,147,11,148,170,1)
    def car(x,y,c,fl,z):
        m=lambda k:x+(k if fl>0 else 42-k)
        q.poly([(m(0),y-5),(m(0),y-11),(m(9),y-12),(m(13),y-19),(m(29),y-19),(m(33),y-12),(m(41),y-10),(m(42),y-4)],c,z)
        q.poly([(m(12),y-12),(m(15),y-17),(m(20),y-17),(m(20),y-12)],8);q.poly([(m(22),y-12),(m(22),y-17),(m(27),y-17),(m(30),y-12)],8)
        q.line([(m(13),y-19),(m(29),y-19)],min(255,c+90),z);q.line([(m(1),y-8),(m(41),y-8)],max(0,c-50),z);a,b=sorted((m(0),m(1)));R(a,y-10,b,y-8,220,1)
        for k in(9,32):q.disc(m(k),y-4,4,5);q.disc(m(k),y-4,1,110)
    car(16,170,95,1,0);car(56,173,190,-1,0)
    v,cv,zo=q.arrays();o=np.zeros((SH,SW,4),np.uint8);o[...,:3]=ink(v/255,zo.astype(int));o[...,3]=(cv>0)*255;return Image.fromarray(o)
def rot(p,a):
    c,s=math.cos(a),math.sin(a);return(p[0]*c-p[1]*s,p[0]*s+p[1]*c)
def hands(tap=0.):
    # top-down desk, ray-marched; x right, y down (towards us), z up
    W,H=320,180;yy,xx=np.mgrid[0:H,0:W];sc=40.
    def hand(cx,cy,ang,side,curl,spread,gap=0):
        # fingers point along +y (towards the viewer); returns capsules
        out=[];T=lambda x,y,z:(cx+rot((x*side,y),ang)[0],cy+rot((x*side,y),ang)[1],z)
        for i,(fx,l) in enumerate(((-.33,.50),(-.11,.62),(.11,.58),(.32,.42))):
            a=(i-1.5)*spread;b=(fx,.38,.17);k1=l*.55;m=(fx+math.sin(a)*k1,.38+k1*(1-curl*.3),.20+.05*curl);l2=l*.55*(1-curl*1.35)
            e=(m[0]+math.sin(a)*l2,m[1]+l2,.09)
            out+=[(T(*b),T(*m),.115,.10),(T(*m),T(*e),.10,.078)]
        out+=[(T(-.36,-.12,.17),T(-.62,.20,.16),.13,.10),(T(-.62,.20,.16),T(-.60+gap,.50,.12),.10,.08)]
        out+=[(T(-.20,-.15,.16),T(-.24,.33,.17),.19,.17),(T(.18,-.15,.16),T(.22,.33,.17),.19,.16),(T(0,-.5,.17),T(0,0,.17),.19,.24)]
        out+=[(T(-.05,-.2,.17),T(0,.36,.17),.22,.21)];sl=(T(0,-2.6,.22),T(0,-.62,.22),.40,.33);return out,sl
    HS=[hand(1.95,1.05,-.22+.03*tap,1,.10+.10*tap,.16),hand(3.35,.92,.10,-1,.35,.05),hand(5.15,.92,-.06,1,.92-.18*tap,.0,gap=.25-.10*tap),hand(6.45,1.05,.28,-1,.80,.02,gap=.1)]
    def D(p):
        h=np.full(p.shape[:-1],9.);sl=np.full(p.shape[:-1],9.)
        for caps,s in HS:
            k=np.full(p.shape[:-1],9.)
            for a,b,r1,r2 in caps:k=smin(k,cap(p,a,b,r1,r2),.045)
            h=np.minimum(h,k);sl=np.minimum(sl,cap(p,*s)+.014*np.sin(p[...,1]*13+p[...,0]*3))
        return h,sl
    LP=np.array([4.1,2.6,2.6])
    px=(xx+.5)/sc;py=(yy+.5)/sc;t=np.zeros((H,W));ro=np.stack([px,py,np.full_like(px,2.)],-1)
    F=lambda p:np.minimum(np.minimum(*D(p)),p[...,2])
    for _ in range(60):t+=np.clip(F(ro-np.array([0,0,1.])*t[...,None]),-1,.5)*.85
    p=ro-np.array([0,0,1.])*t[...,None];h,sl=D(p);m=np.argmin(np.stack([p[...,2],h,sl]),0);e=.01
    n=np.stack([F(p+np.array(q)*e)-F(p-np.array(q)*e) for q in((1,0,0),(0,1,0),(0,0,1))],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
    l=LP-p;dl=np.linalg.norm(l,axis=-1);l/=dl[...,None];dif=np.clip((n*l).sum(-1),0,1)
    s=np.ones((H,W));tt=np.full((H,W),.05)
    for _ in range(34):
        q=np.minimum(*D(p+l*tt[...,None]));s=np.minimum(s,np.clip(11*q/tt,0,1));tt+=np.clip(q,.025,.15)
    # albedo: desk wood
    al=np.full((H,W),.36)+.05*np.sin(px*2.1+1.2*np.sin(py*1.3))*np.sin(px*23+3*np.sin(py*2.2));al[(yy%47)==20]=.12
    al=np.choose(m,[al,.95,.42]);skin2=(m==1)&(px>4.2);al[skin2]=.90
    al[(m==2)&(px>4.2)]=.62
    v=al*(dif*s*1.75/(1+.16*dl**2)+.055)
    # cuffs + ring + watch
    for (x,y,a) in((1.95,1.05,-.22),(3.35,.92,.10)):
        rx=(px-x)*math.cos(-a)-(py-y)*math.sin(-a);ry=(px-x)*math.sin(-a)+(py-y)*math.cos(-a);k=(m==2)&(ry>-.52);v[k]=np.clip(v[k]*2.6+.05,0,1)
    zone=np.zeros((H,W),int);v[m==0]*=1.25
    return Image.fromarray(ink(np.clip(v*1.5,0,1.)**.85,zone))
def seal():
    n=30;yy,xx=np.mgrid[0:n,0:n];cx=14.5;a=np.arctan2(yy-cx,xx-cx);r=np.hypot(xx-cx,yy-cx);R0=12.6+.9*np.sin(a*5+1)+.6*np.sin(a*3)
    o=np.zeros((n,n,4),np.uint8);o[r<R0]=(168,18,36,255);o[(r<R0)&(r>R0-1.4)&((xx+yy)<28)]=(226,70,84,255);o[(r<R0)&(r>R0-1.5)&((xx+yy)>32)]=(98,8,22,255);o[np.abs(r-9)<.5]=(110,10,26,255)
    for x0,y0,x1,y1 in((13,9,16,20),(11,9,18,9),(11,20,18,20)):o[y0:y1+1,x0:x1+1]=(246,214,200,255)
    return Image.fromarray(o)
