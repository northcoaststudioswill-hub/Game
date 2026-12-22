#!/usr/bin/env python3
"""Brick's Wet World 36.0 · pickups / points of interest / empty space lane.
usage: python3 patch.py in.html out.html
Every change is an exact string replacement that must match exactly once. See REPORT.md for what each one is for."""
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
R=[]
def rep(name,old,new):
    R.append((name,old,new))

# 1. THE SHOPS J token: was hard-coded to the old Gas-N-Go site (27.4,11.6), where it now hangs 7.4 m over an empty lawn.
#    Re-homed to the roof of High Tide, the shop on the same block (the set stays in town). Its id (j2_0) is index-based: saves unaffected.
rep('J token off the old Gas-N-Go lot',
    "['THE SHOPS',[[27.4,11.6,1.3],",
    "['THE SHOPS',[[24,23,1.3],")

# 2. The "Greetings from Gas-N-Go" postcard was still at the old site (28.3,17.5). Now tucked behind the shop at its bayfront site.
#    Postcards are saved by index (pc1): saves unaffected.
rep('Gas-N-Go postcard follows the Gas-N-Go',
    "['Gas-N-Go',28.3,17.5,'#2f6fdb',",
    "['Gas-N-Go',-26,-233.6,'#2f6fdb',")

# 3. The Brickland road's painted end-cap poked through the ring road into the lawn where the Gas-N-Go forecourt used to hide it
#    (a kerbed bulge to nowhere at about (33,11)). Start the painted spur on the ring's centre line so the cap stays inside the ring road.
rep('road stub at the old Gas-N-Go site',
    "[BL.x-30,BL.z-38,BL.x-10,BL.z-14]",
    "[BL.x-28.27,BL.z-35.93,BL.x-10,BL.z-14]")

# 4. The 24 bills in the lazy river sat 0.9 m under the surface: a swimming Brick only reached one if he passed within about 0.2 m
#    of it. At 0.6 m down he reaches about 0.8 m. Math.round(-.6) is still -1, so every id is unchanged.
rep('river bills within reach of a swimmer',
    "cash(Math.cos(a)*RR,Math.sin(a)*RR,-.9)",
    "cash(Math.cos(a)*RR,Math.sin(a)*RR,-.6)")

# 5-8. Fifteen bills are taken out of tight clumps (kept: each line's extent and its end bills) ...
#      The world is laid out on a seeded Math.random (line 1234 to "Math.random=_MR") and every cash() draws from it (one number
#      for the bill, four for its Object3D's uuid). So inside that stretch a dropped bill is still made and then popped off CASH:
#      the seeded stream is untouched and nothing else in the layout moves (checked: every Glenn sign, tree, house, flyer and spawn
#      is where 36.0 has it).
rep('billboard catwalks: 5 bills in 6.4 m -> 3',
    "for(let lx=-3.2;lx<=3.2;lx+=1.6)wcash(g,lx,6.2,.5)",
    "for(let lx=-3.2;lx<=3.2;lx+=1.6){wcash(g,lx,6.2,.5);if(Math.abs(Math.abs(lx)-1.6)<.1)CASH.pop()}")
rep('the court centre line: 7 bills -> 4',
    "for(let lz=-9;lz<=9;lz+=3)wcash(g,0,1.3,lz)",
    "for(let lz=-9;lz<=9;lz+=3){wcash(g,0,1.3,lz);if(!((lz/3)%2))CASH.pop()}")
rep('the field bleachers: 7 bills -> 4',
    "for(let lz=-9;lz<=9;lz+=3)wcash(g,7.6+5*.95,3.7,lz)",
    "for(let lz=-9;lz<=9;lz+=3){wcash(g,7.6+5*.95,3.7,lz);if(!((lz/3)%2))CASH.pop()}")
rep('Dome scaffolding top: drop the bill that shared an id (56_-991_24) with the one 0.2 m below it',
    "for(let k=0;k<5;k++)cash(x-1.2+k*.6,z,y0+14.3+1.3+k%2*.3)",
    "for(let k=0;k<5;k++)if(k!==2)cash(x-1.2+k*.6,z,y0+14.3+1.3+k%2*.3)")

# 9. ... and laid as two breadcrumb trails on the story routes that had none:
#    Act Two: from the boulevard/west-street corner across the lawn to the first piston of Pump House No. 2 (5 bills);
#    Act Three: from the back road's T-junction up through the trees to the foot of the Standpipe (10 bills). Total stays 492.
#    A new block after the woods are settled (a bill that would land on a tree steps sideways instead of being skipped, so
#    the count never changes with the scenery).
rep('trails to the Pump House and the Standpipe',
    "/* what's left here */\n",
    "/* map polish: breadcrumbs up to the two story climbs, like the trails out by the Edge. Act Two: from the corner of the boulevard\n"
    "   across the lawn to the first piston of Pump House No. 2. Act Three: from the back road's T-junction to the foot of the Standpipe.\n"
    "   The fifteen bills come out of tight clumps elsewhere (billboard catwalks, the court, the bleachers, a doubled bill), so the total is unchanged. */\n"
    "{const lay=(x0,z0,x1,z1,n)=>{const ux=x1-x0,uz=z1-z0,L=Math.hypot(ux,uz)||1;for(let i=1;i<=n;i++){const t=i/(n+1);let x=x0+ux*t,z=z0+uz*t;\n"
    "   for(let k=0;k<12&&(!spotFree(x,z)||inChannel(x,z,1)||terrainH(x,z)<WATER+.4);k++){const s=(k%2?1:-1)*(1+(k>>1))*1.2;x=x0+ux*t-uz/L*s;z=z0+uz*t+ux/L*s}\n"
    "   cashOn(x,z,1.1)}};\n"
    " lay(-183,-232,-204.5,-283,5);lay(120.4,-299.5,139.6,-410,10)}\n"
    "/* what's left here */\n")

