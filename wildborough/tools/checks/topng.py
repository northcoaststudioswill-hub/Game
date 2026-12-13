import json,sys,os
from PIL import Image, ImageDraw
D='/home/user/wbshots'; m=json.load(open(D+'/meta.json')); W,H=m['W'],m['H']
for room,name in m['rooms'].items():
    ims=[]
    for v in ['door','mid','back']:
        p=f'{D}/{room}_{v}.rgb'
        if os.path.exists(p): ims.append(Image.frombytes('RGB',(W,H),open(p,'rb').read()))
    sheet=Image.new('RGB',(W*len(ims),H+22),(16,18,30)); dr=ImageDraw.Draw(sheet)
    for i,im in enumerate(ims): sheet.paste(im,(i*W,22))
    dr.text((6,5),f'{name} ({room})',fill=(255,240,200)); sheet.save(f'{D}/{room}.png')
print('ok')
