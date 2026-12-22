#!/usr/bin/env python3
"""Brick's Wet World 36.0 · lane: Act Three, the ending, and every climb.
usage: python3 patch.py in.html out.html
Every change is an exact string replacement that must match exactly once. See REPORT.md for the why and the proof."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
R = []

# 1. THE STANDPIPE, the last gap: the red cap overhung the direct line from step 15 to step 16 (the jump over the third
#    missing step), so his head hit its underside 1.2 m into the jump and the jump died, 23 m up. The cap now overhangs the pipe by
#    0.7 m instead of 1.5 m: nothing is above that jump any more. Mesh and collider together.
R.append(("add(CYL(R0+1.5,R0+1.5,.5,28),RED,world,[cx,b+H+.25,cz]);const tc=colCyl(cx,cz,R0+1.5,b+H,top);",
          "add(CYL(R0+.7,R0+.7,.5,28),RED,world,[cx,b+H+.25,cz]);const tc=colCyl(cx,cz,R0+.7,b+H,top);"))

# 2. THE STANDPIPE, the slot: every step stopped 0.95 m short of the pipe, and Brick fell through that slot when he walked
#    toward the pipe. The steps now reach the pipe (same outer edge, same width, same heights and angles). Bills stay where
#    they were, so their save ids do not change.
R.append(("const a=i*.62,r=R0+2.25,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r,y=b+1.3+i*1.38;slab(x,y,z,2.6,2.2,M[i%3],a);cash(x,z,y+1.1)}",
          "const a=i*.62,r=R0+1.575,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r,y=b+1.3+i*1.38;slab(x,y,z,2.6,3.55,M[i%3],a);cash(cx+Math.sin(a)*(R0+2.25),cz+Math.cos(a)*(R0+2.25),y+1.1)}"))

# 3. Bounce pads (the Floatie Run's pad, the Lost and Found beach ball, and every other one): the bounce was only full height
#    if jump was held on the frame of the bounce; otherwise it was cut to 1.4 m, less than Brick's own jump, and the first
#    float (4.4 m up) and the flip-flop (5.3 m up) could not be reached. A bounce is now always the full bounce.
R.append(("P.dj=false;P.cut=false;anim.sq=-.3;", "P.dj=false;P.cut=true;anim.sq=-.3;"))

# 4. A new game forgets the tops that were reached (they live outside the save, in their own key).
R.append(("try{localStorage.removeItem(SAVE_KEY)}catch(e){}applyProgress(null);P.buffT=0;once.clear();",
          "try{localStorage.removeItem(SAVE_KEY);localStorage.removeItem('bww_tops')}catch(e){}try{for(const q of PARK.tops)q.done=false}catch(e){}applyProgress(null);P.buffT=0;once.clear();"))

# 5. The maps and the far side. The bay view of both maps was fixed on (0,-215): the Standpipe, the whole far side, the Pump
#    House and the Motel were off the edge, and so was Brick when he stood there. The bay view now slides with Brick once he
#    is more than 105 m from its middle; and a pin that is off the map sits on its edge, pointing the way.
R.append(("MC=bayV?{x:0,z:-215}:{x:0,z:0};",
          "{const qx=RIDE.on?VS.x:P.x,qz=RIDE.on?VS.z:P.z;MC.x=bayV?(qx>105?qx-105:qx<-105?qx+105:0):0;MC.z=bayV?(qz<-320?qz+105:-215):0}"))
R.append(("c.lineTo(262*MS,-420*MS);c.lineTo(-262*MS,-420*MS);c.fill();",
          "c.lineTo(262*MS,-500*MS);c.lineTo(-262*MS,-500*MS);c.fill();"))
R.append(("if(typeof PHN!=='undefined'&&PHN.ping){const n=PHN.ping;c.fillStyle='#ff2aa8';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(n.x*MS,n.z*MS,6+Math.sin(T*6),0,TAU);c.fill();c.stroke()}",
          "if(typeof PHN!=='undefined'&&PHN.ping){const n=PHN.ping;let qx=(n.x-MC.x)*MS,qz=(n.z-MC.z)*MS;const qd=Math.hypot(qx,qz);if(qd>164){qx*=164/qd;qz*=164/qd}c.fillStyle='#ff2aa8';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(MC.x*MS+qx,MC.z*MS+qz,6+Math.sin(T*6),0,TAU);c.fill();c.stroke()}"))
R.append(("S=bay?W/300:W/222,C=bay?{x:0,z:-215}:{x:0,z:0};",
          "S=bay?W/300:W/222,C=bay?{x:P.x>105?P.x-105:P.x<-105?P.x+105:0,z:P.z<-320?P.z+105:-215}:{x:0,z:0};"))
R.append(("if(PHN.ping&&PHN.ping.loc){c.fillStyle='#ff2aa8';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(X(PHN.ping.x),Z(PHN.ping.z),8,0,TAU);c.fill();c.stroke()}",
          "if(PHN.ping&&PHN.ping.loc){const qx=Math.max(14,Math.min(W-14,X(PHN.ping.x))),qz=Math.max(14,Math.min(W-14,Z(PHN.ping.z)));c.fillStyle='#ff2aa8';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(qx,qz,8,0,TAU);c.fill();c.stroke();"
          "if(PHN.ping.key==='story'&&PHN.ping.label){const tx=Math.max(90,Math.min(W-90,qx)),ty=qz<44?qz+28:qz-14;c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.85)';c.strokeText(PHN.ping.label,tx,ty);c.fillStyle='#ff2aa8';c.fillText(PHN.ping.label,tx,ty)}}"))

# 6. Opening Day, after a reload: the phone's pin is not saved, so a save loaded in Act Three pointed nowhere. Once the
#    scissors are out and the story has settled (a loaded save, or the valve shut on a full river) and nothing else is
#    pinned, the pin goes on them. Checked from the story's own update; costs one boolean test a frame.
R.append(("/* half way: the river drains */",
          "/* the scissors are out: pin them once, unless something else is pinned (a loaded save has no pin of its own) */\n"
          "{const _u=updStory;updStory=function(dt){_u(dt);if(!STORY.scis)STORY.pinned=false;else if(!STORY.pinned&&state==='play'&&!cine&&riverDone()&&!finished&&!STORY.dry){STORY.pinned=true;\n"
          "  if(STORY.sc&&typeof PHN!=='undefined'&&!PHN.ping)storyPing(STORY.sc.position.x,STORY.sc.position.y-3,STORY.sc.position.z,'the Big Scissors')}}}\n"
          "/* half way: the river drains */"))

# 7. The grand opening, where it plays. The finale stood Brick and the crew on the water-tower lawn, 28 m from the arch, with
#    the RED BILLS switch and its sign in the middle of the line-up. They now stand on the opening-day stage (Brick behind the
#    podium, the water tower still behind them, the arch beside them). If the stage is not up, the old lawn spot is used.
R.append(("""  const tx=TOWER.x,tz=TOWER.z,ux=-.6,uz=.8;   /* out on the open lawn, the water tower behind them */
  P.x=tx+ux*7.5;P.z=tz+uz*7.5;P.y=supportAt(P.x,P.z)[0];""",
          """  const SG=STORY&&STORY.stage&&STORY.stage.g.visible?STORY.stage:null;   /* on the opening-day stage, the water tower behind them (no stage: the open lawn) */
  const tx=TOWER.x,tz=TOWER.z,ux=SG?-Math.cos(.82):-.6,uz=SG?-Math.sin(.82):.8;
  P.x=SG?SG.spot[0]:tx+ux*7.5;P.z=SG?SG.spot[1]:tz+uz*7.5;P.y=supportAt(P.x,P.z)[0];"""))
R.append(("""const sd=[-2.3,2.3,-4.6][k]??4.6;k++;c.x=P.x-uz*sd-ux*(Math.abs(sd)>3?.2:.9);c.z=P.z+ux*sd-uz*(Math.abs(sd)>3?.2:.9);c.y=supportAt(c.x,c.z)[0];c.face=P.face;c.cheer=true}""",
          """const sd=(SG?[-1.25,1.25,-3.7]:[-2.3,2.3,-4.6])[k]??4.6;k++;const bk=SG?(Math.abs(sd)>3?0:.15):(Math.abs(sd)>3?.2:.9);c.x=P.x-uz*sd-ux*bk;c.z=P.z+ux*sd-uz*bk;c.y=supportAt(c.x,c.z)[0];c.face=P.face;c.cheer=true}"""))

# 8. The phone's map names the places that had no name on it: the climbs and the far side (their names are the ones the game
#    already uses for them). A place within 24 m of a labelled van stop or hang-out is skipped.
R.append((" if(EV.on&&LIFE.places[EV.on.place]){const p=LIFE.places[EV.on.place];c.fillStyle='#ffd23d';c.strokeStyle='#7a2a8a';c.lineWidth=3;c.beginPath();for(let i=0;i<10;i++){const r=i%2?6:13,",
          " for(const[p,nm]of MARKS){if(nm==='Brickland'||DESTS.some(([n,d])=>d&&Math.hypot(d.x-p.x,d.z-p.z)<24)||LIFE.list.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<24))continue;c.fillStyle='#2a6a8a';c.beginPath();c.arc(X(p.x),Z(p.z),3.5,0,TAU);c.fill();lab(p.x,p.z-3.5,nm)}\n"
          " if(EV.on&&LIFE.places[EV.on.place]){const p=LIFE.places[EV.on.place];c.fillStyle='#ffd23d';c.strokeStyle='#7a2a8a';c.lineWidth=3;c.beginPath();for(let i=0;i<10;i++){const r=i%2?6:13,"))

# 9. The Encore and City Hall's board disagreed: the board counts rooms visited and clues found, the Encore did not, so it
#    could say "every last thing in town is done" while the board (and Brick, reading it) said things were left. The Encore
#    now goes on to those two, in the board's own words, after the postcards.
R.append(("{const _e=storyEncore;storyEncore=function(){const s=_e();if(!/^The End/.test(s))return s;const n=detPcCount();return n<DET_PC.length?'Encore · Brickland is open. Next: postcards from round town ('+n+' of '+DET_PC.length+')':s}}\n",
          "{const _e=storyEncore;storyEncore=function(){const s=_e();if(!/^The End/.test(s))return s;const n=detPcCount();return n<DET_PC.length?'Encore · Brickland is open. Next: postcards from round town ('+n+' of '+DET_PC.length+')':s}}\n"
          "/* and the last two lines of the board: rooms visited, then the clue */\n"
          "{const _e=storyEncore;storyEncore=function(){const s=_e();if(!/^The End/.test(s))return s;try{const v=Object.keys(INSIDE.st.vis).length,n=INSIDE.doors.length;if(v<n)return 'Encore · Brickland is open. Next: rooms visited ('+v+' of '+n+')';\n"
          "  if(STORY.drained&&!detFound('sock'))return 'Encore · Brickland is open. Next: clues found (0 of 1)'}catch(e){}return s}}\n"))

for old, new in R:
    assert s.count(old) == 1, ('anchor not found exactly once', s.count(old), old[:70])
    s = s.replace(old, new)
open(dst, 'w', encoding='utf-8').write(s)
print('applied', len(R), 'replacements')
