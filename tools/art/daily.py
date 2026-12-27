"""The newspaper somebody has left lying about: folded flat, rolled up, leaning on a wall, half under a door. Four small pictures side by side in img/daily.png."""
import numpy as np
from PIL import Image
G=[(11,11,13),(38,38,43),(96,94,91),(169,162,148),(240,233,216)]
def build():
    W,H=26,16;a=np.zeros((H,W*4,4),'uint8')
    def px(f,x,y,g):
        if 0<=x<W and 0<=y<H:a[y,f*W+x]=(*G[g],255)
    for y in range(8,15):                                   # 0: folded, seen from the side of the table
        x0=8-(y-7);[px(0,x,y,3) for x in range(x0,x0+18)]
    for x in range(8,24):px(0,x,8,4)
    for x in range(9,22):px(0,x-1,9,1 if x%4 else 3)
    for x in range(8,14):px(0,x-3,11,2);px(0,x-4,12,2)
    for y in(11,12,13):[px(0,x-(y-10),y,1 if (x+y)%3 else 2) for x in range(17,23)]
    for x in range(2,20):px(0,x,15,1)
    for y in range(8,15):px(0,26-(y-7),y,1)
    for x in range(1,24):                                   # 1: rolled, with a rubber band
        for y,g in((10,4),(11,3),(12,3),(13,2),(14,1)):px(1,x,y,1 if x in(11,12) else g)
    for y,g in((10,2),(11,1),(12,1),(13,2)):px(1,23,y,g);px(1,24,y,3)
    for x in(4,5,6,15,16,18,19):px(1,x,11,2)
    for y in range(1,15):                                   # 2: folded in half, leaning
        s=(14-y)//5;[px(2,7+s+x,y,3 if x<10 else 1) for x in range(11)]
    for x in range(10):px(2,9+x,1,4)
    for x in range(8):px(2,10+x,3,1);px(2,9+x,4,1)
    for y in(6,8,10,12):s=(14-y)//5;[px(2,8+s+x,y,2) for x in range(3)]
    for y in(6,7,8,9):s=(14-y)//5;[px(2,12+s+x,y,1) for x in range(4)]
    for y in range(11,15):                                  # 3: pushed half under something
        [px(3,x,y,3 if y>11 else 1) for x in range(3+(14-y),23-(14-y)//2)]
    for x in range(6,20):px(3,x,13,1 if x%5 else 3)
    for x in range(3,23):px(3,x,15,1)
    Image.fromarray(a).save('img/daily.png',optimize=True)
