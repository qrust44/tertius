"""The street in section, the desk from above, the wordmark and the seal."""
import numpy as np, math, random
from PIL import Image, ImageDraw
from lib import cap,smin,hx,PA,dither
def street(pal=PA,theo="lit",cafe="lit"):
    W,H=320,180;yy,xx=np.mgrid[0:H,0:W]
    im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im);random.seed(11)
    lit=np.zeros((H,W));R=lambda x0,y0,x1,y1,c:d.rectangle([x0,y0,x1,y1],fill=c)
    # sky + far city
    sky=np.clip(4+120*(yy/150.)**1.5,0,125);im.paste(Image.fromarray(sky.astype('uint8')));
    x=0
    while x<W:
        w=random.randint(9,20);h=random.randint(40,92);R(x,150-h,x+w,150,0)
        for wx in range(x+2,x+w-1,4):
            for wy in range(150-h+4,146,6):
                if random.random()<.13:R(wx,wy,wx+1,wy+1,random.choice([90,120,170]))
        x+=w+random.randint(0,3)
    G=152
    # houses: silhouettes
    def house(x0,x1,top,roof):
        if roof=='gable':d.polygon([(x0-4,top),((x0+x1)//2,top-20),(x1+4,top)],fill=0);d.line([(x0-4,top),((x0+x1)//2,top-20)],fill=128)
        elif roof=='mans':d.polygon([(x0-5,top),(x0+12,top-17),(x1-12,top-17),(x1+5,top)],fill=0);d.line([(x0-5,top),(x0+12,top-17),(x1-12,top-17)],fill=128)
        else:
            R(x0-2,top-3,x1+2,top,0)
            for i in range(x0-2,x1,8):R(i,top-8,i+4,top-3,0)
            d.line([x0-2,top-3,x1+2,top-3],fill=128)
        R(x0,top,x1,G,64)
        for y in range(top+2,G,4):
            for x in range(x0+((y//4)%2)*4,x1,8):d.point([x,y],fill=0)
    house(14,84,58,'gable');house(100,212,52,'mans');house(228,284,66,'flat')
    R(118,24,126,42,0);R(190,26,197,44,0);d.line([118,24,126,24],fill=128)
    rooms=[]
    def room(x0,y0,x1,y1,wall,light):
        R(x0-1,y0-1,x1+1,y1+1,4);R(x0,y0,x1,y1,wall);R(x0,y1-1,x1,y1,70)
        rooms.append((x0,y0,x1,y1,light))
    # A: Rufus workshop / Dario's flat ; B: cafe / office ; C: guards / Theo
    room(20,106,78,148,140,(49,110,1.0));room(20,62,78,100,120,(36,74,.95 if theo!='dark' else 0))
    room(106,106,176,148,165,(141,110,1.1 if cafe=='lit' else .22));room(106,58,176,100,150,(136,74,1.35));room(184,58,206,148,95,(195,74,1.0))
    room(234,112,278,148,120,(256,116,.9));room(234,72,278,106,130,(256,76,.35))
    def man(x,G,coat,hair,skin=215,f=1,sit=0,leg=18):
        h=sit
        R(x+2,G-20+h,x+5,G-16+h,skin);R(x+1,G-22+h,x+6,G-19+h,hair)
        d.point([x+(5 if f>0 else 2),G-18+h],fill=5);R(x+(1 if f>0 else 5),G-19+h,x+(2 if f>0 else 6),G-16+h,hair)
        R(x+1,G-15+h,x+6,G-7,coat);R(x,G-14+h,x,G-8+h,coat);R(x+7,G-14+h,x+7,G-8+h,coat)
        R(x+1,G-6,x+3,G,leg);R(x+5,G-6,x+6,G,leg)
    # workshop
    R(24,132,52,134,60);R(26,135,28,147,60);R(48,135,50,147,60);R(30,129,46,131,230)
    for i in range(5):R(64+i*3,112+i%2*4,65+i*3,147,[200,90,220,110,190][i])
    d.line([25,116,33,122],fill=230);R(38,114,39,122,60);R(36,114,41,116,60);man(52,147,90,235,f=-1)
    # Dario: bed, empty TV shelf, missing tv outline
    R(24,92,44,98,190);R(24,88,26,98,60);R(24,90,31,92,240);R(58,90,76,92,60);R(60,93,61,98,60);R(73,93,74,98,60)
    for i in range(60,75,3):d.point([i,78],fill=60);d.point([i,89],fill=60)
    for i in range(79,89,3):d.point([60,i],fill=60);d.point([74,i],fill=60)
    man(46,99,60,20,215,f=1)
    # cafe
    for x in range(106,176,8):R(x,106,x+3,110,240);R(x+4,106,x+7,110,60)
    R(110,132,136,147,60);R(108,130,138,132,240);R(113,122,121,129,30);R(115,124,119,125,240)
    man(126,146,230,20,f=1) if cafe=='lit' else None;R(110,132,136,147,60);R(108,130,138,132,240)
    for t in(148,164):R(t,135,t+9,136,20);R(t+4,137,t+5,147,20);R(t+3,133,t+4,134,240)
    man(157,147,60,60,f=-1,sit=3) if cafe=='lit' else None
    # office
    R(108,62,122,84,60)
    for sy in(68,75,82):
        x=109
        while x<121:
            w=random.randint(1,2);R(x,sy-4,x+w-1,sy,random.choice([30,120,190,220]));x+=w
        d.line([108,sy+1,122,sy+1],fill=15)
    R(152,62,170,78,20);R(153,63,160,77,70);R(162,63,169,77,70)
    R(128,89,152,91,40);R(130,92,131,99,40);R(149,92,150,99,40);R(134,87,141,88,255);R(144,87,147,88,255)
    R(137,81,138,88,15);d.polygon([(132,81),(143,81),(140,75),(135,75)],fill=15);d.line([132,81,143,81],fill=255)
    R(118,80,120,99,60);man(119,99,40,20,f=1,sit=3);man(154,99,225,20,120,f=-1);man(164,99,80,150,f=-1)
    # stairs
    for i in range(11):R(184+i*2,146-i*4,206,148-i*4,60);d.line([184+i*2,145-i*4,186+i*2,145-i*4],fill=210)
    R(184,100,197,101,40);man(186,99,150,40,f=-1);man(198,118,60,200,f=-1)
    # bastion guards
    for x in(238,246,254):R(x,120,x+4,134,40);R(x+1,121,x+3,124,200)
    man(262,147,20,20,f=-1);man(270,147,20,60,f=-1);R(236,140,258,147,40);d.line([236,140,258,140],fill=220)
    # Theo dark flat
    R(240,98,258,104,60);R(262,84,274,104,60)
    a=np.array(im).astype(float)/255
    # night: dim rooms by light distance
    L=np.ones((H,W))*1.0
    for x0,y0,x1,y1,(lx,ly,p) in rooms:
        m=(xx>=x0)&(xx<=x1)&(yy>=y0)&(yy<=y1);r=np.hypot(xx-lx,(yy-ly)*1.0)
        L[m]=np.clip(p*1.25-r[m]/62*(p>.0),.10 if p else .16,1.2)
    a*=L
    # cone in office
    m=(yy>81)&(yy<100)&(xx>=106)&(xx<=176)&(np.abs(xx-137.5)<6+(yy-81)*1.6);a[m]=np.clip(a[m]*1.25+.05,0,1)
    im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'));d=ImageDraw.Draw(im)
    # ground, wet, reflections
    a=np.array(im).astype(float)/255;ref=a[152-27:152][::-1]
    a[152:]=.0;rr=np.zeros((28,W))
    for k in range(27):
        sh=int(1.5*math.sin(k*1.7));rr[k]=np.roll(ref[k],sh)*(.55-.017*k)
    a[153:180]=np.maximum(.03,rr[:27]);a[152]=.34
    im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'));d=ImageDraw.Draw(im);R=lambda x0,y0,x1,y1,c:d.rectangle([x0,y0,x1,y1],fill=c)
    # street lamp, sign, Silas outside under lamp w/out house, hut at the edge
    R(92,112,92,152,70);R(89,110,95,111,70);R(90,112,94,113,250);R(304,108,304,152,190);R(298,107,304,108,190);R(298,109,301,110,255);man(293,152,128,60,190,f=-1);R(291,131,301,131,0);R(293,128,299,131,0)
    R(214,60,214,61,120);R(214,62,223,73,20);d.line([216,64,221,64],fill=230);d.line([218,64,218,71],fill=230);d.point([216,66],fill=230);d.point([221,66],fill=230)
    # cars crashed
    def car(x,y,c,fl):
        w=40;m=lambda q:x+(q if fl>0 else w-q)
        d.polygon([(m(0),y-5),(m(1),y-10),(m(9),y-12),(m(14),y-18),(m(28),y-18),(m(33),y-11),(m(39),y-9),(m(40),y-4)],fill=c)
        d.polygon([(m(12),y-12),(m(15),y-16),(m(20),y-16),(m(20),y-12)],fill=8);d.polygon([(m(22),y-12),(m(22),y-16),(m(27),y-16),(m(30),y-12)],fill=8)
        d.line([m(14),y-18,m(28),y-18],fill=min(255,c+90))
        for q in(9,31):d.ellipse([m(q)-4,y-8,m(q)+4,y],fill=5);d.ellipse([m(q)-1,y-5,m(q)+1,y-3],fill=110)
    car(16,170,64,1);car(55,173,170,-1)
    if theo=='guards':
        for gx in(72,80):man(gx,152,128,0,190,f=1);R(gx+2,131,gx+5,132,0)
    for _ in range(170):
        x=random.randint(0,W-1);y=random.randint(0,H-8);l=random.randint(3,6)
        if any(x0-1<=x<=x1+3 and y0-6<=y<=y1 for x0,y0,x1,y1,_ in rooms):continue
        d.line([x,y,x-l//3,y+l],fill=random.choice([70,95,120]))
    o=dither(np.array(im)/255.,pal)
    # the third: pixel wordmark
    im=Image.fromarray(o);return im
def wordmark(col,red,s=1):
    # didone-ish pixel caps, height 17; the I rises above the others
    h=22;im=Image.new('RGBA',(118,h),(0,0,0,0));d=ImageDraw.Draw(im);R=lambda x0,y0,x1,y1,c=col:d.rectangle([x0,y0,x1,y1],fill=c)
    y0,y1=5,21;x=0
    def T(x):R(x,y0,x+13,y0);R(x,y0,x,y0+4);R(x+13,y0,x+13,y0+4);R(x+5,y0,x+8,y1);R(x+3,y1,x+10,y1);return x+16
    def E(x):R(x,y0,x+11,y0);R(x+2,y0,x+5,y1);R(x,y1,x+11,y1);R(x+11,y0,x+11,y0+3);R(x+11,y1-4,x+11,y1);R(x+5,13,x+9,13);R(x+9,11,x+9,15);return x+15
    def Rr(x):R(x,y0,x+10,y0);R(x+2,y0,x+5,y1);R(x,y1,x+7,y1);R(x+9,y0+1,x+12,y0+6);R(x+5,13,x+10,13);R(x+8,14,x+10,16);R(x+9,16,x+12,y1);R(x+12,y1,x+14,y1);return x+17
    def I(x):R(x+2,0,x+5,y1,red);R(x,0,x+7,0,red);R(x,y1,x+7,y1,red);return x+11
    def U(x):R(x,y0,x+7,y0);R(x+2,y0,x+5,y1-2);R(x+3,y1-1,x+6,y1-1);R(x+5,y1,x+10,y1);R(x+11,y0,x+11,y1-1);R(x+9,y0,x+13,y0);return x+17
    def S(x):R(x+2,y0,x+9,y0);R(x+10,y0,x+10,y0+4);R(x,y0+1,x+3,y0+5);R(x+2,y0+6,x+6,y0+8);R(x+5,y0+8,x+9,y0+10);R(x+8,y0+10,x+11,y1-1);R(x+2,y1,x+9,y1);R(x,y1-4,x,y1);return x+14
    for f in(T,E,Rr,T,I,U,S):x=f(x)
    return im.crop((0,0,x-2,h))
def rot(p,a):
    c,s=math.cos(a),math.sin(a);return(p[0]*c-p[1]*s,p[0]*s+p[1]*c)
def hands(pal=PA):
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
    HS=[hand(1.95,1.05,-.22,1,.10,.16),hand(3.35,.92,.10,-1,.35,.05),hand(5.15,.92,-.06,1,.92,.0,gap=.25),hand(6.45,1.05,.28,-1,.80,.02,gap=.1)]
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
    im=Image.fromarray(dither(np.clip(v*1.5,0,1.)**.85,pal));return im
def seal():
    n=30;yy,xx=np.mgrid[0:n,0:n];cx=14.5;a=np.arctan2(yy-cx,xx-cx);r=np.hypot(xx-cx,yy-cx);R0=12.6+.9*np.sin(a*5+1)+.6*np.sin(a*3)
    o=np.zeros((n,n,4),np.uint8);o[r<R0]=(168,18,36,255);o[(r<R0)&(r>R0-1.4)&((xx+yy)<28)]=(226,70,84,255);o[(r<R0)&(r>R0-1.5)&((xx+yy)>32)]=(98,8,22,255);o[np.abs(r-9)<.5]=(110,10,26,255)
    for x0,y0,x1,y1 in((13,9,16,20),(11,9,18,9),(11,20,18,20)):o[y0:y1+1,x0:x1+1]=(246,214,200,255)
    return Image.fromarray(o)
