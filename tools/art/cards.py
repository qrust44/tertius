"""Everything a text can lie on: small sheets the page cuts in nine (border-image) and blows up three times. One picture pixel is three on the screen."""
import numpy as np
from PIL import Image
from lib import hx,bayer
BONE,PAPER,SHADE,DUST,STONE,ASH,SOOT=[hx(c)+(255,) for c in("#f0e9d8","#e2d9c4","#d3c9b2","#a9a294","#605e5b","#26262b","#0b0b0d")];RED,RED2,ROSE=[hx(c)+(255,) for c in("#c2182b","#7a1420","#ec7a62")];CARD,CARD2=hx("#8b8374")+(255,),hx("#7d7567")+(255,);NONE=(0,0,0,0)
def sheet(w,h,c):
    o=np.zeros((h,w,4),np.uint8);o[...]=c;y,x=np.mgrid[0:h,0:w];return o,x,y,np.minimum.reduce([x,y,w-1-x,h-1-y])
def specks(o,e,seed,c,share,deep=2):
    q=np.random.RandomState(seed).uniform(0,1,o.shape[:2])<share;o[q&(e>=deep)]=c
def corners(o,n=1):
    h,w=o.shape[:2]
    for i in range(n):
        for j in range(n-i):
            for a in((i,j),(i,w-1-j),(h-1-i,j),(h-1-i,w-1-j)):o[a]=0
done=lambda o:Image.fromarray(o)
def bubble():
    """Speech: a clean light card with a dark line round it and a soft shade at the bottom, so it never looks like a hole in the picture."""
    o,x,y,e=sheet(48,48,BONE);o[(e<3)&((np.where((47-y<4)|(47-x<4),.5,0))>bayer(48,48))]=SHADE;o[e==0]=SOOT;o[(e==1)&((y==1)|(x==1))]=(255,251,240,255);o[(e==1)&((y==46)|(x==46))]=DUST;corners(o,2);o[1,1]=o[1,46]=o[46,1]=o[46,46]=SOOT;return done(o)
def slate():
    """What is not speech: dark board with worn edges."""
    o,x,y,e=sheet(48,48,(17,17,20,255));specks(o,e,3,(24,24,28,255),.10);o[e==0]=SOOT;o[e==1]=ASH;o[(e==1)&((y==1)|(x==1))]=STONE;r=np.random.RandomState(5).uniform(0,1,(48,48));o[(e==1)&(r<.16)]=ASH;o[(e==2)&(r<.10)]=STONE;corners(o,2);o[1,1]=o[1,46]=o[46,1]=o[46,46]=SOOT;return done(o)
def tip():
    """Silas's notes: a leaf from a dark notebook, holes on the left, a red margin and a frayed right edge."""
    o,x,y,e=sheet(48,48,(29,29,34,255));o[(y%6==5)&(x>9)]=(38,38,44,255);specks(o,e,8,(36,36,41,255),.05);o[y==0]=STONE;o[y==47]=SOOT;o[x==0]=STONE;o[x==7]=RED;o[(x==8)&(y%2==0)]=RED2
    for y0 in range(3,48,8):o[y0:y0+3,2:5]=SOOT;o[y0+3,2:5]=STONE
    r=np.random.RandomState(2).randint(0,3,48)
    for i in range(48):o[i,48-r[i]:]=0;o[i,47-r[i]]=STONE
    return done(o)
def leaf():
    """The day on a block of days: rings on top, torn-off sheets underneath."""
    o,x,y,e=sheet(60,60,BONE);specks(o,e,4,PAPER,.03);o[:3]=0;o[3:19]=RED;o[3]=ROSE;o[17:19]=RED2;q=(y>4)&(y<17)&((x*3+y*5)%11==0);o[q]=RED2
    for x0 in range(4,60,13):o[0:5,x0+1:x0+3]=DUST;o[0:5,x0+3]=STONE;o[0,x0+1:x0+4]=BONE;o[5:7,x0:x0+5]=SOOT
    o[50]=SHADE;o[51]=DUST;o[52:54]=PAPER;o[54]=DUST;o[55:57]=SHADE;o[57]=STONE;o[58:]=CARD;o[59]=STONE;o[3:,0]=DUST;o[3:,59]=STONE;o[51:55,:1]=0;o[55:,:2]=0;o[55:,58:]=0;return done(o)
def index():
    """An index card with a red line on top and blue-grey rules, held by a clip."""
    o,x,y,e=sheet(48,48,BONE);o[(y%6==2)&(y>9)&(e>0)]=(221,213,196,255);o[8,1:47]=RED;specks(o,e,12,PAPER,.03);o[e==0]=DUST;o[47]=STONE;o[:,47]=STONE;o[(e==1)&((y==46)|(x==46))]=SHADE;corners(o,2);return done(o)
