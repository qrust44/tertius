"""What people leave behind: things on the desk of the office, things on its walls, and what they put on the table while they talk."""
import numpy as np
from PIL import Image
from lib import ell,cap,ink
from things import V,box,cyl,turn,torus,at,shoot,keys,ruler,crowbar,floppies,tableleg,rope,shells,wire,jam
from room import back

# ---- presents (and the opposite) on the desk of the office, seen from the chair
def redbox(p):
    """Files from Ironhold: a box with a tower on it."""
    q=turn(p,.30);x,y,z=q[...,0],q[...,1],q[...,2];f=z>.4;u,v=x/.62,(y-.42)/.40
    t=f&(np.abs(u)<.5)&(np.abs(v)<.62)&~((v>.30)&(np.abs(np.abs(u)-.22)<.09))&~((np.abs(u)<.13)&(v<-.12))
    return[(box(q,(0,.42,0),(.72,.42,.50),.03),np.where(t,1.35,.75),1),(box(q,(0,.88,0),(.77,.09,.55),.03),.9,1),(box(q,(-.1,1.0,.0),(.42,.02,.30),.01),1.,0),(box(turn(q,.2),(.0,1.05,.02),(.42,.02,.30),.01),.8,0)]
def brick(p):
    q=turn(p,-.35);x,y,z=q[...,0],q[...,1],q[...,2];pa=np.abs(x+.08)<.34
    o=[(box(q,(0,.24,0),(.74,.24,.36),.04)+.01*np.sin(x*31)*np.sin(z*27),.58,0),(box(q,(-.08,.25,0),(.34,.27,.385),.02),1.05,0),(np.minimum(np.maximum(box(q,(-.08,.25,0),(.36,.285,.40),.02),np.abs(x+.30)-.018),np.maximum(box(q,(-.08,.25,0),(.36,.285,.40),.02),np.abs(x-.10)-.018)),.15,0)]
    for a,b,r,l in((.95,.35,.3,.22),(-.9,.45,1.2,.17),(.6,.75,2.2,.14),(-.45,.8,.4,.12)):k=at(p,a,b,r);o.append((np.maximum(box(k,(0,.03,0),(l,.02,l*.6),0),k[...,0]*.6+k[...,2]*.9-l*.2),1.25,0))
    return o
def coffee(p):
    """A pot of coffee from the café, with a cloth round the handle."""
    y=p[...,1];r=np.hypot(p[...,0],p[...,2]);R=.44-.16*np.clip(y/1.15,0,1);b=np.maximum(r-R,np.abs(y-.58)-.56)*.85
    return[(b,np.where(np.abs(y-.40)<.03,.4,.82),0),(ell(p,(0,1.17,0),(.27,.13,.27)),.7,0),(ell(p,(0,1.34,0),(.07,.07,.07)),.15,0),(cap(p,(-.36,.72,0),(-.66,1.02,0),.09,.05),.8,0),(torus(p,(.42,.62,0),.27,.06),np.where(np.abs(y-.62)<.17,.62,.25),np.where(np.abs(y-.62)<.17,1,0))]
def spool(p):
    """Thread from Dario's sister. She promised another colour."""
    y=p[...,1];r=np.hypot(p[...,0],p[...,2])
    o=[(cyl(p,(0,.36,0),.27+.012,.27,.03),1.05+.25*(np.sin(y*70)>0),0),(np.minimum(cyl(p,(0,.05,0),.36,.05,.02),cyl(p,(0,.69,0),.36,.05,.02)),.45,0),(cap(p,(.45,.03,.55),(1.05,.05,.3),.03,.018),1.2,0)]
    for i in range(12):o.append((np.linalg.norm(p-V(.26+.05*i,.03,.20+.22*np.sin(i*.55)),axis=-1)-.035,1.1,0))
    return o
