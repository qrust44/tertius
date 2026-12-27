"""Draws every picture in img/. Run: python3 tools/art/build.py [people|scenes] (needs numpy and Pillow)."""
from multiprocessing import Pool
from pathlib import Path
import sys
from PIL import Image
from room import back,front,desk,paper,photo
from things import candles,flames,button
from portraits import sheet
from scenes import street,city,seal
from logo import wordmark
OUT=Path(__file__).resolve().parents[2]/"img"
SITTERS={"theo":("calm","nervous","angry"),"iris":("calm","nervous","caught","angry"),"magnus":("calm",)}
def save(im,name):
    im.quantize(32,method=Image.Quantize.FASTOCTREE if im.mode=="RGBA" else Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(OUT/f"{name}.png",optimize=True)
if __name__=="__main__":
    what=sys.argv[1:] or ["people","scenes"]
    if "people" in what:
        with Pool() as pool:
            for who,moods in SITTERS.items():
                for m in moods:save(sheet(pool,who,m),f"{who}-{m}")
    if "scenes" in what:
        for t in("lit","dark","guards"):
            if t!="guards":
                for c in("lit","dark"):save(street(theo=t,cafe=c),f"street-{t}-{c}")
        save(city(),"city-night");save(city(True),"city-day");save(back(),"room-back");save(front(),"room-front");save(front(False),"room-call");save(desk(),"desk");save(paper(),"paper");save(photo(),"photo");save(button(),"phone");save(candles(),"candle");save(candles(40,40,22,1.02,False),"candle-top");save(flames(11),"flame");save(flames(19),"flame-logo")
        save(wordmark(),"wordmark")
        s=seal();save(s,"seal")
        for n in(32,180,192,512):
            k=max(1,int(n*.84)//30);i=Image.new("RGBA",(n,n),(11,11,13,255) if n>32 else (0,0,0,0));q=s.resize((30*k,30*k),0);i.paste(q,((n-30*k)//2,)*2,q);i.save(OUT/f"icon-{n}.png",optimize=True)
