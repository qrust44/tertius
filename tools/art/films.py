"""Pictures that only the films use, and the third himself. He is never drawn from the front."""
import numpy as np,random
from PIL import Image
from lib import ink,cap,ell,smin
from room import Relief,W,H,G,xx,yy
from things import shoot,box,cyl,turn,V
from places import base,night,word,lampshade,finish,sheen
def solid(r,m,a,z=0,e=0,nx=0,ny=0,zn=0):
    for k,v in((r.a,a),(r.z,z),(r.e,e),(r.nx,nx),(r.ny,ny),(r.zn,zn)):k[m]=v[m] if hasattr(v,'shape') else v
def third():
    """Flat 3: a bed, a shelf with empty boxes, a map, a table with three chairs."""
    r=base(.50,61);r.a*=1-.25*((xx//11)%2)*(yy<108);r.box(0,108,W-1,110,.55,5);r.box(0,111,W-1,H-1,.26,2,0)
    q=(np.abs(xx-318-9*np.sin(yy*.05))<16+7*np.sin(yy*.13))&(yy<70);r.a[q]*=.72                                        # damp that comes through from next door
    # the bed is made
    r.box(0,86,118,92,.62,22);r.box(0,79,114,86,.95,24);r.pillow(3,70,30,80,1.1,28);r.box(48,80,114,88,.36,25);r.a[82:87:2,50:112]=.28;r.box(112,60,116,124,.6,28);r.box(0,93,110,98,.2,20)
    # the shelf with fourteen boxes; the last one is closed
    r.box(6,54,134,57,.72,18)
    for i in range(14):
        x=10+i*8+(i==13)*3;r.box(x,43,x+6,53,.98 if i==13 else .66+.12*(i%2),16);r.a[45:47,x+1:x+6]=.2;r.disc(x+3,50,1,.2,17)
        if i<13:r.a[43,x+1:x+6]=.05;r.box(x-1,41,x+1,42,.8,17,0)
    # the map: a street in pencil and fourteen circles
    r.box(160,18,238,82,1.0,4);r.a[18:83,199]*=.8;r.a[50,160:239]*=.85
    for y in(46,56):r.a[y,166:233]=.3
    for i in range(14):
        x=169+i*5;y=42 if i%2 else 60;d=np.hypot(xx-x,yy-y);r.a[(d<2.9)&(d>1.7)]=.15
        if i!=7:[r.a.__setitem__((y+k,slice(x-3+k+3,x-2+k+3)),.1) for k in range(-3,4)];[r.a.__setitem__((y-k,slice(x+k,x+k+1)),.1) for k in range(-3,4)]
        else:r.zn[(d<2.9)&(d>1.7)]=1;r.a[(d<2.9)&(d>1.7)]=.7
        for k in range(3):r.a[y+(6 if y>50 else -6)+k*(1 if y>50 else -1)*2,x-1:x+2]=.55
    for x,y in((162,20),(236,20)):r.disc(x,y,1,.2,6)
    # a window onto a street without light
    r.box(338,16,392,76,.6,8);night(r,343,21,387,71,9);r.e[21:72,343:388]*=.45;r.box(364,21,365,71,.6,7);r.box(343,45,387,46,.6,7);r.box(334,76,396,80,.8,14)
    # the table, three chairs, a small cake
    for x in(226,330,278):r.box(x,84,x+3,126,.34,26);r.box(x+20,84,x+23,126,.34,26);r.box(x,84,x+23,88,.5,28);r.box(x+2,94,x+21,97,.42,27);r.box(x-1,108,x+24,112,.55,30)
    r.box(236,112,344,117,.80,36);r.box(242,118,246,130,.3,34);r.box(334,118,338,130,.3,34)
    m=(np.abs(xx-262)<13)&(yy>=102)&(yy<=111);solid(r,m,1.15,40,0,(xx-262)/16.);m=(np.abs(xx-262)<13)&(yy>=100)&(yy<102);solid(r,m,1.3,41);r.a[106,250:275]=.6;r.box(246,111,278,112,.95,39,0)
    r.box(300,108,307,112,1.,38);r.box(314,109,320,112,.9,38)
    r.box(141,64,151,108,.20,6) if False else None
    lampshade(r,206,8,9)
    return finish(r,((206,20,72,1.12,140),(60,30,80,.5,130,0),(290,70,90,.55,120,0)))
def stairs():
    """The way up to your door, seen from the street door. Thirteen steps and a light at the top."""
    r=base(.34,62);v=np.zeros((H,W));cx=200
    top,bot,wt,wb=62,176,30,132
    r.a*=.9;L=(xx-cx)
    # side walls run towards the door
    u=np.clip((yy-0)/(H-1.),0,1);edge=wt+(wb-wt)*np.clip((yy-top)/(bot-top),0,1.05)
    wall=np.abs(L)>edge;solid(r,wall,.40+.05*np.sin(xx*.6)*np.sin(yy*.11),6,0,np.where(L>0,-.45,.45));r.a[wall&(np.abs(L)>edge+1)&(np.abs(L)<edge+5)]=.75
    for k in range(7):                                                              # boards of the wall lean the same way
        s=wt+26+k*24;q=np.abs(np.abs(L)-(s+(yy-top)*.62))<.8;r.a[q&wall]*=.55
    y=float(top);h=5.2
    for i in range(13):
        y1=y+h;w=wt+(wb-wt)*(y1-top)/(bot-top);a,b=int(round(y)),int(round(y1));q=(yy>=a)&(yy<b)&(np.abs(L)<w)
        tread=q&(yy<a+max(1,(b-a)*.42));riser=q&~tread;worn=np.exp(-(L/(w*.42))**2)
        solid(r,tread,.72+.30*worn,2+i*2.4,0,0,-.55);solid(r,riser,.30+.05*(i%2),1+i*2.4,0,0,.25);r.a[a,int(cx-w):int(cx+w)+1]=1.15;y=y1;h*=1.085
    r.a[int(y):,:][np.abs(L[int(y):,:])<wb]=.28
    # the door at the top stands open a little and the light comes out
    r.box(cx-22,12,cx+22,62,.55,10);sheen(r,cx-17,16,cx+17,61,.95-.004*np.hypot(xx-cx,yy-40));m=(xx>=cx-17)&(xx<=cx+3+(yy-16)*.02)&(yy>=16)&(yy<=61);solid(r,m,.42,14,0,-.3);r.box(cx-12,22,cx-2,36,.30,15);r.box(cx-12,42,cx-2,56,.30,15);r.disc(cx,42,1,1.2,17)
    r.box(cx-15,37,cx-1,40,1.1,17,0)
    for s in(-1,1):                                                                  # the rail
        for k in range(120):x=int(cx+s*(26+k*.98));Y=int(36+k*.92);r.box(x,Y,x+1,Y+2,.95,30,0) if 0<x<W-2 and Y<H-3 else None
    return finish(r,((cx+4,34,34,1.25,74),(cx,150,90,.22,110,0)),.95)
PERSP=[(26,150,1.75),(374,150,1.75),(77,134,1.2),(323,134,1.2),(111,123,.86),(289,123,.86),(134,115.5,.62),(266,115.5,.62),(150,110,.45),(250,110,.45),(161.5,106,.33),(238.5,106,.33),(170,103,.25),(230,103,.25)]
def avenue():
    """Third Street looked at along its length. The fourteen lamps are drawn by the game, lit or not."""
    v=np.broadcast_to((.05+.13*np.clip(yy/96.,0,1)**2),(H,W)).copy();zn=np.zeros((H,W),int);cx,hy=200,97;rr=random.Random(9)
    for _ in range(26):
        x=rr.randint(120,280);h=rr.randint(6,26);w=rr.randint(4,9);v[hy-h:hy,x:x+w]=.045;[v.__setitem__((slice(k,k+1),slice(x+2,x+3)),.5) for k in range(hy-h+3,hy-1,4) if rr.random()<.3]
    # houses: planes that run to the vanishing point
    for s in(-1,1):
        d=(xx-cx)*s;dep=np.clip(d/200.,.02,1.2);hs=np.floor(1/dep*1.55+s*.2);ytop=hy-dep*(112+46*((hs*.618+s*.31)%1)-10*(hs%2));m=(d>34)&(yy>ytop)&(yy<hy+dep*58);zz=1/dep
        seam=np.abs((zz*1.55+s*.2)%1-.5)>.47;fl=(yy-hy)/dep;v[m]=(.10+.07*np.clip(dep,0,1)+.05*(np.floor(zz*1.55+s*.2)%2))[m];v[m&seam]=.03
        win=(np.abs((zz*7.7)%1-.5)<.24)&(np.abs((fl/21.)%1-.5)<.30)&(fl<20)&m;pick=np.sin(np.floor(zz*7.7)*12.9+np.floor(fl/21.)*78.2+s*3)*43758.5;on=(pick-np.floor(pick));v[win]=np.where(on<.17,.78,np.where(on<.24,.45,.045))[win]
        shop=(fl>24)&(fl<50)&(np.abs((zz*3.1)%1-.5)<.36)&m;v[shop]=np.where(np.sin(np.floor(zz*3.1)*5.3+s)>.35,.50,.07)[shop]
        cor=m&(np.abs(yy-ytop)<1.6);v[cor]=.34
    # wet road and pavements
    g=yy>=hy;dep=np.clip((yy-hy)/83.,.001,1);lane=(xx-cx)/dep;road=.10+.10*dep+.03*np.sin(xx*.9+yy*1.7)*np.sin(yy*.8);m=g&(np.abs(lane)<150);v[m]=road[m];pav=g&(np.abs(lane)>=150)&(np.abs(lane)<270);v[pav]=(.22+.05*(np.floor(6/dep)%2))[pav];v[g&(np.abs(np.abs(lane)-150)<5)]=.42
    m=g&(np.abs(lane)<3)&((8/dep)%1<.55);v[m]=.5
    for x,y in((96,18),(300,26)):                                                    # wires
        for k in range(200):X=int(x+(k-100)*1.4);Y=int(y+((k-100)/100.)**2*-14+14);v[Y:Y+1,X:X+1]=.22 if 0<X<W else 0
    return Image.fromarray(ink(np.clip(v,0,1),zn))
def lamp():
    """The top of a lamp from close up: the glass is open, a ladder leans against the post."""
    v=np.broadcast_to((.045+.10*(yy/float(H))),(H,W)).copy();rr=random.Random(4);zn=np.zeros((H,W),int)
    x=0
    while x<W:
        w=rr.randint(20,44);h=rr.randint(20,74);v[H-h:,x:x+w]=.05;v[H-h,x:x+w]=.17
        for a in range(x+4,min(W,x+w)-4,8):
            for b in range(H-h+6,H-2,11):
                if rr.random()<.28:v[b:b+5,a:a+3]=rr.choice((.35,.6,.8))
        x+=w+rr.randint(-4,2)
    cx=236;R=lambda x0,y0,x1,y1,c:v.__setitem__((slice(max(0,y0),y1+1),slice(max(0,x0),x1+1)),c)
    q=(np.abs(xx-cx)<5)&(yy>92);v[q]=(.30-.05*(xx-cx))[q];R(cx-9,98,cx+9,101,.34);R(cx-7,108,cx+7,110,.26)
    m=(yy>=36)&(yy<=92)&(np.abs(xx-cx)<=20-(92-yy)*-.0-(92-yy)*.0+ (92-yy)*-.16+ (92-yy)*.30);v[m]=.17+.10*((xx-cx+40)/80.)[m]           # the lantern
    for s in(-1,1):
        for y in range(36,93):X=int(cx+s*(20+(92-y)*.14));v[y,X-1:X+2]=.42 if s<0 else .24
    R(cx-22,91,cx+22,95,.40);R(cx-30,33,cx+30,37,.42);m=(yy>=14)&(yy<33)&(np.abs(xx-cx)<(yy-10)*1.25);v[m]=(.26-.006*(xx-cx))[m];R(cx-3,7,cx+3,14,.42)
    R(cx-1,38,cx+1,54,.35);R(cx-4,54,cx+4,60,.45);b=np.hypot((xx-cx)/7.,(yy-68)/9.)<1;v[b]=.20;v[np.hypot((xx-cx+3)/2.,(yy-65)/3.)<1]=.55
    for k in range(-2,180):                                                          # the ladder
        x=150+(180-k)*.27;v[max(0,k):k+1,int(x):int(x)+4]=.52;v[max(0,k):k+1,int(x)+30:int(x)+34]=.36
        if k%19==4:v[max(0,k):k+3,int(x)+4:int(x)+30]=.60
    return Image.fromarray(ink(np.clip(v,0,1),zn))
def booth():
    """The telephone box by the bar at night. The receiver hangs down."""
    r=base(.30,63);r.box(0,0,W-1,H-1,.22,0,0)
    for y in range(0,150,9):r.a[y]*=.6;[r.a.__setitem__((slice(y,y+9),x),.13) for x in range((y//9%2)*9,W,18)]
    r.box(0,146,W-1,H-1,.20,6,0);sheen(r,0,150,W,H,.10+.05*np.sin(xx*.5+yy)+.55*np.exp(-((xx-200)/52.)**2)*np.clip((yy-146)/14.,0,1)*(yy%3!=0))
    r.box(148,6,252,150,.5,20);sheen(r,154,24,247,147,.62-.0032*np.hypot(xx-200,yy-40));r.box(146,2,254,20,.9,28);r.a[4:19,148:253]=1.0;word(r,168,6,'TEL',.05,0,0,2);word(r,196,6,'HERE',.05,0,0,2) if False else None
    r.box(152,22,154,150,.35,30);r.box(246,22,248,150,.35,30);r.box(199,22,200,150,.22,30);[r.box(154,y,247,y+1,.22,30) for y in(66,108)]
    r.box(168,40,192,86,.20,24);r.box(171,44,189,54,.9,25,0);[r.disc(175+i%3*5,61+i//3*5,1.6,.95,26) for i in range(12)];r.box(161,42,166,60,.12,26)
    for k in range(38):x=int(168-3+3*np.sin(k*.9));r.box(x,82+k,x+1,82+k,.10,32,0);r.e[82+k,x:x+2]=0
    r.box(161,118,168,134,.08,34);r.box(158,116,171,121,.08,34);r.box(158,131,171,136,.08,34)
    r.box(204,70,240,73,.25,24);r.box(207,58,232,69,.9,26);[r.a.__setitem__((y,slice(209,230)),.4) for y in(61,64,67)]
    r.box(40,50,92,112,.6,4);r.box(43,53,89,109,.8,5,0);r.a[60:80,50:82]=.25;[r.a.__setitem__((y,slice(48,84)),.4) for y in(88,93,98,103)];r.box(300,30,372,120,.30,4);r.box(304,34,368,120,.12,2,0)
    return finish(r,((200,30,50,.9,86),(66,20,70,.3,70,0)))
def pencils():
    """Your desk in the morning. Somebody sharpened every pencil and laid them in a row."""
    r=Relief(.44);r.a=.44+.05*np.sin(yy*.35+2.2*np.sin(xx*.013))+.03*np.sin(xx*.02+yy*.9);[r.a.__setitem__((y,slice(0,W)),.16) for y in(38,96,152)]
    for i in range(7):
        x=96+i*30;w=12;y0,y1=52-(i%2)*2,150-(i%3)*2;red=i==4
        u=(xx-x-w/2)/(w/2);m=(np.abs(u)<1)&(yy>y0)&(yy<y1);solid(r,m,.62 if red else [.75,.4,.9,.55,.6,.8,.45][i],10,0,u*.75,0,int(red));r.a[m&(np.abs(np.abs(u)-.42)<.09)]*=.55
        c=(yy<=y0)&(yy>y0-22)&(np.abs(u)<(yy-(y0-22))/22.);solid(r,c,1.05,10,0,u*.6);t=(yy<=y0-15)&(yy>y0-23)&(np.abs(u)<(yy-(y0-23))/23.);solid(r,t,.10,10)
        r.box(x,y1,x+w-1,y1+5,.95,12);r.box(x+1,y1+6,x+w-2,y1+12,.5,11,1,1 if i%2 else 0)
    for x,y,s in((330,112,1.),(346,124,.8),(322,128,.7),(352,104,.6)):
        a=np.arctan2(yy-y,xx-x);d=np.hypot(xx-x,(yy-y)*1.5);m=(d<11*s)&(d>4*s)&(a>-2.3);solid(r,m,.95+.15*np.sin(a*9),5,0,.3*np.cos(a),.3*np.sin(a))
    r.box(316,60,340,78,.62,14);r.box(321,64,335,74,.25,14,0)                         # a sharpener
    return finish(r,((70,10,64,1.08,190),))
def corridor():
    """The landing in the house of flats: number 3 and number 4 stand next to each other."""
    r=base(.46,64);r.a[70:]*=.62;r.box(0,68,W-1,70,.6,4);r.box(0,134,W-1,H-1,.20,2,0)
    for i,(x,n) in enumerate(((84,'3'),(228,'4'))):
        r.box(x-8,10,x+76,138,.30,10);r.box(x,16,x+68,137,.48,14)
        for a,b in((24,66),(78,126)):r.box(x+9,a,x+59,b,.36,13);r.box(x+13,a+4,x+55,b-4,.46,15)
        r.box(x+27,28,x+41,46,1.1,18);word(r,x+30,31,n,.1,0,0,3) if n in '34' else None
        r.disc(x+62,76,3,1.1,20);r.box(x+60,82,x+64,86,.15,17)
        r.box(x+6,139,x+62,145,.36,6);[r.a.__setitem__((slice(139,146),k),.2) for k in range(x+6,x+63,3)]
    r.box(330,92,360,136,.35,20);r.box(332,86,336,92,.4,20) if False else None
    m=(yy>60)&(yy<94)&(np.abs(xx-346+6*np.sin(yy*.5))<14*np.sin((yy-60)/34.*np.pi));r.a[m]=.32;r.z[m]=26                     # the rubber plant
    lampshade(r,190,12,9)
    return finish(r,((190,34,96,1.25,150),),.86)
FILM={'third':third,'stairs':stairs,'avenue':avenue,'lamp':lamp,'booth':booth,'pencils':pencils,'corridor':corridor}
def figure():
    """One man, 96 by 128 each: sitting with his back to us, standing in the booth, and two steps of walking away in seven sizes, because pictures are only ever enlarged by whole numbers."""
    def man(p,pose):
        sway=.06 if pose==2 else -.06 if pose==3 else 0;q=p.copy()
        if pose==0:
            coat=smin(cap(p,(0,.35,.05),(0,1.18,-.12),.44,.33),ell(p,(0,.16,.05),(.62,.24,.46)),.16);coat=smin(coat,cap(p,(-.36,1.12,-.1),(-.50,.62,-.42),.15,.13),.08);coat=smin(coat,cap(p,(.36,1.12,-.1),(.50,.62,-.42),.15,.13),.08);y=1.56;z=-.24
            extra=[(np.minimum(cap(p,(-.2,.2,-.4),(-.24,-.3,-.75),.14,.11),cap(p,(.2,.2,-.4),(.24,-.3,-.75),.14,.11)),.12,0)]
        else:
            Y=p[...,1];wx=np.interp(Y,[.38,.9,1.35,1.8,2.02,2.16],[.47,.42,.36,.43,.40,.16]);wz=np.interp(Y,[.38,.9,1.35,1.8,2.02,2.16],[.36,.31,.26,.27,.22,.13]);coat=np.maximum((np.hypot(p[...,0]/wx,p[...,2]/wz)-1)*wz*.72,np.abs(Y-1.27)-.89)
            up=pose==5
            A=[((-.37,1.88,0),(-.47,1.42,.02+sway),(-.47,1.02,-.04+sway*2)),((.37,1.88,0),(.47,1.42,.02-sway),(.50,1.02,-.04-sway*2))] if not up and pose!=4 else [((-.40,1.95,0),(-.62,2.35,-.2),(-.30,2.75,-.42)),((.40,1.95,0),(.62,2.35,-.2),(.30,2.75,-.42))] if up else [((-.40,1.95,0),(-.62,1.5,-.2),(-.42,1.35,-.6)),((.40,1.95,0),(.62,1.5,-.2),(.42,1.35,-.6))]
            for a,b,c in A:coat=smin(coat,cap(p,a,b,.13,.115),.05);coat=smin(coat,cap(p,b,c,.115,.105),.03)
            l,m=(.0,.0) if pose not in(2,3) else (.22,-.18) if pose==2 else (-.18,.22);y=2.42;z=-.03
            extra=[(np.minimum(cap(p,(-.17,.6,0),(-.18,.10,l),.13,.10),cap(p,(.17,.6,0),(.18,.10,m),.13,.10)),.12,0),(np.minimum(ell(p,(-.18,.06,l-.05),(.13,.08,.22)),ell(p,(.18,.06,m-.05),(.13,.08,.22))),.10,0)]
            if pose in(1,2,3):extra+=[(np.minimum(ell(p,(-.47,.93,-.05+sway*2),(.075,.11,.09)),ell(p,(.50,.93,-.05-sway*2),(.075,.11,.09))),.62,0)]
            if pose in(2,3):extra+=[(box(p,(.53,.52,-.05-sway*2),(.10,.17,.30),.05),.20,0),(np.abs(np.hypot(p[...,1]-.72,p[...,2]+.05+sway*2)-.13)*.8+np.maximum(np.abs(p[...,0]-.53)-.03,0)-.02,.30,0)]
            if up:extra.append((np.minimum(ell(p,(-.30,2.82,-.44),(.1,.1,.1)),ell(p,(.30,2.82,-.44),(.1,.1,.1))),.5,0))
            if pose==4:extra.append((np.linalg.norm(p-V(.0,1.45,-.72),axis=-1)-.60,1.5,0))
        fold=.018*np.sin(p[...,0]*21+p[...,1])*np.clip(1.2-p[...,1],0,1);col=np.where((np.abs(p[...,0])<.018)&(p[...,1]<1.2),.6,1.)*np.where((np.abs(p[...,1]-(.72 if pose==0 else 1.30))<.035)&(np.abs(p[...,0])<.32),.55,1.)
        neck=cap(p,(0,y-.36,z),(0,y-.1,z),.14,.14);head=ell(p,(0,y,z),(.225,.27,.25));hair=ell(p,(0,y+.02,z+.02),(.24,.25,.26));cp=np.maximum(ell(p,(0,y+.10,z),(.30,.21,.32)),y+.04-p[...,1])
        return[(coat+fold,.40*col,0),(neck,.40,0),(head,.45,0),(hair,.16,0),(cp,.26,0),(cap(p,(-.13,y-.30,z+.05),(.13,y-.30,z+.05),.13,.13),.30,0)]+extra
    o=Image.new('RGBA',(96*16,128));frames=[(0,23)]+[(1,38)]+[(p,41*k) for k in(1,.78,.60,.46,.35,.27,.20) for p in(2,3)]
    for i,(pose,sc) in enumerate(frames):o.paste(shoot(lambda p:man(p,pose),96,128,48,122 if pose else 118,sc,.10,light=(-2.6,3.4,2.4),k=1.15,amb=.10,shadow=False,gloss=.12),(96*i,0))
    return o
