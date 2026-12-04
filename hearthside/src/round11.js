/* =====================================================================
   ROUND 11: things you check often say new things, and the first week
   points you at places blind players never found (garden, job board,
   Ranger's trail, the hangout, the telescope).
   ===================================================================== */
/* ---- 1. rotating object lines: the first line stays, alternates join it ---- */
const ALT={
 'Picked clean. They grow back overnight.':["Picked clean. A bird looks at you like you did this on purpose.","Nothing left. The bush is regrouping. Come back tomorrow.","Just leaves. Louie checks too, to be sure. Just leaves."],
 'The wood stove crackles. Ranger keeps it going all winter.':["The stove ticks as it warms. There's a kettle on it that has never once been empty.","Ranger's stove. He says it has moods. Today it's content."],
 'You water the plant. It perks up a little.':["You water the plant. It does not thank you, but it looks like it wants to.","Water. The plant leans toward you a little. Or toward the window. Hard to say."],
 'FLOW PROS. WE SEND IT.':["FLOW PROS. WE SEND IT. Somebody added in pen: \"(EVENTUALLY)\".","FLOW PROS. WE SEND IT. The poster has been re-taped four times. It has survived things."],
 'A mug of something that was hot this morning.':["A mug. Cold coffee. A spoon is standing up in it, a little too straight.","A mug that says WORLD'S OKAYEST NEIGHBOR. Someone meant it as a compliment."],
 'Hot sauce, dog treats, and nineteen cans of something orange.':["Hot sauce, dog treats, and now twenty cans of something orange. It's growing.","The orange cans. You read one. The ingredients just say ORANGE."],
 'A clean counter. Suspiciously clean.':["A clean counter. One crumb. Someone missed one crumb and it's driving them crazy.","The counter. Wiped so recently it's still a little damp."],
 'Pipe wrenches, fittings, a torch. Plumbing boss gear.':["Pipe wrenches in size order. Marcus is a mess about everything except this.","A wrench with a name written on it in marker: BIG GARY."],
 'A hammock. Best after lunch.':["A hammock. It sways a little even with nobody in it. Probably the wind.","The hammock. Louie's hair is on it. Louie is not supposed to be on it."],
 'The moonbloom bed. They only open at dusk.':["Moonbloom buds, shut tight. They're waiting for the sky to get dark and fancy.","The moonblooms are closed. They only perform for an evening crowd."],
 'Cold ashes. Ranger lights it at sundown.':["Cold ashes and one half-burnt marshmallow stick. Evidence of a good night.","The fire ring is cold. A chipmunk is sitting in it like it owns the place."],
 'A tidy woodpile. Every log faces the same way.':["The woodpile. Someone has started labeling the logs. Only three so far.","Stacked perfectly. Ranger restacked it after Marcus tried to help."],
 'Spare pipe. "For a job," says Derek. There has never been a job.':["Spare pipe. Derek tells you it's \"inventory.\" Then he naps.","More spare pipe than last week. Nobody knows where it keeps coming from."],
 'A doghouse. Nobody sleeps in it. Everybody sleeps on Marcus.':["A doghouse. There's a sock in it. Nobody will say whose.","The doghouse has a little sign: NO MARCUS ALLOWED. The dogs made it. Somehow."],
 'Burgers Friday. Marcus supervises the grill.':["The grill. Marcus calls it \"the office.\"","Marcus's grill. The lid has a sticker: DON'T TOUCH MY HEAT.","Burgers Friday. The grill knows. It's been waiting all week."],
 'A grill. It smells like last Friday.':["A grill. Somebody left the tongs on it, which is how you know it's loved.","A grill, cold. It's dreaming about burgers.","A grill with a little rust and a lot of history."],
 'Already watered today.':["Already watered. Any more and it'll need a snorkel.","It's had its drink. Let it rest."],
 'Three fish. Louie has named them all. You do not know the names.':["Three fish. One of them is definitely in charge.","The fish swim in a little circle. Louie watches them like it's TV."],
 'A bird bath. A small red bird uses it like a hot tub. It has seen Marcus do it.':["The bird bath. Today a different bird is in it. The red one is furious.","The bird bath. A leaf floats in it like a tiny boat."],
 'A pink flamingo. Louie barked at it for an hour. Now they are friends.':["The flamingo. Louie leans on it sometimes. Friends do that.","A pink flamingo, standing very still, like it's on duty."],
};
const sayR11=say;say=function(who,s){if(who===null&&typeof s==='string'&&ALT[s]&&S){const v=vRot('alt:'+s.slice(0,24),[s,...ALT[s]]);return sayR11(who,v)}return sayR11(who,s)};

