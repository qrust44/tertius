"""Draws every picture in img/. Run: python3 tools/art/build.py [people|scenes|films] (needs numpy and Pillow)."""
from multiprocessing import Pool
from pathlib import Path
import sys
from PIL import Image
from room import back,front,desk,paper,photo,news,tape,folder
from places import PLACES,table
from things import candles,flames,button,CASES
from films import FILM,figure
from cards import CARDS
from gifts import ends,gifts,props,wall,clips
from portraits import sheet
from scenes import street,city,seal,cars,boards
from logo import wordmark
OUT=Path(__file__).resolve().parents[2]/"img"
SITTERS={"theo":("calm","nervous","angry"),"iris":("calm","nervous","caught","angry"),"magnus":("calm","angry"),"milo":("calm","nervous"),"dario":("calm","nervous","angry"),"rufus":("calm","nervous","angry"),"abel":("calm","nervous","angry"),"silas":("calm","nervous","angry"),"ada":("calm","nervous","angry"),"nora":("calm","nervous","angry"),"otis":("calm","nervous","angry"),"vera":("calm","nervous","angry")}
for w in SITTERS:
    SITTERS[w]+=("smile","away")
SITTERS["milo"]+=("angry",);SITTERS["magnus"]+=("nervous",)
def save(im,name):
    im.quantize(32,method=Image.Quantize.FASTOCTREE if im.mode=="RGBA" else Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(OUT/f"{name}.png",optimize=True)
if __name__=="__main__":
    what=sys.argv[1:] or ["people","scenes"]
    if "people" in what:
        with Pool() as pool:
            for who,moods in SITTERS.items():
                for m in moods:save(sheet(pool,who,m),f"{who}-{m}")
    if "scenes" in what:
        for t in("lit","dark"):
            for c in("lit","dark"):save(street(theo=t,cafe=c),f"street-{t}-{c}")
        save(cars(),"cars");save(news(),"news");save(tape(),"tape");save(tape(True),"tape-red");save(folder(),"folder")
        with Pool() as pool:
            for n,d in zip(CASES,pool.map(desk,CASES)):save(d,f"desk-{n}")
            for n,a in zip([*PLACES,"third"],pool.map(table,[*PLACES,"third"])):save(a,f"{n}-table")
        for n,f in PLACES.items():save(f(),n)
    if "scenes" in what or "films" in what:
        for n,f in FILM.items():save(f(),n)
        save(figure(),"figure")
    if "scenes" in what:
        for n,f in CARDS.items():save(f(),n)
        save(gifts(),"gifts");save(ends(),"ends");save(props(),"props");save(clips(),"clips");save(wall("poor"),"office-poor");save(wall("broken"),"office-broken")
        save(city(),"city-night");save(city(True),"city-day");save(city(near=True),"rail-night");save(city(True,True),"rail-day");save(boards(),"boards");save(back(),"room-back");save(front(),"room-front");save(front(False),"room-call");save(paper(),"paper");save(photo(),"photo");save(button(),"phone");save(candles(),"candle");save(candles(40,40,22,1.02,False),"candle-top");save(flames(11),"flame");save(flames(19),"flame-logo")
        save(wordmark(),"wordmark")
        s=seal();save(s,"seal")
        for n in(32,180,192,512):
            k=max(1,int(n*.84)//30);i=Image.new("RGBA",(n,n),(11,11,13,255) if n>32 else (0,0,0,0));q=s.resize((30*k,30*k),0);i.paste(q,((n-30*k)//2,)*2,q);i.save(OUT/f"icon-{n}.png",optimize=True)