def plate(p):
    """A name plate from the carpenter, planed from what was left of the oak."""
    q=turn(p,.10);x,y,z=q[...,0],q[...,1],q[...,2];b=box(q,(0,.34,0),(1.25,.30,.12),.03);u=(x+1.04)/.30;n=np.floor(u);f=u-n;v=(y-.16)/.36;inn=(z>.05)&(v>0)&(v<1)&(n>=0)&(n<7)&(f<.72);k=f/.72
    T=(v>.78)|(np.abs(k-.5)<.17);E=(k<.3)|(v>.8)|(v<.2)|((np.abs(v-.5)<.11)&(k<.8));Rr=(k<.3)|((v>.8)&(k<.85))|((np.abs(v-.48)<.10)&(k<.85))|((k>.7)&(v>.48))|(np.abs(k-(.95-v*.9))<.17)&(v<.48);I=np.abs(k-.5)<.17;U=(k<.3)|(k>.7)|(v<.2);S=(v>.8)|(v<.2)|(np.abs(v-.5)<.11)|((k<.3)&(v>.5))|((k>.7)&(v<.5))
    on=inn&np.choose(np.clip(n,0,6).astype(int),[T,E,Rr,T,I,U,S])
    return[(b,np.where(on,.04,.92+.10*(np.sin(y*40+3*np.sin(x*3))>.5)),0),(box(q,(0,.05,.02),(1.05,.05,.24),.02),.5,0)]
def apples(p):
    q=turn(p,-.25);x,y,z=q[...,0],q[...,1],q[...,2];b=np.maximum(box(q,(0,.32,0),(.95,.32,.62),.02),-box(q,(0,.46,0),(.85,.36,.52),.02));gap=np.abs(np.mod(y,.22)-.02)<.028
    o=[(b,np.where(gap,.06,.74),0)]
    for i,(u,v) in enumerate(((-.6,-.25),(-.15,-.3),(.32,-.25),(.68,-.1),(-.62,.22),(-.2,.2),(.24,.24),(.62,.28),(.0,-.02),(-.4,.0),(.42,.02))):h=.62+.12*(i>7);o.append((np.minimum(ell(q,(u,h,v),(.22,.20,.22)),cap(q,(u,h+.16,v),(u+.05,h+.28,v),.018,.018)),(.62,.9,.75,.55)[i%4],int(i in(2,8))))
    return o
# name: (thing, width, height, centre x, ground y, scale, pitch)
GIFTS={"box":(redbox,56,50,26,39,24,.30),"brick":(brick,56,34,28,22,21,.42),"coffee":(coffee,40,44,20,35,22,.26),"thread":(spool,48,32,16,24,17,.36),"plate":(plate,56,28,28,20,20,.24),"apples":(apples,56,44,27,32,22,.36),"jam":(jam,56,44,24,34,24,.30)}
def frames(d,w,h):
    o=Image.new("RGBA",(w*len(d),h),(0,0,0,0))
    for i,(f,a,b,cx,cy,sc,pi) in enumerate(d.values()):o.paste(shoot(f,a,b,cx,cy,sc,pi,light=(-3.0,2.8,1.4)),(i*w,h-b))
    return o
gifts=lambda:frames(GIFTS,56,50)

# ---- what they put on the table in front of them
def tea(p):
    y=p[...,1];return[(np.maximum(cyl(p,(0,.46,0),.30,.40,.03),-cyl(p,(0,.60,0),.255,.42,.02)),.9,0),(cyl(p,(0,.38,0),.25,.28,.01),.45,2),(cyl(p,(0,.04,0),.52,.035,.02),1.,0),(cap(p,(.38,.09,.22),(.72,.12,.0),.03,.03),.9,0)]
def sheet(p):
    q=turn(p,.28);x,z=q[...,0],q[...,2];ln=(np.abs(np.mod(z+.02,.2)-.1)<.035)&(np.abs(x)<.62-.25*(np.floor(z*5)%3==0))&(np.abs(z)<.7)
    return[(box(q,(0,.03,0),(.85,.02,.9),.01)-.03*np.clip(x-.4,0,1)**2,np.where(ln,.12,1.1),0),(box(turn(p,.12),(.05,.015,-.05),(.85,.015,.9),.01),.7,0)]
