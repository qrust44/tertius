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
    r.box(x,0,x,y-6,.1,8,0)
    for k in range(8):r.box(x-2-k*w//8,y-6+k,x+2+k*w//8,y-6+k,.30,20,0);r.e[y-6+k,x-2-k*w//8:x+3+k*w//8]=.10+.02*k
    r.e[y+2:y+4,x-w+2:x+w-1]=1.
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
    for i,y in enumerate((82,92,102,112)):r.a[y:y+2,206:208]=.95;r.zn[y:y+2,206:208]=int(i==1)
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
    d=np.hypot((xx-96)/22.,(yy-76)/16.)+.16*np.sin(xx*.7)*np.sin(yy*.6)+.1*np.sin(xx*.31+yy*.2);m=(d<1)&(yy<98);r.a[m]=.10+.1*d[m];r.a[(d>=1)&(d<1.25)&(yy<98)]*=.6
    q=(np.abs(xx-112-np.sin(yy*.4))<.8)&(yy>30)&(yy<72);r.a[q]*=.45                      # a run of water from above
    r.box(66,96,130,101,.95,24);r.box(72,98,124,100,.3,20,0);r.box(97,78,99,96,1.,26);r.box(97,76,108,78,1.,27);r.box(107,78,108,82,1.,27);r.disc(92,90,2,.9,26);r.disc(104,90,2,.9,26)   # sink and tap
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
    return finish(r,((206,24,46,1.0,110),(60,20,90,.35,150,0)))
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
    r.box(104,20,136,64,.6,4);r.box(106,22,134,62,.85,3,0);r.a[26:29,110:130]=.3;[r.box(110,y,130-(y%5),y,.55,3,0) for y in range(34,58,4)]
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
    r.box(148,26,151,92,.9,14);r.e[26:93,148:152]=.35;r.box(140,90,158,94,.5,18);r.disc(149,24,3,.8,16)
    for k in range(-24,25):r.box(149+k,30+k//8,149+k,32+k//8,.9,15,0);r.e[30+k//8:33+k//8,149+k]=.5
    for s in(-24,24):r.box(149+s,30+s//8,149+s,48+s//8,.4,13,0);r.box(149+s-9,48+s//8,149+s+9,51+s//8,.9,18);r.e[48+s//8:52+s//8,149+s-9:149+s+10]=.45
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
    r.box(8,30,60,70,.4,4);r.box(11,33,57,67,.65,2,0);[r.disc(20+k*9,50+5*(-1)**k,5,[.3,.9,.5,.8][k],3) for k in range(4)]
    return finish(r,((124,34,50,1.0,120),(300,20,90,.42,130,0)))
def glass(h=.55,fill=.3):
    return lambda p:[(np.maximum(cyl(p,(0,h/2,0),.22,h/2,.02),-cyl(p,(0,h/2+.08,0),.17,h/2,.02)),.75,0),(cyl(p,(0,fill/2+.04,0),.17,fill/2,.01),.40,0)]
def bottle(p):return[(np.minimum(cyl(p,(0,.45,0),.2,.45,.08),cap(p,(0,.8,0),(0,1.35,0),.12,.07)),.28,0),(cyl(p,(0,.42,0),.207,.2,.01),.95,0)]
def torch(p):q=turn(p,.4);return[(cap(q,(-.7,.13,0),(.4,.13,0),.12,.12),.22,0),(cap(q,(.4,.15,0),(.7,.17,0),.14,.2),.5,0)]
def table(kind):
    """What the people of the place lean on."""
    tone,plank,cx={'cafe':(.62,0,150),'kitchen':(.80,11,206),'bar':(.44,9,130),'hall':(.95,0,230),'flat':(.60,14,130)}[kind]
    dv=np.clip(tone-np.hypot((xx-cx)/2.6,(yy-140)*.9)/110,.10,.72)
    dv+=(.05*np.sin(xx*.05+3*np.sin(yy*.21+xx*.02))*(kind in('cafe','hall')))+.04*np.sin(xx*.09+2*np.sin(yy*.35))*(plank>0)
    if plank:dv[(yy-132)%plank==0]*=.6
    if kind=='kitchen':dv[(yy-132)%11==0]*=1.;dv[:,::22]*=.8
    a=np.zeros((H,W,4),np.uint8);a[132:,:,:3]=ink(dv,np.zeros((H,W),int))[132:];a[131:,:,3]=255;a[131,:,:3]=G[3] if kind!='hall' else G[4];a[132,:,:3]=G[1];im=Image.fromarray(a)
    put=lambda t,x,y:im.alpha_composite(t,(x,y));L=dict(light=(1.5 if kind in('kitchen','hall') else -2.,2.6,.6),edge=9)
    if kind=='cafe':put(shoot(mug,30,26,12,20,17,.36,**L),138,124);put(shoot(mug,30,26,12,20,15,.36,**L),274,122);put(shoot(glass(.5,.1),24,26,12,20,16,.36,**L),92,122)
    if kind=='kitchen':put(shoot(mug,30,26,12,20,17,.36,**L),138,124);put(shoot(lambda p:[(cyl(p,(0,.08,0),.62,.08,.03),.9,0),(ell(p,(.1,.24,0),(.2,.18,.2)),.5,0),(ell(p,(-.25,.24,.1),(.2,.18,.2)),.6,1)],40,30,20,22,19,.4,**L),272,122)
    if kind=='bar':
        for x,f in((92,(.55,.3)),(118,(.4,.05)),(282,(.55,.42)),(304,(.4,.3))):put(shoot(glass(*f),24,30,12,24,19,.36,**L),x,118)
        put(shoot(bottle,24,46,12,38,24,.3,light=(-2.,2.6,.6),edge=12),146,102)
    if kind=='hall':put(shoot(lambda p:[(np.minimum(cyl(p,(0,.35,0),.26,.35,.1),cap(p,(0,.6,0),(0,1.0,0),.12,.16)),.85,0)],34,40,16,32,22,.3,**L),286,106);put(shoot(glass(.5,.3),24,26,12,20,17,.36,**L),312,120);put(shoot(lambda p:[(box(turn(p,.2),(0,.1,0),(.8,.1,.55),.02),.35,0),(box(turn(p,.2),(0,.21,0),(.8,.015,.08),.005),.6,1)],50,30,24,20,20,.4,**L),104,124)
    if kind=='flat':put(shoot(torch,48,30,24,20,22,.36,**L),92,122);put(shoot(mug,30,26,12,20,17,.36,**L),278,122)
    return im
PLACES={'cafe':cafe,'kitchen':kitchen,'bar':bar,'hall':hall,'flat':flat}