def tab():
    """The ear of a folder."""
    o,x,y,e=sheet(48,24,CARD);specks(o,e,6,CARD2,.10,1);o[0]=o[:,0]=DUST;o[:,47]=STONE;o[1,1:47]=(150,142,126,255)
    for i in range(6):o[i,47-5+i:]=0;o[i,47-6+i]=STONE
    o[0,0]=0;return done(o)
def field(on=False):
    """A line of a printed form with a box to tick."""
    o,x,y,e=sheet(48,30,BONE if not on else SHADE);o[e==0]=STONE if not on else SOOT;o[(e==0)&((x+y)%4==3)]=DUST if not on else SOOT;o[(e==1)&((y==28)|(x==46))]=SHADE if not on else DUST;corners(o);return done(o)
def tick():
    """Empty box, box with a red cross."""
    o=np.zeros((9,20,4),np.uint8)
    for k in(0,11):o[0:9,k:k+9]=SOOT;o[1:8,k+1:k+8]=(255,251,240,255);o[1,k+1:k+8]=SHADE
    for i in range(8):
        for d in(0,1):
            o[min(8,i+d),11+i]=RED;o[max(0,min(8,8-i-d)),11+i]=RED
    return done(o)
def frame():
    """What the arbiter wrote, framed like a deed."""
    o,x,y,e=sheet(48,48,BONE);specks(o,e,9,PAPER,.05);o[e==0]=STONE;o[e==1]=PAPER;o[e==2]=SOOT;o[(e==4)&((x+y)%2==0)]=DUST
    for a,b in((0,0),(0,41),(41,0),(41,41)):
        c=np.array([list(r) for r in("1111111","1000001","1022201","1020201","1022201","1000001","1111111")])
        for i in range(7):
            for j in range(7):o[a+i,b+j]={"0":BONE,"1":SOOT,"2":RED}[c[i,j]]
    return done(o)
def scrap():
    """A torn-off strip with the words somebody jumps on."""
    o,x,y,e=sheet(48,48,SHADE);specks(o,e,14,(198,188,166,255),.07,1);r=np.random.RandomState(7);a,b=r.randint(0,3,48),r.randint(0,3,48)
    for i in range(48):o[:a[i],i]=0;o[48-b[i]:,i]=0;o[a[i],i]=BONE;o[47-b[i],i]=DUST
    return done(o)
def tag():
    """A luggage label: a hole on the left, clipped corners."""
    o,x,y,e=sheet(30,15,BONE);o[e==0]=SOOT;o[13,1:29]=DUST;corners(o,3);o[1,1]=o[1,2]=o[2,1]=SOOT;o[13,1]=o[13,2]=o[12,1]=SOOT;o[1,28]=o[1,27]=o[2,28]=SOOT;o[13,28]=o[13,27]=o[12,28]=SOOT;o[6:9,3:6]=STONE;o[7,4]=SOOT;return done(o)
def weave():
    """Print over a letterhead: thin slanting lines, like on a banknote."""
    o=np.zeros((12,12,4),np.uint8);y,x=np.mgrid[0:12,0:12];o[(x+y)%6==0]=(11,11,13,70);o[(x-y)%12==0]=(240,233,216,34);return done(o)
