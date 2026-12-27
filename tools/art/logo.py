"""The wordmark. The I is a red candle between two sides and the only light: letters fade and throw shadows away from it. The flame moves, so it is a picture of its own."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from lib import ink
from things import shoot,candle
# Two finalists: A is in the game, C (a typewriter) waits. To swap them change USE; css needs the candle position the script prints.
USE="A"
LOGO={"A":("bebas-neue.woff2",44,7),"C":("special-elite.woff2",36,4)}   # SIL OFL 1.1, Apache 2.0
def wordmark(use=USE):
    name,cap,gap=LOGO[use];big=ImageFont.truetype(str(Path(__file__).resolve().parent/name),cap*8)
    def gl(ch):
        im=Image.new('L',(cap*16,cap*16),0);ImageDraw.Draw(im).text((cap*3,cap*12),ch,font=big,fill=255,anchor='ls');return im.crop(im.getbbox())
    g=[gl(c) for c in 'TERT']+[None]+[gl(c) for c in 'US'];k=cap/g[0].height
    H=cap+22;W=460;BASE=cap+6;m=np.zeros((H,W));x=8;iw=max(13,round(cap*.36));cx=0
    for q in g:
        if q is None:cx=x+iw//2+2;x+=iw+gap+4;continue
        w=round(q.width*k);h=round(q.height*k);a=np.array(q.resize((w,h),Image.LANCZOS))/255.;y=BASE-cap-(h-cap)//2;m[y:y+h,x:x+w]=np.maximum(m[y:y+h,x:x+w],a);x+=w+gap
    yy,xx=np.mgrid[0:H,0:W];sol=m>.5;r=np.hypot(xx-cx,(yy-BASE+cap+8)*.9);sh=np.zeros((H,W),bool)
    for s in range(1,15):
        X=np.clip(np.round(cx+(xx-cx)/(1+s*.012)).astype(int),0,W-1);Y=yy-s;ok=(Y>=0)&(Y<BASE);sh|=ok&sol[np.clip(Y,0,H-1),X]
    sh&=~sol;v=np.zeros((H,W));v[sh]=np.clip(.30-r[sh]/520,.05,.3);v[sol]=np.clip(1.25-r[sol]/150,.52,1.)
    side=np.sign(cx-xx).astype(int);nb=sol[yy,np.clip(xx+side,0,W-1)];fb=sol[yy,np.clip(xx-side,0,W-1)];v[sol&~nb]=1.;v[sol&~fb]*=.55
    o=np.zeros((H,W,4),np.uint8);o[...,:3]=ink(np.clip(v,0,1),np.zeros((H,W),int));o[...,3]=(sol|sh)*255;o=Image.fromarray(o)
    c=shoot(candle((cap+2)/(iw/.56)),70,cap+20,35,cap+6,iw/.56,.16,light=(-2.6,3.4,3.),shadow=False,k=1.05,amb=.12);o.alpha_composite(c,(int(cx)-35,0))
    print("wordmark: candle at",int(cx),"of",x+6,"x",H);return o.crop((0,0,x+6,H))
