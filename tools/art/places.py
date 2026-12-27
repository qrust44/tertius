"""The other rooms: the same detailed style as the office, each with its own light. Each has a table in front, where the candle stands."""
import numpy as np,random
from PIL import Image
from lib import ink,cap,ell,hx
from room import Relief,W,H,G,xx,yy
from scenes import A35
from things import shoot,mug,cyl,box,turn,V
def base(alb,seed,lip=112):
    rng=np.random.RandomState(seed);random.seed(seed);r=Relief(alb);r.a+=rng.uniform(-.03,.03,(H,W))+.03*np.sin(xx/19.+np.sin(yy/9.)*2)*np.sin(yy/21.);return r
def night(r,x0,y0,x1,y1,seed=3,day=False):
    """A window with the city behind it."""
    rr=random.Random(seed);v=np.zeros((H,W));z=np.zeros((H,W),int);v[y0:y1,x0:x1]=np.linspace(.62 if day else .10,.85 if day else .26,y1-y0)[:,None]
    for lo,hi,t in((.45,.85,.50 if day else .18),(.2,.6,.34 if day else .07)):
        x=x0-3
        while x<x1:
            w=rr.randint(8,16);h=int((y1-y0)*rr.uniform(lo,hi));a,b=max(x,x0),min(x+w,x1)
            if b>a:
                v[y1-h:y1,a:b]=t;v[y1-h,a:b]=t+.12
                for wx in range(a+1,b-1,3):
                    for wy in range(y1-h+3,y1-1,4):
                        if rr.random()<(.08 if day else .25):v[wy:wy+2,wx]=rr.choice([.5,.7,.95])
            x+=w+rr.randint(0,2)
    q=np.s_[y0:y1,x0:x1];r.a[q]=0;r.e[q]=v[q];r.zn[q]=z[q];r.z[q]=0;r.nx[q]=0;r.ny[q]=0
