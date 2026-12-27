"""Portraits are numbers, not drawings: a head model, one lamp and a dither. Add a line to CH for a new face."""
import numpy as np, math, random
from PIL import Image, ImageDraw
from lib import smin,ell,cap,sm,ink,calm,blur,moved
# characters: numbers, not drawings
CH={
'iris':dict(pin=1,hair='wave',jaw=.44,jawy=-.42,chin=.14,nose=.060,nosew=.85,cheek=.16,brow=.022,eye=1.12,lash=1,lips=.50,mane=.46),
'theo':dict(pin=2,jaw=.54,jawy=-.44,chin=.20,hair='part',nose=.075,skin=.95,glasses=1,coat='suit',brow=.036),
'dario':dict(pin=3,jaw=.46,hair='short',skin=.50,nose=.085,nosew=1.35,coat='hood',brow=.034),
'rufus':dict(pin=3,jaw=.60,jawy=-.40,face=1.10,hair='bald',beard=1,skin=.86,nose=.10,coat='crew',brow=.044),
'milo':dict(jaw=.40,jawy=-.46,chin=.13,hair='curl',skin=.92,nose=.055,coat='hood',brow=.024,eye=1.1),
'silas':dict(jaw=.42,jawy=-.52,chin=.17,face=.96,hair='long',hat=1,skin=.74,nose=.085,coat='collar',brow=.040,cheek=.10,stub=1),
'magnus':dict(pin=1,tie=1,jaw=.60,jawy=-.42,face=1.06,chin=.21,hair='sides',skin=.90,nose=.07,coat='suit',brow=.050,cheek=.15),
'abel':dict(jaw=.43,jawy=-.50,chin=.16,face=.97,hair='short',skin=.62,nose=.078,nosew=1.1,coat='collar',brow=.044,cheek=.09,stub=1,plaster=1,hat=2),
'vera':dict(jaw=.45,jawy=-.44,hair='bun',mane=.62,skin=.84,nose=.066,coat='suit',brow=.026,old=1,glasses=1,lash=1,lips=.66),
'nora':dict(pin=2,jaw=.42,jawy=-.44,chin=.13,hair='bob',mane=.20,skin=.62,nose=.058,cheek=.17,coat='collar',brow=.030,eye=1.10,lash=1,lips=.42),
'ada':dict(jaw=.42,jawy=-.44,chin=.15,face=.97,hair='bob',mane=.88,skin=.93,nose=.074,nosew=1.05,coat='collar',brow=.022,eye=1.06,lash=1,old=1,lips=.62,cheek=.13),
'otis':dict(jaw=.50,jawy=-.50,chin=.17,face=.98,hair='long',mane=.66,beard=1,skin=.60,nose=.095,nosew=1.2,coat='crew',brow=.052,old=1),
}
EX={'calm':dict(),
'nervous':dict(gx=.085,gy=-.02,bi=.085,bo=-.055,mo=.012,mw=.62,mc=-.02,turn=.20,tilt=.07,lid=.03),
'angry':dict(gx=-.02,bi=-.075,bo=.06,mo=.006,mc=-.05,turn=-.16,tilt=.05,lid=-.025),
'smile':dict(gx=.02,bi=.02,bo=.02,mc=.075,mw=1.12,mo=.004,turn=.05,tilt=-.05,lid=-.03),
'away':dict(gx=.115,gy=-.05,bi=.05,bo=-.03,mw=.78,mc=-.03,turn=.52,tilt=.13,lid=-.045),
'caught':dict(gx=.0,gy=-.045,bi=.06,bo=-.03,mo=.045,mw=.7,tilt=-.10,lid=.0)}
def parts(p0,C,E):
    a=.42+E.get('turn',0);t=E.get('tilt',0);g=C.get
    c,s=math.cos(a),math.sin(a);p=p0.copy()
    p[...,0]=c*p0[...,0]+s*p0[...,2];z=-s*p0[...,0]+c*p0[...,2]
    ct,st=math.cos(t),math.sin(t);y=p0[...,1];p[...,1]=ct*y+st*z;p[...,2]=-st*y+ct*z
    q=sm(p);fw=g('face',1);jy=g('jawy',-.40);jw=g('jaw',.47)
    f=ell(p,(0,.2,0),(.70*fw,.88,.80))
    f=smin(f,ell(p,(0,jy,.20),(jw,.56,.50)),.22)
    f=smin(f,ell(p,(0,jy-.40,.42),(g('chin',.17),.13,.17)),.14)
    f=smin(f,ell(q,(.36,-.13,.50),(.20,.15,g('cheek',.18))),.16)
    f=-smin(-f,ell(q,(.27,.10,.78),(.19,.12,.17)),.10)
    f=smin(f,cap(q,(.08,.235,.76),(.42,.23,.60),.055,.035),.07)
    n=g('nose',.085);f=smin(f,cap(p,(0,.17,.76),(0,-.20,.89+n),.05,n),.06)
    f=smin(f,ell(q,(.09*g('nosew',1),-.22,.84),(.065,.055,.08)),.04)
    f=smin(f,cap(q,(0,-.47,.755),(.17,-.49,.67),.04,.018),.03)
    f=smin(f,cap(q,(0,-.56,.74),(.13,-.555,.67),.045,.02),.04)
    f=smin(f,ell(q,(.70*fw,-.02,-.02),(.08,.20,.13)),.04)
    f=smin(f,cap(p0,(0,-.6,-.12),(0,-1.5,-.2),.30*fw,.36),.12)
    ez=g('eye',1);eye=ell(q,(.27,.10,.60),(.135*ez,.085*ez,.12));H=g('hair','bob')
    x,yy=p[...,0],p[...,1]
    if H=='bob':
        h=ell(p,(0,.34,-.10),(.83,.86,.90));h=smin(h,cap(q,(.68,.2,-.12),(.70,-.62,.02),.24,.20),.2)
        h=np.maximum(h,-ell(p,(.05,-.12,.95),(.60,.70,.75)))+.012*np.sin(x*38+4*np.sin(yy*3))
    elif H=='wave':   # parted on the left, falls in one wave to the jaw and turns in, tucked behind the near ear
        h=ell(p,(.02,.44,-.12),(.82,.82,.88))
        h=smin(h,ell(p,(-.74,.02,.02),(.25,.70,.44)),.12);h=smin(h,ell(p,(-.70,-.50,.10),(.25,.30,.34)),.12)
        h=smin(h,ell(p,(.76,.02,.02),(.26,.72,.50)),.12);h=smin(h,ell(p,(.72,-.52,.12),(.27,.30,.36)),.12)
        h=np.maximum(h,-ell(p,(-.02,-.14,1.0),(.62,.88,.74)))
        h=smin(h,cap(p,(-.26,1.04,.40),(.40,.80,.64),.11,.17),.10);h=smin(h,cap(p,(.40,.80,.64),(.72,.16,.46),.17,.12),.10);h=smin(h,cap(p,(-.26,1.04,.40),(-.70,.36,.46),.12,.11),.10)
        h=np.maximum(h,-(yy+.72+.05*np.sin(p[...,2]*5)))
        gr=p[...,2]*13+2.6*np.sin(yy*2.4+.6)+x*2;h=h+.013*np.sin(gr)
    elif H=='part':   # short sides, longer top combed over from a parting
        h=ell(p,(0,.40,-.14),(.735,.80,.84));h=np.maximum(h,-ell(p,(0,-.10,.95),(.70,.88,.80)))
        tp=cap(p,(-.34,.90,.34),(.40,.96,.26),.17,.24);tp=smin(tp,cap(p,(-.30,1.0,-.10),(.34,1.02,-.20),.20,.24),.16)
        h=smin(h,tp,.08);h=np.maximum(h,-(yy+.12+.5*np.maximum(z*0+p[...,2],0)));h=h+.012*np.sin(p[...,2]*20+x*9)
    elif H=='sides':   # what is left of it, cut close
        h=ell(p,(0,.22,-.06),(.735*fw,.86,.86));h=np.maximum(h,yy-.52+.25*p[...,2]);h=np.maximum(h,-(yy+.16));h=np.maximum(h,p[...,2]-.16)
    elif H=='side':
        h=ell(p,(.04,.46,-.10),(.78,.74,.86));h=smin(h,ell(p,(.22,.98,.30),(.50,.20,.42)),.18)
        h=np.maximum(h,-ell(p,(-.02,-.10,.92),(.70,.88,.78)))+.010*np.sin(x*30+yy*22)
    elif H=='short':
        h=ell(p,(0,.44,-.10),(.76,.76,.84));h=np.maximum(h,-ell(p,(0,-.06,.95),(.72,.80,.72)))+.012*np.sin(x*50)*np.sin(yy*50)
    elif H=='bun':
        h=ell(p,(0,.42,-.12),(.75,.74,.86));h=np.maximum(h,-ell(p,(0,-.08,.95),(.66,.82,.76)));h=smin(h,ell(p,(0,1.18,-.35),(.30,.27,.30)),.06)+.008*np.sin(x*36)
    elif H=='curl':
        h=ell(p,(0,.55,-.10),(.90,.78,.92));h=np.maximum(h,-ell(p,(0,-.10,.98),(.62,.78,.70)))+.055*np.sin(x*13)*np.sin(yy*13+1)*np.cos(p[...,2]*11)
    elif H=='long':
        h=ell(p,(0,.36,-.12),(.80,.82,.88));h=smin(h,cap(q,(.66,.1,-.15),(.62,-1.05,.05),.18,.11),.16)
        h=np.maximum(h,-ell(p,(0,-.20,.95),(.58,.86,.76)))+.014*np.sin(x*44+3*np.sin(yy*4))
    else: h=np.full(x.shape,9.)
    if g('beard'):
        b=ell(p,(0,-.62,.30),(.60,.50,.56));b=np.maximum(b,-ell(p,(0,-.30,1.02),(.42,.20,.45)))
        b=np.maximum(b,-ell(p,(0,-.515,.95),(.18,.055,.4)))+.018*np.sin(x*34)*np.sin(yy*24);h=np.minimum(h,b)
    if g('hat'):
        k=cap(p,(0,.62,-.05),(0,.98,-.05),.76,.62);k=np.maximum(k,.50-yy)
        k=np.minimum(k,ell(p,(0,.52,.12),(1.02,.07,1.05)))
        if g('hat')==2:k=np.maximum(ell(p,(0,.56,-.02),(.90,.46,.98)),.48-yy);k=np.minimum(k,ell(p,(0,.48,.70),(.62,.06,.46)))   # a flat cap
        h=np.minimum(h,k)
    k=ell(p0,(0,-2.35,-.2),(1.75,1.05,.72));r=sm(p0);co=g('coat','collar')
    if co in('collar','suit'):
        k=smin(k,cap(r,(.30,-1.12,-.1),(.62,-1.75,.52),.17 if co=='collar' else .10,.20 if co=='collar' else .12),.06)
        k=np.maximum(k,-cap(p0,(0,-1.1,.55),(0,-2.1,1.0),.26,.10))
    elif co=='hood':k=smin(k,ell(p0,(0,-1.38,-.12),(.74,.30,.62)),.10);k=np.maximum(k,-ell(p0,(0,-1.05,.25),(.42,.40,.45)))
    else:k=smin(k,ell(p0,(0,-1.42,-.1),(.52,.20,.46)),.12)
    sh=ell(p0,(0,-2.0,.05),(.7,.75,.62)) if co in('collar','suit') else np.full(x.shape,9.)
    return f,h,k,eye,sh,q,p
