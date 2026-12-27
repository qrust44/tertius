"""Things on the desk. The same lamp, distance fields and dither as the people, so they belong to one world."""
import numpy as np
from PIL import Image
from lib import smin,ell,cap,ink
V=lambda *a:np.array(a,float)
def box(p,c,b,r=.02):
    q=np.abs(p-V(*c))-V(*b)+r;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def cyl(p,c,r,h,e=.02):
    q=p-V(*c);d=np.stack([np.hypot(q[...,0],q[...,2])-r+e,np.abs(q[...,1])-h+e],-1);return np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)-e
def turn(p,a):
    c,s=np.cos(a),np.sin(a);q=p.copy();q[...,0]=c*p[...,0]+s*p[...,2];q[...,2]=-s*p[...,0]+c*p[...,2];return q
def shoot(D,w,h,cx,cy,sc,pitch=.32,light=(-3.2,2.6,2.6),k=1.15,amb=.10,shadow=True,edge=0,gloss=1.):
    """D(p) gives [(distance, value, zone), ...]. Returns an RGBA picture; the ground is y=0."""
    yy,xx=np.mgrid[0:h,0:w];u=(xx+.5-cx)/sc;v=-(yy+.5-cy)/sc;c,s=np.cos(pitch),np.sin(pitch)
    f=V(0,-s,-c);up=V(0,c,-s);ro=u[...,None]*V(1,0,0)+v[...,None]*up-f*6;t=np.zeros((h,w));F=lambda p:np.minimum.reduce([d for d,_,_ in D(p)])
    for _ in range(90):t=np.minimum(t+np.clip(F(ro+f*t[...,None]),-1,.5)*.75,14)
    p=ro+f*t[...,None];hit=np.abs(F(p))<.02;e=.008
    n=np.stack([F(p+V(*d)*e)-F(p-V(*d)*e) for d in((1,0,0),(0,1,0),(0,0,1))],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
    L=V(*light);l=L-p;l/=np.linalg.norm(l,axis=-1,keepdims=True);dif=np.clip((n*l).sum(-1),0,1);sh=np.ones((h,w));tt=np.full((h,w),.05)
    for _ in range(26):
        d=F(p+l*tt[...,None]);sh=np.minimum(sh,np.clip(10*d/tt,0,1));tt+=np.clip(d,.03,.2)
    X=D(p);m=np.argmin(np.stack([d for d,_,_ in X]),0);al=np.choose(m,[np.broadcast_to(a,(h,w)) for _,a,_ in X]);z=np.choose(m,[np.broadcast_to(a,(h,w)) for _,_,a in X])
    hv=l-f;hv/=np.linalg.norm(hv,axis=-1,keepdims=True);sp=np.clip((n*hv).sum(-1),0,1)**30*sh*gloss
    val=al*(dif*sh*k+amb)+sp*np.where(z==1,.22,.45)+.22*np.clip(n@V(.8,.3,-.5),0,1)*al
    o=np.zeros((h,w,4),np.uint8);o[...,:3]=ink(np.clip(val,0,1)**.85,z);o[...,3]=hit*255
    if shadow:   # where the thing keeps the lamp off the desk
        g=ro+f*((ro[...,1]/s))[...,None];gl=L-g;gl/=np.linalg.norm(gl,axis=-1,keepdims=True);q=np.ones((h,w));tt=np.full((h,w),.04)
        for _ in range(30):d=F(g+gl*tt[...,None]);q=np.minimum(q,np.clip(9*d/tt,0,1));tt+=np.clip(d,.03,.2)
        from lib import bayer
        a=(~hit)&(yy>=edge)&(q<.75)&((1-q)>bayer(w,h)*1.1);o[a]=(11,11,13,255)
    return Image.fromarray(o)
def phone(p,lift=0.,a=.42,hook=True):
    """A 1990s push-button desk phone with a coiled cord."""
    q=turn(p,a);x,y,z=q[...,0],q[...,1],q[...,2]
    top=.30-.20*(z+.55)/1.25   # the face slopes down to the person who dials
    body=np.maximum(box(q,(0,.2,.08),(.72,.42,.66),.10),(y-top-.02)*.95);body=np.maximum(body,-y)
    rest=np.minimum(box(q,(-.52,.36,-.34),(.13,.14,.17),.05),box(q,(.52,.36,-.34),(.13,.14,.17),.05))
    h=q-V(0,.60+lift,-.34);hx=h.copy();hx[...,1]=h[...,1]+.20*h[...,0]**2-.02
    hs=cap(hx,(-.60,.02,0),(.60,.02,0),.115,.115)
    for s in(-1,1):hs=smin(hs,cyl(h,(s*.70,-.10,0),.19,.10,.05),.10)
    kx=(x+.02)/.17;kz=(z-.30)/.155;pad=(np.abs(kx)<1.55)&(np.abs(kz)<2.05)&(np.abs(y-top)<.05);key=pad&(np.abs(kx-np.round(kx))<.31)&(np.abs(kz-np.round(kz))<.30)
    lab=(np.abs(x-.48)<.10)&(np.abs(z-.30)<.22)&(np.abs(y-top)<.05)
    al=np.where(key,1.25,np.where(pad,.18,np.where(lab,1.0,.54)));zn=np.where(key|lab,0,1)
    c=np.full(x.shape,9.)
    for i in range(9 if hook else 0):c=np.minimum(c,np.linalg.norm(q-V(-.80-.045*i,.06+.02*(i%2),-.10+.10*i-.004*i*i),axis=-1)-.055)
    for i in range(0 if hook else 46):c=np.minimum(c,np.linalg.norm(q-V(-.86+.075*max(0,i-7),.06+.02*(i%2),-.10+.11*i),axis=-1)-.055)   # off the hook the cord runs to the player
    return[(body,al,zn),(rest,.5,1),(c,.5,1)]+([(hs,.64,1)] if hook else [])
def mug(p):
    q=turn(p,-.5);x,y,z=q[...,0],q[...,1],q[...,2];b=cyl(q,(0,.42,0),.34,.42,.05);b=np.maximum(b,-cyl(q,(0,.62,0),.275,.52,.03))
    r=np.hypot(np.hypot(x-.36,(y-.42)*.85)-.22,z)-.055;r=np.maximum(r,-(np.hypot(x,z)-.32))
    return[(np.minimum(b,r),np.where(np.abs(y-.42)<.03,.35,1.),0),(cyl(q,(0,.36,0),.29,.32,.01),.10,0)]
def wax(p,h,seed=3):
    """A thick red candle burnt down to height h: a hollow top, runs down the side and a pool around it."""
    x,y,z=p[...,0],p[...,1],p[...,2];a=np.arctan2(z,x);r=np.hypot(x,z);R=.26+.012*np.sin(a*3+seed)
    b=cyl(p,(0,h/2,0),.27,h/2,.05)+.012*np.sin(a*5+seed)
    b=np.maximum(b,-ell(p,(0,h+.05,0),(.20,.13,.20)))
    rng=np.random.RandomState(seed)
    for i in range(9):
        t=rng.uniform(0,6.28);l=rng.uniform(.25,1.)*h;c,s=np.cos(t)*.27,np.sin(t)*.27;b=smin(b,cap(p,(c,h-.03,s),(c*1.06,h-l,s*1.06),.045,.065),.05)
    pool=ell(p,(0,0,0),(.46+.07*np.sin(a*3+seed)+.05*np.sin(a*5+1),.075,.44+.06*np.sin(a*4+seed)))
    for i in range(3):t=rng.uniform(0,6.28);pool=smin(pool,ell(p,(np.cos(t)*.5,0,np.sin(t)*.44),(.17,.05,.15)),.06)
    return smin(b,pool,.10)
def candle(h):
    lit=lambda p:np.clip(.52+.42*np.exp(-((h-p[...,1])/.18)**2),0,1.5)   # the flame shines through the top
    return lambda p:[(wax(p,h),lit(p),1),(cap(p,(0,h-.08,0),(.01,h+.10,0),.022,.018),.05,0)]
def stamp(p):
    """The seal: a turned wooden handle on a brass foot, and a red ink pad."""
    y=p[...,1];b=cyl(p,(0,.12,0),.34,.12,.04);b2=smin(cap(p,(0,.2,0),(0,.75,0),.12,.09),ell(p,(0,1.0,0),(.22,.26,.22)),.12)
    q=turn(p-V(-1.05,0,.5),.3);t=box(q,(0,.08,0),(.42,.09,.32),.04);pad=box(q,(0,.16,0),(.34,.04,.24),.02)
    return[(b,.8,0),(b2,.34,0),(t,.40,0),(pad,.45,1)]
def lamp(p):
    y=p[...,1];r=np.hypot(p[...,0],p[...,2]);base=cyl(p,(0,.05,0),.62,.05,.04);base=smin(base,ell(p,(0,.08,0),(.22,.12,.22)),.08)
    pole=np.maximum(r-.075,np.abs(y-1.5)-1.45);t=np.clip((y-2.42)/.85,0,1);R=1.12-.62*t;sh=np.maximum(np.abs(r-R)*.8-.035,np.abs(y-2.84)-.42)
    ring=np.maximum(np.abs(r-1.10)-.05,np.abs(y-2.43)-.035);chain=np.linalg.norm(p-V(.40,2.22,.5),axis=-1)-.05;chain=np.minimum(chain,cap(p,(.40,2.6,.5),(.40,2.2,.5),.018,.018))
    return[(base,.34,0),(pole,.40,0),(sh,3.2-2.0*t+.9*np.clip(-p[...,0],-1,1),0),(ring,6.,0),(chain,.9,0),(ell(p,(0,2.42,0),(.24,.20,.24)),3.,0)]
def flame(h,f=0,out=False):
    """One of the frames of a flame: bone inside, red at the edge."""
    w=max(5,h//2|1);W=w+4;im=np.zeros((h+2,W,4),np.uint8);yy,xx=np.mgrid[0:h+2,0:W];tall=[1.,.90,1.04,.94][f];bend=[0,.9,-.5,-1.][f]
    t=np.clip(1-(h-yy)/(h*tall),0,1);R=(w/2)*np.sin(np.pi*t**1.7)**.8+.25;d=np.abs(xx-W/2+.5+bend*(1-t)**1.5*w*.35);on=(yy<=h)&(h-yy<=h*tall)
    im[on&(d<=R)]=(236,122,98,255);im[on&(d<=R-1.1)]=(240,233,216,255);return Image.fromarray(im)
def flames(h):
    a=[flame(h,f) for f in range(4)];o=Image.new("RGBA",(a[0].width*4,a[0].height),(0,0,0,0))
    for i,x in enumerate(a):o.paste(x,(i*x.width,0))
    return o
HEIGHTS=(.16,.42,.72,1.05)
def candles(w=44,h=42,sc=25,pitch=.36,shadow=True):
    """Four frames: from a burnt-out puddle to a tall candle. One question costs one step."""
    o=Image.new("RGBA",(w*4,h),(0,0,0,0))
    for i,a in enumerate(HEIGHTS):o.paste(shoot(candle(a),w,h,16,h-9,sc,pitch,shadow=shadow),(i*w,0))
    return o
def button():
    o=Image.new("RGBA",(144,50),(0,0,0,0))
    for i in(0,1):o.paste(shoot(lambda p:phone(p,.17*i),72,50,40,38,30,.55,shadow=False),(i*72,0))
    return o

# ---- what each case leaves on the desk: [slot of the mug, slot of the pen, the big thing on the right, the small one below left]
def torus(p,c,R,r):q=p-V(*c);return np.hypot(np.hypot(q[...,0],q[...,2])-R,q[...,1])-r
at=lambda p,x,z,a=0:turn(p-V(x,0,z),a)
def beer(p):return[(np.maximum(cyl(p,(0,.5,0),.36,.5,.03),-cyl(p,(0,.62,0),.29,.5,.02)),.8,0),(cyl(p,(0,.42,0),.29,.34,.01),.30,0),(torus(p,(.42,.5,0),.2,.05),.7,0)]
def cassette(p):
    q=turn(p,.4);x,z=q[...,0],q[...,2];w=(np.abs(x)<.38)&(np.abs(z)<.12);hole=(np.hypot(np.abs(x)-.24,z)<.09);l=(np.abs(z+.3)<.13)&(np.abs(x)<.6)
    return[(box(q,(0,.08,0),(.8,.08,.5),.03),np.where(hole,1.,np.where(w,.05,np.where(l,1.,.30))),np.where(l&(z>-.24),1,0))]
def thread(p):
    a=at(p,-.55,.1);o=[(cyl(a,(0,.30,0),.24,.24,.02),.62+.2*(np.sin(a[...,1]*60)>0),1),(np.minimum(cyl(a,(0,.04,0),.32,.05,.02),cyl(a,(0,.58,0),.32,.05,.02)),.85,0),(cap(p,(-.2,.03,.45),(.75,.05,.12),.028,.02),1.,0)]
    for i in range(9):o.append((np.linalg.norm(p-V(-.3+.12*i,.03,.42+.12*np.sin(i*.9)),axis=-1)-.035,.6,1))
    for x,z,c in((.35,-.35,.25),(.85,.45,.9),(.95,-.25,.3)):
        q=at(p,x,z);h=np.hypot(np.abs(q[...,0])-.055,np.abs(q[...,2])-.055)<.035;o.append((cyl(q,(0,.05,0),.2,.045,.02),np.where(h,.0,c),0))
    return o
def coat(p):
    x,z=p[...,0],p[...,2];b=box(p,(0,.2,0),(1.0,.2,1.25),.14)+.012*np.sin(x*9+z*3);sl=np.minimum(cap(p,(-.95,.36,-.9),(.35,.44,.5),.17,.15),cap(p,(.95,.36,-.9),(-.25,.44,.85),.17,.15));co=np.minimum(cap(p,(-.42,.42,-1.2),(0,.44,-.5),.12,.05),cap(p,(.42,.42,-1.2),(0,.44,-.5),.12,.05))
    o=[(b,.52,0),(sl,.62,0),(co,.80,0)]
    for i,c in enumerate((.1,.62,1.05)):o.append((cyl(p,(.62,.41,c-.35),.08,.03,.01),.95 if i==1 else .1,int(i==1)))
    return o
def ticket(p):
    q=turn(p,.35);x,z=q[...,0],q[...,2];row=((np.abs(z+.2)<.05)&(np.abs(x)<.6))|((np.abs(z-.02)<.04)&(np.abs(x+.1)<.45))|((np.abs(z-.2)<.04)&(np.abs(x+.2)<.35));h=np.hypot(x-.68,z)<.09
    return[(box(q,(0,.02,0),(.9,.02,.42),.01),np.where(h,.0,np.where(row,.15,1.05)),0),(box(turn(p,-.3),(.25,.05,.75),(.62,.015,.3),.01),.6,0)]
def keys(p):
    o=[(torus(p,(-.3,.05,0),.24,.035),.9,0)]
    for a,l in((.5,.0),(-.25,.1)):q=turn(p-V(-.12,0,0),a);o.append((np.minimum(np.minimum(cyl(q,(.28,.07+l,0),.15,.03,.01),box(q,(.68,.07+l,0),(.34,.03,.045),.01)),box(q,(.9,.07+l,.09),(.05,.03,.07),.01)),.8,0))
    q=turn(p-V(-.62,0,.05),-.5);x,z=q[...,0],q[...,2];o.append((box(q,(-.25,.04,0),(.34,.035,.2),.03),np.where((np.abs(z)<.1)&(np.abs(np.abs(x+.25)-.1)<.05),1.1,.7),1));return o
def toycar(q,c,z=0):
    x,y,w=q[...,0],q[...,1],q[...,2];b=box(q,(0,.2,0),(.62,.12,.29),.08);r=box(q,(-.06,.36,0),(.32,.12,.24),.08);wh=np.minimum.reduce([cap(q,(a,.12,b0-.03),(a,.12,b0+.03),.11,.11) for a in(-.38,.38) for b0 in(-.28,.28)])
    return[(b,np.where((x>.52)&(np.abs(np.abs(w)-.2)<.06),1.2,c),z),(r,np.where((np.abs(x+.06)>.18)&(y<.44),.05,c),z),(wh,.05,0)]
def cars2(p):
    q=at(p,-.28,-.55,.9);k=at(p,.32,.62,-.35);x,z=p[...,0],p[...,2];l=(np.abs(np.mod(x+.55,1.1)-.55)<.04);o=toycar(q,1.05)+toycar(k,.34);o.append((box(p,(0,.01,0),(1.15,.01,1.4),.005),np.where(l,1.,.36),0));o.append((cap(p,(-1.0,.09,1.0),(-.3,.09,1.25),.06,.06),.8,1));return o
def cone(p):
    y=p[...,1];R=.40-.34*np.clip(y,0,1.2);c=(np.maximum(np.hypot(p[...,0],p[...,2])-R,np.abs(y-.62)-.56))*.85
    return[(c,np.where((np.abs(y-.62)<.13),1.1,.66),np.where(np.abs(y-.62)<.13,0,1)),(box(p,(0,.05,0),(.55,.05,.55),.03),.5,1)]
def ruler(p):
    o=[];P=[(-1.15,.35),(-.45,-.35),(.25,.35),(.95,-.35)]
    for i in range(3):
        (a,b),(c,d)=P[i],P[i+1];g=np.arctan2(d-b,c-a);q=turn(p-V((a+c)/2,0,(b+d)/2),g);x=q[...,0];o.append((box(q,(0,.06+.03*(i%2),0),(.54,.03,.085),.01),np.where((np.abs(np.mod(x,.12)-.06)>.045)&(q[...,2]>.0),.1,1.),0));o.append((cyl(p,(c,.10,d),.05,.03,.01),.3,0))
    return o
def warped(p):
    q=turn(p,.12);x,z=q[...,0],q[...,2];k=q.copy();k[...,1]=q[...,1]-.34*(z/1.3)**2-.18*x*z/1.3;b=box(k,(0,.09,0),(.85,.07,1.3),.03)*.8;fr=(np.abs(x)>.62)|(np.abs(z)>1.05);ed=(np.abs(np.abs(x)-.62)<.035)&(np.abs(z)<1.08)|(np.abs(np.abs(z)-1.05)<.035)&(np.abs(x)<.64)
    return[(b,np.where(ed,.12,np.where(fr,.66,.54)+.10*(np.sin(x*22+2*np.sin(z*3))>.4)),0),(cyl(k,(.72,.22,.1),.09,.10,.03),1.,0),(cap(k,(.70,.30,.1),(.2,.2,.55),.035,.035),.8,1)]
def gauge(p):
    x,z=p[...,0],p[...,2];r=np.hypot(x,z);a=np.arctan2(z,x);t=(np.abs(np.mod(a,.5236)-.26)>.2)&(r>.44)&(r<.56)&(z<.3);n=(np.abs(x*.6+z*.8)<.035)&(x*.8-z*.6>-.1)&(x*.8-z*.6<.45)
    return[(cyl(p,(0,.12,0),.72,.12,.05),np.where(n,.7,np.where(t,.1,np.where(r<.6,1.05,.36))),np.where(n&(r<.6),1,0))]
def remote(p):
    q=turn(p,.45);x,z=q[...,0],q[...,2];k=(np.abs(np.mod(x,.2)-.1)<.055)&(np.abs(np.abs(z)-.11)<.055)&(np.abs(x+.05)<.6);on=(np.hypot(x-.78,z)<.08)
    return[(box(q,(0,.1,0),(.98,.10,.27),.06),np.where(on,1.,np.where(k,1.,.24)),np.where(on,1,0))]
def telly(p):
    """Lying on its back, the way it left the café: screen up, two knobs, a speaker and the aerial."""
    q=turn(p,-.12);x,y,z=q[...,0],q[...,1],q[...,2];s=np.maximum(np.abs(x+.26)/.60,np.abs(z-.05)/.52);s=(s<1)&((np.abs(x+.26)/.60)**4+(np.abs(z-.05)/.52)**4<1.1);fr=(~s)&(np.abs(x+.26)<.70)&(np.abs(z-.05)<.62)
    kn=(np.hypot(x-.72,z+.34)<.13)|(np.hypot(x-.72,z+.02)<.13);sp=(np.abs(x-.72)<.15)&(z>.22)&(z<.62)&(np.abs(np.mod(z,.1)-.05)<.022);gl=(np.abs(x+.42+z*.5)<.05)|(np.abs(x+.26+z*.5)<.025)
    return[(box(q,(0,.3,.05),(1.02,.30,.78),.07),np.where(s,np.where(gl,.85,.10),np.where(fr,.20,np.where(kn,1.1,np.where(sp,.05,.62)))),0),(cap(q,(.1,.2,-.72),(-.85,.25,-1.45),.035,.03),1.,0),(cap(q,(.1,.2,-.72),(.80,.25,-1.50),.035,.03),1.,0),(cap(q,(.6,.05,.8),(.9,.05,1.25),.05,.05),.5,0),(cap(q,(.9,.05,1.25),(.35,.05,1.40),.05,.04),.5,0),(box(q,(.26,.06,1.40),(.1,.05,.08),.02),.9,1)]
def torch(p):q=turn(p,.5);x=q[...,0];return[(cap(q,(-.8,.16,0),(.35,.16,0),.15,.15),np.where(np.abs(x+.2)<.06,.9,.20),0),(cap(q,(.35,.18,0),(.68,.2,0),.17,.25),.55,0),(cyl(turn(q,0),(.9,.2,0),.12,.1,.02),1.2,0)]
def bandage(p):
    a=at(p,-.45,0);r=np.hypot(a[...,0],a[...,2]);q=turn(p,.25);return[(np.maximum(cyl(a,(0,.24,0),.40,.24,.03),-cyl(a,(0,.3,0),.10,.4,.01)),np.where((a[...,1]>.45)&(np.sin(r*70)>.3),.55,1.),0),(box(q,(.35,.03,.22),(.75,.02,.2),.01)+.01*np.sin(q[...,0]*9),1.,0),(np.minimum(box(q,(.75,.06,.22),(.12,.02,.035),.005),box(q,(.75,.06,.22),(.035,.02,.12),.005)),.75,1)]
def crate(p):
    q=turn(p,-.12);x,y,z=q[...,0],q[...,1],q[...,2];b=np.maximum(box(q,(0,.3,0),(1.0,.3,1.25),.02),-box(q,(0,.42,0),(.86,.34,1.11),.02));gap=(np.abs(np.mod(y,.2)-.02)<.025)|((np.abs(np.mod(x+.1,.42))<.03)&(y<.12))
    o=[(b,np.where(gap,.08,.62),0)]
    for i,(u,v) in enumerate(((-.5,-.75),(.05,-.8),(.55,-.6),(-.4,-.2),(.2,-.25),(-.55,.35),(.0,.35),(.55,.2),(-.3,.85),(.35,.8))):o.append((np.minimum(ell(q,(u,.36,v),(.25,.24,.25)),cap(q,(u,.55,v),(u+.05,.70,v),.02,.02)),(.78,.5,.9,.62)[i%4],int(i in(4,8))))
    return o
def medicine(p):q=turn(p,.6);x=q[...,0];return[(cap(q,(-.5,.24,0),(.3,.24,0),.24,.24),np.where(np.abs(x+.15)<.28,1.05,.28),np.where((np.abs(x+.15)<.05)|(np.abs(x+.15)>.28),0,0)),(cap(q,(.45,.24,0),(.78,.24,0),.13,.13),.9,0),(ell(p,(.55,.06,.6),(.12,.07,.1)),1.,0),(ell(p,(.2,.06,.75),(.12,.07,.1)),.9,1)]
def gavel(p):
    q=turn(p,.35);x=q[...,0];return[(cap(q,(-.15,.2,0),(1.15,.14,0),.07,.085),.40,0),(np.maximum(np.hypot(q[...,0]+.35,q[...,1]-.24)-.23,np.abs(q[...,2])-.48),np.where(np.abs(np.abs(q[...,2])-.34)<.05,.95,.45),0),(cyl(p,(-.75,.06,.75),.0,.0),.3,0)][:2]
def verdicts(p):
    a=turn(p-V(-.1,0,-.35),.18);b=turn(p-V(.15,.30,.45),-.22);o=[]
    for q,c,z in((a,.30,0),(b,.95,0)):
        x,w=q[...,0],q[...,2];o.append((box(q,(0,.14,0),(.82,.13,.95),.03),np.where((np.abs(w+.35)<.09)&(np.abs(x)<.45)|(np.abs(w+.05)<.03)&(np.abs(x)<.35),1.-c*.9,c),0));o.append((box(q,(.5,.15,0),(.07,.145,.96),.01),.75 if c<.5 else .4,int(c<.5)))
    o.append((cyl(b,(.5,.31,.5),.17,.03,.02),.8,1));return o
def shards(p):
    o=[(ell(p,(-.35,.26,-.1),(.42,.30,.36))+.03*np.sin(p[...,0]*13)*np.sin(p[...,2]*11),.50,0)]
    for x,z,a,l in((.45,.2,.3,.38),(.25,.72,1.2,.3),(.85,-.25,2.,.25),(-.45,.7,.7,.26),(.75,.75,2.6,.2)):q=at(p,x,z,a);o.append((np.maximum(box(q,(0,.03,0),(l,.018,l*.6),.0),(q[...,0]*.6+q[...,2]*.9-l*.12)),1.1,0))
    return o
def crowbar(p):q=turn(p,.42);return[(np.minimum.reduce([cap(q,(-1.05,.1,0),(.8,.1,0),.075,.075),cap(q,(.8,.1,0),(1.05,.1,-.22),.08,.07),cap(q,(1.05,.1,-.22),(.86,.08,-.46),.07,.05),cap(q,(-1.05,.1,0),(-1.28,.16,.08),.075,.03)]),np.where(np.abs(q[...,0]+.3)<.3,.62,.42),np.where(np.abs(q[...,0]+.3)<.3,1,0))]
def tornlock(p):
    q=turn(p,-.2);x,z=q[...,0],q[...,2];w=np.maximum(box(q,(0,.14,0),(.78,.14,1.2),.02),(np.abs(z)-1.0+.22*np.abs(np.sin(x*9))+.1*np.sin(x*23)))*.8
    return[(w,.60+.10*(np.sin(x*18+np.sin(z*3))>.3),0),(box(q,(.05,.32,0),(.34,.05,.62),.03),.95,0),(np.minimum(cyl(q,(.05,.48,-.28),.17,.14,.06),cyl(q,(.05,.40,-.28),.09,.12,.02)),.8,0),(np.minimum(cyl(q,(.05,.38,.26),.07,.02,.0),box(q,(.05,.38,.38),(.03,.02,.12),.0)),.02,0)]+[(cap(p,(a,.05,b),(c,.07,d),.04,.012),.9,0) for a,b,c,d in((-.9,1.1,-.5,1.35),(.7,1.2,1.0,.9),(-1.0,-.6,-.8,-1.1))]
def walkie(p):
    q=turn(p,.3);x,z=q[...,0],q[...,2];g=(np.abs(np.mod(z,.12)-.06)<.03)&(np.abs(x)<.2)&(z>.05)&(z<.55);on=np.hypot(x-.17,z+.42)<.07
    return[(box(q,(0,.16,.1),(.33,.15,.68),.06),np.where(g,.02,np.where(on,1.,np.where((np.abs(z+.22)<.1)&(np.abs(x)<.2),1.,.34))),np.where(on,1,0)),(cap(q,(-.2,.18,-.55),(-.2,.2,-1.25),.055,.04),.3,0),(cyl(q,(.18,.2,-.62),.08,.12,.02),.8,0)]
# December to May
def floppies(p):
    o=[]
    for i,(x,z,a,c,r) in enumerate(((-.40,.0,.35,.30,0),(.45,.05,-.25,.55,1))):
        q=turn(p-V(x,.0,z),a);u,w=q[...,0],q[...,2];l=(np.abs(u)<.34)&(w>.02)&(w<.44);sh=(np.abs(u-.03)<.26)&(w<-.18)&(w>-.52);o.append((box(q,(0,.05,0),(.50,.045,.52),.02),np.where(l,np.where(np.abs(np.mod(w,.13)-.06)<.025,.2,1.1),np.where(sh,.95,c)),np.where(l,0,r)))
    return o
def keyboard(p):
    q=turn(p,-.10);x,y,z=q[...,0],q[...,1],q[...,2];k=(np.abs(np.mod(x,.24)-.12)<.088)&(np.abs(np.mod(z,.24)-.12)<.088)&(np.abs(z)<1.18)&(np.abs(x)<.72);sp=(np.abs(x-.60)<.09)&(np.abs(z)<.5);r=(x<-.48)&(z<-.96)
    return[(box(q,(0,.10,0),(.86,.10,1.32),.05),np.where(k|sp,1.15,.42),np.where(k&r,1,0)),(cap(q,(.2,.08,-1.3),(.45,.05,-1.62),.05,.04),.3,0)]
def mouse(p):
    q=turn(p,.4);x,z=q[...,0],q[...,2];b=ell(q,(0,.08,0),(.36,.26,.52));b=np.maximum(b,-(q[...,1]-.01));o=[(b,np.where((np.abs(x)<.03)&(z<-.05)|(np.abs(z+.07)<.03),.15,.95),0)]
    for i in range(22):o.append((np.linalg.norm(q-V(.10*np.sin(i*.5),.04,-.5-.05*i),axis=-1)-.04,.35,0))
    return o
def tableleg(p):
    q=turn(p,.12);x=q[...,0];R=.13+.05*np.sin(x*7.5)+.03*np.sin(x*17);o=[(np.maximum(np.hypot(q[...,1]-.2,q[...,2])-R,np.abs(x)-1.05)*.7,np.where(np.abs(np.sin(x*8.5))<.18,.4,.80),0),(box(q,(-1.18,.2,0),(.16,.16,.16),.02),.80,0)]
    return o+[(cap(p,(.2,.04,.55),(.8,.06,.45),.03,.02),1.1,0)]
def setting(p):
    """One place laid at a table: a plate, a fork, a knife and a napkin with a red band."""
    x,z=p[...,0],p[...,2];r=np.hypot(x,z);o=[(np.maximum(cyl(p,(0,.07,0),.78,.06,.03),-cyl(p,(0,.16,0),.60,.07,.03)),np.where(np.abs(r-.70)<.02,.5,1.1),0)]
    f=p-V(-1.0,0,0);k=p-V(1.0,0,0);o.append((cap(f,(0,.05,.75),(0,.05,-.25),.045,.04),.85,0));o.append((box(f,(0,.05,-.32),(.13,.025,.05),.01),.85,0));o+=[(cap(f,(u,.05,-.35),(u,.05,-.72),.022,.018),.85,0) for u in(-.10,0,.10)]
    o+=[(cap(k,(0,.05,.75),(0,.05,.15),.05,.045),.5,0),(box(k,(-.01,.05,-.30),(.07,.02,.45),.02),1.05,0)]
    q=turn(p,.35);o+=[(box(q,(0,.17,0),(.16,.05,.46),.04),1.15,0),(box(q,(0,.18,.02),(.18,.055,.07),.01),.95,1)];return o
def hotelbell(p):
    y=p[...,1];return[(np.maximum(ell(p,(0,.16,0),(.55,.48,.55)),-(y-.16)),1.05,0),(cyl(p,(0,.08,0),.64,.08,.03),.25,0),(cyl(p,(0,.68,0),.09,.06,.02),.95,1),(box(turn(p,.3),(.95,.02,.2),(.3,.015,.4),.0),1.1,0)]
def rope(p):
    o=[];pts=[V(.55*np.cos(t)*(1-.012*i),.07+.004*i,.40*np.sin(t)*(1-.012*i)) for i,t in((i,i*.42) for i in range(34))]
    for i,q in enumerate(pts):o.append((np.linalg.norm(p-q,axis=-1)-.095,.95 if i%2 else .55,0))
    for i in range(9):o.append((np.linalg.norm(p-V(.6+.09*i,.07,.1+.03*i),axis=-1)-(.09 if i<8 else .05),.95 if i%2 else .55,0))
    for k in(-1,0,1):o.append((cap(p,(1.32,.06,.34),(1.55,.05,.36+.13*k),.03,.012),1.1,0))
    return o
def bowl(p):
    """A dog's bowl, empty, with a name scratched into it."""
    y=p[...,1];r=np.hypot(p[...,0],p[...,2]);b=np.maximum(np.abs(r-(1.0-.28*np.clip(y/.45,0,1)))*.8-.05,np.abs(y-.22)-.22);a=np.arctan2(p[...,2],p[...,0])
    c=turn(p-V(0,0,1.35),.15);u,w=c[...,0],c[...,2];return[(b,.95,0),(cyl(p,(0,.05,0),.90,.05,.01),.34,0),(ell(p,(.15,.13,.05),(.35,.05,.25)),.10,0),(np.maximum(np.abs(np.hypot(u,w*1.5)-.50)-.05,np.abs(c[...,1]-.06)-.05),.5,1),(cyl(c,(.0,.05,.36),.12,.03,.01),1.2,0)]
def shells(p):
    o=[]
    for x,z,a,r in((-.4,-.15,.5,1),(.35,.25,-.7,1)):q=turn(p-V(x,0,z),a);u=q[...,0];o.append((np.maximum(np.hypot(q[...,1]-.17,q[...,2])-.17,np.abs(u)-.42),np.where(u<-.22,1.15,.75),np.where(u<-.22,0,1)))
    return o
def wire(p):
    """The wire that held a jaw together."""
    o=[]
    for i in range(30):t=i*.62;o.append((np.linalg.norm(p-V(-.75+.045*i,.12+.09*np.sin(t),.12*np.cos(t)),axis=-1)-.035,1.1,0))
    q=turn(p,.5);o+=[(cap(q,(.35,.05,.45),(1.05,.05,.12),.045,.03),.6,0),(cap(q,(.35,.05,.15),(1.05,.05,.45),.045,.03),.6,0),(torus(q,(.22,.05,.55),.13,.035),.75,1),(torus(q,(.22,.05,.05),.13,.035),.75,1)];return o
def keyring(p):
    o=[(torus(p,(0,.07,-.55),.42,.05),.95,0)]
    for i,a in enumerate((-.75,-.35,.02,.42,.8)):
        q=turn(p-V(.42*np.sin(a),0,-.55+.42*np.cos(a)),-a+1.571);l=.95+.1*(i%2);o.append((np.minimum.reduce([torus(q,(.16,.07+.03*(i%2),0),.13,.04),box(q,(.25+l/2,.07+.03*(i%2),0),(l/2,.03,.045),.01),box(q,(.16+l,.07+.03*(i%2),.11),(.06,.03,.10),.01),box(q,(.0+l,.07+.03*(i%2),.09),(.04,.03,.08),.01)]),(.75,1.05,.6)[i%3],int(i==3)))
    return o
def bedslip(p):
    q=turn(p,-.2);x,z=q[...,0],q[...,2];t=((np.abs(z+.28)<.07)&(np.abs(x)<.55))|((np.abs(np.mod(z,.17)-.08)<.03)&(z>-.12)&(z<.42)&(np.abs(x+.1)<.5));s=np.abs(np.hypot(x-.5,z-.28)-.15)<.035
    return[(box(q,(0,.03,0),(.85,.02,.55),.01),np.where(s,.9,np.where(t,.15,1.1)),np.where(s,1,0)),(cap(q,(-.55,.06,-.42),(-.15,.06,-.42),.03,.03),.7,0)]
def saw(p):
    q=turn(p,-.18);x,z=q[...,0],q[...,2];e=.34-.14*np.clip((x+.3)/1.3,0,1);b=np.maximum(box(q,(.35,.06,0),(.90,.02,.40),.0),np.abs(z+.02)-e+.045*np.abs(np.mod(x*9,1)-.5)*(z>0))
    h=np.maximum(box(q,(-.78,.09,.02),(.30,.07,.36),.10),-box(q,(-.80,.09,.02),(.12,.2,.17),.05));return[(b*.8,1.05,0),(h,.55,1)]
def bigbranch(p):
    q=turn(p,.25);o=[(cap(q,(0,.14,-1.5),(-.1,.12,1.3),.16,.09),.42,0)]
    for a,b,c,d in((-.05,-.7,.75,-1.2),(-.05,-.1,-.8,.45),(-.05,.35,.65,.95),(.35,-.95,.72,-.55),(-.5,.25,-.55,.85),(-.1,1.2,.25,1.55)):
        o.append((cap(q,(a,.13,b),(c,.12,d),.07,.03),.5,0))
        for k in(.55,.8,1.):o.append((ell(q,(a+(c-a)*k+.05,.18,b+(d-b)*k),(.075,.07,.075)),1.25,int(k==.8 and a==.35)))
    return o
def jam(p):
    y=p[...,1];return[(cyl(p,(0,.38,0),.36,.38,.08),np.where(np.abs(y-.34)<.17,1.1,.45),np.where(np.abs(y-.34)<.17,0,1)),(cyl(p,(0,.82,0),.38,.08,.03),np.where(np.abs(np.sin(np.arctan2(p[...,2],p[...,0])*7))<.4,.4,1.05),0),(ell(p,(.72,.12,.35),(.14,.13,.14)),.85,1),(cap(p,(.72,.2,.35),(.95,.3,.05),.02,.02),.5,0)]
def coinrow(p):
    o=[]
    for x,z,n in((-.7,.1,5),(-.25,-.15,3),(.2,.12,2),(.65,-.05,1)):
        for i in range(n):o.append((cyl(p,(x+.02*(i%2),.05+.09*i,z),.19,.04,.015),.95-.25*(i%2),0))
    return o+[(cyl(p,(1.05,.05,.25),.19,.04,.015),.8,1)]
def ledger(p):
    """A ledger lying open: every line has a name, and two of them are in red."""
    q=turn(p,.08);x,y,z=q[...,0],q[...,1],q[...,2];k=q.copy();k[...,1]=y-.10*np.exp(-(x/.35)**2)*-1;u=np.abs(x)-.52;ln=(np.abs(np.mod(z,.18)-.09)<.028)&(np.abs(u)<.34-.12*(np.floor(z*5.5)%3==0))&(np.abs(z)<1.05);rd=ln&(x>0)&((np.abs(z-.27)<.07)|(np.abs(z+.45)<.07));c=np.abs(x)<.03
    return[(box(q,(0,.05,0),(1.08,.05,1.28),.03),.30,1),(box(q,(0,.13,0),(1.0,.07,1.20),.04),np.where(c,.2,np.where(rd,.9,np.where(ln,.25,1.1))),np.where(rd,1,0)),(cap(q,(.75,.24,.9),(.1,.26,.2),.05,.03),.3,0)]
def wetstamp(p):
    y=p[...,1];q=turn(p-V(.75,0,.2),.3);x,z=q[...,0],q[...,2];s=np.abs(np.hypot(x,z)-.22)<.05;return[(box(p-V(-.35,0,0),(0,.14,0),(.36,.14,.28),.04),.55,0),(cap(p,(-.35,.3,0),(-.35,.8,0),.10,.14),.35,1),(box(q,(0,.02,0),(.42,.015,.4),.0),np.where(s,.9,1.1),np.where(s,1,0))]
def roll(p):
    """A roll of stickers. There are a thousand on one."""
    q=turn(p-V(-.45,0,0),.0);r=np.hypot(q[...,0],q[...,2]);o=[(np.maximum(cyl(q,(0,.20,0),.48,.20,.03),-cyl(q,(0,.3,0),.20,.5,.0)),np.where(np.sin(r*80)>.4,.6,1.05),0)]
    for i in range(3):k=turn(p-V(.30+.40*i,0,.36-.10*i),-.25);x,z=k[...,0],k[...,2];o.append((box(k,(0,.03+.01*i,0),(.20,.015,.20),.0),np.where((np.abs(x)<.13)&(np.abs(z)<.15)&~((z<-.07)&(np.abs(np.abs(x)-.065)<.03)),.95,1.1),np.where((np.abs(x)<.13)&(np.abs(z)<.15)&~((z<-.07)&(np.abs(np.abs(x)-.065)<.03)),1,0)))
    return o
def hat(p):
    """The hat went round the street. There are coins in it and one folded note."""
    y=p[...,1];r=np.hypot(p[...,0],p[...,2]*1.12);o=[(np.maximum(np.abs(r-1.02)-.30,np.abs(y-.30)-.035),.42,0),(np.maximum(np.abs(r-.74)*.85-.05,np.abs(y-.18)-.18),.50,0),(cyl(p,(0,.05,0),.72,.05,.0),.12,0)]
    for x,z,c in((-.3,-.2,.9),(.1,-.35,.65),(.35,.0,1.),(-.05,.05,.8),(-.38,.25,.7),(.18,.36,.95),(.42,-.32,.7),(-.12,.45,.9)):o.append((cyl(p,(x,.14,z),.15,.035,.01),c,0))
    o.append((box(turn(p-V(.05,.2,.0),.6),(0,.02,0),(.24,.03,.13),.0),1.1,1));return o
def sbrick(p):
    q=turn(p,-.3);x,y,z=q[...,0],q[...,1],q[...,2];pa=np.abs(x+.05)<.34;return[(box(q,(0,.2,0),(.80,.2,.40),.04),np.where(pa,1.1,.55),0),(box(q,(-.05,.41,0),(.37,.015,.43),.0),np.where(np.abs(np.mod(z,.16)-.08)<.03,.3,1.1),0)]
def bulb(p):
    """A spare bulb for a street lamp."""
    q=turn(p,.5);return[(ell(q,(-.35,.36,0),(.46,.36,.40)),1.2,0),(cap(q,(.02,.30,0),(.34,.24,0),.20,.17),.95,0),(cap(q,(.34,.24,0),(.72,.20,0),.16,.15),np.where(np.sin(q[...,0]*46)>0,.35,.8),0)]
def points(p):
    """Three pencils, sharpened, side by side."""
    o=[]
    for i,(z,m) in enumerate(((-.42,0),(0,1),(.40,0))):q=turn(p,-.16+.05*i);o+=[(cap(q,(-.95,.09,z),(.62,.09,z),.085,.085),.62 if not m else .9,m),(cap(q,(.62,.09,z),(.92,.09,z),.075,.01),1.15,0)]
    return o
def cake(p):
    """One cake, eleven years, nobody came for it."""
    y=p[...,1];return[(cyl(p,(0,.04,0),1.0,.04,.02),.95,0),(cyl(p,(0,.30,0),.70,.24,.05),np.where(np.abs(y-.3)<.04,.3,.75),0),(cyl(p,(0,.55,0),.72,.05,.03),1.15,0),(cap(p,(0,.6,0),(0,.95,0),.05,.05),.9,1)]
CASES={'third':(mug,bulb,cake,points),'web':(mug,floppies,keyboard,mouse),'tables':(mug,tableleg,setting,hotelbell),'dog':(mug,rope,bowl,shells),'jaw':(mug,wire,keyring,bedslip),'tree':(mug,saw,bigbranch,jam),'candor':(mug,coinrow,ledger,wetstamp),'tax':(mug,roll,hat,sbrick),'coat':(mug,thread,coat,ticket),'parking':(mug,keys,cars2,cone),'kitchen':(mug,ruler,warped,gauge),'television':(mug,remote,telly,torch),'nose':(beer,bandage,crate,medicine),'courts':(mug,gavel,verdicts,shards),'door':(cassette,crowbar,tornlock,walkie)}
