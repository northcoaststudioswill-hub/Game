# python3 tools/sheet.py out.png in1.png in2.png ...  contact sheet, two columns (Moss)
import sys; from PIL import Image
o,*f=sys.argv[1:]; I=[Image.open(x).convert('RGB').resize((800,450)) for x in f]; S=Image.new('RGB',(1600,450*((len(I)+1)//2)))
for i,m in enumerate(I): S.paste(m,((i%2)*800,(i//2)*450))
S.save(o)