def render(w,h,cx,cy,sc,ch='iris',ex='calm',pose=None):
    C=CH[ch];E=dict(EX[ex]);
    for k,v in (pose or {}).items():E[k]=E.get(k,0)+v if k in('turn','tilt','gx','gy') else v
    yy,xx=np.mgrid[0:h,0:w]
    D=lambda p:np.minimum.reduce(parts(p,C,E)[:5])
    u=(xx-cx)/sc;v=-(yy-cy)/sc
    ro=np.stack([u,v,np.full_like(u,3.2)],-1);rd=np.array([0,0,-1.]);t=np.zeros((h,w))
    for _ in range(80):t=np.minimum(t+np.clip(D(ro+rd*t[...,None]),-1,.6)*.7,6)
    p=ro+rd*t[...,None];hit=np.abs(D(p))<.035;e=.012
    n=np.stack([D(p+np.array(d)*e)-D(p-np.array(d)*e) for d in((1,0,0),(0,1,0),(0,0,1))],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
    l=np.array([-2.9,-.1,2.3])-p;dl=np.linalg.norm(l,axis=-1);l/=dl[...,None];dif=np.clip((n*l).sum(-1),0,1)
    s=np.ones((h,w));tt=np.full((h,w),.06)
    for _ in range(28):
        d=D(p+l*tt[...,None]);s=np.minimum(s,np.clip(9*d/tt,0,1));tt+=np.clip(d,.03,.2)
    rim=np.clip(n@np.array([.86,.35,-.25]),0,1)**1.5
    X=parts(p,C,E);m=np.argmin(np.stack(X[:5]),0);sk=C.get('skin',.95)
    val=np.choose(m,[sk,C.get('mane',.20),.50,1.,.95])*(dif*s*1.12*(3.4/dl)**1.1+.07)+rim*np.choose(m,[.34,.34,.42,0,.1])+np.choose(m,[.055,0,0,0,.03])
    q,pp=X[5],X[6];hz=m==1;H=C.get('hair','bob')
    if H in('wave','part'):
        g=pp[...,2]*30+6*np.sin(pp[...,1]*2.6+.6)+pp[...,0]*(6 if H=='wave' else 16);st=.5+.5*np.sin(g+1.5*np.sin(g*.37))
        band=np.exp(-((n[...,1]-.62)/.20)**2)+.7*np.exp(-((n[...,1]+.10)/.16)**2)*(H=='wave')
        val[hz]=(val*(.62+.55*st)+.34*band*st**2*(dif*s*.8+.12))[hz]
    elif H=='sides':val[hz]=val[hz]*.9
    sx=np.where(pp[...,0]>0,-1,1)
    face=(m==0)&(pp[...,2]>.35)
    lidl=.145+E.get('lid',0);wh=(m==3);val[wh]=np.maximum(val[wh],.12)
    ir=wh&(np.hypot(q[...,0]-.27+sx*(E.get('gx',.05)),pp[...,1]-.095-E.get('gy',0))<.058);val[ir]=.02
    val[wh&(pp[...,1]>lidl)]=.08
    ex=q[...,0]-.27+sx*(E.get('gx',.05));ey=pp[...,1]-.095-E.get('gy',0);val[wh&(np.hypot(pp[...,0]*0+ex*sx+.022,ey-.030)<.017)]=1.
    if C.get('lash'):val[(m!=1)&(np.abs(pp[...,1]-lidl-.012-.10*(q[...,0]-.27))<.016)&(q[...,0]>.12)&(q[...,0]<.45)&(pp[...,2]>.2)]=.02
    if E.get('blink'):val[wh]=.40*sk;val[wh&(np.abs(pp[...,1]-.065)<.022)]=.04
    k=(q[...,0]-.12)/.34;yb=.27+.10*(.27-q[...,0])+E.get('bi',0)*(1-k)+E.get('bo',0)*k
    val[face&(np.abs(pp[...,1]-yb)<C.get('brow',.032))&(k>0)&(k<1)]=.08
    mw=.19*E.get('mw',1);ml=pp[...,1]+.515-E.get('mc',.03)*q[...,0]/.19
    val[face&(np.abs(ml)<.018+E.get('mo',0)*np.clip(1-(q[...,0]/mw)**2,0,1))&(q[...,0]<mw)]=.04
    if C.get('lips'):
        w1=.17*E.get('mw',1);k2=np.clip(1-(q[...,0]/w1)**2,0,1);lp=face&(q[...,0]<w1)&(ml<.050*k2**.6)&(ml>-.075*k2**.8)&(np.abs(ml)>=.018+E.get('mo',0)*k2);val[lp]*=C['lips']
    if C.get('glasses'):
        r=np.maximum(np.abs(q[...,0]-.27)/1.15,np.abs(pp[...,1]-.09));val[(m<=3)&(m!=1)&(np.abs(r-.155)<.021)&(pp[...,2]>.3)]=.03
        val[(m==0)&(np.abs(pp[...,1]-.13)<.018)&(q[...,0]<.10)]=.03
    if C.get('stub'):val[face&(pp[...,1]<-.30)]*=.72
    if C.get('plaster'):   # somebody broke this nose
        z=(m==0)&(np.abs(pp[...,1]-.03)<.055)&(q[...,0]<.17)&(pp[...,2]>.72);val[z]=np.maximum(val[z]*1.2,.82)
    if C.get('old'):
        for a,b in((.03,-.02),(.42,0)):val[face&(np.abs(pp[...,1]+a-.0-.4*(q[...,0]-.27)**2)<.012)&(q[...,0]>.18)&(q[...,0]<.40)]*=.55
    zone=np.zeros((h,w),int)
    if C.get('ring'):val[(np.linalg.norm(q-np.array([.71,-.30,.02]),axis=-1)<.085)]=1.
    p0x,p0y=p[...,0],p[...,1];
    if C.get('pin'):   # whose client this is
        z=(m==2)&(np.abs(p0x-.60)<.062)&(np.abs(p0y+1.44)<.075);zone[z]=C['pin']%3;val[z]=.72 if C['pin']<3 else .98
    if C.get('tie'):
        ty=-p[...,1]-1.36;z=(m==4)&(ty>0)&(np.abs(p[...,0]-.02)<np.where(ty<.13,.10-.35*ty,.055+.10*(ty-.13)));zone[z]=1;val[z]=val[z]*.58+.10;val[z&(np.abs(ty-.14)<.022)]=.2
    return val,hit,zone
MOUTH=({},{'mo':.03,'mw':.85},{'mo':.075,'mw':.8},{'blink':1})
SWAY=((-.05,-.012),(-.015,.0),(.02,.012),(.05,.0))
FW,FH=140,132
def frame(a):
    who,mood,i=a;t,l=SWAY[i%4];pose=dict(turn=t,tilt=l,**MOUTH[i//4])
    val,hit,zone=render(FW,FH,FW//2,62,42,who,mood,pose)
    o=np.zeros((FH,FW,4),np.uint8);v=calm(np.clip(val,0,1.2)**.80,.09,(1,1));v=np.clip(v+.5*(v-blur(v,3)),0,1);v=np.where(zone>0,np.clip(val,0,1),v);q=hit&~(moved(hit,1,0)&moved(hit,0,1)&moved(hit,0,-1));q[-3:]=0;v[q&(v<.4)]=.5;o[...,:3]=ink(np.where(hit,np.maximum(v,.13),0),zone);e=hit.copy()
    for y,x in((1,0),(-1,0),(0,1),(0,-1)):e|=moved(hit,y,x)   # a black line around the head
    o[...,3]=e*255;return o
def sheet(pool,who,mood):
    """16 frames: four sways across, rows = mouth shut, half open, open, blink."""
    f=pool.map(frame,[(who,mood,i) for i in range(16)])
    return Image.fromarray(np.vstack([np.hstack(f[r*4:r*4+4]) for r in range(4)]))
