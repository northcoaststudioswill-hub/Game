import sys
from PIL import Image
n=sys.argv[2].split(',');c=int(sys.argv[3]);w=1500//c;h=w*360//640;import math
W=Image.new('RGB',(w*c,h*math.ceil(len(n)/c)))
for i,k in enumerate(n):
  try:W.paste(Image.open('p-'+k+'.jpg').resize((w,h)),((i%c)*w,i//c*h))
  except Exception as e:print(e)
W.save(sys.argv[1])
