#!/usr/bin/env python3
"""Builds the game (index.html) from src/.
src/shell.html holds the page; /*@include file*/ lines pull in the scripts.
three.min.js sits beside index.html and is loaded by it."""
import re, pathlib
root = pathlib.Path(__file__).parent
shell = (root / 'src/shell.html').read_text(encoding='utf8')
def inc(m):
    return (root / 'src' / m.group(1)).read_text(encoding='utf8').replace("'use strict';\n", '', 1).rstrip('\n')
out = re.sub(r'/\*@include ([\w.]+)\*/', inc, shell)
(root / 'index.html').write_text(out, encoding='utf8')
print('index.html', len(out), 'bytes')

# a typo in one file stops the whole page from starting, so every source file is syntax-checked as part of the build
import subprocess,glob,os,shutil,sys
if shutil.which('node'):
    bad=0
    for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src','*.js'))):
        r=subprocess.run(['node','--check',f],capture_output=True,text=True)
        if r.returncode:
            bad=1;print('SYNTAX ERROR in',os.path.basename(f));print(r.stderr.strip()[:600])
    if bad:sys.exit(1)
