"""Shared maths for the drawings: palette, ordered dither, distance fields."""
import numpy as np
W,H=320,180
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])
B8=np.block([[4*B,4*B+2],[4*B+3,4*B+1]])/64.
bay=np.tile(B8,(30,45))[:H,:W]
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
PA=['#0b0b0d','#26262b','#605e5b','#a9a294','#f0e9d8']
RE=['#0b0b0d','#3a0d12','#7a1420','#c2182b','#ec7a62']
BR=['#0b0b0d','#2b1b14','#5b3826','#8f5f3e','#d3aa80']
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def ell(p,c,r):
    q=(p-np.array(c));r=np.stack(np.broadcast_arrays(*r),-1)
    k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1)+1e-9
    return k0*(k0-1)/k1
def cap(p,a,b,r1,r2):
    a=np.array(a);b=np.array(b);ba=b-a;t=np.clip(((p-a)@ba)/(ba@ba),0,1)
    return np.linalg.norm(p-a-t[...,None]*ba,axis=-1)-(r1+(r2-r1)*t)
def sm(p):
    q=p.copy();q[...,0]=np.sqrt(q[...,0]**2+1e-4);return q
def bayer(w,h):return np.tile(B8,(h//8+1,w//8+1))[:h,:w]
SOFT=.26
def dither(v,pal=PA,soft=None):
    """Flat greys. Dots only where one grey turns into the next, never over a whole wall: that looked like fog."""
    h,w=v.shape;n=len(pal);x=np.clip(v,0,1)*(n-1);lo=np.floor(x);k=SOFT if soft is None else soft
    return np.array([hx(p) for p in pal],dtype=np.uint8)[np.clip(lo+((x-lo)>.5+(bayer(w,h)-.5)*k),0,n-1).astype(int)]
def moved(a,y,x):
    h,w=a.shape[:2];return a[np.clip(np.arange(h)-y,0,h-1)][:,np.clip(np.arange(w)-x,0,w-1)]
def calm(v,near=.10,steps=(1,2,1)):
    """Smooths a surface and stops at its edges."""
    for d in steps:
        s=np.zeros_like(v);k=np.zeros_like(v)
        for y in(-d,0,d):
            for x in(-d,0,d):
                q=moved(v,y,x);g=np.exp(-((q-v)/near)**2);s+=q*g;k+=g
        v=s/k
    return v
def ink(v,zone):
    """Dither with a ramp per zone: 0 grey, 1 red, 2 brown."""
    o=dither(v,PA)
    for z,pal in((1,RE),(2,BR)):
        m=zone==z
        if m.any():o[m]=dither(v*.86 if z==1 else v,pal)[m]   # red stays red, it doesn't turn pink where the light is strong
    return o

def blur(v,r):
    k=np.exp(-(np.arange(-3*r,3*r+1)/r)**2/2);k/=k.sum()
    for a in(0,1):v=np.apply_along_axis(lambda q:np.convolve(np.pad(q,3*r,mode="edge"),k,"valid"),a,v)
    return v
def clear(v,gamma=.74):
    """A picture in which every thing can be told apart: calm surfaces, real black, real white and edges that stand out."""
    v=calm(np.clip(v,0,1)**gamma,.12,(1,2,3,1));w=np.clip(v+.85*(v-blur(v,2))+.40*(v-blur(v,12)),0,1);return np.clip(w+.10*np.sin((w-.5)*2*np.pi)-.03,0,1)
