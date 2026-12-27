"""Portraits are numbers, not drawings: a head model, one lamp and a dither. Add a line to CH for a new face."""
import numpy as np, math, random
from PIL import Image, ImageDraw
from lib import smin,ell,cap,sm,PA,dither
# characters: numbers, not drawings
CH={
'iris':dict(),
'theo':dict(jaw=.54,jawy=-.44,chin=.22,hair='side',nose=.075,skin=.95,glasses=1,coat='suit',brow=.036),
'dario':dict(jaw=.46,hair='short',skin=.50,nose=.085,nosew=1.35,coat='hood',brow=.034),
'rufus':dict(jaw=.60,jawy=-.40,face=1.10,hair='bald',beard=1,skin=.86,nose=.10,coat='crew',brow=.044),
'milo':dict(jaw=.40,jawy=-.46,chin=.13,hair='curl',skin=.92,nose=.055,coat='hood',brow=.024,eye=1.1),
'silas':dict(jaw=.42,jawy=-.52,chin=.17,face=.96,hair='long',hat=1,skin=.74,nose=.085,coat='collar',brow=.040,cheek=.10,stub=1),
'magnus':dict(jaw=.60,jawy=-.42,face=1.06,chin=.21,hair='bald',skin=.90,nose=.07,coat='suit',brow=.050,cheek=.15),
'vera':dict(jaw=.45,hair='bun',skin=.80,nose=.062,coat='suit',brow=.026,old=1),
}
EX={'calm':dict(),
'nervous':dict(gx=.085,gy=-.02,bi=.085,bo=-.055,mo=.012,mw=.62,mc=-.02,turn=.20,tilt=.07,lid=.03),
'angry':dict(gx=-.02,bi=-.075,bo=.06,mo=.006,mc=-.05,turn=-.16,tilt=.05,lid=-.025),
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
    eye=ell(q,(.27,.10,.60),(.135,.085,.12));H=g('hair','bob')
    x,yy=p[...,0],p[...,1]
    if H=='bob':
        h=ell(p,(0,.34,-.10),(.83,.86,.90));h=smin(h,cap(q,(.68,.2,-.12),(.70,-.62,.02),.24,.20),.2)
        h=np.maximum(h,-ell(p,(.05,-.12,.95),(.60,.70,.75)))+.012*np.sin(x*38+4*np.sin(yy*3))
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
        k=np.minimum(k,ell(p,(0,.52,.12),(1.02,.07,1.05)));h=np.minimum(h,k)
    k=ell(p0,(0,-2.35,-.2),(1.75,1.05,.72));r=sm(p0);co=g('coat','collar')
    if co in('collar','suit'):
        k=smin(k,cap(r,(.30,-1.12,-.1),(.62,-1.75,.52),.17 if co=='collar' else .10,.20 if co=='collar' else .12),.06)
        k=np.maximum(k,-cap(p0,(0,-1.1,.55),(0,-2.1,1.0),.26,.10))
    elif co=='hood':k=smin(k,ell(p0,(0,-1.38,-.12),(.74,.30,.62)),.10);k=np.maximum(k,-ell(p0,(0,-1.05,.25),(.42,.40,.45)))
    else:k=smin(k,ell(p0,(0,-1.42,-.1),(.52,.20,.46)),.12)
    sh=ell(p0,(0,-2.0,.05),(.7,.75,.62)) if co in('collar','suit') else np.full(x.shape,9.)
    return f,h,k,eye,sh,q,p
def render(w,h,cx,cy,sc,ch='iris',ex='calm'):
    C=CH[ch];E=EX[ex];yy,xx=np.mgrid[0:h,0:w]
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
    val=np.choose(m,[sk,.20,.50,1.,.95])*(dif*s*1.12*(3.4/dl)**1.1+.07)+rim*np.choose(m,[.30,.34,.42,0,.1])
    q,pp=X[5],X[6];sx=np.where(pp[...,0]>0,-1,1)
    face=(m==0)&(pp[...,2]>.35)
    lidl=.145+E.get('lid',0);wh=(m==3);val[wh]=np.maximum(val[wh],.12)
    ir=wh&(np.hypot(q[...,0]-.27+sx*(E.get('gx',.05)),pp[...,1]-.095-E.get('gy',0))<.058);val[ir]=.02
    val[wh&(pp[...,1]>lidl)]=.08
    k=(q[...,0]-.12)/.34;yb=.27+.10*(.27-q[...,0])+E.get('bi',0)*(1-k)+E.get('bo',0)*k
    val[face&(np.abs(pp[...,1]-yb)<C.get('brow',.032))&(k>0)&(k<1)]=.08
    mw=.19*E.get('mw',1);ml=pp[...,1]+.515-E.get('mc',.03)*q[...,0]/.19
    val[face&(np.abs(ml)<.018+E.get('mo',0)*np.clip(1-(q[...,0]/mw)**2,0,1))&(q[...,0]<mw)]=.04
    if C.get('glasses'):
        r=np.maximum(np.abs(q[...,0]-.27)/1.15,np.abs(pp[...,1]-.09));val[(m<=3)&(m!=1)&(np.abs(r-.155)<.021)&(pp[...,2]>.3)]=.03
        val[(m==0)&(np.abs(pp[...,1]-.13)<.018)&(q[...,0]<.10)]=.03
    if C.get('stub'):val[face&(pp[...,1]<-.30)]*=.72
    if C.get('old'):
        for a,b in((.03,-.02),(.42,0)):val[face&(np.abs(pp[...,1]+a-.0-.4*(q[...,0]-.27)**2)<.012)&(q[...,0]>.18)&(q[...,0]<.40)]*=.55
    return val,hit
def bust(w,h,cx,cy,sc,ch,ex,pal=PA,bg=None):
    yy,xx=np.mgrid[0:h,0:w]
    v=np.clip(.40-np.hypot((xx-w*.12)/1.2,yy-h*.62)/(h*1.7),0,.4)*.75 if bg is None else bg
    im=dither(v,pal);val,hit=render(w,h,cx,cy,sc,ch,ex);F=dither(np.clip(val,0,1.2)**.80,pal);im[hit]=F[hit];return Image.fromarray(im)
