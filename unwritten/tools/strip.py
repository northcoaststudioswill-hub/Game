import sys
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]
a = [Image.open(f) for f in files]
im = Image.new('RGB', (sum(i.width for i in a), a[0].height)); x = 0
for i in a:
    im.paste(i, (x, 0)); x += i.width
im.save(out)
