"""Flat 3, the room of the last case."""
import numpy as np
from room import W,H,xx,yy
from places import base,night,lampshade,finish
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
