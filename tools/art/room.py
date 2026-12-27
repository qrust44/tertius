"""The office by night without the person: back.png behind them, front.png (desk and lamp) before them."""
import random
import numpy as np
from PIL import Image, ImageDraw
from lib import PA,RE,BR,hx,ink,cap
from things import shoot,phone,lamp,mug,turn,stamp
W,H=400,180
yy,xx=np.mgrid[0:H,0:W]
G,R,B=([hx(c) for c in p] for p in(PA,RE,BR))
WIN=(44,12,124,100)
class Relief:
    """Things on a wall as heights: one lamp lights them, high things throw shadows on low ones."""
    def __init__(s,alb):
        s.a=np.full((H,W),alb,float);s.z=np.zeros((H,W));s.nx=np.zeros((H,W));s.ny=np.zeros((H,W));s.zn=np.zeros((H,W),int);s.e=np.zeros((H,W))
    def box(s,x0,y0,x1,y1,a,z,bev=1,zn=0):
        x0,y0,x1,y1=(min(max(int(v),0),m) for v,m in((x0,W-1),(y0,H-1),(x1,W-1),(y1,H-1)));q=np.s_[y0:y1+1,x0:x1+1];s.a[q]=a;s.z[q]=z;s.nx[q]=0;s.ny[q]=0;s.zn[q]=zn;s.e[q]=0
        if bev:s.nx[y0:y1+1,x0]=-.7;s.nx[y0:y1+1,x1]=.7;s.ny[y0,x0:x1+1]=-.7;s.ny[y1,x0:x1+1]=.7
    def pillow(s,x0,y0,x1,y1,a,z,up=False,zn=0,r=.85):
        """A rounded box: a book spine standing (or lying with up)."""
        x0,y0,x1,y1=max(x0,0),max(y0,0),min(x1,W-1),min(y1,H-1);s.box(x0,y0,x1,y1,a,z,0,zn);n=(y1-y0 if up else x1-x0)+1;u=(np.arange(n)+.5)/n*2-1;b=(1-u*u)*2
        q=np.s_[y0:y1+1,x0:x1+1]
        if up:s.ny[q]=(u*r)[:,None];s.z[q]=z+b[:,None]
        else:s.nx[q]=(u*r)[None];s.z[q]=z+b[None]
    def disc(s,cx,cy,r,a,z,ring=0):
        d=np.hypot(xx-cx,yy-cy);m=d<=r;s.a[m]=a;s.z[m]=z;s.nx[m]=0;s.ny[m]=0;s.zn[m]=0
        if ring:m&=d>r-ring;k=np.maximum(d,1)[m];s.nx[m]=(xx-cx)[m]/k*np.sign(d[m]-r+ring/2)*.7;s.ny[m]=(yy-cy)[m]/k*np.sign(d[m]-r+ring/2)*.7
    def light(s,lx=106,ly=82,lz=52,power=1.25,fall=104,amb=.10):
        dx,dy,dz=lx-xx,ly-yy,lz-s.z;d=np.sqrt(dx*dx+dy*dy+dz*dz);nz=np.sqrt(np.clip(1-s.nx**2-s.ny**2,.05,1));dif=np.clip((s.nx*dx+s.ny*dy+nz*dz)/d,0,1);sh=np.ones((H,W))
        for k in range(1,26):
            t=k*1.0;h=np.hypot(dx,dy)+1e-6;X=np.clip(np.round(xx+dx/h*t).astype(int),0,W-1);Y=np.clip(np.round(yy+dy/h*t).astype(int),0,H-1);ray=s.z+dz/h*t;sh=np.minimum(sh,np.clip(1-(s.z[Y,X]-ray-.4)*.9,.12,1))
        far=1/(1+(np.hypot(dx,dy)/fall)**2);top=np.clip(-s.ny*.5+nz*.55,0,1)
        return np.clip(s.a*(dif*sh*power*far*1.5+amb*(.45+top))+s.e,0,1)
