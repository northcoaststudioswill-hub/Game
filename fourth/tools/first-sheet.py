from PIL import Image; import glob
f=sorted(glob.glob('/tmp/f/*.png')); W,H=640,360; im=Image.new('RGB',(W*3,H*((len(f)+2)//3)))
for i,x in enumerate(f): im.paste(Image.open(x).convert('RGB').resize((W,H)),((i%3)*W,(i//3)*H))
im.save('/tmp/f/sheet.jpg',quality=85)
