#!/usr/bin/env python3
"""Builds the drawer game into one file, drawer/index.html.
src/shell.html is the page; /*@include file*/ lines pull in the scripts."""
import re, pathlib
root = pathlib.Path(__file__).parent
shell = (root / 'src/shell.html').read_text(encoding='utf8')
out = shell.replace('/*@three*/', (root / 'vendor/three.min.js').read_text(encoding='utf8')).replace('/*@cannon*/', (root / 'vendor/cannon-es.js').read_text(encoding='utf8'))
out = re.sub(r'/\*@include ([\w.]+)\*/', lambda m: (root / 'src' / m.group(1)).read_text(encoding='utf8').rstrip('\n'), out)
(root / 'index.html').write_text(out, encoding='utf8')
print('drawer/index.html', len(out), 'bytes')
