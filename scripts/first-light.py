"""Pixel artwork for the village and the illustrated endpaper in the journal."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageColor
import math, random

out = Path("public/art")
ink, timber, gold, paper = "#504351", "#855f61", "#ffdc92", "#ffefd1"
palettes = [
    ("#bf656c","#ed9490","#914e62"), ("#548e86","#86ba9a","#436d73"),
    ("#c07155","#e6a46d","#965962"), ("#8773aa","#b69bc4","#685d8b"),
    ("#718e63","#a9b978","#577564"), ("#ad8057","#dfae76","#8f6460"),
    ("#776a9a","#aa9cbd","#62577f"), ("#52889e","#91b9bd","#4a677f"),
    ("#7774a2","#b1aaca","#56577d")
]
def house(i):
    im=Image.new("RGBA",(160,144)); d=ImageDraw.Draw(im)
    mid,hi,lo=palettes[i]; l=[29,38,33,24,35,30,14,20,24][i]; r=160-l
    dx=[77,68,93,80,89,74,75,88,77][i]
    d.ellipse((l-7,130,r+9,142),fill=(72,68,81,64))
    d.rectangle((l,66,r,136),fill="#edc499",outline=ink,width=2)
    d.rectangle((l+3,81,r-3,128),fill="#ffe2b8")
    for j in range(2):
        for x in range(l+2-j*3,r-6,10):
            d.rectangle((x,129+j*4,x+8,131+j*4),fill=["#ba9993","#cfae9c"][j])
    for x in (l+2,r-6):
        d.rectangle((x,75,x+4,129),fill=timber)
        d.line((x+1,79,x+1,126),fill="#bb8e76")
    d.rectangle((r-23,26,r-12,56),fill="#b98378",outline=ink,width=2)
    d.rectangle((r-25,22,r-10,28),fill="#deb79f",outline=ink)
    for y in (30,35,40): d.line((r-21,y,r-17,y),fill=paper)
    if i==8:
        d.pieslice((l-6,15,r+6,139),180,360,fill=mid,outline=ink,width=3)
        for widen in (14,35):d.arc((80-widen,16,80+widen,138),180,360,fill=hi,width=2)
        d.rectangle((l-7,76,r+7,81),fill=lo,outline=ink)
        d.line((80,16,80,6),fill=ink,width=2);d.ellipse((77,4,83,10),fill=gold,outline=ink)
    else:
        # Hipped roof with individually laid rows and a projecting front gable.
        top=29+(i%3)*3; left=l-8; right=r+8
        d.polygon([(left,81),(l+19,top),(r-14,top),(right,77),(right,84),(left,89)],fill=lo,outline=ink,width=2)
        for row,y in enumerate(range(top+1,81,6)):
            a=round(l+19-(y-top)*27/(82-top)); b=round(r-14+(y-top)*22/(81-top))
            d.line((a,y,b,y),fill=hi)
            for x in range(a+3+(row%2)*5,b-5,11):
                d.rectangle((x,y+1,x+8,y+4),fill=mid)
                d.line((x+1,y+1,x+6,y+1),fill=hi)
        peak=dx; width=20+(i in (0,6))*5
        d.polygon([(peak-width,76),(peak,45),(peak+width,76)],fill="#f4ce9d",outline=ink,width=2)
        d.line([(peak-width-2,75),(peak,43),(peak+width+2,75)],fill=ink,width=5)
        d.line([(peak-width-2,73),(peak,42),(peak+width+2,73)],fill=hi,width=3)
        d.ellipse((peak-5,58,peak+5,69),fill=gold,outline=timber,width=2)
        d.line((peak,59,peak,67),fill=timber)
    d.rounded_rectangle((dx-11,96,dx+11,135),radius=10,fill=ink)
    d.rounded_rectangle((dx-8,98,dx+8,134),radius=7,fill=mid)
    for x in [dx-5,dx,dx+5]:d.line((x,110,x,132),fill=lo)
    d.arc((dx-7,100,dx+7,114),180,360,fill=gold,width=3)
    d.rectangle((dx+4,119,dx+6,121),fill=gold)
    for wx in (l+11,r-23):
        if abs(wx+6-dx)<17:continue
        d.rectangle((wx-4,97,wx+17,116),fill=mid,outline=ink)
        d.rectangle((wx,95,wx+13,115),fill="#ffc985",outline=ink,width=2)
        for j in range(4):d.line((wx+2+j,97,wx+2+j,106-j*2),fill=paper)
        d.line((wx+7,97,wx+7,114),fill=timber);d.line((wx+1,106,wx+12,106),fill=timber)
        d.rectangle((wx-3,117,wx+16,121),fill=timber,outline=ink)
        for j in range(7):
            x=wx-1+j*2; y=115-j%3
            d.ellipse((x,y,x+3,y+3),fill=["#63886c","#dea1a4","#f7d982"][j%3])
    d.rectangle((dx-14,135,dx+14,138),fill=ink);d.rectangle((dx-17,138,dx+17,140),fill="#c49c8e")
    # Each lintel carries its own device.
    if i in (0,3,8):
        d.polygon([(dx,80),(dx+2,85),(dx+8,87),(dx+2,90),(dx,95),(dx-2,90),(dx-8,87),(dx-2,85)],fill=gold,outline=timber)
    elif i in (6,7,2):
        for j in range(8):
            x=dx-16+j*4
            d.polygon([(x,85),(x+4,85),(x+6,93),(x+2,94)],fill=[paper,mid][j%2],outline=lo)
    else:d.arc((dx-13,77,dx+13,91),0,180,fill="#688463",width=3)
    for x in (dx-16,):
        d.line((x,97,x,104),fill=ink)
        d.rectangle((x-3,103,x+3,110),fill=gold,outline=ink)
        d.line((x-4,102,x+4,102),fill=ink,width=2)
    im.save(out/f"casa{i}.png")
for i in range(9):house(i)

for i in range(6):
    im=Image.open(out/f"tree{i}.png").convert("RGBA")
    colors=sorted(set(im.getdata()),key=lambda c:sum(c[:3]))
    canopy=[c for c in colors if c[3] and c[2]>=c[0] and c[2]>c[1]]
    ramp=[["#495c65","#587377","#688977","#86a37e","#acc38d","#d4d9a1"],
          ["#6d596d","#896c84","#a77f95","#c99aaa","#e1b1af","#f4d0bb"]][i in (1,4)]
    mapping={c:ImageColor.getrgb(ramp[round(j*5/max(1,len(canopy)-1))])+(c[3],) for j,c in enumerate(canopy)}
    im.putdata([mapping.get(c,c) for c in im.getdata()]);im.save(out/f"vila-tree{i}.png")

# A printed panorama, kept at its original pixel grid before browser scaling.
im=Image.new("RGB",(280,96),"#f4cdad"); d=ImageDraw.Draw(im)
d.ellipse((197,7,226,36),fill="#ffedbf")
for x,y,w in [(18,21,32),(115,12,27),(222,38,20),(61,8,12)]:
    d.rectangle((x,y,x+w,y+2),fill=paper);d.rectangle((x+6,y-3,x+w-5,y),fill=paper)
for y,amp,color in [(44,9,"#b8acb6"),(54,8,"#999eb0"),(64,4,"#83a698"),(75,5,"#a6bd8c")]:
    d.polygon([(x,round(y+amp*math.sin(x/33+y))) for x in range(281)]+[(280,96),(0,96)],fill=color)
for x,y,z in [(7,19,68),(31,26,53),(220,21,68),(242,15,72),(200,32,48)]:
    tree=Image.open(out/"vila-tree2.png").resize((z,z),Image.Resampling.NEAREST)
    im.paste(tree,(x,y),tree)
cottage=Image.open(out/"casa0.png").resize((82,74),Image.Resampling.NEAREST)
im.paste(cottage,(89,10),cottage)
d.polygon([(127,82),(136,82),(147,85),(141,88),(165,95),(137,95),(129,88),(137,85)],fill="#ecd0ad")
rng=random.Random(37)
for j in range(105):
    x,y=rng.randrange(280),rng.randrange(81,96)
    d.rectangle((x,y,x+1,y+1),fill=rng.choice([gold,paper,"#c48289","#719574"]))
im.save(out/"diario-vila.png")

def trellis(mirror):
    im=Image.new("RGBA",(64,76));d=ImageDraw.Draw(im)
    d.ellipse((7,68,52,75),fill=(68,66,73,48))
    for x in (19,34):
        d.rectangle((x,18,x+5,70),fill=timber,outline=ink)
        d.line((x+1,23,x+1,68),fill="#c39a7b")
        d.rectangle((x-2,65,x+7,70),fill="#b39c90",outline=timber)
    for y in range(30,60,8):
        d.line((22,y,35,y+9),fill="#bb9b7f",width=2);d.line((35,y,22,y+9),fill="#a08571",width=2)
    d.polygon([(9,18),(32,9),(60,9),(59,14),(32,15),(9,25)],fill=timber,outline=ink)
    d.line((10,18,32,9,60,9),fill="#e6bb97",width=2)
    rng=random.Random(4)
    for j in range(40):
        x=rng.randrange(9,58);y=round(19-(x-9)*.23)+rng.randrange(-3,4)
        if j<13:x=18+rng.randrange(-4,4);y=19+j*3
        d.ellipse((x-3,y-2,x+3,y+2),fill=["#648469","#83a26d","#a6b77b"][j%3])
        if j%3==0:
            for k in range(3): d.ellipse((x-1+k%2,y+1+k*2,x+2,y+4+k*2),fill=["#9a80aa","#c7a5ce","#e2c6de"][k])
    d.line((49,15,49,24),fill=ink)
    d.polygon([(44,27),(49,23),(54,27),(52,35),(46,35)],fill=gold,outline=ink)
    d.line((49,27,49,33),fill="#ffefbd");d.line((46,36,52,36),fill=ink)
    if mirror: im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    im.save(out/("arbor-right.png" if mirror else "arbor-left.png"))
trellis(False);trellis(True)

# Pressed forget-me-nots in the corner of each ruled page.
im=Image.new("RGBA",(85,61));d=ImageDraw.Draw(im)
for x,y in [(13,24),(45,6),(65,19),(32,14),(72,35),(51,31)]:
    d.line((79,58,53,43,x,y),fill="#91a18b",width=1)
    mx=(53+x)//2;my=(43+y)//2
    d.polygon([(mx,my),(mx-7,my-1),(mx-11,my-7),(mx-4,my-6)],fill="#acb697")
    for dx,dy in [(-3,0),(1,-3),(4,0),(1,3)]:d.ellipse((x+dx-2,y+dy-2,x+dx+2,y+dy+2),fill="#d8acb1",outline="#c496a1")
    d.rectangle((x,y,x+2,y+2),fill="#edc384")
d.polygon([(60,45),(65,40),(77,50),(73,54)],fill="#e0c391")
im.save(out/"pressed-flowers.png")

def details(i,im):
    d=ImageDraw.Draw(im)
    if i==0:  # Wisteria over the porch and a little bluebird at the eaves.
        d.line([(30,132),(34,116),(30,98),(37,83),(55,81)],fill="#5e8066",width=2)
        for j in range(18):
            x=34+round(math.sin(j*2)*3)+max(0,j-11)*3;y=max(82,126-j*4)
            d.ellipse((x-2,y-3,x+2,y),fill=["#729768","#95ae75"][j%2])
            if j%3==1:d.ellipse((x+1,y,x+4,y+4),fill="#cc97ae")
        d.ellipse((95,26,103,31),fill="#6a8996",outline=ink);d.rectangle((101,24,104,28),fill="#8da9ad")
        d.point((103,25),fill=ink);d.point((105,27),fill=gold)
    elif i in (1,3,4,5):
        x=[0,100,0,42,102,41][i]
        if i in (1,4):
            for j in range(4):
                d.line((x+j*2,131,x+j*3-2,118-j%3*3),fill="#7e9765",width=2)
                d.ellipse((x+j*3-4,115-j%3*3,x+j*3,120-j%3*3),fill=["#edb77f","#f1c0ab"][j%2])
            d.polygon([(x-4,127),(x+12,127),(x+10,136),(x-1,136)],fill="#c58c73",outline=timber)
        else:
            d.rectangle((x-7,121,x+9,136),fill="#c09876",outline=timber)
            for y in (124,129,133):d.line((x-6,y,x+8,y),fill="#947467")
            d.ellipse((x-6,116,x+4,123),fill="#dc9b71",outline=timber)
    elif i==6:
        d.rectangle((113,111,139,135),fill=timber,outline=ink,width=2)
        for j in range(7):
            x=116+j*3;y=114+j%3
            d.rectangle((x,y,x+2,128),fill=palettes[j][1]);d.point((x+1,y+2),fill=paper)
        d.line((115,130,138,130),fill="#e1b28d")
    elif i==7:
        x,y=121,63
        d.line((x,y,x,92),fill=timber,width=3)
        for a in range(4):
            dx,dy=[(1,0),(0,1),(-1,0),(0,-1)][a]
            d.polygon([(x,y),(x+dx*14,y+dy*14),(x+dx*10-dy*6,y+dy*10+dx*6)],fill=[gold,"#cb8592",paper,"#90b8b0"][a],outline=timber)
        d.ellipse((x-2,y-2,x+2,y+2),fill=paper)
    elif i==8:
        d.line((111,133,120,111,129,133),fill=ink,width=2)
        d.line((107,118,132,103),fill=ink,width=7);d.line((108,117,131,104),fill="#b7a3ae",width=4)
        d.line((127,101,133,108),fill=gold,width=3)
    return im
for i in range(9):
    path=out/f"casa{i}.png";details(i,Image.open(path).convert("RGBA")).save(path)

# Two little flowering orchard trees frame the square. The open lower branches
# keep the smaller benches and garden lamps legible against the canopy.
for variant in range(2):
    rng=random.Random(21+variant)
    im=Image.new("RGBA",(96,110));d=ImageDraw.Draw(im)
    d.ellipse((21,98,79,107),fill=(69,75,73,52))
    d.polygon([(40,104),(46,86),(44,66),(31,55),(33,52),(48,62),(55,51),(60,52),(53,69),(53,86),(59,103),(51,100),(48,105)],fill="#796569",outline=ink)
    d.line([(47,96),(50,84),(49,70)],fill="#af8980",width=2)
    mid,lit,shade,deep=[("#d991a1","#f0b7b4","#ba8098","#957587"),("#89a982","#afc78e","#719787","#577e79")][variant]
    for cx,cy,rx,ry in [(31,53,19,14),(61,52,19,12),(45,39,27,19),(67,39,16,14),(27,39,16,12),(47,25,18,15)]:
        d.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=deep)
        d.ellipse((cx-rx+1,cy-ry,cx+rx-1,cy+ry-3),fill=shade)
        d.ellipse((cx-rx+2,cy-ry,cx+rx-4,cy+ry-7),fill=mid)
        for j in range(23):
            a=rng.random()*math.tau;r=rng.random()**.5
            x=round(cx+math.cos(a)*r*(rx-4));y=round(cy-2+math.sin(a)*r*(ry-4))
            d.line((x-1,y,x+2,y-1),fill=rng.choice([lit,mid,shade]),width=2)
            if j%6==0:
                d.rectangle((x-2,y,x+2,y+1),fill=["#f7cebd","#f0d6aa"][variant])
                d.rectangle((x,y-2,x+1,y+2),fill=["#f7cebd","#f0d6aa"][variant]);d.point((x,y),fill=gold)
    im.save(out/f"vila-tree-orchard{variant}.png")
