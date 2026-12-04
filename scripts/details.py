from PIL import Image,ImageDraw
from pathlib import Path
import random,math
out=Path('public/art')
for k in [2,5]:
 im=Image.new('RGBA',(96,110));d=ImageDraw.Draw(im);r=random.Random(k)
 d.polygon([(43,105),(46,54),(53,54),(55,98),(62,104),(51,102),(48,106)],'#8c7688','#443952')
 for tier in range(4):
  y=80-tier*16;w=35-tier*7
  pts=[(48,y-37),(48+w,y-1)]+[(48+j,y+(3 if i%2 else -3)) for i,j in enumerate(range(w,-w-1,-4))]
  d.polygon(pts,'#78779e' if k==2 else '#9582a4','#4c4667')
  for i in range(24):
   yy=r.randint(y-29,y-2);ww=int(w*(1-(y-yy)/37));x=r.randint(48-ww,48+ww)
   d.line((x,yy,x-2,yy+3),'#ac9fbd')
 im.save(out/f'tree{k}.png')
for i in range(16):
 im=Image.new('RGBA',(32,30));d=ImageDraw.Draw(im);r=random.Random(i)
 if i<4:
  for x,y in [(7,18),(17,13),(24,19),(15,21)]:
   d.ellipse((x-7,y-8,x+7,y+4),['#9387a8','#ab94b7','#929fb0','#ab99b3'][i],'#716980')
   d.arc((x-5,y-6,x+4,y),195,300,'#cec0d3',2)
 elif i<7:
  for x,y in [(8,22),(16,15),(22,23)]:
   d.rectangle((x-1,y-5,x+2,y+1),'#ead5ca');d.pieslice((x-6,y-12,x+6,y),180,360,['#c986a2','#ad8dac','#dba49a'][i-4],'#75627c');d.point((x,y-10),'#ffedcf')
 elif i<10:
  d.polygon([(4,23),(6,16),(14,11),(22,13),(28,20),(25,24),(9,26)],'#a79aaf','#857a90')
  d.line([(6,17),(14,13),(20,14)],'#cfc4cf',2)
 else:
  for j in range(11):
   x=r.randint(3,26);y=r.randint(7,22);d.line((15,27,x,y),'#85968e',2)
   d.line((x,y,x-2,y-1),'#e6bbd3' if i%2 else '#c1ced0',3)
 im.save(out/f'flora{i}.png')
for i in range(3):
 for f in range(3):
  im=Image.new('RGBA',(18,15));d=ImageDraw.Draw(im)
  if i==0:
   d.ellipse((3,2+f,7,8),'#c2b8d6','#827793');d.ellipse((9,2+f,13,8),'#c2b8d6','#827793');d.ellipse((7,6,10,11),'#f5d58e','#937a75')
  elif i==1:
   d.polygon([(1,3+f),(8,6),(13,2),(14,6),(17,7),(13,9),(10,12),(5,11)],'#e9d7de','#847892');d.line((2,4+f,8,9,11,6),'#b09cae');d.point((12,6),'#42374f')
  else:
   d.ellipse((3,6,13,13),'#adbc9d','#778576');d.polygon([(7,7),(5,1+f),(9,3),(10,7),(14,3),(13,7)],'#95aa97','#778576');d.point((6,9),'#433849');d.point((10,9),'#433849')
  im.save(out/f'critter{i}{f}.png')
