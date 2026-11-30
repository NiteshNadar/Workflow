from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
p=Path(__file__).resolve().parent.parent
im=Image.open(p/'Raw/cover-frame.png').convert('RGB').resize((1080,1920),Image.Resampling.LANCZOS)
d=ImageDraw.Draw(im)
font=ImageFont.truetype(str(p.parents[1]/'tools/fonts/LilitaOne.ttf'),118)
for text,y,color in [('SHE HAD',1220,'#ffffff'),('NO IDEA',1350,'#fbd269')]:
    d.text((540,y),text,anchor='mt',font=font,fill=color,stroke_width=9,stroke_fill='#2d211b')
im.save(p/'liking-gap-cover.jpg',quality=94)
