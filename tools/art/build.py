"""Draws every picture in img/. Run: python3 tools/art/build.py (needs numpy and Pillow)."""
from pathlib import Path
from PIL import Image
from room import room
from scenes import street,hands,wordmark,seal
OUT=Path(__file__).resolve().parents[2]/"img"
SITTERS={"theo":("calm","nervous","angry"),"iris":("calm","nervous","caught","angry"),"magnus":("calm","angry")}
def save(im,name):
    if im.mode=="RGB":im=im.quantize(16,dither=Image.Dither.NONE)
    im.save(OUT/f"{name}.png",optimize=True)
for who,moods in SITTERS.items():
    for m in moods:save(room(who,m),f"{who}-{m}")
for t in("lit","dark","guards"):
    for c in("lit","dark"):save(street(theo=t,cafe=c),f"street-{t}-{c}")
save(hands(),"hands");save(wordmark((240,233,216,255),(194,24,43,255)),"wordmark")
s=seal();save(s,"seal")
for n in(32,180,192,512):
    k=max(1,int(n*.84)//30);i=Image.new("RGBA",(n,n),(11,11,13,255) if n>32 else (0,0,0,0));q=s.resize((30*k,30*k),0);i.paste(q,((n-30*k)//2,)*2,q);i.save(OUT/f"icon-{n}.png",optimize=True)
