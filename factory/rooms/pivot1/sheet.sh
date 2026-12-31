#!/bin/sh
# sheet.sh dir name name ...: contact sheet of shots, 2 across
d=$1; shift; python3 - "$d" "$@" <<'P'
import sys
from PIL import Image
d,*n=sys.argv[1:];W=Image.new('RGB',(1300,((len(n)+1)//2)*366))
for i,k in enumerate(n):
  try: W.paste(Image.open(f'{d}/{k}.png').convert('RGB').resize((650,366)),((i%2)*650,(i//2)*366))
  except Exception as e: print(e)
W.save(f'{d}/sheet.png')
P
