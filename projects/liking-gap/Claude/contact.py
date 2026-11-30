from pathlib import Path
from PIL import Image, ImageDraw
p=Path(__file__).resolve().parents[1]/'Raw'
a=Image.new('RGB',(1080,1032),'#224846')
d=ImageDraw.Draw(a)
for i,f in enumerate(sorted((p/'midframes').glob('*.jpg'))):
    x,y=i%8*135,i//8*258
    a.paste(Image.open(f).resize((135,240)),(x,y))
    d.text((x+4,y+240),str(i+1),fill='white')
a.save(p/'shot-contact-v3.jpg')
