from PIL import Image, ImageDraw
from pathlib import Path
import random, math
out=Path('public/art')
roofs=['#9f798b','#7e9297','#ad8279','#9385a8','#829380','#b29374','#847a98','#83969e','#8c86aa']
ink='#544659'
for i,roof in enumerate(roofs):
    rng=random.Random(i)
    im=Image.new('RGBA',(160,144)); d=ImageDraw.Draw(im)
    w=[100,82,92,108,88,98,130,118,108][i]; l=80-w//2;r=l+w; peak=30+i%3*6
    d.ellipse((l-8,131,r+9,143),fill='#988eaa')
    d.rectangle((l,79,r,137),fill='#ebd2b7',outline=ink,width=2)
    d.rectangle((l+2,129,r-2,136),fill='#b39ba0')
    for x in [l+4,r-7]:d.rectangle((x,82,x+3,131),fill='#997c78')
    d.rectangle((r-22,peak-9,r-13,71),fill='#b89292',outline=ink)
    d.rectangle((r-24,peak-11,r-11,peak-6),fill=ink)
    if i==8:
        d.pieslice((l-4,peak-6,r+4,135),180,360,fill=roof,outline=ink,width=3)
        d.arc((58,peak-6,102,135),180,360,fill='#cbb9ce',width=2)
        d.line((80,peak-8,80,peak-18),fill=ink,width=2);d.ellipse((77,peak-22,83,peak-16),fill='#f9dfa6')
    else:
        apex=l+w*(.32+i%4*.1)
        d.polygon([(l-8,84),(apex,peak),(r+8,76),(r+7,85),(apex,peak+10),(l-7,93)],fill=ink)
        d.polygon([(l-8,82),(apex,peak-2),(r+8,75),(r+8,80),(apex,peak+6),(l-8,89)],fill='#c5a8a9')
        d.polygon([(l-7,81),(apex,peak),(r+7,76),(r+7,81),(l-7,88)],fill=roof)
        for y in range(peak+8,82,6):
            a=int(apex+(l-6-apex)*(y-peak)/(82-peak)); b=int(apex+(r+5-apex)*min(1,(y-peak)/(76-peak)))
            for x in range(a+3,b-5,9):d.line((x,y,x+5,y-1),fill=rng.choice(['#c5abb0',roof,'#827582']))
    door=80+(i%3-1)*9
    d.rounded_rectangle((door-10,99,door+10,136),radius=7,fill='#81707d',outline=ink,width=2)
    d.ellipse((door+4,117,door+7,120),fill='#f5d395')
    for x in [l+11,r-28]:
        d.rectangle((x,98,x+17,116),fill='#ffdfa4',outline=ink,width=2)
        d.line((x+8,98,x+8,115),fill=ink);d.line((x,107,x+17,107),fill=ink)
        d.rectangle((x-2,117,x+19,120),fill='#846a6e')
        for j in range(6):d.ellipse((x+j*3,116-j%3,x+j*3+2,118-j%3),fill=['#9ca987','#eab4bd'][j%2])
    d.rectangle((door-14,136,door+14,140),fill='#bba6ad')
    icon=['✦','','','','','','','',''][i]
    if i==0:d.polygon([(80,81),(83,87),(90,89),(83,92),(80,99),(77,92),(70,89),(77,87)],fill='#ffe09f',outline=ink)
    if i in (6,7):
        d.rectangle((r-24,123,r+11,138),fill='#967977',outline=ink)
        for j in range(8):d.rectangle((r-21+j*4,124+(j%3),r-19+j*4,135),fill=roofs[j] if i==6 else '#c7b7a5')
    # Carved shutters and the awning cast narrow shadows on the plaster.
    for wx in [l+11,r-28]:
        for sx in [wx-4,wx+18]:
            d.rectangle((sx,100,sx+2,115),fill=roof)
            for sy in [103,108,113]:d.line((sx,sy,sx+2,sy),fill=ink)
    for sx in range(l+5,r-5,7):
        d.rectangle((sx,86,sx+2,90),fill='#a98c85')
    if i in [0,2,4,6]:
        dx=l+20
        d.rectangle((dx-9,65,dx+9,77),fill='#d6bab0',outline=ink)
        d.polygon([(dx-12,65),(dx,53),(dx+12,65)],fill='#d9bdaf',outline=ink)
        d.rectangle((dx-4,65,dx+4,73),fill='#ffdda4',outline=ink)
    if i==6:
        d.rectangle((door-20,90,door+20,98),fill=ink)
        d.line((door-15,94,door-2,96,door,94,door+2,96,door+15,94), fill='#f4ddac',width=2)
    if i==7:
        for j in range(7):
            dx=l+4+j*7
            d.polygon([(dx,91),(dx+6,91),(dx+2,100),(dx-4,100)],fill=['#e3c6a3','#a77676'][j%2],outline=ink)
        d.line((r+4,119,r+9,109),fill=ink,width=3)
        d.line((r+5,109,r+13,112),fill='#71838d',width=3)
    if i==8:
        d.line((r-10,131,r-4,115,r+4,131),fill=ink,width=2)
        d.line((r-12,119,r+7,105),fill='#746782',width=6)
        d.line((r+4,104,r+8,110),fill='#d2b98c',width=3)
    im.save(out/f'casa{i}.png')