def word(r,x,y,t,v,zn=0,e=0,k=1,flip=False):
    for i,ch in enumerate(t):
        for j,b in enumerate(A35[ch]):
            if b=='1':X=x+(i*4+(2-j%3 if flip else j%3))*k;Y=y+(j//3)*k;r.a[Y:Y+k,X:X+k]=v;r.zn[Y:Y+k,X:X+k]=zn;r.e[Y:Y+k,X:X+k]=e
def lampshade(r,x,y,w=11):
    """A metal shade on a wire: dark outside, burning inside. It gives light, so nothing else lights it."""
    def put(x0,y0,x1,y1,v):q=np.s_[max(0,y0):y1+1,max(0,x0):x1+1];r.a[q]=0;r.e[q]=v;r.z[q]=0;r.zn[q]=0
    put(x,0,x,y-8,.05);put(x-1,y-9,x+1,y-7,.55)
    for k in range(8):
        h=2+k*w//8;put(x-h-1,y-6+k,x+h+1,y-6+k,.02);put(x-h,y-6+k,x+h,y-6+k,.24+.02*k);put(x-h+1,y-6+k,x-h+1+max(1,k//2),y-6+k,.55)
    put(x-w-2,y+2,x+w+2,y+2,.02);put(x-w,y+3,x+w,y+3,1.);put(x-4,y+4,x+4,y+5,1.)
def finish(r,lights,gamma=.92):
    v=np.zeros((H,W))
    for i,l in enumerate(lights):s=r.light(*l);v+=s*(1 if i==0 else 1-r.e.clip(0,1))
    return Image.fromarray(ink(np.clip(v,0,1)**gamma,r.zn))
def cafe():
    r=base(.55,3);r.box(0,0,W-1,3,.5,4);r.box(0,92,W-1,94,.62,6);r.box(0,95,W-1,H-1,.30,2,0)
    for x in range(0,W,13):r.box(x,97,x+10,150,.36,4)
    r.box(12,8,126,92,.45,7);night(r,17,13,122,84,8);r.box(69,13,71,84,.5,6);r.box(17,40,121,41,.5,6);word(r,30,18,'EFAC',.0,0,.75,3,True)
    r.box(8,84,130,88,.7,12)
    r.box(158,58,268,66,.42,8)                                                     # coat rack
    for x in(172,204,236,258):r.box(x-1,60,x+1,68,.9,13);r.disc(x,69,2,.95,14)
    c=(np.abs(xx-204)<np.clip(5+(yy-68)*1.0,5,17)-(yy>84)*0)&(yy>=68)&(yy<128)      # the coat
    r.a[c]=.95+.08*np.sin(xx[c]*.9);r.e[c]=.10;r.z[c]=16;r.nx[c]=((xx-204)/19.)[c];r.ny[c]=0;r.zn[c]=0
    for x in(192,216):q=(np.abs(xx-x-(yy-80)*(.05 if x>204 else -.05))<1)&(yy>78)&(yy<126);r.a[q]=.14
    q=(np.abs(xx-204)<1)&(yy>74)&(yy<128);r.a[q]=.10;r.a[70:76,199:210]=.22
    for sx in(-1,1):                                                                 # sleeves hang in front
        for y in range(76,121):x=204+sx*int(13+min(5,(y-76)*.16));r.a[y,x-3:x+4]=.88;r.e[y,x-3:x+4]=.10;r.z[y,x-3:x+4]=20;r.nx[y,x-3:x+4]=np.linspace(-.7,.7,7);r.a[y,x-4 if sx>0 else x+4]=.06;r.e[y,x-4 if sx>0 else x+4]=0
        r.a[117:121,204+sx*18-3:204+sx*18+4]=.45
    for k in range(14):r.a[72+k,204-9+k*2//3]=.08;r.a[72+k,204+9-k*2//3]=.08         # lapels
    h=(yy>123+2*np.sin(xx*.7))&(np.abs(xx-204)<19)&(yy<129);r.a[h]=.2;r.e[h]=0
    for i,y in enumerate((86,94,102,112)):r.a[y:y+2,206:208]=.12 if i!=1 else .95;r.zn[y:y+2,206:208]=int(i==1)
    r.a[102:104,208:216]=.12;r.a[99:102,210:214]=1.1                                 # a ticket sticks out of the pocket
    r.e[126:129,228:246]=.30;r.e[127,232:240]=.7                                      # a puddle under the empty hook
    r.box(284,16,336,60,.25,6);r.box(287,19,333,57,.13,4,0)
    for i,(y,w) in enumerate(((23,26),(30,34),(36,30),(42,36),(48,22))):r.a[y,291:291+w]=.95;r.a[y,326:331]=.95 if i else 0
    for sy in(28,46,64):
        r.box(346,sy,W-1,sy+2,.55,14);x=349
        while x<W-4:k=random.random();h=random.randint(6,11);(r.pillow(x,sy-h,x+4,sy-1,random.choice([.4,.8,1.]),10) if k<.8 else 0);x+=random.choice([6,7,9])
    r.box(344,78,W-1,128,.5,18);r.box(350,70,390,92,.62,24);r.box(354,74,386,80,.25,25);[r.disc(x,77,2,.95,26) for x in(358,366,374)];r.a[76:78,380:383]=.9;r.zn[76:78,380:383]=1;r.e[76:78,380:383]=.5
    lampshade(r,146,26);lampshade(r,300,10,9)
    return finish(r,((148,38,40,1.05,96),(330,20,60,.55,90,0)))
def kitchen():
    r=base(.72,4)
    for y in range(0,112,9):r.a[y]=.42;r.ny[y]=.4
    for x in range(0,W,9):r.a[:112,x]*=.7
    r.box(0,100,W-1,105,.62,20);r.box(0,106,W-1,H-1,.36,12,0)
    q=np.s_[40:97,62:134];r.a[q]=np.where((yy%9<1)|(xx%9<1),.34,.60)[q]
    rr=random.Random(5)
    for k in range(120):                                                                # many small rings, thick by the pipe and thinner away from it
        cx,cy=rr.gauss(98,13),94-abs(rr.gauss(0,19));q0=rr.choice((1,1.4,1.4,2,2.6,3.6));d=np.hypot(xx-cx,yy-cy);o=(yy<95)&(xx>63)&(xx<133);r.a[(d<q0)&o]=.13;r.a[(d<.8)&o&(q0>2)]=.42
    for x,y in((99,46),(108,46)):r.box(x,y,x+7,y+7,.16,1,0)                              # two tiles have fallen off
    q=(np.abs(xx-90-1.5*np.sin(yy*.3))<.8)&(yy>12)&(yy<70);r.a[q]*=.5                      # a run of water from above
    r.box(62,97,134,111,1.,24);r.box(66,100,130,111,.55,20);r.box(62,95,134,98,1.1,26);r.e[95:98,62:135]=.18;r.box(97,78,99,96,1.,26);r.box(97,76,108,78,1.,27);r.box(107,78,108,82,1.,27);r.disc(92,90,2,.9,26);r.disc(104,90,2,.9,26)   # sink and tap
    r.box(8,4,52,99,.80,26);r.box(10,38,50,39,.3,27,0);r.box(45,20,47,34,.5,30);r.box(45,46,47,74,.5,30);r.box(14,12,24,22,1.,28);r.a[14:20:2,16:22]=.3;r.box(28,16,38,28,.5,28)
    r.box(144,14,198,84,.60,6);night(r,149,19,193,78,5);r.box(170,19,171,78,.6,5);r.box(140,84,202,87,.85,12)
    for i,x in enumerate((212,242,272,302,332,362)):                                       # cupboards, every door bent and tied
        r.box(x-1,16,x+28,72,.18,14)
        k=(yy>=18)&(yy<=70)&(xx>=x+1)&(xx<=x+26);b=((yy-44)/26.)*(1 if i%2 else -1);u=(xx-x-13)/13.;r.a[k]=(.62+.05*np.sin(xx*.8+np.sin(yy*.2)*2))[k];r.z[k]=(18+5*b*u)[k];r.nx[k]=np.clip(-.5*b,-.8,.8)[k];r.ny[k]=np.clip(-.3*u*(1 if i%2 else -1),-.6,.6)[k]
        g=(xx-x-26+3*np.abs((yy-44)/26.)**2*(i%3!=1)>0)&k;r.a[g]=.06;r.z[g]=12
        r.disc(x+22,48,2,1.,24);r.a[46:48,x+22:x+30]=.75;r.zn[46:48,x+22:x+30]=1
    for x,h,c in((214,12,.9),(226,16,.5),(238,9,.8),(330,14,.4)):r.pillow(x,100-h,x+8,99,c,24)
    r.box(286,84,318,99,.3,28);r.box(289,87,307,96,.14,28,0);r.a[88:91,310:315]=.9
    lampshade(r,206,16,10)
    return finish(r,((206,24,46,1.0,110),(60,20,90,.35,150,0),(330,40,90,.4,90,0)))
def bar():
    r=base(.34,6);r.box(0,96,W-1,98,.55,8);r.box(0,99,W-1,H-1,.26,3,0)
    r.box(150,6,W-1,92,.30,8);r.box(156,10,W-6,88,.42,2,0);r.e[12:86,158:W-8]=np.clip(.05+.05*np.sin((xx+yy)/9.),0,1)[12:86,158:W-8]     # mirror
    for sy in(36,62,88):
        r.box(152,sy,W-1,sy+2,.6,16);x=158
        while x<W-9:
            if random.random()<.1:x+=9;continue
            w=random.randint(4,6);h=random.randint(13,20);c=random.choice([.25,.4,.6,.85]);red=random.random()<.05;r.pillow(x,sy-h+6,x+w,sy-1,c,11,zn=int(red));r.pillow(x+w//2-1,sy-h,x+w//2+1,sy-h+6,c*.8,11);r.a[sy-h+9:sy-3,x+1:x+w]=.95 if random.random()<.6 else c;x+=w+random.randint(1,3)
    r.disc(66,46,26,.25,6);r.disc(66,46,23,.85,8);d=np.hypot(xx-66,yy-46);an=np.arctan2(yy-46,xx-66)
    m=(d<21)&((np.floor((an+np.pi)/(np.pi/10)).astype(int)%2)==0);r.a[m]=.14;r.a[(np.abs(d-13)<.8)|(np.abs(d-21)<.8)]=.5;r.a[d<3]=.6;r.zn[d<3]=1;[r.box(x,y,x+5,y,.9,14,0) or r.box(x+5,y-1,x+7,y+1,.9,14,0) for x,y in((58,40),(71,51))]
    r.box(102,22,140,66,.7,5);q=np.s_[25:64,105:138];r.a[q]=.06;r.z[q]=3
    r.a[28,108:119]=r.a[28,124:135]=.95;r.a[26:62,121]=.5
    for x0,rows in((108,(5,5,3)),(124,(5,2))):
        for n,c in enumerate(rows):
            y=33+n*9
            for k in range(min(c,4)):r.a[y:y+6,x0+k*3]=1.
            if c==5:[r.a.__setitem__((y+5-k//2,x0-1+k),1.) for k in range(12)]
    r.e[q]=r.a[q]*.35
    word(r,14,6,'BAR',.9,1,.75,3)
    r.box(0,80,28,98,.4,20);r.disc(14,79,8,.6,22)
    lampshade(r,120,18,13)
    return finish(r,((122,28,46,1.15,92),(270,4,60,.8,110,0)))
def hall():
    r=base(.82,8);yb=112;r.box(0,yb,W-1,H-1,.55,3,0);r.box(0,0,W-1,8,.8,12);r.box(0,9,W-1,11,.6,8);r.box(0,yb-4,W-1,yb,.8,10)
    for x in(66,232,330):
        r.box(x-23,18,x+23,96,.6,6);arch=(np.hypot(xx-x,(yy-36))<19)|((np.abs(xx-x)<19)&(yy>=36));m=arch&(yy<92)&(np.abs(xx-x)<20)&(yy>16);save=(r.a.copy(),r.e.copy(),r.z.copy());night(r,x-19,17,x+20,92,x,True)
        for A,B in zip((r.a,r.e,r.z),save):k=~m&(np.abs(xx-x)<21)&(yy>=17)&(yy<92);A[k]=B[k]
        r.box(x,17,x,91,.4,7);[r.box(x-19,y,x+19,y,.4,7,0) for y in(36,54,72)]
    for x in(22,112,186,280,376):
        r.pillow(x-10,12,x+10,yb-1,.92,18,r=.9)
        for k in range(-8,9,4):r.a[14:yb-6,x+k]*=.72
        r.box(x-13,10,x+13,16,.9,26);r.box(x-13,yb-7,x+13,yb+2,.9,26)
    # the scales nobody has ever put level
    q=np.s_[14:92,124:175];r.a[q]=.10;r.e[q]=0;r.z[q]=-6;r.box(148,26,151,92,.9,14);r.e[26:93,148:152]=.45;r.box(136,92,162,97,.8,20);r.e[92:98,136:163]=.3;r.box(140,90,158,94,.5,18);r.disc(149,24,3,.8,16)
    return finish(r,((232,40,70,.95,170),(66,50,60,.7,120,0)))
def flat():
    r=base(.58,9);r.box(0,106,W-1,109,.7,6);r.box(0,110,W-1,H-1,.34,2,0)
    r.box(82,4,156,112,.50,8);r.a[8:110,87:152]=0;r.z[8:110,87:152]=-20;r.nx[8:110,87:152]=0;r.ny[8:110,87:152]=0;r.e[8:110,87:152]=np.clip(.75-np.hypot((xx-124)/40.,(yy-30)/70.)*.55,.1,.9)[8:110,87:152]   # light from the corridor
    r.a[20:22,87:152]=.4;r.e[92:110,87:152]*=.5
    m=(xx>=88)&(xx<=124+ (yy-12)*.10)&(yy>=12+(xx-88)*.12)&(yy<=112);r.a[m]=(.52+.05*np.sin(xx*.7))[m];r.z[m]=14;r.e[m]=0;r.nx[m]=-.2;r.ny[m]=0   # the door hangs on one hinge
    for a,b in((20,52),(62,100)):r.box(94,a+4,118,b,.40,15)
    j=(np.hypot((xx-126)/9.,(yy-68)/11.)+.35*np.sin(yy*1.7)<1);r.a[j]=.05;r.e[j]=0;r.z[j]=8                             # the lock torn out with the wood
    for x,y,l in((128,56,9),(131,64,12),(127,76,10),(130,82,7)):[r.box(x+k,y+k//2,x+k,y+k//2,1.,18,0) for k in range(l)]
    r.box(94,30,112,36,.95,18);word(r,96,31,'THEO',.1)
    r.box(176,14,222,56,.35,5);r.box(179,17,219,53,.8,3,0)
    for i in range(6):r.a[48-[6,12,9,18,15,26][i]:49,184+i*6:187+i*6]=.25;r.zn[22:49,214:217]=1
    r.box(240,16,300,72,.55,6);night(r,245,21,296,67,12);r.box(270,21,271,67,.5,5)
    r.box(228,96,312,100,.72,24);r.box(232,101,236,130,.4,20);r.box(304,101,308,130,.4,20);r.a[97,246:276]=1.;r.a[96,250:272]=1.2                    # the table and the square in the dust
    r.box(286,92,300,95,1.,26);r.a[93,288:298]=.4;[r.box(k,95-(k%7==0),k,95,.3,26,0) for k in range(276,286)]
    for sy in(34,58,82):
        r.box(330,sy,W-1,sy+2,.6,14);x=332
        while x<W-3:
            if random.random()<.22:x+=8;continue
            w=random.randint(4,7);h=random.randint(13,19);r.pillow(x,sy-h,min(W-1,x+w-1),sy-1,random.choice([.3,.5,.7,.9]),10);x+=w
    for x,y,w,c in((340,122,22,.8),(366,118,16,.6),(20,120,18,.7),(48,126,22,.9),(172,124,20,.5)):r.box(x,y,x+w,y+3,c,6)      # things thrown on the floor
    r.box(8,30,60,70,.4,4);r.box(11,33,57,67,.65,2,0);r.disc(45,41,4,1.1,3);[r.a.__setitem__((slice(66-int(max(0,h0-abs(x-c)*sl)),67),x),v) for c,h0,sl,v in((24,22,1.0,.35),(40,17,.8,.2),(52,12,.7,.28)) for x in range(12,57)]
    return finish(r,((124,34,50,1.0,120),(300,20,90,.42,130,0)))
def lot():
    """The attendant's booth at the car park: a wide window, and behind it the places 13 to 15."""
    r=base(.46,12);r.box(0,96,W-1,99,.75,12);r.box(0,100,W-1,H-1,.34,3,0)
    for x in range(0,W,24):r.box(x,102,x+21,150,.40,4)
    x0,y0,x1,y1=14,12,256,90;r.box(x0-6,y0-6,x1+5,y1+5,.62,8);r.box(x0-2,y0-2,x1+1,y1+1,.3,4);night(r,x0,y0,x1,y1,31)
    v=r.e;v[y0+34:y1,x0:x1]=.10+.012*np.clip(yy-46,0,60)[y0+34:y1,x0:x1]                    # wet ground
    v[40:52,x0:x1]=.20;v[40,x0:x1]=.5;v[52:54,x0:x1]=.06                                    # the wall with the numbers
    for n,x in((13,24),(14,66),(15,110),(16,216)):
        for i,c in enumerate(str(n)):
            for j,b in enumerate(A35[c]):
                if b=='1':X=x+(i*4+j%3)*2;Y=41+(j//3)*2;v[Y:Y+2,X:X+2]=1.
    for k,xa in enumerate((14,56,100,146,196,244)):
        for y in range(54,y1):X=int(xa+(xa-130)*(y-54)*.010);(v.__setitem__((y,slice(max(x0,X),min(x1,X+2))),.85) if x0<=X<x1 else 0)
    def car(x,y,l,h,c,front):
        v[y-h:y,x:x+l]=c;v[y-h-9:y-h,x+7:x+l-7]=c;v[y-h-8:y-h-1,x+10:x+l-10]=.03;v[y-h-9,x+8:x+l-8]=min(1,c+.3);v[y-h,x:x+l]=min(1,c+.3)
        v[y-h+3:y-h+6,x+2:x+8]=1. if front else .5;v[y-h+3:y-h+6,x+l-8:x+l-2]=.05 if front else .5;v[y-3:y-1,x+1:x+l-1]=.05;v[y-h+4:y-h+6,x+12:x+l-12]=.04;v[y:y+3,x+3:x+9]=0;v[y:y+3,x+l-9:x+l-3]=0;v[y+3,x-2:x+l+2]=0
        if not front:r.zn[y-h+3:y-h+6,x+2:x+8]=1;r.zn[y-h+3:y-h+6,x+l-8:x+l-2]=1
    car(72,74,46,13,.92,True);[v.__setitem__((62+k%3,108+k),0) for k in range(9)];v[70:75,106:116]=[.95,.1,.9,.1,.8,.1,.7,.1,.9,.1]          # the white car stands over the line, one light broken
    car(24,88,44,12,.42,False)
    for x in(180,):v[18:66,x:x+2]=.03;v[16:19,x-8:x+3]=.03;v[19:21,x-8:x-1]=1.;d=np.hypot((xx-x+4)/1.3,yy-20);g=(d<20)&(yy>20)&(yy<y1)&(xx<x1)&(v<.6);v[g]+=(.24*(1-d/20))[g]
    r.box(134,y0,136,y1,.5,7);r.box(x0-8,y1+3,x1+7,y1+6,.9,14)
    # keys with numbers, a monitor, the price
    r.box(272,14,330,54,.7,6);r.box(275,17,327,51,.38,4,0)
    for j in range(3):
        for i in range(6):
            x,y=279+i*8,20+j*11;r.box(x,y,x+1,y+1,1.,10,0)
            if (i,j) not in((1,0),(4,1)):r.a[y+2:y+8,x]=.95;r.a[y+4:y+8,x+1:x+3]=.95;r.e[y+2:y+8,x]=.2;(r.zn.__setitem__((slice(y+4,y+8),slice(x+1,x+3)),1) if (i,j)==(3,2) else 0)
    r.box(340,20,W-4,62,.28,18);r.box(344,24,W-9,56,.05,12,0);q=np.s_[25:56,345:391];r.a[q]=0;r.e[q]=np.clip(.30+.12*np.sin(yy*1.6),0,1)[q]
    for x in(350,362,374,386):r.e[34:54,x]=.8
    r.e[38:48,358:368]=.95;r.e[40:43,360:366]=.1;r.e[46:54,354:362]=.05;r.box(360,63,372,72,.3,10);r.box(336,72,W-1,75,.8,16)
    r.box(276,62,324,90,.95,5);[word(r,280,65,'P',.05,0,0,3),word(r,296,66,'1H',.1),word(r,308,66,'10',.1),word(r,296,74,'24H',.1),word(r,312,74,'90',.1),word(r,296,82,'LOST',.1)]
    lampshade(r,150,14,12)
    return finish(r,((230,30,60,.95,120),(330,10,60,.6,110,0)))
def glass(h=.55,fill=.3):
    return lambda p:[(np.maximum(cyl(p,(0,h/2,0),.22,h/2,.02),-cyl(p,(0,h/2+.08,0),.17,h/2,.02)),.75,0),(cyl(p,(0,fill/2+.04,0),.17,fill/2,.01),.40,0)]
def bottle(p):return[(np.minimum(cyl(p,(0,.45,0),.2,.45,.08),cap(p,(0,.8,0),(0,1.35,0),.12,.07)),.28,0),(cyl(p,(0,.42,0),.207,.2,.01),.95,0)]
def torch(p):q=turn(p,.4);return[(cap(q,(-.7,.13,0),(.4,.13,0),.12,.12),.22,0),(cap(q,(.4,.15,0),(.7,.17,0),.14,.2),.5,0)]
def closed():
    """The café at three in the morning, a different wall of it: the shutter is down, the chairs are up, and there is a clean square where the television used to be."""
    r=base(.50,17);r.box(0,0,W-1,3,.5,4);r.box(0,96,W-1,98,.62,6);r.box(0,99,W-1,H-1,.30,2,0)
    for x in range(0,W,13):r.box(x,101,x+10,150,.36,4)
    # shutter with light from the street between the slats
    r.box(8,6,118,96,.45,7);q=np.s_[10:93,12:115];r.a[q]=.22;r.z[q]=2
    for y in range(10,92,6):r.box(12,y,114,y+4,.42,4,1);r.e[y+5,12:115]=.62
    r.e[89:92,12:115]=.8;r.box(60,86,68,89,.9,8)
    # the bracket, the cables and the cleaner patch on the wall
    q=np.s_[14:62,262:330];r.a[q]=.74+.03*np.sin(xx*.7)[q];r.a[14:62,262]=r.a[14:62,329]=.30;r.a[14,262:330]=r.a[61,262:330]=.30
    r.box(272,63,320,66,.30,16);r.box(272,59,275,65,.35,16);r.box(317,59,320,65,.35,16);r.box(293,30,299,63,.24,12);r.box(284,28,308,33,.24,12);[r.disc(x,30,1,.9,14) for x in(287,305)]
    for a,b,c in((296,3.,0),(302,-4.,1)):
        for y in range(34,58+c*7):x=int(a+b*np.sin(y*.13));r.a[y,x:x+2]=.05;r.e[y,x:x+2]=0
    r.box(309,57,314,62,.1,14)
    r.box(338,24,392,62,.25,6);r.box(341,27,389,59,.13,4,0);word(r,346,30,'OPEN',.95);word(r,346,38,'7',.8);word(r,354,38,'TO',.5);word(r,366,38,'22',.8);word(r,346,48,'NO',.95,1,.2);word(r,358,48,'CREDIT',.7)
    # tables pushed to the wall with the chairs upside down on them
    for x in(126,212,338):
        r.box(x,92,x+46,95,.85,16);r.box(x+21,96,x+25,128,.5,12);r.box(x+12,127,x+34,130,.5,12)
        for k in(3,25):
            r.box(x+k,86,x+k+17,91,.95,20);[r.box(x+k+u,62,x+k+u+1,86,.95,20) for u in(1,14)];r.box(x+k+1,72,x+k+15,73,.9,19)
    # his chair: the only one that stands on the floor
    c=44;[r.box(c+u,58,c+u+3,131,.95,24) for u in(0,36)];r.box(c,60,c+39,69,1.,25);r.box(c+4,64,c+35,65,.35,25);[r.box(c+u,70,c+u+2,100,.8,23) for u in(10,18,26)];r.box(c-3,101,c+42,107,1.05,28);r.box(c-3,107,c+42,109,.35,26);[r.box(c+u,109,c+u+3,135,.9,28) for u in(-2,38)]
    q=np.s_[58:136,40:88];r.e[q]=np.where(r.z[q]>22,.10,r.e[q])
    lampshade(r,64,20,10)
    return finish(r,((64,28,50,1.10,92),(236,30,60,.85,95,0),(340,60,70,.5,95,0)))
def table(kind):
    """What the people of the place lean on."""
    tone,plank,cx={'lot':(.70,0,190),'closed':(.58,0,120),'cafe':(.62,0,150),'kitchen':(.80,11,206),'bar':(.44,9,130),'hall':(.95,0,230),'flat':(.60,14,130)}[kind]
    dv=np.clip(tone-np.hypot((xx-cx)/2.6,(yy-140)*.9)/110,.10,.72)
    dv+=(.05*np.sin(xx*.05+3*np.sin(yy*.21+xx*.02))*(kind in('cafe','closed','hall')))+.04*np.sin(xx*.09+2*np.sin(yy*.35))*(plank>0)
    if plank:dv[(yy-132)%plank==0]*=.6
    if kind=='kitchen':dv[(yy-132)%11==0]*=1.;dv[:,::22]*=.8
    a=np.zeros((H,W,4),np.uint8);a[132:,:,:3]=ink(dv,np.zeros((H,W),int))[132:];a[131:,:,3]=255;a[131,:,:3]=G[3] if kind!='hall' else G[4];a[132,:,:3]=G[1];im=Image.fromarray(a)
    put=lambda t,x,y:im.alpha_composite(t,(x,y));L=dict(light=(1.5 if kind in('kitchen','hall') else -2.,2.6,.6),edge=9)
    if kind=='cafe':put(shoot(mug,30,26,12,20,17,.36,**L),138,124);put(shoot(mug,30,26,12,20,15,.36,**L),274,122);put(shoot(glass(.5,.1),24,26,12,20,16,.36,**L),92,122)
    if kind=='closed':
        put(shoot(mug,30,26,12,20,17,.36,**L),278,122)
        for y,x0,x1 in((142,84,112),(143,83,113),(144,82,114),(145,81,115),(146,80,116)):a2=np.array(im);a2[y,x0:x1,:3]=G[4] if y not in(144,) else G[2];im=Image.fromarray(a2)
    if kind=='lot':put(shoot(lambda p:[(cyl(p,(0,.55,0),.24,.55,.06),.55,0),(cyl(p,(0,1.05,0),.2,.16,.04),.7,1),(cyl(p,(0,.5,0),.246,.12,.01),1.,0)],34,48,16,40,24,.3,**L),92,104);put(shoot(lambda p:[(cyl(turn(p,.3),(0,.16,0),.34,.16,.03),.95,0),(cyl(p,(0,.17,0),.1,.17,.01),.08,0),(box(turn(p,.3),(.55,.015,.25),(.5,.015,.16),.005),1.,0)],48,28,16,19,20,.4,**L),276,122);put(shoot(mug,30,26,12,20,17,.36,**L),138,124)
    if kind=='kitchen':put(shoot(mug,30,26,12,20,17,.36,**L),138,124);put(shoot(lambda p:[(cyl(p,(0,.08,0),.62,.08,.03),.9,0),(ell(p,(.1,.24,0),(.2,.18,.2)),.5,0),(ell(p,(-.25,.24,.1),(.2,.18,.2)),.6,1)],40,30,20,22,19,.4,**L),272,122)
    if kind=='bar':
        for x,f in((92,(.55,.3)),(118,(.4,.05)),(282,(.55,.42)),(304,(.4,.3))):put(shoot(glass(*f),24,30,12,24,19,.36,**L),x,118)
        put(shoot(bottle,24,46,12,38,24,.3,light=(-2.,2.6,.6),edge=12),146,102)
    if kind=='hall':put(shoot(lambda p:[(np.minimum(cyl(p,(0,.35,0),.26,.35,.1),cap(p,(0,.6,0),(0,1.0,0),.12,.16)),.85,0)],34,40,16,32,22,.3,**L),286,106);put(shoot(glass(.5,.3),24,26,12,20,17,.36,**L),312,120);put(shoot(lambda p:[(box(turn(p,.2),(0,.1,0),(.8,.1,.55),.02),.35,0),(box(turn(p,.2),(0,.21,0),(.8,.015,.08),.005),.6,1)],50,30,24,20,20,.4,**L),104,124)
    if kind=='flat':put(shoot(torch,48,30,24,20,22,.36,**L),92,122);put(shoot(mug,30,26,12,20,17,.36,**L),278,122)
    return im
PLACES={'lot':lot,'closed':closed,'cafe':cafe,'kitchen':kitchen,'bar':bar,'hall':hall,'flat':flat}