def doorlet(p):
    """A cupboard door that went like a bow, with its rubber band."""
    q=turn(p,.2);x,y,z=q[...,0],q[...,1],q[...,2];k=q.copy();k[...,1]=y-.42*(x/1.1)**2;b=box(k,(0,.10,0),(1.1,.07,.60),.03)*.75;fr=(np.abs(x)>.86)|(np.abs(z)>.40)
    return[(b,np.where(fr,.95,.70+.12*(np.sin(z*26+2*np.sin(x*3))>.4)),0),(np.maximum(box(k,(-.30,.10,0),(.05,.10,.63),.02),-99.)*.8,.9,1),(cyl(k,(.74,.22,.0),.08,.08,.03),1.2,0)]
def zapper(p):
    q=turn(p,.45);x,z=q[...,0],q[...,2];k=(np.abs(np.mod(x,.24)-.12)<.065)&(np.abs(np.abs(z)-.12)<.065)&(np.abs(x+.05)<.6);on=np.hypot(x-.78,z)<.10
    return[(box(q,(0,.14,0),(1.0,.13,.32),.07),np.where(on|k,1.2,.42),np.where(on,1,0))]
def coins(p):
    o=[(box(turn(p-V(-.35,0,-.05),.25),(0,.06,0),(.72,.05,.40),.02),np.where(np.hypot(p[...,0]+.35,p[...,2]+.05)<.17,.35,.95),0),(box(turn(p-V(-.28,0,.0),.10),(0,.14,0),(.72,.03,.40),.02),np.where(np.hypot(p[...,0]+.28,p[...,2])<.17,.35,1.05),0)]
    for x,z,n in((.70,-.1,4),(.95,.40,2),(.45,.58,1)):
        for i in range(n):o.append((cyl(p,(x+.02*(i%2),.05+.09*i,z),.19,.04,.015),.85-.2*(i%2),0))
    return o
def tome(p):
    """A verdict bound in leather with a ribbon."""
    q=turn(p,.22);x,y,z=q[...,0],q[...,1],q[...,2];b=box(q,(0,.2,0),(.80,.20,.95),.04);pg=(np.abs(y-.2)<.13)&((z>.90)|(x>.75));l=(y>.36)&((np.abs(np.abs(x)-.62)<.035)&(np.abs(z)<.80)|(np.abs(np.abs(z)-.78)<.035)&(np.abs(x)<.64)|(np.hypot(x,z)<.2))
    return[(b,np.where(pg,1.1,np.where(l,1.15,.30)),0),(box(q,(.30,.21,.2),(.06,.205,.98),.01),.9,1)]
def lockset(p):
    q=turn(p,-.35);x,z=q[...,0],q[...,2];w=np.maximum(box(q,(0,.12,0),(1.0,.12,.45),.02),np.abs(x)-.82+.16*np.abs(np.sin(z*11))+.06*np.sin(z*29))*.8
    return[(w,.62+.12*(np.sin(z*24)>.3),0),(box(q,(0,.27,0),(.55,.05,.28),.03),1.05,0),(np.minimum(cyl(q,(-.24,.42,0),.16,.14,.06),cyl(q,(-.24,.34,0),.08,.12,.02)),.85,0),(np.minimum(cyl(q,(.26,.32,0),.07,.03,0),box(q,(.36,.32,0),(.10,.03,.03),0)),.0,0),(cap(p,(.7,.05,.5),(1.05,.07,.35),.04,.01),1.,0)]
def envelope(p):
    q=turn(p,.18);x,z=q[...,0],q[...,2];f=(np.abs(z+.55-np.abs(np.abs(x)-.95)*.75)<.035)&(z<.2);s=np.hypot(x,z-.13)<.17
    return[(box(q,(0,.05,0),(.95,.045,.58),.02),np.where(s,.9,np.where(f,.35,1.1)),np.where(s,1,0))]
