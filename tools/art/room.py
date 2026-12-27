"""The office by night: window, lamp, shelves and whoever sits across the desk."""
import random
import numpy as np
from PIL import Image, ImageDraw
from lib import W,H,PA,hx,dither
from portraits import render
yy,xx=np.mgrid[0:H,0:W]
def room(who,mood):
    v=np.zeros((H,W))
    # wall with lamp falloff
    d=np.hypot((xx-104)/1.35,(yy-112));v=np.clip(.62-d/150,0,.5)*.62
    # wainscot lines
    v[(yy>118)&(xx%22==0)]*=.3;v[yy==117]*=1.7
    im=Image.fromarray(dither(v,PA));dr=ImageDraw.Draw(im)
    P=[hx(c) for c in PA]
    # window
    x0,y0,x1,y1=14,12,92,100
    sky=np.clip(.10+.22*(yy-y0)/90,0,.4);S=dither(sky,PA)
    a=np.array(im);a[y0:y1,x0:x1]=S[y0:y1,x0:x1];im=Image.fromarray(a);dr=ImageDraw.Draw(im)
    random.seed(4);x=x0
    while x<x1:
        w=random.randint(7,14);h=random.randint(22,52);dr.rectangle([x,y1-h,min(x+w,x1-1),y1],fill=P[0])
        for wx in range(x+2,min(x+w-1,x1-2),3):
            for wy in range(y1-h+3,y1-2,5):
                if random.random()<.30:dr.rectangle([wx,wy,wx,wy+1],fill=P[random.choice([3,3,4])])
        x+=w+random.randint(0,2)
    # Bastion tower
    dr.rectangle([60,32,74,100],fill=P[0])
    for i in range(3):dr.rectangle([60+i*6,28,62+i*6,32],fill=P[0])
    for i in range(8):dr.line([64,40+i*7,70,40+i*7],fill=P[2])
    for _ in range(75):
        rx=random.randint(x0,x1-3);ry=random.randint(y0,y1-9);l=random.randint(3,8)
        dr.line([rx,ry,rx-l//3,ry+l],fill=P[random.choice([2,2,3])])
    for r in([x0-3,y0-3,x1+2,y0-1],[x0-3,y0,x0-1,y1],[x1,y0,x1+2,y1],[52,y0,53,y1],[x0,52,x1,53]):dr.rectangle(r,fill=P[0])
    dr.rectangle([x0-6,y1,x1+5,y1+3],fill=P[2]);dr.line([x0-6,y1,x1+5,y1],fill=P[3])
    # filing shelves on right
    for sy in(30,62,94):
        x=262
        while x<318:
            w=random.randint(3,6);h=random.randint(17,25)
            dr.rectangle([x,sy-h,x+w-1,sy],fill=P[random.choice([0,1,1])]);
            if w>3:dr.line([x+1,sy-h+3,x+w-3,sy-h+3],fill=P[2])
            x+=w
        dr.rectangle([258,sy+1,319,sy+3],fill=P[1]);dr.line([258,sy+1,319,sy+1],fill=P[2])
    # portrait
    val,hit=render(W,H,190,62,42,who,mood)
    F=dither(np.clip(val,0,1.2)**.80,PA);a=np.array(im);a[hit]=F[hit];im=Image.fromarray(a);dr=ImageDraw.Draw(im)
    # desk
    dv=np.clip(.70-np.hypot((xx-100)/2.2,(yy-140)*1.1)/95,.04,.5);dv[(yy-132)%9==0]*=.6
    D=dither(dv,PA);a=np.array(im);a[132:]=D[132:];a[131]=P[3];a[132]=P[1];im=Image.fromarray(a);dr=ImageDraw.Draw(im)
    # lamp
    dr.rectangle([98,138,126,141],fill=P[0]);dr.line([98,137,126,137],fill=P[3])
    dr.rectangle([111,84,113,137],fill=P[0]);dr.line([111,84,111,136],fill=P[2])
    dr.polygon([(102,68),(122,68),(134,88),(90,88)],fill=P[0]);dr.line([90,88,134,88],fill=P[4]);dr.line([102,68,90,87],fill=P[2])
    dr.rectangle([107,89,117,91],fill=P[4])
    return im
