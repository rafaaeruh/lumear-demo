"""Paint the deciduous canopy clusters over branching trunks at native resolution."""
from PIL import Image,ImageDraw
from pathlib import Path
import random,math
for k in [0,1,3,4]:
 rng=random.Random(k+17)
 im=Image.new('RGBA',(96,110));d=ImageDraw.Draw(im)
 outline='#493c5d'
 colors=[['#655780','#83749e','#a599bc','#b8a8c5'],['#866885','#ab879f','#c9a5b5','#dfbdc9'],[],['#655879','#887697','#ad96b2','#bea9c2'],['#62627d','#8285a1','#a0a6bb','#bbc1cf']][k]
 d.polygon([(43,69),(53,63),(54,85),(60,99),(70,105),(53,101),(48,106),(45,99),(30,106),(39,96),(43,84)],'#937889',outline)
 for a,b,c in [[(48,91),(61,73),(72,60)],[(48,88),(31,76),(22,59)],[(48,76),(49,60),(54,45)]]:
  d.line((a,b,c),outline,6);d.line((a,b,c),'#9f8394',3)
 d.line([(46,95),(43,99),(35,103)],'#bd9da6',2)
 if k in [0,1]:
  lobes=[(24,60,18),(43,61,22),(67,58,22),(18,43,15),(37,41,23),(62,38,22),(75,40,14),(45,23,18)]
 else:
  lobes=[(26,72,12),(40,64,15),(62,68,14),(73,65,12),(25,51,15),(44,43,18),(65,46,16),(46,27,15)]
 for x,y,r in lobes:
  h=r*(1.23 if k>=3 else .84)
  pts=[]
  for i in range(72):
   a=math.tau*i/72
   edge=1+.05*math.cos(a*9)+.035*math.sin(a*6+.7)
   pts.append((round(x+r*math.cos(a)*edge),round(y+h*math.sin(a)*edge)))
  d.polygon(pts,colors[0],outline)
  p=[(x+(a-x)*.91-1,y+(b-y)*.82-2) for a,b in pts];d.polygon(p,colors[1])
  for j in range(int(r*1.35)):
   a=rng.random()*math.tau;rad=math.sqrt(rng.random());xx=int(x+math.cos(a)*rad*r*.78);yy=int(y+math.sin(a)*rad*h*.7)
   col=colors[2] if yy<y+2 else colors[0]
   d.line([(xx-2,yy+1),(xx,yy-1),(xx+2,yy-1)],col)
   if j%4==0:d.point((xx-1,yy-2),colors[3])
 im.save(Path('public/art')/f'tree{k}.png')
