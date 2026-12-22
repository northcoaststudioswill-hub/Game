#!/usr/bin/env python3
"""36.6 country. usage: python3 patch.py in.html out.html
One insertion, directly before the build-number line. Nothing else in the page is edited."""
import sys, os
s = open(sys.argv[1], encoding='utf-8').read()
old = "{const v=document.createElement('div');v.id='bwwVer'"
assert s.count(old) == 1, s.count(old)
assert '/* 36.6 (country)' not in s
b = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'block.js'), encoding='utf-8').read().rstrip('\n') + '\n'
s = s.replace(old, b + old)
open(sys.argv[2], 'w', encoding='utf-8').write(s)
print('ok, +%d bytes' % len(b.encode()))
