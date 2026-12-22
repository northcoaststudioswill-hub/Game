#!/usr/bin/env python3
"""swarm2 (river): polish of the river band of the circle (r 43..76). usage: patch.py in.html out.html
Every replacement is an exact string, asserted to occur once. New code goes in as blocks after the seeded stretch."""
import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
here=os.path.dirname(os.path.abspath(__file__))
blocks=open(os.path.join(here,'blocks.js'),encoding='utf-8').read()
R=[]
def rep(old,new,why):R.append((old,new,why))

rep("[[a-3.75,DECK-.3],[a-3.4,DECK-.02],[a-3.25,DECK],",
    "[[a-3.43,DECK-.31],[a-3.4,DECK-.02],[a-3.25,DECK],",
    "pool deck, inner edge: the deck used to end in a shallow slope that the coarse ground mesh cut through at random, which drew a ragged white saw-tooth round the whole deck. It now ends in a short upright face (a kerb stone). Numbers only: same mesh, same count, the seed is not touched.")
rep("[b+3.25,DECK],[b+3.4,DECK-.02],[b+3.75,DECK-.3]];",
    "[b+3.25,DECK],[b+3.4,DECK-.02],[b+3.43,DECK-.31]];",
    "pool deck, outer edge: the same.")
rep("p.setY(i,d<RW+3.05?lerp(-2.7,DECK-.14,sstep(RW+1.7,RW+3.05,d)):terrainH(x,z))}",
    "p.setY(i,d<RW+3.43?lerp(-2.7,DECK-.14,sstep(RW+1.7,RW+3.05,d)):d<RW+4?Math.min(terrainH(x,z),DECK-.03):terrainH(x,z))}",
    "the drawn ground stays under the pool deck all the way to the deck's edge and meets it 3 cm below the paving for the next half metre, so the lawn can't lap over the edge or dip under it. Drawing only: terrainH (what Brick stands on) is unchanged.")
rep("c=mix(c,${GL('#efe6d4')},1.-smoothstep(${F(RW+3.25)},${F(RW+3.4)},abs(r-${F(RR)})));",
    "c=mix(c,${GL('#efe6d4')},(1.-smoothstep(${F(RW+3.25)},${F(RW+3.4)},abs(r-${F(RR)})))*step(w.y,${F(DECK+.03)}));",
    "ground paint: the plain 'under the pool deck' colour only applies at or below deck level, so a surface just above the deck (the new bridge decks) is painted as the road that crosses it.")
rep("RP.push(da*RR>7&&!inChannel(x,z,.4)&&spotFree(x,z)?[x,terrainH(x,z),z,1]:null)}",
    "RP.push(da*RR>7&&!inChannel(x,z,.4)&&spotFree(x,z)&&roadD(x,z)>5.4?[x,terrainH(x,z),z,1]:null)}",
    "opening-day bunting along the river: four of its poles stood on the centre line of the four straight roads, at the bridge mouths (the pole list checked for buildings and the channel but not for roads). Those four are no longer planted; the strings either side of each stop at the bridge.")
rep("var POSTX={done:false,t:0,cand:null,added:0};",
    blocks+"var POSTX={done:false,t:0,cand:null,added:0};",
    "the new blocks: bridges, sluice gates, garden colours. After Math.random=_MR, before the load-time merge.")

for old,new,why in R:
    n=s.count(old)
    assert n==1,(n,old[:80])
    s=s.replace(old,new)
assert s.index('Math.random=_MR;')<s.index('/* ---------- swarm2 (river): the river band')
open(dst,'w',encoding='utf-8').write(s)
print('patched',len(R),'replacements ->',dst)
