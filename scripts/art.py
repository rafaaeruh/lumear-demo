from PIL import Image,ImageDraw
from pathlib import Path
import random,math
out=Path('public/art');out.mkdir(parents=True,exist_ok=True)
ink='#382c50'
def new(w,h):
 global im,d
 im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im)
def poly(pts,c):d.polygon(pts,c,ink)
def oval(box,c):d.ellipse(box,c,ink)
def save(n):im.save(out/(n+'.png'))
for k in range(6):
 new(96,110);r=random.Random(30+k)
 colors=[('#635181','#8f79af','#b39bcc'),('#756187','#b192ac','#ddabc0'),('#514f7b','#7779a6','#a0a1c6')][k%3]
 poly([(44,51),(55,48),(54,83),(60,98),(69,104),(55,102),(51,98),(49,107),(44,104),(40,105),(43,96),(27,103),(40,90)],'#80667d')
 d.line([(48,72),(48,91),(44,99)],'#b18c99',2)
 for j in range(12):
  a=j*2.4;rad=(j/12)**.5
  x=48+math.cos(a)*rad*(24 if k<3 else 14);y=43+math.sin(a)*rad*21
  w=16+r.random()*8;h=17+r.random()*9
  pts=[(round(x+math.cos(i*.314)*w*(1+r.random()*.13)),round(y+math.sin(i*.314)*h*(1+r.random()*.12))) for i in range(20)]
  poly(pts,colors[0]); d.ellipse((x-w+2,y-h+2,x+w-2,y+h-8),colors[1])
  for q in range(13):
   xx=x+r.uniform(-.7,.6)*w; yy=y+r.uniform(-.65,.15)*h
   d.line([(xx,yy),(xx+2,yy-2),(xx+5,yy-2)],colors[2])
 save('tree'+str(k))
names=['Explorador','Lum','Nilo','Mimo','Lia','Orvalho','Tuli','Brisa']
pal=['#ad96cf','#ffe09b','#98c3a3','#dca8ba','#bec49e','#a8d2dd','#d594a4','#dacddd']
sheet=Image.new('RGB',(8*96,5*96),'#b8adc5')
for n,name in enumerate(names):
 for f in range(4):
  new(48,52);c=pal[n];dy=f%2
  if n!=1:
   oval((14,43-dy,21,49-dy),'#78617e');oval((27,43+dy,34,49+dy),'#78617e')
  if n==1:
   poly([(9,23),(5,10),(14,14),(19,23),(28,10),(35,4),(35,17),(31,24),(38,31),(36,39),(29,44),(18,43),(11,38)],c)
  elif n==7:poly([(4,18),(23,26),(37,12),(36,23),(45,24),(36,29),(28,42),(12,41),(15,32)],c);d.line((10,22,24,34,35,21),ink)
  else:
   poly([(16,28),(30,28),(35,44),(27,47),(12,43)],c)
   oval((10,12 if n!=5 else 7,37,35),'#f3d8bb' if n in (0,4,6) else c)
   if n==0:poly([(9,25),(8,19),(11,11),(17,8),(27,7),(35,12),(39,19),(36,26),(31,20),(26,22),(25,17),(17,23),(15,19)],'#51435d')
   if n in (2,4):
    poly([(23,16),(10,13),(4,6),(16,6),(24,12),(28,4),(39,2),(35,12)],'#7eaa93')
    if n==4:poly([(5,19),(13,13),(20,7),(31,8),(37,16),(42,18),(31,21)],'#91ac82')
   if n==3:
    for x in (11,28):poly([(x,18),(x-4,6),(x,2),(x+6,5),(x+7,17)],c)
   if n==5:
    for x in (16,29):d.line([(x,14),(x-2,4),(x+3,2)],ink,2)
   if n==6:
    poly([(4,20),(8,11),(21,4),(30,5),(40,14),(38,18)],'#bd7988')
    for x,y in [(13,12),(24,8),(30,13)]:d.rectangle((x,y,x+3,y+2),'#f8dece')
   d.line([(15,33),(27,36),(33,32)],'#65889d' if n==2 else '#926e92',3)
   if n in (0,2,3,4):poly([(12,35),(21,37),(20,43),(12,41)],'#d9bd9f')
  ex,ey=(31,24) if n==7 else (18,28 if n==1 else 24)
  for x in ([ex] if n==7 else [ex,ex+10]):d.rectangle((x,ey,x+2,ey+(1 if f==2 else 3)),ink)
  d.line((ex+4,ey+5,ex+7,ey+5-f%2),ink)
  if n==1: d.polygon([(24,32),(26,36),(30,37),(26,39),(25,42),(22,39),(19,38),(23,36)],'#fff8d5')
  save(name+str(f));sheet.paste(im.resize((88,96),Image.Resampling.NEAREST),(n*96,f*96),im.resize((88,96),Image.Resampling.NEAREST))
 sheet.paste(im,(n*96+24,4*96+20),im)
sheet.save(out/'personagens.png')


# Generate the walking cycle after the source portraits are available.
import runpy
runpy.run_path(str(Path(__file__).with_name("explorer.py")))
