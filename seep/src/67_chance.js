/* =====================================================================
   THE SEEP: things that only happen once, and only if you are lucky.
   A small deck of short cutscenes. While you walk the valley the game
   draws from it now and then (about one every four minutes outdoors).
   Each card is played once per run and then it is gone, so two people
   playing the same morning will not see the same street.
   ===================================================================== */
{const W=(w,e)=>({w,e}),inP=id=>G.party.includes(id),
  put=(id,model,dx,dz)=>({do:()=>{cineOn();const L=PA[LEAD],a=mkActor(model,L.x+dx,L.z+dz,{name:'',npc:{id},still:1,r:6});a.face=Math.atan2(L.x-a.x,L.z-a.z);a.bleed=1;NPCS.push(a);burst(a.x,12,a.z,'#ffe680',14,50,4)}}),
  wide=(d,orbit,pitch)=>({do:()=>{cineOn();const L=PA[LEAD];DLG.shotX={x:L.x+14,z:L.z-8,d:d||150,pitch:pitch||.3,yaw:.5,ty:16,fov:.6,k:1.6,orbit:orbit||.06};DLG.shotA=null}}),
  out=()=>({do:()=>{for(let i=NPCS.length-1;i>=0;i--)if(NPCS[i].bleed){burst(NPCS[i].x,14,NPCS[i].z,'#ffe680',16,50,5);NPCS.splice(i,1)}}}),
  puff=(col,dx,dz)=>({do:()=>{const L=PA[LEAD];burst(L.x+(dx||30),6,L.z+(dz||-10),col,22,60,5)}});
 const DECK={
  bee:{if:()=>inP('louie'),s:[C.on,wide(110,.1),['','Louie has stopped. Louie has seen a bee.'],C.auto,['louie','... (Bee: unrated. He is gathering data.)'],C.wait(1.2),['louie','GRR. (Bee: 2/10. It did not respect him.)'],C.wait(.8),
    ['louie','... (Revised. Bee: 9/10. It came back. It landed on his nose. He has never been so still.)'],C.manual,['','Nobody moves for a while. Then the bee leaves, and the day carries on, slightly better than before.'],{end:1}]},
  pipe:{if:()=>inP('marcus'),s:[C.on,wide(120),['marcus','Bro. Hold up. There is a pipe coming out of the road.'],['','There is. It is copper, it is capped, and it was not there yesterday.'],C.auto,['marcus','Bro, that is good work. That is a clean sweat joint. Whoever ran this knew what they were doing.'],
    ['','He puts his ear to it.'],C.wait(1.4),['marcus','...Bro, it is ticking.'],C.manual,['hero',W('Do not uncap it.','Marcus. Do not uncap it.')],['marcus','Bro, I would NEVER. I am going to tag it. Tag says: NOT MINE. DO NOT FLUSH.'],{end:1}]},
  listing:{if:()=>inP('sav'),s:[C.on,wide(120),puff('#f048c8',34,-6),['','Sav has put a FOR SALE sign in a puddle of slop. Purely out of habit.'],C.auto,['sav','Waterfront. Motivated seller. I do not know who the seller is. I will find out at closing.'],
    ['','The puddle ripples. Something rises out of it about an inch, holding a single shek.'],['sav','...That is an offer. That is a cash offer, no contingencies.'],C.wait(1),['sav','No. No. I do not sell to things that have not got a face. I have ONE rule.'],C.manual,
    ['','She takes the sign back. The shek stays on the road. Nobody picks it up.'],{end:1}]},
  onepct:{if:()=>inP('bottie'),s:[C.on,wide(110,.1),['bottie','beep. one percent. this is fine. this is my normal.'],['','He stops under a street lamp. The lamp flickers, leans, very slightly, and comes on in the middle of the day.'],C.auto,C.wait(1.2),
    ['bottie','...two percent.'],['bottie','nobody plugged me in. the lamp just did that. beep. why did the lamp do that.'],C.manual,['other',W('Because somebody on this street lights lamps for strangers. It is sort of the whole idea.','Because that is what the lamps here are for.')],['bottie','beep. i am going to stand here a second longer. for no reason.'],{end:1}]},
  backbird:{if:()=>F('act2'),s:[C.on,wide(170,.04,.12),['','A bird crosses the street. It is flying backwards, tail first, perfectly calm, as though this is how it has always been done.'],C.wait(1.2),
    ['unseen','Seven oh one. Seven oh... no. Wait.'],['unseen','That one is not mine. I do not do birds. Who is doing birds?'],['','The bird turns round in the air, embarrassed, and goes the right way.'],
    ['hero',W('He does not know everything that is happening down there.','So there are things going wrong that he did not order.')],{end:1}]},
  duck:{if:()=>G.roster.astra,s:[C.on,wide(110),['','A folded note comes down out of a clear sky and lands on your boot. It is in small, even, lowercase handwriting.'],['','It says: "duck."'],C.auto,C.wait(.9),puff('#ffffff',0,-4),
    ['','Something goes over your head very fast and very low. It may have been a bird. It may have been a hubcap. It is gone.'],C.manual,['other',W('How does she DO that.','I am keeping the note. For the file.')],['','On the back it says: "you are welcome. also it was a hubcap."'],{end:1}]},
  kiss:{if:()=>G.roster.corbin&&!inP('corbin'),s:[C.on,put('ch_corbin','corbin',44,-12),wide(120),C.auto,['corbin','Can I get a kiss?'],['','He is not talking to you. He is talking to a slop sprout, growing out of a crack in the kerb. It is about the size of a thumb.'],
    C.wait(1.2),['','The sprout leans. It touches his nose. It turns from pink to green, slowly, from the top down.'],['corbin','...Did I just fix one?'],C.manual,['hero',W('I think you showed it the light. With your face.','You did. That is the first one anybody has turned without a fight.')],
    ['corbin','I am telling EVERYBODY.'],out(),{do:()=>{G.shown=(G.shown||0)+1}},{end:1}]},
  booth:{if:()=>F('bl2'),s:[C.on,wide(180,.05),['hal','And they are walking, Nigel.'],['nigel','Still walking, Hal. Good pace. The dog is setting it.'],['hal','We are not supposed to be on this feed.'],['nigel',"I know, Hal, but there's nothing on ours. June's doing inventory."],
    ['hero',W('...Can anybody else hear two men describing us?','Is somebody narrating this?')],['hal','They can hear us.'],['nigel','Go to break. GO TO BREAK.'],C.glitch(1,'TECHNICAL DIFFICULTIES'),{end:1}]},
  wrong:{if:()=>F('mbay_peace'),s:[C.on,C.dark,['unseen','Meat. I have your account in front of me. Four hundred mornings, and I make it... hm. No. This is not my handwriting.'],['','A second voice, on the same line. Older. Drier. Extremely punctual.'],
    ['','"Who is this? This is a private clock."'],['unseen','It is MY clock. I have had it since the beginning of the hour.'],['','"You are on my line, meat."'],['unseen','...Do not call ME that. I call THEM that.'],
    ['','A long silence, in which two men who have never been wrong each check a watch.'],['unseen','We will not speak of this.'],['','"Agreed. Seven oh two."'],['unseen','Seven oh two.'],C.light,['other',W('That was two of him. Arguing.','There are two of them, and they do not like each other.')],{end:1}]},
  slow:{if:()=>F('act3'),s:[C.on,wide(200,.05,.16),['','For no reason, everybody stops walking at the same time.'],['','The street is doing the thing it does at this hour. The light is long. Somebody, somewhere, is frying an onion.'],C.wait(1.6),
    ['erin','A slow day.'],['will','Still a good day.'],['','It is not, strictly. There is a man under the road with four hundred clocks. But for about as long as it takes to say it, it is.'],['louie','WOOF. (Moment: 10/10. No notes. Moving on.)'],{end:1}]},
  twosuns:{if:()=>F('bl1')&&!F('mbay_merge'),s:[C.on,wide(210,.04,.1),C.glitch(1,'CHANNEL SIX'),['','For one breath there are two suns going down, a hand apart. Under the second one there is a lake you do not have, and a farm stand, and a dome.'],
    ['','Somebody over there is standing in a road, looking this way, shading their eyes. They wave. You find that you have already waved back.'],C.glitch(1,'WE NOW RETURN'),['other',W('Who was that?','Did you just wave at the sky?')],['hero',W('I think it was me.','I think it was me. In a different hat.')],{end:1}]},
  sprout:{if:()=>G.shown>=3,s:[C.on,wide(100,.1),puff('#60e080',26,-8),['','A sprout you showed the light to, days ago, has followed you. It is standing in the road behind you, green now, about knee high, pretending it has not.'],C.auto,
    ['louie','... (Sprout: has been following since the meadow. He knew. He allowed it.)'],C.manual,['','When you look straight at it, it becomes very interested in a pebble.'],
    {q:[{t:'Let it come along.',go:'y'},{t:'Send it home, gently.',go:'n'}]},{l:'y'},['','It does not come along. It walks ahead. It appears to know the way.'],{do:()=>{setF('sprout_kept');G.shek=(G.shek||0)+5;toast('THE SPROUT LEFT YOU A SHEK. IT HAD ONE.',3.5)}},{go:'z'},
    {l:'n'},['','It goes. At the corner it stops and looks back, once, the way small things do.'],{do:()=>setF('sprout_home')},{l:'z'},{end:1}]}
 };
 for(const k in DECK)TALK['chance_'+k]=DECK[k].s;
 let next=0;const GAP=30000,ODDS=.12;
 const draw=()=>{const ok=Object.keys(DECK).filter(k=>!F('ch_'+k)&&DECK[k].if());if(!ok.length)return null;return ok[(Math.random()*ok.length)|0]};
 const _eh=exploreHUD;exploreHUD=function(){const r=_eh.apply(this,arguments);if(!G||CB||MODE!=='explore'||!AREA||AREA.id!=='world'||!F('won_bed'))return r;
  const now=Date.now();if(!next){next=now+GAP;return r}if(now<next)return r;next=now+GAP;if((G.pend&&G.pend.length)||Math.random()>ODDS)return r;
  const k=draw();if(k){setF('ch_'+k);later('chance_'+k)}return r};
 window.__chance=k=>{k=k||draw();if(k){setF('ch_'+k);runTalk('chance_'+k)}return k};
 const _fin=finish;finish=function(kind){_fin(kind);if(!ENDING||!ENDING.L)return;const L=ENDING.L,n=Object.keys(DECK).filter(k=>F('ch_'+k)).length;
  if(F('sprout_kept')){let i=L.findIndex(l=>/^Louie rated the whole thing/.test(l));if(i<0)i=L.length;L.splice(i,0,'The sprout that followed you lives in the front bed. It is the only thing in there without teeth.')}
  L.push('You caught '+n+' of '+Object.keys(DECK).length+' things that only happen once.')};
}