/* ---- 2. first-week pointers ---- */
on('touch',o=>{if(!S||!o||!o.k)return;(S.found||(S.found={}))[o.k]=1});
const WK1=[
 {id:'cg',got:()=>(S.found||{}).cgsign||(S.found||{}).cgbed||(S.cg&&S.cg.total>0),who:'MAMA',l:["Baby, the COMMUNITY GARDEN across the street has empty beds. Go plant something! Ruby put a toy car in hers.","the fenced garden across the street. that's for everybody. you too."],at:()=>[CG[0]+1.4,CG[1]-3.1],day:2},
 {id:'fp',got:()=>(S.found||{}).fpboard||(S.fp&&S.fp.jobs>0),who:'MARCUS',l:["bro the FLOW PROS JOB BOARD is up. by the stand on the sidewalk. paid work. real money. mostly real","check the board. i have jobs. some are even jobs"],at:()=>[STAND[0]+2.2,STAND[1]+1.1],day:3},
 {id:'rt',got:()=>S.rt&&S.rt.st>0,who:'RANGER',l:["Got a project in the meadow, east end. A trail. Could use a hand. Find me.","The meadow past the berry bushes. I'm building a trail. You'd be good at it."],at:()=>null,day:4},
 {id:'lot',got:()=>(S.found||{}).lotsign||(S.lotSeen&&Object.keys(S.lotSeen).length),who:'DEREK',l:["the hangout lot across the street. west side. there's a couch out there. outside. it's great","come chill at the hangout lot sometime. west end, across the street. bring snacks"],at:()=>[LOTSIGN[0],LOTSIGN[1]-.6],day:5},
 {id:'scope',got:()=>(S.found||{}).scope,who:()=>heroErin()?'WILL':'ERIN',l:["there's a TELESCOPE by the big lantern. we should look at stars tonight. after dark","stars tonight? the telescope at the plaza. I'll bring blankets"],at:()=>[TEL[0],TEL[1]],day:6},
];
on('tick',()=>{if(!S||!S.seen||!S.seen.opening||S.day>9||cut||modalOn())return;const h=hour();if(h<10||h>18)return;S.hint=S.hint||{d:{}};if(S.hint.last===S.day)return;
 const H=WK1.find(x=>S.day>=x.day&&!S.hint.d[x.id]&&!x.got());if(!H){S.hint.last=S.day;return}
 S.hint.last=S.day;S.hint.d[H.id]=S.day;const who=typeof H.who==='function'?H.who():H.who;const L=H.l[0];chatPost(who,L);S.unread=(S.unread||0)+1;
 toast(who+' TEXTED YOU. ('+gl('pocket')+': PHONE)');const p=H.at();if(p)S.hint.pin={x:p[0],z:p[1],d:S.day,id:H.id}});
/* a soft beacon over the place for the rest of that day, until you get there */
on('drawOut',near=>{const p=S&&S.hint&&S.hint.pin;if(!p||p.d!==S.day)return;const H=WK1.find(x=>x.id===p.id);if(H&&H.got()){S.hint.pin=null;return}
 if(!near(p.x,p.z))return;const b=Math.sin(time*3)*.12;c3Glow(p.x,2.3+b,p.z,.32,'#f8e060',.8);c3Push();c3T(p.x,1.75+b,p.z);c3Box(-.05,-.22,-.05,.05,.22,.05,'#f8e060');c3Pop()});
