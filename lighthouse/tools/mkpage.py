import re,sys,os
src,dst,=sys.argv[1:3]; d=os.path.dirname(src)
h=open(src).read()
def css(m):
    p=m.group(1); return '<style>'+open(os.path.join(d,p)).read()+'</style>'
h=re.sub(r'<link rel="stylesheet" href="((?!http)[^"]+)">',css,h)
h=re.sub(r'<script type="importmap">.*?</script>\n?','',h,flags=re.S)
h=re.sub(r'<script async data-optional src="https://cdn.jsdelivr.net/npm/es-module-shims[^"]*"></script>\n?','',h)
h=re.sub(r'<script type="module" src="[^"]+"></script>','<script type="module" src="app.js"></script>',h)
assert h.count('src="app.js"')==1
open(dst,'w').write(h)