def back(how=''):
    """how: poor (the shelves have been sold off) or broken (somebody threw something through the window)."""
    rng=np.random.RandomState(5);random.seed(4);r=Relief(.50)
    r.a+=rng.uniform(-.03,.03,(H,W))+.03*np.sin(xx/17.+np.sin(yy/11.)*2)*np.sin(yy/23.)
    r.box(0,0,W-1,3,.55,4);r.box(0,4,W-1,5,.5,2)                                   # cornice
    r.box(0,112,W-1,114,.60,5);r.box(0,115,W-1,H-1,.46,2,0)                  # wainscot with panels
    for x in range(4,W,34):r.box(x,120,min(x+27,W-1),150,.40,0);r.box(x+3,123,min(x+24,W-1),150,.50,2)
    x0,y0,x1,y1=WIN
    # licence in a frame, calendar, clock
    r.box(180,58,205,76,.30,4);r.box(182,60,203,74,.95,2,0)
    for i,y in enumerate(range(63,72,2)):r.a[y,184+(i==0)*3:202-(i%3)*3-(i==0)*2]=.45
    r.a[70:73,198:201]=.7;r.zn[70:73,198:201]=1
    r.box(147,14,165,40,.88,2);r.box(147,14,165,21,.42,2,0);r.a[12:14,155:157]=.3
    for i,y in enumerate(range(25,39,3)):
        for x in range(149,164,3):r.a[y:y+2,x:x+2]=.50 if (x+i)%7 else .75
    r.a[31:33,158:160]=.8;r.zn[31:33,158:160]=1
    r.disc(236,24,13,.35,5,3);r.disc(236,24,10,1.1,2)
    for k in range(12):a=k*np.pi/6;r.a[int(round(24+8*np.sin(a))),int(round(236+8*np.cos(a)))]=.2
    r.e[np.hypot(xx-236,yy-24)<10]=.34*np.where(r.a[np.hypot(xx-236,yy-24)<10]>.5,1,0)
    # bookcase: a dark box with three shelves
    r.box(250,4,W-1,103,.42,16);r.box(254,8,W-1,99,.24,0,0)
    if how=='poor':
        for x,sy,w,h,c in((262,36,7,22,.42),(270,36,5,20,.72),(276,36,8,24,.30),(352,68,9,23,.55),(268,99,6,21,.8)):r.pillow(x,sy-h,x+w-1,sy-1,c,11)
        for x,sy,w,h in((330,36,26,17),(276,99,30,20),(352,99,24,15)):r.box(x,sy-h,x+w,sy-1,.60,14);r.box(x+w//2-3,sy-h,x+w//2+3,sy-1,.80,14,0);r.box(x+5,sy-h+6,x+w-6,sy-h+7,.3,14,0)
    for sy,top in((36,8),(68,40),(99,72)):
        x=255 if how!='poor' else W
        while x<W-2:
            k=random.random();w=random.randint(4,9);h=random.randint(17,25);hot=sy==68 and 300<x+w and x<334
            if hot:x+=1;continue
            if k<.08:x+=random.randint(3,7);continue                                # a gap
            if k<.16 and x<W-26:                                                    # books lying on their side
                y=sy
                for n in range(random.randint(2,4)):q=random.randint(15,22);hh=random.randint(3,4);r.pillow(x+random.randint(0,3),y-hh,x+q,y-1,random.choice([.4,.6,.8]),9,True);r.a[y-hh:y,x+q-1:x+q+1]=.95;y-=hh
                x+=24;continue
            if k<.30:                                                               # a binder with a label and a finger hole
                w=9;h=25;e=min(x+w-1,W-1);r.pillow(x,sy-h,e,sy-1,random.choice([.30,.42,.55]),12,r=.6);r.a[sy-h+4:sy-h+12,x+2:e-1]=.95;r.a[sy-h+6,x+3:e-2]=.4;r.a[sy-h+8,x+3:e-3]=.4;r.a[sy-6:sy-3,x+3:x+6]=.05;x+=w;continue
            e=min(x+w-1,W-1);red=random.random()<.035;c=.62 if red else random.choice([.22,.30,.42,.42,.55,.72,.9]);r.pillow(x,sy-h,e,sy-1,c,10+random.randint(0,3),zn=int(red))
            g=min(1.,c+.35) if c<.6 else c-.35;r.a[sy-h+3,x:e+1]=g;r.a[sy-4,x:e+1]=g
            if w>5:
                for y in range(sy-h+6,sy-h+6+random.randint(4,8),2):r.a[y,x+1+random.randint(0,1):e]=g
            x+=w
        r.box(250,sy,W-1,sy+3,.55,17)
    # your own door, standing open a little
    r.box(0,10,20,H-1,.30,3);r.box(0,14,17,H-1,.42,7);r.box(0,24,11,62,.34,5);r.box(0,72,11,108,.34,5);r.box(21,8,28,H-1,.66,9);r.box(0,8,28,14,.66,9);r.disc(14,84,2,1.05,12)
    # radio
    r.box(301,48,331,67,.36,13);r.box(303,50,329,65,.28,13,0)
    for cx in(309,323):r.disc(cx,59,6,.55,14,2);r.disc(cx,59,3,.14,13)
    for y in range(55,64,2):r.a[y,[306,308,310,312,320,322,324,326]]=.12
    r.a[51:54,313:319]=.75;r.zn[51:54,313:319]=1;r.e[51:54,313:319]=.45;r.a[52,304:311]=.8
    for i in range(14):r.box(329+i//2,47-i,329+i//2,47-i,.95,12,0)
    # filing cabinet under the shelves
    r.box(262,104,318,131,.52,20);[ (r.box(265,y,315,y+11,.60,22),r.box(284,y+3,296,y+6,.95,22),r.box(285,y+8,295,y+9,.85,25)) for y in(106,119)]
    r.box(330,110,352,131,.48,14);r.box(328,106,354,110,.60,16);r.a[116:122,336:346]=.92;r.box(362,102,386,131,.44,12);r.box(360,98,388,102,.55,14);r.a[108:114,369:379]=.92
    # window: frame, sill, blinds; behind it the city at night
    r.box(x0-5,y0-5,x1+4,y1+5,.62,6);r.box(x0-2,y0-2,x1+1,y1+1,.40,3)
    sky=np.clip(.06+.20*(np.maximum(yy-y0,0)/90.)**1.3,0,.4);v=sky.copy();cz=np.zeros((H,W),int)
    for depth,(lo,hi,tone) in enumerate(((44,74,.17),(20,56,.07))):
        x=x0-3
        while x<x1:
            w=random.randint(9,17);h=random.randint(lo,hi);a,b=max(x,x0),min(x+w,x1);t=y1-h
            if b>a:
                v[t:y1,a:b]=tone+.05*(xx[t:y1,a:b]-a)/w;v[t,a:b]=tone+.14
                if random.random()<.4:m=(a+b)//2;v[max(y0,t-9):t,m]=tone+.05
                for wx in range(a+1,b-1,2+depth):
                    for wy in range(t+3,y1-1,3+depth):
                        if random.random()<.26:v[wy:wy+1+depth,wx]=random.choice([.45,.6,.8,.95]);cz[wy:wy+1+depth,wx]=2*(random.random()<.06)
            x+=w+random.randint(0,2)
    q=np.s_[y0:y1,x0:x1]
    # water tower and the sign of the agency across the street, glowing in the wet air
    v[42:54,97:111]=.05+.10*(np.arange(14)/14.)[::-1];[v.__setitem__((33+i,slice(104-i,104+i+1)),.12) for i in range(9)];v[54:70,[98,104,109]]=.04;v[62,98:110]=.04
    d=np.hypot(np.maximum(np.abs(xx-63)-7,0),np.maximum(np.abs(yy-54)-8,0));gl=(d<9)&(d>0);v[gl]=np.maximum(v[gl],.30-d[gl]*.03);cz[gl]=1
    v[46:63,56:71]=.62;cz[46:63,56:71]=1;v[46,56:71]=.8;v[50:60,59:68]=1.;v[50:52,[61,62,65]]=.55;v[56:60,62:65]=.5
    r.a[q]=0;r.e[q]=v[q];r.zn[q]=cz[q];r.z[q]=0
    r.box(83,y0,84,y1,.55,4);r.box(x0,52,x1-1,53,.55,4)
    for y in range(y0,y0+22,3):r.box(x0,y,x1-1,y+1,.78,6,0);r.ny[y,x0:x1]=-.6;r.ny[y+1,x0:x1]=.6
    r.box(x0,y0+22,x1-1,y0+23,.85,7);r.box(118,y0+22,118,60,.9,5,0);r.box(117,60,119,63,.9,6)
    r.box(x0-8,y1+2,x1+7,y1+5,.85,12);r.box(x0-6,y1+6,x1+5,y1+7,.45,5)
    if how=='broken':   # one pane is taped over with cardboard, cracks run from it
        r.box(85,54,123,99,.26,3,1);r.box(85,54,123,54,.15,3,0)
        for q in(62,71,80,89):r.a[q,86:123]*=.86
        for a0,b0,c0,d0 in((85,54,123,99),(123,54,85,99)):
            for k in range(140):
                u=k/139.;X=int(a0+(c0-a0)*u);Y=int(b0+(d0-b0)*u);r.a[max(54,Y-1):Y+2,max(85,X-1):min(123,X+2)]=.62
        for q in(((84,60),(74,57),(66,61),(55,58)),((84,72),(72,76),(60,72)),((84,88),(75,84),(70,93),(62,97)),((97,53),(93,45),(98,38))):
            for (a0,b0),(c0,d0) in zip(q,q[1:]):
                for k in range(24):u=k/23.;X=int(a0+(c0-a0)*u);Y=int(b0+(d0-b0)*u);r.e[Y,X]=.85;r.zn[Y,X]=0
    # a plant that gets no sun
    r.box(48,y1-6,58,y1+1,.45,14);r.box(47,y1-7,59,y1-5,.55,15)
    for a in(-1.1,-.75,-.4,-.05,.3,.7,1.05):
        for k in range(3,17):X=int(53+np.sin(a)*k*1.05);Y=int(y1-7-np.cos(a)*k+(k/9.)**3);r.box(X,Y,X+(k<11),Y,.42 if k<9 else .6,13,0);r.nx[Y,X]=-.4
    main=r.light(power=1.05);side=r.light(212,30,120,.62,120,0)   # the lamp, and what comes back from the ceiling
    return Image.fromarray(ink(np.clip(main+side*(1-r.e.clip(0,1)),0,1)**.92,r.zn))
def front(hook=True):
    dv=np.clip(.86-np.hypot((xx-112)/2.6,(yy-140)*.9)/100,.10,.62)+.04*np.sin(xx*.09+2*np.sin(yy*.35));dv[(yy-132)%11==0]*=.6
    rgb=ink(dv,np.zeros((H,W),int));a=np.zeros((H,W,4),np.uint8);a[132:,:,:3]=rgb[132:];a[131:,:,3]=255;a[131,:,:3]=G[3];a[132,:,:3]=G[1]
    im=Image.fromarray(a)
    put=lambda t,x,y:im.alpha_composite(t,(x,y))
    put(shoot(lambda p:phone(turn(p,.15),hook=hook),86,66,50,29,21,.42,edge=20),232,113)
    put(shoot(lamp,72,92,36,84,21,.12,light=(-.5,1.9,2.2)),72,57)
    put(shoot(mug,30,26,12,20,17,.36,light=(-3.2,2.6,.6),edge=9),138,124)
    return im

def desk(case='coat'):
    """The arbiter's desk from above. Papers are laid over the middle by the page, the candle burns in js/scene.js."""
    w,h=320,180;Y,X=np.mgrid[0:h,0:w];rng=np.random.RandomState(2)
    pool=np.clip(1.25-np.hypot((X-158)/1.6,(Y-58))/120,.16,1.1);n=Y//23
    g=.56+.05*np.sin(Y*1.9+3*np.sin(X/37.+n*2.1)+n)+.05*np.sin(Y*.8+4*np.sin(X/61.+n))+rng.uniform(-.02,.02,(h,w));g*=(1+.10*np.sin(n*2.4));g[(Y%23)==0]*=.35;g[(Y%23)==1]*=1.25
    for i in range(16):x,y,l=rng.randint(0,w-30),rng.randint(0,h),rng.randint(6,26);g[y,x:x+l]*=1.3
    for cx,cy in(((226,150),(64,96)) if len(case)%2 else ((70,72),(250,64))):q=np.abs(np.hypot(X-cx,Y-cy)-9);g[q<.9]*=.6           # rings left by mugs
    # a writing pad in the middle
    m=(X>84)&(X<236)&(Y>44);g[m]=.30+rng.uniform(-.015,.015,(h,w))[m];g[(m)&((X<87)|(X>233)|(Y<47))]=.42;g[((X==84)|(X==236)|(Y==44))&(X>=84)&(X<=236)&(Y>=44)]=.08
    im=Image.fromarray(ink(np.clip(g*pool*1.05,0,1),np.zeros((h,w),int))).convert("RGBA");p=1.02;L=(1.6,4.2,1.2);put=lambda t,x,y:im.alpha_composite(t,(x,y))
    put(shoot(lambda q:phone(turn(q,.55)),74,60,38,38,27,p,light=(4.,4.2,.6)),16,2)
    from things import CASES
    A,B2,C2,D2=CASES[case];put(shoot(A,64,44,40,22,17,p,light=(4.,5.4,.6)),72,2)
    put(shoot(stamp,86,56,38,30,19,p,light=(-3.6,6.,.6)),180,0)
    put(shoot(B2,68,40,34,20,20,p,light=(-3.,4.,.8)),124,3)
    put(shoot(C2,74,78,33,42,22,p,light=(-4.,4.4,1.4)),236,88);put(shoot(D2,60,50,26,24,20,p,light=(4.5,4.4,.8)),14,122)
    return im.convert("RGB")

def paper():
    """One sheet, cut in nine by css: a worn edge, a little shade below and fibres, so papers belong to the desk they lie on."""
    n=48;rng=np.random.RandomState(9);yy2,xx2=np.mgrid[0:n,0:n];from lib import bayer
    e=np.minimum.reduce([xx2,yy2,n-1-xx2,n-1-yy2]);o=np.zeros((n,n,4),np.uint8);o[...]=hx("#f0e9d8")+(255,)
    sh=np.clip((xx2+yy2-n*1.25)/n,0,1)*.0+np.where((n-1-yy2<5)|(n-1-xx2<4),.42,0)+np.where(e<2,.25,0);o[sh>bayer(n,n)]=hx("#d3c9b2")+(255,)
    o[(rng.uniform(0,1,(n,n))<.022)&(e>5)]=hx("#e2d9c4")+(255,);o[(yy2==n-1)|(xx2==n-1)]=hx("#a9a294")+(255,)
    out=((e==0)&(rng.uniform(0,1,(n,n))<.30));out[[0,0,-1,-1],[0,-1,0,-1]]=True;o[out]=0;return Image.fromarray(o)
def news():
    """A cutting from the paper: grey, torn at the top and bottom."""
    n=48;rng=np.random.RandomState(4);from lib import bayer
    o=np.zeros((n,n,4),np.uint8);o[...]=hx("#d3c9b2")+(255,);o[rng.uniform(0,1,(n,n))<.05]=hx("#c2b8a1")+(255,)
    for x in range(n):
        a,b=rng.randint(0,3),rng.randint(0,3)
        if 8<=x<40:a=[0,1,2,1][x//2%4];b=[1,2,0,1][x//3%4]
        o[:a,x]=0;o[n-b:,x]=0
    o[:, -1]=hx("#a9a294")+(255,);return Image.fromarray(o)
def tape(red=False):
    """Embossed label tape: what this office writes on its drawers."""
    n=24;o=np.zeros((n,n,4),np.uint8);b,hi,lo=(("#7a1420","#a52034","#4c0b13") if red else ("#26262b","#45444a","#121215"));o[...]=hx(b)+(255,)
    o[0:2]=hx(hi)+(255,);o[-3:]=hx(lo)+(255,);o[1:3,::6]=hx("#605e5b" if not red else "#c2182b")+(255,)
    for y in range(n):
        if y%4<2:o[y,0]=0;o[y,-1]=0
    return Image.fromarray(o)
def folder():
    """Brown-grey card of a file cover."""
    n=48;rng=np.random.RandomState(6);yy2,xx2=np.mgrid[0:n,0:n];e=np.minimum.reduce([xx2,yy2,n-1-xx2,n-1-yy2]);o=np.zeros((n,n,4),np.uint8);o[...]=hx("#8b8374")+(255,)
    o[rng.uniform(0,1,(n,n))<.10]=hx("#7d7567")+(255,);o[e==1]=hx("#a9a294")+(255,);o[(yy2>n-4)|(xx2>n-4)]=hx("#605e5b")+(255,);o[[0,0,-1,-1],[0,-1,0,-1]]=0;return Image.fromarray(o)
def photo():
    """What the owner of the car park saw: a white car over the line between 14 and 15, a grey one against its nose."""
    w,h=140,66;yy2,xx2=np.mgrid[0:h,0:w];rng=np.random.RandomState(1);v=.24+.10*np.exp(-((xx2-84)/50.)**2-((yy2-26)/26.)**2)+rng.uniform(-.03,.03,(h,w));z=np.zeros((h,w),int)
    for x in(18,54,90,126):v[4:46,x:x+2]=.85
    v[4:6,18:128]=.8
    from scenes import A35
    dig={'1':'010110010010111','4':'101101111001001','5':'111100110001110','3':'110001010001110','6':'011100110101010'}
    for x,t in((31,'13'),(67,'14'),(103,'15')):
        for i,c in enumerate(t):
            for k,b in enumerate(dig[c]):
                if b=='1':v[9+(k//3)*1,x+i*4+k%3]=.95
    def car(cx,cy,L,Wd,a,al):
        c,s=np.cos(a),np.sin(a);u=(xx2-cx)*c+(yy2-cy)*s;t=-(xx2-cx)*s+(yy2-cy)*c;sd=(np.abs(u-2-1)<L/2+1)&(np.abs(t-2)<Wd/2);v[sd]*=.35
        b=(np.abs(u)/(L/2))**6+(np.abs(t)/(Wd/2))**5<1;v[b]=al*(1-.18*(t[b]/(Wd/2)));g=b&(np.abs(t)<Wd/2-2)&(((u>-L*.30)&(u<-L*.18))|((u>L*.14)&(u<L*.26)));v[g]=.08;g=b&(np.abs(np.abs(t)-(Wd/2-1.5))<.8)&(u>-L*.18)&(u<L*.14);v[g]=.12
        for q in(-1,1):m=(np.hypot(u+L/2-1.5,t-q*(Wd/2-3))<1.5);v[m]=.9;m=(np.hypot(u-L/2+1.5,t-q*(Wd/2-3))<1.5);z[m]=1;v[m]=.7
    car(88,25,38,19,1.52,.95);car(95,57,40,19,.10,.42)
    for x,y in((84,44),(90,46),(97,45),(79,46),(101,48)):v[y,x]=1.
    im=ink(np.clip(v,0,1),z);o=np.full((h+8,w+8,3),240,np.uint8);o[...]=hx("#f0e9d8");o[4:-4,4:-4]=im;return Image.fromarray(o)