def carkeys(p):return keys(p*V(.8,.8,.8))
def rule(p):return ruler(p)
def sprig(p):
    """A cut branch with buds on it."""
    q=turn(p,.3);o=[(cap(q,(-1.05,.10,.1),(.9,.18,-.05),.075,.045),.5,0)]
    for a,b,c in((-.4,-.15,-.55),(.05,.55,.5),(.4,.85,-.5)):o.append((cap(q,(a,.13,.05),(b,.22,c),.045,.025),.5,0));o.append((ell(q,(b,.27,c),(.085,.09,.085)),1.25,0));o.append((ell(q,((a+b)/2,.24,c/2),(.075,.08,.075)),1.25,0))
    return o+[(ell(q,(.95,.24,-.05),(.10,.10,.10)),1.1,1)]
def sticker(p):
    """Two hundred marks a month: a red tower the size of a palm."""
    q=turn(p,.2);x,z=q[...,0],q[...,2];t=(np.abs(x)<.42)&(z>-.42)&(z<.52)&~((z<-.18)&(np.abs(np.abs(x)-.20)<.075))&~((np.abs(x)<.11)&(z>.18));c=np.hypot(x,z)<.80
    return[(np.maximum(cyl(q,(0,.04,0),.88,.03,.01)-.05*np.clip(x-.3,0,1)**2,-9.),np.where(c,np.where(t,1.1,.9),1.1),np.where(c&~t,1,0)),(box(turn(p,-.15),(.15,.012,.1),(1.05,.012,.85),.0),.6,0)]
def notepad(p):
    q=turn(p,.25);x,y,z=q[...,0],q[...,1],q[...,2];ln=(np.abs(np.mod(z,.2)-.1)<.035)&(np.abs(x)<.5-.25*(np.floor(z*5)%2==0))&(np.abs(z)<.62);o=[(box(q,(0,.08,.05),(.70,.07,.90),.02),np.where(ln,.12,1.1),0),(cap(q,(.95,.08,-.5),(1.15,.08,.55),.05,.03),.9,1)]
    for i in range(7):o.append((torus(q[...,[1,0,2]],(.10,-.54+.18*i,-.86),.09,.025),.7,0))
    return o
def oldfile(p):
    """A thick file tied with a string. It lay at the very bottom."""
    q=turn(p,.22);x,y,z=q[...,0],q[...,1],q[...,2];st=(np.abs(x+.1)<.035)|(np.abs(z-.05)<.035)
    return[(box(q,(0,.05,0),(1.0,.05,.74),.03),np.where(st,.2,.72),0),(box(q,(.03,.17,.02),(.95,.07,.68),.02),1.1,0),(box(q,(0,.29,0),(1.0,.05,.74),.03),np.where(st,.95,.66),np.where(st,1,0)),(box(q,(.52,.35,-.35),(.30,.012,.14),.0),1.15,0)]
PROPS={"tea":(tea,56,40,28,31,24,.30),"bill":(sheet,56,40,28,24,22,.46),"keys":(carkeys,56,40,30,26,18,.46),"doorlet":(doorlet,56,40,28,28,21,.34),"rule":(rule,56,40,28,24,20,.44),"remote":(zapper,56,40,28,25,20,.42),"money":(coins,56,40,25,26,21,.40),"tome":(tome,56,40,28,26,21,.42),"lock":(lockset,56,40,28,26,22,.40),"envelope":(envelope,56,40,28,24,22,.44),"floppy":(floppies,56,40,28,25,20,.52),"leg":(tableleg,56,40,29,25,18,.40),"rope":(rope,56,40,23,25,20,.42),"shell":(shells,56,40,28,26,24,.40),"pad":(notepad,56,40,26,25,20,.50),"branch":(sprig,56,40,28,27,20,.44),"jam":(jam,56,40,24,31,24,.30),"sticker":(sticker,56,40,28,24,22,.55),"folder":(oldfile,56,40,28,27,23,.40)}
props=lambda:frames(PROPS,56,40)

