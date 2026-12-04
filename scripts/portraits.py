from PIL import Image,ImageDraw
from pathlib import Path
art=Path('public/art')
names=['Explorador','Lum','Nilo','Mimo','Lia','Orvalho','Tuli','Brisa']
sheet=Image.new('RGB',(8*108,5*112),'#c5bbcd')
d=ImageDraw.Draw(sheet)
for i,name in enumerate(names):
 for f in range(4):
  sprite=Image.open(art/f'{name}{f}.png')
  face=sprite.crop((3,1,44,42)).resize((96,96),Image.Resampling.NEAREST)
  draw=ImageDraw.Draw(face)
  if f in [1,3]:
   x,y=(65,51) if name=='Brisa' else (34,58 if name=='Lum' else 48)
   draw.line((x,y,x+6,y+(2 if f==3 else -2)),fill='#69536c',width=2)
  if f==2:
   x,y=(60,60) if name=='Brisa' else (27,71 if name=='Lum' else 61)
   draw.line((x,y,x+6,y),fill='#d496a2',width=3)
  face.save(art/f'portrait-{name}{f}.png')
  sheet.paste(face,(i*108+6,f*112+4),face)
 sheet.paste(sprite,(i*108+32,456),sprite)
 d.text((i*108+12,520),name,fill='#382f47')
sheet.save(art/'personagens.png')
