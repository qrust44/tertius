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
def shoot(D,w,h,cx,cy,sc,pitch=.32,light=(-3.2,2.6,2.6),k=1.15,amb=.10,shadow=True,edge=0):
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
    hv=l-f;hv/=np.linalg.norm(hv,axis=-1,keepdims=True);sp=np.clip((n*hv).sum(-1),0,1)**30*sh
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
def pen(p):
    x=p[...,0];b=cap(p,(-1.,.09,0),(.75,.09,0),.085,.085);n=cap(p,(.75,.09,0),(1.05,.07,0),.07,.015);c=cap(p,(-.95,.19,0),(-.35,.18,0),.025,.025)
    return[(b,np.where(np.abs(x+.15)<.05,.9,.16),0),(n,1.,0),(c,1.,0)]
def pile(p):
    """Older files, tied with a string. This desk had an owner before you."""
    o=[]
    for i,(a,al) in enumerate(((.10,.40),(-.06,.55),(.03,.36),(-.12,.52))):q=turn(p,a);o.append((box(q,(.02*i,.07+.13*i,0),(1.0,.055,1.35),.02),al,0))
    q=turn(p,-.12);y=q[...,1];o.append((np.minimum(box(q,(0,.28,0),(1.04,.32,.03),.01),box(q,(.1,.28,0),(.03,.32,1.39),.01)),.22,0));o.append((box(q,(-.25,.535,-.75),(.45,.02,.22),.01),1.15,0));return o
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