# 10. Big Merv's spot was the exact point of the Brickland hydro jet (both 70,40): a giant standing on the launch pad, under the
#     jet's bill and the BRICKLAND J. He now stands 5.7 m away (his wander radius is 3 m, so he never reaches the pad).
#     Done with the game's own relocate() right after the seeded layout ends, so nothing that was placed around him moves.
rep('Big Merv off the hydro jet',
    "Math.random=_MR;aiInit();",
    "Math.random=_MR;\n/* map polish: Big Merv stood on the Brickland hydro jet (both were at 70,40). Moved after the seeded layout, so nothing else shifts. */\n"
    "relocate('merv',74.5,36.5,facing(74.5,36.5));aiInit();")

# 11. Vern's receipts 4 and 5 (slushie machine, the air) lay 0.5 m apart at the new site and were always picked up in one step.
#     The air receipt goes to the other side of the air pump (4.5 m from the other). Receipts are saved by index.
rep("Vern's two overlapping receipts",
    "XT.airPump?[XT.airPump.x+1.4,XT.airPump.z]",
    "XT.airPump?[XT.airPump.x-1.4,XT.airPump.z]")

# 12. City Hall's board: with more than 10 tallies the last rows were drawn below the 576 px board ("Mystery solved" and
#     "High places" could never be read after the Big Drain). Three columns when there are more than 10 lines.
rep('board: tallies fit on the board (1)',
    "T.forEach(([n,v,m],i)=>{const cx=30+(i%2)*(W/2),cy=418+Math.floor(i/2)*36;",
    "const NC=T.length>10?3:2,CW=NC>2?332:W/2,RH=NC>2?30:36;if(NC>2)x.font='20px sans-serif';T.forEach(([n,v,m],i)=>{const cx=30+(i%NC)*CW,cy=(NC>2?410:418)+Math.floor(i/NC)*RH;")
rep('board: tallies fit on the board (2)',
    "x.fillText(v+' / '+m,cx+W/2-60,cy)",
    "x.fillText(v+' / '+m,cx+(NC>2?300:W/2-60),cy)")
#     ... and the board ("every collection in town") left four collections out. They are added after the lines already there.
rep('board: the four collections it left out',
    "T.push(['High places',(detFound('bell')?1:0)+(detFound('vane')?1:0),2]);return T}}\n",
    "T.push(['High places',(detFound('bell')?1:0)+(detFound('vane')?1:0),2]);return T}}\n"
    "/* map polish: the board says \"every collection in town\"; these four were missing from it */\n"
    "{const _t=actsTally;actsTally=function(){const T=_t();try{T.push(['Hold That Note! flyers',XT.flyGot.size,XT.fly.length],[\"Vern's receipts\",RCPT.got.size,RCPT.list.length],[\"June's incident reports\",IR.got.size,IR.list.length],['History markers read',histCount(),HIST.list.length])}catch(e){}return T}}\n")

# 13. Crates: the 28 were handed out place by place in list order, so the town and the Lucky Dome/Gas-N-Go corner took all of them
#     (20 in town, 8 by the casino, none anywhere else). One per place first, then seconds: same 28, spread over every district.
rep('crates spread over every place',
    "cand.push([x,z,h])}\n for(const[x,z,h]of cand){if(XT.crates.length>=28)break;if(XT.crates.some(c=>Math.hypot(c.x-x,c.z-z)<16))continue;",
    "cand.push([x,z,h,p])}\n /* map polish: one crate per place before any place gets a second (they all used to land in town and by the Lucky Dome) */\n"
    " const per=new Map();for(let pass=1;pass<=10;pass++)for(const[x,z,h,p]of cand){if(XT.crates.length>=28)break;if((per.get(p)||0)>=pass)continue;if(Math.hypot(x,z-DOME_Z)>DOME_R-18)continue;if(XT.crates.some(c=>Math.hypot(c.x-x,c.z-z)<16))continue;per.set(p,(per.get(p)||0)+1);")

for name,old,new in R:
    n=s.count(old)
    assert n==1,'%s: expected exactly 1 match, found %d'%(name,n)
    s=s.replace(old,new)
open(dst,'w',encoding='utf-8').write(s)
print('pickups patch: %d replacements applied'%len(R))
