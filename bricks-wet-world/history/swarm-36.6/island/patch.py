#!/usr/bin/env python3
"""36.6 island: one self-contained block, inserted directly before the build-number line."""
import sys,os
s=open(sys.argv[1]).read();b=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'block.js')).read()
old="{const v=document.createElement('div');v.id='bwwVer'"
assert s.count(old)==1
assert '/* 36.6 (island)' not in s
s=s.replace(old,b.rstrip('\n')+'\n'+old)
open(sys.argv[2],'w').write(s);print('ok +%d bytes'%len(b))
