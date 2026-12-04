"""Rebuild the explorer at the game's native 34 x 37 logical pixels."""
from pathlib import Path
from PIL import Image, ImageDraw

art = Path("public/art")
source = Image.open(art / "Explorador0.png").convert("RGBA")
ink, hair, skin = "#382c50", "#51435d", "#f3d8bb"
for facing in ("down", "up", "left", "right"):
    body = source.copy()
    draw = ImageDraw.Draw(body)
    if facing == "up":
        draw.ellipse((10,10,37,33), hair, ink)
        draw.line([(13,23),(15,26),(18,25)], "#69566f")
        draw.line([(28,28),(31,26),(34,25)], "#69566f")
        draw.rounded_rectangle((17,32,31,43),2,"#d9bd9f",ink)
        draw.line((19,36,29,36),"#ac8682")
    if facing in ("left","right"):
        draw.rectangle((16,23,32,30),skin)
        draw.rectangle((15,24,17,27),ink)
        draw.line((13,30,16,30),"#926e92")
        draw.polygon([(31,19),(37,21),(36,28),(32,30),(30,27)],hair)
    body = body.resize((34,37),Image.Resampling.NEAREST)
    if facing == "down":
        ImageDraw.Draw(body).line((15,20,18,20),fill="#906e78")
    # Isolate the unchanged head and tunic before alternating the feet.
    body = body.crop((0,0,34,33))
    for frame,stride in enumerate((0,1,0,-1)):
        im=Image.new("RGBA",(34,37))
        d=ImageDraw.Draw(im)
        for side,x in ((1,10),(-1,20)):
            y=34+side*stride
            shift=side*stride if facing in ("left","right") else 0
            d.rounded_rectangle((x+shift,y-4,x+5+shift,y+1),2,"#78617e",ink)
            d.line((x+1+shift,y-1,x+3+shift,y-1),"#a18aa0")
        # Retain the coat, scarf and shoulder bag from the original painting.
        im.alpha_composite(body,(0,-abs(stride)))
        if facing=="right":
            im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        im.save(art/f"walk{facing}{frame}.png",optimize=True)
