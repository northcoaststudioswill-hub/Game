import json
from PIL import Image, ImageDraw
D='/home/user/wbshots'; m=json.load(open(D+'/spot_meta.json')); W,H=m['W'],m['H']; n=m['n']; cols=min(3,n); rows=(n+cols-1)//cols
sheet=Image.new('RGB',(W*cols,(H+18)*rows),(16,18,30)); dr=ImageDraw.Draw(sheet)
for k in range(n):
    im=Image.frombytes('RGB',(W,H),open(f'{D}/spot_{k}.rgb','rb').read()); x=(k%cols)*W; y=(k//cols)*(H+18)
    sheet.paste(im,(x,y+18)); dr.text((x+4,y+3),m['labels'][k],fill=(255,240,200))
sheet.save(D+'/spots.png'); print('ok')
