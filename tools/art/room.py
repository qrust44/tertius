"""The office by night without the person: back.png behind them, front.png (desk and lamp) before them."""
import random
import numpy as np
from PIL import Image, ImageDraw
from lib import PA,RE,BR,hx,ink,cap
from things import shoot,phone,lamp,mug,wax,turn
W,H=400,180
yy,xx=np.mgrid[0:H,0:W]
G,R,B=([hx(c) for c in p] for p in(PA,RE,BR))
WIN=(44,12,124,100)
def back():
    d=np.hypot((xx-108)/1.5,(yy-108));v=np.clip(.66-d/170,0,.5)*.62
    z=np.zeros((H,W),int);
    v[(yy>118)&(xx%22==0)]*=.3;v[(yy>118)]*=1.25;v[yy==117]*=1.7
    im=Image.fromarray(ink(v,z));dr=ImageDraw.Draw(im)
    x0,y0,x1,y1=WIN
    sky=np.clip(.10+.24*(yy-y0)/90,0,.4);S=ink(sky,np.zeros((H,W),int));a=np.array(im);a[y0:y1,x0:x1]=S[y0:y1,x0:x1]
    im=Image.fromarray(a);dr=ImageDraw.Draw(im);random.seed(4);x=x0
    while x<x1:
        w=random.randint(8,15);h=random.randint(26,66);e=min(x+w,x1-1);dr.rectangle([x,y1-h,e,y1],fill=G[0])
        for wx in range(x+2,min(x+w-1,x1-2),3):
            for wy in range(y1-h+3,y1-2,5):
                if random.random()<.30:dr.rectangle([wx,wy,wx,wy+1],fill=random.choice([G[3]]*6+[G[4]]*3+[B[3]]))
        x+=w+random.randint(0,2)
    # water tower and the red sign of the agency across the street
    dr.rectangle([98,40,110,52],fill=G[0]);dr.polygon([(96,40),(104,33),(112,40)],fill=G[0])
    for q in(99,104,109):dr.line([q,52,q,64],fill=G[0])
    dr.rectangle([56,46,70,62],fill=R[2]);dr.rectangle([59,50,67,59],fill=R[4]);
    for q in(61,65):dr.rectangle([q,50,q,51],fill=R[2])
    dr.rectangle([62,55,64,59],fill=R[2])
    for q in([x0-3,y0-3,x1+2,y0-1],[x0-3,y0,x0-1,y1],[x1,y0,x1+2,y1],[83,y0,84,y1],[x0,52,x1,53]):dr.rectangle(q,fill=G[1])
    for y in range(y0,y0+20,3):dr.line([x0,y,x1,y],fill=G[2]);dr.line([x0,y+1,x1,y+1],fill=G[0])
    dr.line([118,y0,118,60],fill=G[3])
    dr.rectangle([x0-6,y1,x1+5,y1+3],fill=G[2]);dr.line([x0-6,y1,x1+5,y1],fill=G[3])
    # files, binders and a radio on the right
    for sy in(30,62,94):
        x=258
        while x<398:
            w=random.randint(3,7);h=random.randint(17,25);c=random.choice([G[0]]*4+[G[1]]*9+[G[2]]*2+[R[1]])
            if sy==62 and 300<x<332:x+=1;continue
            dr.rectangle([x,sy-h,x+w-1,sy],fill=c)
            if w>3:dr.line([x+1,sy-h+3,x+w-3,sy-h+3],fill=G[2])
            x+=w
        dr.rectangle([254,sy+1,399,sy+3],fill=G[1]);dr.line([254,sy+1,399,sy+1],fill=G[2])
    dr.rectangle([302,49,330,61],fill=G[1]);dr.line([302,49,330,49],fill=G[2]);dr.ellipse([304,51,312,59],outline=G[2]);dr.ellipse([320,51,328,59],outline=G[2]);dr.rectangle([314,52,318,54],fill=R[3]);dr.line([326,49,336,40],fill=G[2])
    # wall calendar and a clock (the hands move in js/scene.js)
    dr.rectangle([148,16,164,38],fill=G[2]);dr.rectangle([148,16,164,21],fill=G[1])
    for y in range(24,37,3):
        for x in range(150,163,3):dr.point([x,y],fill=G[1])
    dr.ellipse([226,14,246,34],fill=G[3],outline=G[1]);dr.ellipse([229,17,243,31],fill=G[4])
    return im
def front():
    dv=np.clip(.86-np.hypot((xx-112)/2.6,(yy-140)*.9)/100,.10,.62)+.04*np.sin(xx*.09+2*np.sin(yy*.35));dv[(yy-132)%11==0]*=.6
    rgb=ink(dv,np.zeros((H,W),int));a=np.zeros((H,W,4),np.uint8);a[132:,:,:3]=rgb[132:];a[131:,:,3]=255;a[131,:,:3]=G[3];a[132,:,:3]=G[1]
    im=Image.fromarray(a)
    put=lambda t,x,y:im.alpha_composite(t,(x,y))
    put(shoot(lambda p:phone(turn(p,.15)),66,40,30,29,21,.42,edge=20),252,113)
    put(shoot(lamp,72,92,36,84,21,.12,light=(-.5,1.9,2.2)),72,57)
    put(shoot(mug,30,26,12,20,17,.36,light=(-3.2,2.6,.6),edge=9),138,124)
    put(shoot(lambda p:[(wax(p,.07,8),.5,1),(cap(p,(.05,.05,0),(.12,.17,.05),.02,.02),.05,0)],44,24,18,15,24,.40),56,131)   # last night's candle
    return im