people=['Luma','Bento','Cora','Pipo','Amora','Teo','Celeste']
for i,n in enumerate(people):
    for f in range(4):
        im=Image.new('RGBA',(34,37));d=ImageDraw.Draw(im); b=int(f==2)
        skin=['#ebbf9e','#ae7965','#d39c80'][i%3]
        d.rectangle((11,29,15,35),fill=ink);d.rectangle((19,29,23,35),fill=ink)
        d.polygon([(12,17+b),(22,17+b),(26,30),(8,30)],fill=roofs[i],outline=ink)
        d.rectangle((11,22+b,23,24+b),fill='#f5d49f')
        d.rounded_rectangle((8,4+b,25,20+b),radius=6,fill=skin,outline=ink)
        d.pieslice((7,1+b,26,19+b),180,360,fill=['#926459','#655367','#aa806b'][i%3],outline=ink)
        d.ellipse((10+i%4*3,b,15+i%4*3,6+b),fill=roofs[i])
        for x in [13,20]:d.rectangle((x,12+b,x+1,13+b+(f!=3)),fill=ink)
        d.point((17,17+b),fill=ink)
        if i==0:d.polygon([(7,7),(13,9),(9,12),(5,10)],fill='#eaa6ac',outline=ink)
        if i==1:d.arc((10,10+b,23,21+b),0,175,fill='#896f65',width=3)
        if i==2:
            for gx in [10,18]:d.ellipse((gx,10+b,gx+6,16+b),outline=ink)
            d.rectangle((20,23,26,30),fill='#95766b',outline=ink)
        if i==3:d.polygon([(6,10),(11,1),(21,2),(28,9)],fill='#b39a71',outline=ink)
        if i==4:
            d.ellipse((4,6+b,12,18+b),fill='#795b62',outline=ink)
            d.ellipse((23,6+b,30,18+b),fill='#795b62',outline=ink)
        if i==5:d.rectangle((10,5+b,24,9+b),fill='#91b6b9',outline=ink)
        if i==6:d.polygon([(7,9),(15,0),(21,2),(27,10)],fill='#877b9d',outline=ink)
        im.save(out/f'{n}{f}.png')
        im.crop((5,0,29,24)).resize((96,96),Image.Resampling.NEAREST).save(out/f'portrait-{n}{f}.png')
# Two accessories per forest inhabitant. Keep all underlying expression frames.
for i,n in enumerate(['Lum','Nilo','Mimo','Lia','Orvalho','Tuli','Brisa']):
    for prefix in ['', 'portrait-']:
        for f in range(4):
            base=Image.open(out/f'{prefix}{n}{f}.png').convert('RGBA')
            l,t,r,b=base.getbbox()
            for v in [1,2]:
                im=base.copy();d=ImageDraw.Draw(im)
                x=l+(r-l)*(3 if v==1 else 7)//10;y=t+(b-t)//4
                z=max(1,(r-l)//17)
                if v==1:
                    d.polygon([(x-4*z,y-z),(x-z,y),(x+3*z,y-2*z),(x+3*z,y+2*z),(x,y+z),(x-3*z,y+3*z)],fill=roofs[i],outline=ink)
                    d.rectangle((x-z,y-z,x+z,y+z),fill='#f0d59c')
                else:
                    d.line((x,y+3*z,x+2*z,y-4*z),fill='#738775',width=z)
                    for a,c in [(0,-2),(2,0),(0,2),(-2,0)]:d.ellipse((x+(a-1)*z,y+(c-1)*z,x+(a+1)*z,y+(c+1)*z),fill='#f3cfba')
                    d.ellipse((x-z,y-z,x+z,y+z),fill='#cb9c62')
                im.save(out/f'{prefix}{n}-v{v}-{f}.png')
