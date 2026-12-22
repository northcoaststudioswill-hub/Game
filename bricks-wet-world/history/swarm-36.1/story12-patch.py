#!/usr/bin/env python3
"""story12 lane: the story's path through the map, Act One and Act Two (build 36.0).
usage: python3 patch.py in.html out.html
Every change is an exact, single-occurrence string replacement. New code goes in as one new block after the lake's
own update hook (the anchor line is kept intact, so other patches can still anchor on it)."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

def rep(old, new, why):
    global s
    assert s.count(old) == 1, (why, s.count(old))
    s = s.replace(old, new)

# 1. NEW BLOCK (mine): the first shift's river job follows the chain; the story's pin comes back; the van knows the Pump House
#    while the river is dry.
ANCHOR = "{const _u=updStory;updStory=function(dt){_u(dt);updLake(dt)}}\n"
BLOCK = r"""/* the story's path, acts one and two (map lock-in after 36.0). Nothing new in the world: only where the game points. Mine, all three.
   1. The first shift's river job ("Start the lazy river") sent a new player to the gardens while the idea was still waiting for
      the chain: its pin sat on a garden that only said "Nice gardens". Until the chain is pulled it now pins the float at the end
      of the pier, and says so.
   2. The story's pin comes back. The chain's pin was a one-off (walk off without pulling and nothing pointed there again), and
      a game loaded during the Big Drain had no pin at all. If nothing has been pinned for 45 seconds, the chain (once Brick has
      been told about it) or the valve gets its pin again. Not during the basics, where "the pink pin" means Gary.
   3. While the river is dry the van menu leads with Pump House No. 2. The nearest stop was The creek: 73 m short of the first
      piston, the creek bed in between, and nothing in the story named it. The van pulls off the west road by the pump house's sign. */
{const m=MISS.find(q=>q.id==='dig');if(m){const t0=m.t,g0=m.tg,wait=()=>LAKEEV.st!==3&&!RIV.idea;
  Object.defineProperty(m,'t',{get:()=>wait()?'First the lake: go to the end of the pier and pull the chain. Then look at the gardens and pay Gary to dig a section ($60).':t0});
  m.tg=()=>wait()?{x:LAKEEV.fx,y:1.2,z:LAKEEV.fz}:g0()}}
function storyKeep(dt){if(state!=='play'||typeof PHN==='undefined')return;if(PHN.ping||cine||INDOOR||window.__opn||RIDE.on||learning()){STORY.kp=0;return}
 if((STORY.kp=(STORY.kp||0)+dt)<45)return;STORY.kp=40;
 if(STORY.dry&&!finished){const v=PARK.valve;if(v&&Math.hypot(v.position.x-P.x,v.position.z-P.z)>30){storyPing(v.position.x,v.position.y-1.2,v.position.z,'the valve');STORY.kp=0}}
 else if(LAKEEV.st===0&&LAKEEV.nudged&&!RIV.idea&&Math.hypot(P.x,P.z)>24){storyPing(LAKEEV.fx,1.2,LAKEEV.fz,'the chain by the pier');STORY.kp=0}}
{const _u=updStory;updStory=function(dt){_u(dt);storyKeep(dt)}}
/* a new game or a load in the same sitting starts the pointers over (the chain's nudge and the hook were once per page load) */
{const _ap=storyApply;storyApply=function(){_ap();LAKEEV.nudged=false;STORY.hooked=false;STORY.kp=0}}
{const _re=rideEntries;rideEntries=function(){const L=_re();if(STORY.dry&&!finished)L.unshift(['The Big Drain: Pump House No. 2',{x:-203,z:-287}]);return L}}
"""
rep(ANCHOR, ANCHOR + BLOCK, 'new block after the lake hook')

# 2. Act one, the hook: the pin favours the garden by Brickland when it is about as near as any other (from the pier it is 48 m
#    against 46 m), so the first dig lands on the section where the story's set pieces stand: the supply-run pieces, the
#    CLOSED sawhorses of Act Two, the arch and the stage. Pointer priority only.
rep("for(const q of RIV.secs){const d=Math.hypot(q.sx-P.x,q.sz-P.z);if(d<bd){bd=d;b=q}}if(!b)return;",
    "for(const q of RIV.secs){const d=Math.hypot(q.sx-P.x,q.sz-P.z)+.5*Math.hypot(q.sx-BL.x,q.sz-BL.z);if(d<bd){bd=d;b=q}}if(!b)return;",
    'storyHook pointer priority')

# 3. A direction: Pump House No. 2 is north-west of the river (bearing 320 from the Brickland bank), not west. West of town is open bay.
rep("Gary looks west, at the pump house.", "Gary looks north-west, at the pump house.", 'Gary looks north-west')

# 4. Supply runs after the Gas-N-Go move: the van menu lists the near shops first (it led with the Gas-N-Go, which went from the
#    nearest shop to a 323 m haul each way), and the long haul pays like one. The pay figure is mine.
rep("return RUNS.filter(r=>!r.done).map(r=>['Run: '",
    "return RUNS.filter(r=>!r.done).sort((a,b)=>Math.hypot(a.spot[0]-VAN.home[0],a.spot[2]-VAN.home[1])-Math.hypot(b.spot[0]-VAN.home[0],b.spot[2]-VAN.home[1])).map(r=>['Run: '",
    'runs menu near first')
rep("{id:'slush',shop:'Gas-N-Go',item:'the blue slushie machine',short:'Blue slushie',b:GAS,who:'vern',col:'#2f8fff',pay:60}",
    "{id:'slush',shop:'Gas-N-Go',item:'the blue slushie machine',short:'Blue slushie',b:GAS,who:'vern',col:'#2f8fff',pay:90}",
    'slush run pay')

# 5. The Gas-N-Go postcard was still tucked beside the old lot on the town ring (28.3,17.5), now an empty corner. It goes behind
#    the Gas-N-Go at the bayfront, between the back wall and the bins. Same card, same index, so saves keep it.
rep("['Gas-N-Go',28.3,17.5,", "['Gas-N-Go',-26.2,-234,", 'Gas-N-Go postcard')

open(dst, 'w', encoding='utf-8').write(s)
print('story12 patch applied:', len(s), 'bytes')