# ---- the walls: the office as it is and as it could be; only the part that differs is kept
SHELVES=(250,4,400,104);PANE=(39,7,130,106)
def wall(how):
    x0,y0,x1,y1=SHELVES if how=="poor" else PANE;return back(how).crop((x0,y0,x1,y1))
def clips():
    """Cuttings from Street News, pinned to the wall one after another: fourteen of them side by side."""
    w,h=20,26;o=Image.new("RGBA",(w*14,h),(0,0,0,0));rng=np.random.RandomState(9)
    for i in range(14):
        a=np.zeros((h,w,4),np.uint8);W,H=[(15,19),(12,22),(16,15),(13,18),(15,20),(12,17),(16,21),(14,16),(13,21),(16,18),(12,15),(15,22),(16,17),(14,20)][i];x,y=(w-W)//2,2;v=np.full((h,w),.70)
        for r in range(y+3,y+H-1):
            if (r-y)%2:v[r,x+2:x+W-2-rng.randint(0,4)]=.36
        v[y+2:y+4,x+2:x+W-2]=.12
        if i%2==0:v[y+6:y+12,x+2:x+8]=.2;v[y+7:y+9,x+4:x+6]=.8
        a[...,:3]=ink(v,np.zeros((h,w),int));a[y:y+H,x:x+W,3]=255;a[y+H,x+1:x+W+1]=(11,11,13,255);a[y+1:y+H,x+W]=(11,11,13,255);a[y-1:y+1,w//2-1:w//2+1]=(194,24,43,255);o.paste(Image.fromarray(a),(i*w,0))
    return o

# ---- one small picture for every part of an ending; the title screen shows only the outline of those nobody has seen yet
P=lambda p,x,y=0.,z=0.,a=0.:turn(p-V(x,y,z),a)
def body(p,x,y,z,c,zn=0,a=0.):
    q=P(p,x,y,z,a);return[(np.minimum(cap(q,(0,.30,0),(0,.62,0),.17,.13),cap(q,(0,.05,0),(0,.3,0),.10,.12)),c,zn),(ell(q,(0,.93,0),(.13,.15,.13)),1.1,0)]
def e_sought(p):
    o=[]
    for i in range(4):o.append((box(p,(-.9+.6*i,.12+.12*i,0),(.32,.12+.12*i,.55),.02),.62+.08*i,0))
    for i,c in enumerate((.45,.9,.55,.75)):o+=body(p,-.9+.6*i,.24+.24*i,.1,c,int(i==2))
    return o
def e_house(p):return redbox(p*.72)[:2]+[(d*.9,a,z) for d,a,z in redbox(p*.72)[2:]]
def e_broke(p):
    q=turn(p,-.3);x,y=q[...,0],q[...,1];st=np.abs(np.abs(x)-.55)<.07
    return[(box(q,(0,.48,0),(1.0,.46,.28),.08),np.where(st,1.05,.50),0),(np.maximum(torus(turn(q[...,[0,2,1]],0),(0,0,.95),.24,.055),-(y-.92)),.9,0),(box(turn(p,.2),(.55,.02,.85),(.42,.015,.26),.01),1.2,0)]
def e_empty(p):
    q=P(p,0,0,0);return[(d*.95,a,z) for d,a,z in phone_(p*.95)]
def e_divided(p):
    return body(p,-.95,0,0,1.,0)+body(p,-.55,0,.25,.85,0)+body(p,.55,0,.25,.22,0)+body(p,.95,0,0,.3,0)+[(box(p,(0,.55,.0),(.045,.62,.55),.02),.7,1)]
def e_away(p):
    x,y,z=p[...,0],p[...,1],p[...,2];pn=(np.abs(np.abs(y-.95)-.42)<.30)&(np.abs(x)<.36)
    return[(box(p,(0,.95,-.1),(.72,.98,.08),.02),.34,0),(box(p,(0,.92,.0),(.55,.90,.07),.02),np.where(pn,.62,.85),0),(ell(p,(.40,.9,.14),(.07,.07,.07)),1.2,0),(box(p,(-.02,1.06,.09),(.30,.13,.02),.01),1.2,1),(box(p,(0,.03,.45),(.8,.03,.3),.02),.5,0)]
def e_tables(p):
    r=np.hypot(p[...,0],p[...,2]);a=np.arctan2(p[...,2],p[...,0]);y=p[...,1];R=1.25*np.clip((2.05-y)/.55,0,1);um=np.maximum(np.abs(r-R)*.45-.03,np.abs(y-1.77)-.28)
    o=[(cyl(p,(0,.72,0),.85,.045,.02),1.,0),(cyl(p,(0,1.0,0),.045,1.0,.01),.6,0),(cyl(p,(0,.05,0),.4,.05,.02),.4,0),(um,np.where(np.sin(a*4)>0,1.2,.40),0)]
    for x,z in((-.45,.35),(.42,.40)):o.append((cyl(p,(x,.86,z),.12,.10,.03),1.1,0))
    for x in(-1.25,1.25):o+=[(cyl(p,(x,.42,.25),.28,.045,.02),.7,0),(cyl(p,(x,.2,.25),.05,.2,.01),.5,0)]
    return o
def e_law(p):
    x,y,z=p[...,0],p[...,1],p[...,2];ln=(np.abs(np.mod(y,.24)-.12)<.04)&(np.abs(x)<.66-.2*(np.floor(y/.24)%3==1))&(np.abs(y-.95)<.52);s=np.hypot(x-.48,y-.42)<.13
    return[(box(p,(0,.92,-.1),(1.02,.82,.07),.03),.38,0),(box(p,(0,.92,-.04),(.88,.68,.04),.01),np.where(s,.9,np.where(ln,.1,1.15)),np.where(s,1,0)),(ell(p,(1.1,.24,.6),(.24,.24,.24)),np.where(np.abs(np.sin(p[...,0]*9))<.3,.2,.95),0)]
def e_names(p):
    x,y,z=p[...,0],p[...,1],p[...,2];o=[(box(p,(0,.95,-.12),(1.2,.92,.06),.02),.40,0)]
    for u,a in((-.55,.04),(.52,-.05)):
        ln=(np.abs(np.mod(y,.2)-.1)<.045)&(np.abs(x-u)<.34)&(np.abs(y-.90)<.60);r=ln&(np.abs(y-.7)<.1)&(u>0);o.append((box(p,(u,.95+a,-.04),(.46,.74,.03),.01),np.where(r,.85,np.where(ln,.08,1.15)),np.where(r,1,0)));o.append((ell(p,(u,1.60+a,.02),(.06,.06,.06)),.9,1))
    return o
def e_gone(p):
    x,y=p[...,0],p[...,1];pn=(np.abs(np.abs(x)-.40)<.31)&(np.abs(np.abs(y-1.0)-.38)<.30);cr=pn&(x>0)&(y>1)&(np.abs((x-.4)*.8+(y-1.38))<.03)
    return[(box(p,(0,1.0,-.1),(.85,.90,.10),.03),np.where(cr,1.,np.where(pn,.0,.85)),0),(box(p,(0,.07,.10),(1.0,.07,.22),.02),1.,0),(cyl(p,(-.45,.26,.15),.13,.13,.02),.5,0),(cap(p,(-.45,.38,.15),(-.60,.62,.15),.025,.015),.4,0),(cap(p,(-.45,.38,.15),(-.30,.52,.2),.025,.015),.4,0)]
def e_quarrel(p):return toycar(P(p,-.62,0,.05,.15),1.05)+toycar(P(p,.66,0,.1,2.85),.42)+[(cap(p,(0,.03,.7),(.2,.03,.8),.05,.04),1.1,1),(box(P(p,-.1,0,.95,.5),(0,.02,0),(.12,.015,.08),.0),1.2,0)]
def e_tax(p):
    """A collecting box with a coin on its way in."""
    x,y,z=p[...,0],p[...,1],p[...,2];o=[(box(p,(-.15,.46,0),(.74,.46,.46),.06),np.where((z>.4)&(np.abs(x+.15)<.34)&(np.abs(y-.42)<.17),1.6,.75),1),(box(p,(-.15,.93,0),(.28,.02,.05),.01),.0,0),(np.maximum(np.hypot(x+.15,y-1.16)-.24,np.abs(z)-.035),1.15,0)]
    for u,w,n in((.88,.2,4),(1.0,-.35,2)):
        for i in range(n):o.append((cyl(p,(u+.02*(i%2),.05+.10*i,w),.20,.045,.015),.95-.25*(i%2),0))
    return o
def e_boycott(p):
    x,y,z=p[...,0],p[...,1],p[...,2];q=p-V(0,.62,0);a=np.arctan2(z,x);d=np.abs(np.linalg.norm(q*V(1,1.25,1),axis=-1)-1.12)*.75-.03;dome=np.maximum(d,-(y-.72-.07*np.abs(np.cos(a*4))))
    return[(dome,np.where(np.abs(np.sin(a*4))<.10,.25,.72),2),(cyl(p,(0,.75,0),.035,.72,.01),.95,0),(cap(p,(0,.06,0),(.22,.06,0),.05,.05),.9,0),(cap(p,(.22,.06,0),(.24,.22,0),.05,.05),.9,0),(ell(p,(0,1.58,0),(.05,.1,.05)),.9,0)]
def e_bell(p):
    y=p[...,1];return[(np.maximum(ell(p,(0,.22,0),(.85,.78,.85)),-(y-.22)),.95,0),(cyl(p,(0,.10,0),1.0,.10,.04),.30,0),(cyl(p,(0,1.06,0),.13,.09,.03),.9,1)]
def e_libra(p):
    o=[(cyl(p,(0,.06,0),.5,.06,.02),.6,0),(cyl(p,(0,.85,0),.05,.80,.01),.9,0),(cap(p,(-1.0,1.42,0),(1.0,1.62,0),.045,.045),1.,0),(ell(p,(0,1.70,0),(.10,.10,.10)),1.1,0)]
    for x,yy in((-1.0,1.42),(1.0,1.62)):
        o.append((np.maximum(ell(p,(x,yy-.72,0),(.46,.20,.46)),(p[...,1]-(yy-.72))),.95,0))
        for s in(-1,1):o.append((cap(p,(x,yy,0),(x+s*.40,yy-.72,0),.018,.018),.7,0))
    o.append((box(p,(-1.0,.80,0),(.2,.14,.16),.02),.9,1));return o
def e_paid(p):return envelope(p*.92)
def e_same(p):
    o=[]
    for x,z,s in((-.72,1,1),(.72,2,-1)):
        q=P(p,x,0,.05,.10*s);u=q[...,0]*s;b=box(q,(-.12*s,.46,0),(.42,.34,.30),.05);cb=box(q,(.36*s,.36,0),(.20,.24,.28),.06);w=np.minimum.reduce([cap(q,(a,.13,c-.03),(a,.13,c+.03),.13,.13) for a in(-.35,.35) for c in(-.3,.3)])
        o+=[(b,np.where(np.abs(q[...,1]-.42)<.07,1.1,.85),np.where(np.abs(q[...,1]-.42)<.07,0,z)),(cb,np.where((q[...,1]>.40)&(q[...,1]<.55),.05,.75),z),(w,.05,0)]
    return o
def e_lamp(p):
    """A street lamp and a ladder that leans on it."""
    o=[(cyl(p,(.25,.95,0),.045,.95,.01),.75,0),(cyl(p,(.25,.05,0),.22,.06,.02),.6,0),(box(p,(.25,2.02,0),(.17,.17,.17),.05),1.3,0),(box(p,(.25,2.24,0),(.24,.05,.24),.03),.5,0)]
    for z in(-.16,.16):o.append((cap(p,(-.95,.02,z),(.12,1.72,z),.035,.035),.95,0))
    for i in range(6):u=(i+.7)/6.6;x,y=-.95+1.07*u,.02+1.70*u;o.append((cap(p,(x,y,-.16),(x,y,.16),.03,.03),.95,0))
    return o
def e_open(p):
    """A door ajar with light behind it, and a chair nobody sits on."""
    d=turn(P(p,-.85,0,-.1,0),.95);o=[(box(p,(-.3,1.0,-.22),(.62,1.0,.02),.01),1.35,0)]
    for x in(-.9,.3):o.append((box(p,(x,1.02,-.16),(.06,1.04,.08),.01),.45,0))
    o+=[(box(p,(-.3,2.05,-.16),(.66,.06,.08),.01),.45,0),(box(d,(.52,.98,0),(.52,.96,.035),.01),.62,0),(ell(d,(.92,.95,.07),(.06,.06,.06)),1.2,0)]
    for x,z in((.62,.35),(1.08,.35),(.62,.75),(1.08,.75)):o.append((cyl(p,(x,.24,z),.035,.24,.01),.8,0))
    o+=[(box(p,(.85,.50,.55),(.29,.035,.26),.01),1.,0),(box(p,(.85,.98,.33),(.27,.12,.03),.02),.9,0)]
    for x in(.62,1.08):o.append((cyl(p,(x,.75,.33),.032,.28,.01),.8,0))
    return o
def e_talk(p):
    """Two cups on a doorstep."""
    o=[(box(p,(0,.12,.35),(1.25,.12,.42),.02),.62,0),(box(p,(0,.36,-.15),(1.05,.12,.42),.02),.80,0)]
    for x,z,h in((-.45,-.02,-1),(.42,.05,1)):o+=[(cyl(p,(x,.64,z),.20,.16,.03),1.15,0),(cyl(p,(x,.79,z),.15,.02,.0),.15,2),(torus(turn(P(p,x+h*.22,.64,z,0)[...,[0,2,1]],0),(0,0,0),.11,.035),1.1,0)]
    return o
from things import toycar,phone as phone_
W3,H3=52,42
ENDS=[(e_sought,26,34,17,.30),(e_house,26,35,20,.30),(e_broke,26,32,20,.32),(e_empty,28,28,22,.50),(e_divided,26,32,19,.25),(e_away,26,37,17,.18),
      (e_tables,26,37,16,.26),(e_law,24,35,18,.16),(e_names,26,35,18,.12),(e_gone,26,37,18,.14),(e_quarrel,26,26,18,.45),
      (e_tax,25,35,21,.36),(e_boycott,26,36,18,.10),(e_bell,26,31,20,.32),(e_libra,26,37,17,.14),(e_paid,26,24,22,.50),(e_same,26,29,18,.26),
      (e_lamp,30,38,16,.16),(e_open,25,37,16,.16),(e_talk,26,30,20,.42)]
def ends():
    """Twenty pictures side by side, their outlines underneath."""
    o=Image.new("RGBA",(W3*len(ENDS),H3*2),(0,0,0,0))
    for i,(f,cx,cy,sc,pi) in enumerate(ENDS):
        a=np.array(shoot(f,W3,H3,cx,cy,sc,pi,light=(-3.0,3.2,2.4),shadow=False));m=a[...,3]>0;q=np.pad(m,1);inn=q[:-2,1:-1]&q[2:,1:-1]&q[1:-1,:-2]&q[1:-1,2:];b=np.zeros_like(a);b[m]=(29,29,34,255);b[m&~inn]=(96,94,91,255)
        o.paste(Image.fromarray(a),(i*W3,0));o.paste(Image.fromarray(b),(i*W3,H3))
    return o
