import os
from PIL import Image, ImageDraw, ImageFont
O=os.environ.get("O",".")+"/"; F=lambda k: ImageFont.truetype(O+"rinde.ttf",11*k)
def tafel(ziel,titel,unter,namen,h=1500):
    ims=[Image.open(O+f"x_{n}.png").convert("RGB") for n in namen]; ims=[i.resize((round(i.width*h/i.height),h),Image.LANCZOS) for i in ims]
    w=sum(i.width for i in ims)+40*(len(ims)+1); out=Image.new("RGB",(w,h+250),(22,17,20)); d=ImageDraw.Draw(out); d.fontmode="1"
    d.text((40,24),titel,font=F(7),fill=(240,216,160)); d.text((42,128),unter,font=F(4),fill=(168,140,108)); x=40
    for i in ims: out.paste(i,(x,206)); x+=i.width+40
    out.save(O+ziel); print(ziel,out.size)
tafel("stil_1.png","1  Rucksack und Holz","Jedes Fenster ist ein Ding aus der Welt.",["rucksack_inventar","rucksack_wirt"])
tafel("stil_2.png","2  Tagebuch","Alles ist aufgeschrieben, geklebt und gemalt.",["papier_inventar","papier_wirt"])
tafel("stil_3.png","3  Alter Gameboy","Schlicht, dunkel, wenige Farben.",["konsole_inventar","konsole_wirt"])
