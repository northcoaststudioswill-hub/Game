# freeze.py <game folder> <new name>: copies a game into dist/<new name> for publishing and prints its file list.
# Never deletes: it stops if the target already exists.
import json, os, shutil, sys
R = '/home/user/Game/factory/'
src, dst = R + sys.argv[1], R + 'dist/' + sys.argv[2]
if os.path.exists(dst):
    sys.exit('already exists, pick a new name: ' + dst)
shutil.copytree(src, dst, ignore=shutil.ignore_patterns('capabilities.json', '*.md', 'test', 'lab', '*.test.mjs'))
out = []
for d, _, fs in os.walk(dst):
    for f in fs:
        p = os.path.join(d, f)
        out.append(os.path.relpath(p, dst))
print(' '.join(sorted(out)))
