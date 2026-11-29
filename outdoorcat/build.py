#!/usr/bin/env python3
"""Builds the single-file game (index.html) from src/.
src/shell.html holds the page. /*@include file*/ pulls a script from src/;
/*@engine file*/ pulls one from ../rootdeep64/src/ - the renderer, the input
layer and the animation rig are Rootdeep 64's own files, shared, not copied."""
import re, pathlib
root = pathlib.Path(__file__).parent
eng = root.parent / 'rootdeep64' / 'src'
shell = (root / 'src/shell.html').read_text(encoding='utf8')
# the only edits made to the shared files, asserted so a change upstream fails loudly
PATCH = {'engine.js': [
    ("RN.rib=[];gl.viewport(0,0,cv.width,cv.height);", "RN.rib=[];{const V=RN.view;if(V){gl.enable(gl.SCISSOR_TEST);gl.viewport(V[0],V[1],V[2],V[3]);gl.scissor(V[0],V[1],V[2],V[3])}else{gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,cv.width,cv.height)}}"),
    ("VH=300;VW=VH*RN.asp;", "VH=typeof HUDV==='function'?HUDV():300;VW=VH*RN.asp;"),
    ("m4persp(fov,RN.asp,4,1400)", "m4persp(fov,RN.asp,4,RN.far||1400)"),
], 'input.js': [
    ("const TAPANY=new Set(['title','cine','ep','talk','echo','over','win'])", "const TAPANY=new Set(['splash','title','talk','over','win','credits','pend','keys','album','map','intro'])"),
    ("TAPMENU=new Set(['menu','online','set','mirror','arm','keep','codex','heat','board','sprouts','boon','shop','pause'])", "TAPMENU=new Set(['tree','stash','decor','deploy','pause','cat','menu','settings','den','dendeco','market'])"),
    ("if(e.target.closest&&e.target.closest('.tb'))return;", "if(e.target.closest&&e.target.closest('.tb,input'))return;"),
    ("sel:false,left:TS.x<-.5", "sel:!!(TS.btn.sel||L.sel),left:TS.x<-.5"),
    ("k1.cur={a:!!(K.KeyZ||K.KeyJ||K.Space)", "k1.cur=typeof kmapCur==='function'?kmapCur(K,two,l,r,u,d):{a:!!(K.KeyZ||K.KeyJ||K.Space)"),
]}
def strip(s): return s.replace("'use strict';\n", '', 1).rstrip('\n')
def inc(m): return strip((root / 'src' / m.group(1)).read_text(encoding='utf8'))
def einc(m):
    s = (eng / m.group(1)).read_text(encoding='utf8')
    for a, b in PATCH.get(m.group(1), []):
        assert s.count(a) == 1, 'patch target moved in ' + m.group(1) + ': ' + a[:40]
        s = s.replace(a, b)
    return strip(s)
out = re.sub(r'/\*@include ([\w.]+)\*/', inc, shell)
out = re.sub(r'/\*@engine ([\w.]+)\*/', einc, out)
(root / 'index.html').write_text(out, encoding='utf8')
print('index.html', len(out), 'bytes')