def post():
    """A stamp with a tower block and the ring of a postmark."""
    n=30;o=np.zeros((n,n+14,4),np.uint8);o[1:29,15:43]=DUST;o[2:28,16:42]=BONE;y,x=np.mgrid[0:n,0:n+14]
    for k in range(16,42,3):o[2,k]=o[27,k]=0
    for k in range(2,28,3):o[k,16]=o[k,41]=0
    o[5:25,19:39]=STONE;o[5:25,19:39][((y+x)%3==0)[5:25,19:39]]=(120,116,110,255);o[11:25,22:28]=SOOT;o[8:25,29:35]=SOOT;o[14:25,36:39]=ASH
    for a,b in((13,23),(13,26),(17,24),(20,26),(11,30),(11,33),(15,31),(18,33),(21,30)):o[a:a+2,b]=BONE
    r=np.hypot(x-12,y-15);q=(np.abs(r-11)<.6)|(np.abs(r-7)<.5);o[q]=RED2;[o.__setitem__((yy0,slice(20,44)),np.where(((np.arange(20,44)//3)%2==0)[:,None],np.array(RED2),o[yy0,20:44])) for yy0 in(9,14,19)];o[14:16,8:17]=RED2;return done(o)
def tail():
    """The corner of a bubble that points at a mouth: up, left, down."""
    o=np.zeros((9,27,4),np.uint8)
    for i in range(7):
        w=max(0,i//2+(i>0));c=4
        o[i,c-w:c+w+1]=BONE;o[i,max(0,c-w)]=SOOT;o[i,min(8,c+w)]=SOOT
    o[0,4]=SOOT;up=o[:7,:9].copy();o[:,9:16]=np.transpose(up,(1,0,2));o[2:9,18:27]=up[::-1];return done(o)
def panel():
    """For the big things: the menu, the support window."""
    o,x,y,e=sheet(48,48,(17,17,20,255));specks(o,e,21,(23,23,27,255),.08,6);o[e==0]=SOOT;o[e==1]=STONE;o[e==2]=ASH;o[e==3]=SOOT;corners(o,1)
    for a,b in((3,3),(3,42),(42,3),(42,42)):o[a:a+3,b:b+3]=DUST;o[a+1,b:b+3]=STONE;o[a+2,b+2]=ASH
    return done(o)
def binder():
    """An open binder: black board, two rings, a page with a punched edge."""
    o,x,y,e=sheet(60,60,BONE);specks(o,e,16,PAPER,.03,3);o[:,:20]=(24,24,28,255);q=np.random.RandomState(4).uniform(0,1,(60,60))<.12;o[q&(x<11)]=ASH;o[(x==3)&(y>1)&(y<58)]=STONE;o[:,11:20]=PAPER;o[:,11]=DUST;o[(x==19)&(y%4<2)]=DUST;o[:3]=o[57:]=(24,24,28,255);o[:,57:]=(24,24,28,255);o[3,11:57]=DUST;o[56,11:57]=STONE;o[3:57,56]=DUST
    for y0 in(10,44):o[y0:y0+5,13:17]=SOOT;o[y0+1:y0+4,6:16]=STONE;o[y0+1,6:16]=BONE;o[y0+2,6:16]=DUST
    o[e==0]=SOOT;corners(o,1);return done(o)
def radio():
    """The office radio, off and on: two speakers, a dial in the middle, a handle and an aerial. Only the needle is red."""
    n=52;o=np.zeros((30,n*2,4),np.uint8);y,x=np.mgrid[0:30,0:n]
    for k in(0,1):
        r=np.zeros((30,n,4),np.uint8);r[3:5,9:43]=STONE;r[3:9,9:11]=STONE;r[3:9,41:43]=STONE;r[3,9:43]=DUST
        for i in range(9):r[8-i,44+i//2]=DUST
        r[8:29,1:51]=(34,34,40,255);r[8,1:51]=STONE;r[9,2:50]=ASH;r[28,1:51]=SOOT;r[8:29,1]=STONE;r[8:29,50]=SOOT;r[29,4:9]=r[29,43:48]=SOOT
        for c in(10,41):
            d=np.hypot(x-c,y-19);r[d<8.2]=SOOT;r[(d<7.6)&(d>6.4)]=STONE;r[(d<6.4)&((x+y)%2==0)]=ASH;r[(d<3)]=STONE if k else ASH;r[(d<1.5)]=DUST if k else STONE
        r[11:18,19:33]=SOOT;r[12:17,20:32]=BONE if k else(58,56,55,255)
        for i in range(20,32,2):r[12:14 if i%4 else 15,i]=STONE if k else SOOT
        r[12:17,27]=RED if k else RED2
        for i in range(4):r[21:24,20+i*3:22+i*3]=DUST if i!=1 else(BONE if k else DUST)
        r[24,20:31]=SOOT;r[20,20+3:22+3]=(BONE if k else DUST)
        r[26,20:32]=ASH;o[:,k*n:k*n+n]=r
    return done(o)
def notebook():
    """The arbiter's notebook, empty and written in: black covers, a grey spine with a wire and, once there is something in it, a red ribbon."""
    n=26;o=np.zeros((30,n*2,4),np.uint8)
    for k in(0,1):
        r=np.zeros((30,n,4),np.uint8);r[3:28,3:23]=(34,34,40,255);r[3,3:23]=STONE;r[4,3:23]=ASH;r[27,3:23]=SOOT;r[3:28,22]=SOOT;r[4:28,23]=SHADE;r[28,5:24]=SHADE;r[28,6:24:3]=DUST;r[3:28,3:6]=ASH
        for i in range(5,27,3):r[i,1:5]=DUST;r[i+1,1:5]=SOOT
        r[8:14,9:19]=BONE;r[8:14,9]=DUST;r[13,9:19]=DUST;r[10,11:17]=STONE
        if k:r[3:30,18:20]=RED;r[3:30,19]=RED2;r[8:14,18]=RED;r[29,18]=0;r[11,11:15]=STONE
        o[:,k*n:k*n+n]=r
    return done(o)
CARDS={"notebook":notebook,"radio":radio,"binder":binder,"bubble":bubble,"slate":slate,"tip":tip,"leaf":leaf,"index":index,"tab":tab,"field":field,"field-on":lambda:field(True),"tick":tick,"frame":frame,"scrap":scrap,"tag":tag,"weave":weave,"post":post,"tail":tail,"panel":panel}
