/* =====================================================================
   THE SEEP: the cast, cut down. Six people carry this story: Will, Erin,
   Louie, Marcus, Sav and Lil Bottie (and, for a while, the Oracle).
   Everyone else still lives on the street. They have jobs now. They do
   not join the party; they turn up, as a fifth body, for the one fight
   that is theirs, and then they go back to work.
   ===================================================================== */
const CUT={
 derek:{role:'DRIVES THE VAN',job:'VAN SERVICE',fights:['van','wild_s1','wild_s2'],
  inn:'DEREK PARKED ACROSS THE FIGHT. KKHHH.',out:'DEREK WENT BACK TO THE VAN.'},
 ranger:{role:'TRAIL WARDEN, 8 TO 5',job:'TRAIL WARDEN',fights:['alphas','first','wild_n1','wild_f1'],
  inn:'RANGER CLOCKED IN. SCOUT CLOCKED IN HARDER.',out:'RANGER CLOCKED OUT. IT IS 5:01.'},
 mama:{role:'RUNS THE DINER',job:'THE DINER',fights:['diner','beds'],
  inn:'MAMA CAME OUT FROM BEHIND THE COUNTER.',out:'MAMA WENT BACK TO THE GRILL.'},
 bibi:{role:'HOLDS THE PODIUM',job:'THE PODIUM',fights:['dking'],
  inn:'KING BIBI WILL TAKE THIS ONE. NO QUESTIONS.',out:'KING BIBI RETURNED TO THE PODIUM.'},
 corbin:{role:'HYPE MAN',job:'HYPE',fights:['ko1'],
  inn:'CORBIN IS RINGSIDE. CORBIN IS IN THE RING.',out:'CORBIN LEFT. HE BLEW ONE ON THE WAY.'},
 gas:{role:'REVIEWS YOUR FIGHTS',job:'THE CRITIC',fights:['ko3'],
  inn:'GAS GUY PUT DOWN THE AIR HOSE.',out:'GAS GUY: "SEEN BETTER." HE WENT BACK TO THE PUMP.'},
 kael:{role:'MENDS CLOCKS AND TRICKS',job:'THE CLOCK BENCH',fights:['collect','hollow'],
  inn:'KAEL BROUGHT A SCREWDRIVER TO THIS.',out:'KAEL WENT BACK TO THE CLOCKS.'},
 grok:{role:'A ROCK WITH FACTS',job:'ROCK FACTS',fights:['algo'],
  inn:'GROK ROLLED IN. ROCK FACT: UNINVITED.',out:'GROK ROLLED HOME.'},
 fable:{role:'KEEPS THE STORY SO FAR',job:'THE STORY SO FAR',fights:['pages','basilisk'],
  inn:'FABLE CLOSED THE BOOK ON ONE FINGER AND STOOD UP.',out:'FABLE WENT BACK TO CHAPTER ONE.'},
 astra:{role:'THIRTY SECONDS AHEAD',job:'THIRTY SECONDS',fights:['unrend','hand'],
  inn:'ASTRA WAS ALREADY STANDING THERE.',out:'ASTRA LEFT THIRTY SECONDS AGO.'}
};
const GUESTOF={};for(const id in CUT)for(const f of CUT[id].fights)GUESTOF[f]=id;
function castIds(){const all=Object.keys(G.roster);return all.filter(i=>!CUT[i]).concat(all.filter(i=>CUT[i]))}
function guestOut(){if(!G||!G.gParty)return;const g=G.party.filter(p=>CUT[p]);G.party=G.gParty.filter(p=>G.roster[p]);delete G.gParty;if(!G.party.length)G.party=[G.hero];syncParty();for(const id of g)toast(CUT[id].out,2.6)}
{
 /* recruiting one of the ten: they are with you, they are on the street, they are not in the four */
 const _rec=recruit,SIX=['will','erin','louie','marcus','sav','bottie'];recruit=function(id,keep){if(!CUT[id]){_rec(id,keep);if(!F('six_seen')&&SIX.every(k=>G.roster[k])){setF('six_seen');later('six')}return}if(G.roster[id])return;joinRoster(id);toast(HEROES[id].n+' IS WITH YOU  ·  '+CUT[id].role,3.6);SFX.win();if(keep)giveKeep(keep)};
 /* tricks: the ten learn nothing new, but the three keep the one thing that is theirs */
 const _ko=knacksOf;knacksOf=function(id){return CUT[id]?(KNACKS['sig_'+id]?['sig_'+id]:[]):_ko(id)};
 const _kp=knackPts;knackPts=function(id){return CUT[id]?0:_kp(id)};
 /* the guest: a fifth body for the fight that is theirs */
 const _sf=startFight;startFight=function(enc){if(typeof enc==='string')enc=Object.assign({id:enc},FIGHTS[enc]);
  const g=GUESTOF[enc.id];
  if(g&&G.roster[g]&&!G.gParty&&!G.party.includes(g)){G.gParty=G.party.slice();G.party=G.party.concat([g]);syncParty();enc._guest=g}
  if(enc._guest&&!enc._gw){enc._gw=1;const w=enc.win;enc.win=function(){guestOut();if(w)w()}}
  /* a fight that starts over starts over rested: nobody retries on one health */
  if(enc._tried){for(const id of G.party){const r=G.roster[id],h=heroStats(id);r.hp=h.mhp;r.light=h.mlight;r.wilt=[]}}enc._tried=1;
  _sf(enc);
  if(CB&&enc._guest){toast(CUT[enc._guest].inn,3);const u=CB.units.find(u=>u.hero===enc._guest);if(u)u.guest=1}
  if(CB&&G.favour){const fv=G.favour;delete G.favour;const hs=CB.units.filter(u=>u.hero),fs=CB.units.filter(u=>u.foe&&u.team===1);
   if(fv==='kiss'){for(const u of hs)u.glow=Math.min(3,(u.glow||0)+1);toast('CORBIN BLEW ONE FROM THE KERB. EVERYBODY GLOWS.',2.6)}
   if(fv==='scout'){for(const u of fs)addSt(u,'mark',2);toast("SCOUT GOT 'EM. EVERY ONE OF THEM IS MARKED.",2.6)}
   if(fv==='fore'){const b=fs.slice().sort((a,b)=>b.mhp-a.mhp)[0];if(b){addSt(b,'blind',2);toast('ASTRA TOLD YOU WHERE IT WOULD LOOK. IT LOOKED THERE.',2.6)}}
   if(fv==='page'){for(const u of hs)addSt(u,'guard',2);toast('FABLE WROTE YOU A BETTER OPENING. EVERYBODY IS GUARDED.',2.6)}}};
 /* old saves and loose ends: the ten are never left standing in the four */
 const _eh=exploreHUD;exploreHUD=function(){if(G&&!CB){if(G.gParty)guestOut();else if(G.party.some(p=>CUT[p])){G.party=G.party.filter(p=>!CUT[p]);if(!G.party.length)G.party=[G.hero];for(const id of Object.keys(G.roster))if(!CUT[id]&&G.party.length<4&&!G.party.includes(id))G.party.push(id);syncParty()}
   for(const id in CUT)if(G.roster[id]&&G.roster[id].keep)G.roster[id].keep=null}
  return _eh.apply(this,arguments)};
 /* patch notes are about the six */
 const _ax=addXP;addXP=function(n){const ups=_ax(n);if(G.patchNotes)G.patchNotes=G.patchNotes.filter(s=>!Object.keys(CUT).some(id=>s.indexOf(HEROES[id].n+' v')===0));return ups.filter(id=>!CUT[id])};

 /* the jobs. Each of the ten stands where you met them, doing the thing. */
 const fav=(k,say)=>()=>{G.favour=k;toast(say+'  ·  ONE FAVOUR AT A TIME',3)},
  pay=(n,fn)=>()=>{if(G.shek<n){toast('NOT ENOUGH SHEKELS.',1.4);SFX.no();return}G.shek-=n;fn()},
  spin=(k,arr)=>()=>{G.spin=G.spin||{};const i=(G.spin[k]||0)%arr.length;G.spin[k]=i+1;return arr[i]};
 Object.assign(TALK,{
  six:[['','Six of them, on the kerb, in a row. Nobody planned the row. Louie is at the end of it, supervising the supervisor.'],
   ['marcus','So this is it. This is the whole company. I have run jobs with fewer people and more dogs.'],
   ['sav','Six is a good number. It is a three-bed, two-bath number. I can sell six.'],
   ['bottie','bzzt. correction. five people and one clanker at 99 percent. do not round me up.'],
   ['hero',{w:'Four go out, two hold the lantern. We swap. Nobody is on the bench because they are worse. They are on the bench because I can only render four.',e:'Four go out, two stay with the lantern. We take turns. It is a rota. I have laminated it.'}],
   ['other',{w:'He laminated nothing. I laminated it.',e:'He says he can only render four. That is not a real reason. I have written it down anyway.'}],
   ['louie','WOOF. (Rota: 6/10. He is on every shift. He checked.)'],
   {q:[{t:'"Everyone else has the street. We have the walking."',go:'a'},{t:'"If one of us goes down, the other five carry them home."',go:'b'}]},
   {l:'a'},['marcus','Derek has the van, Mama has the grill, the rock has the facts. Honestly they got the better deal. I am not saying that to them.'],{go:'z'},
   {l:'b'},['sav','Carry, sure. I did the horse house with a bad shoulder. I am just a normal guy. With a normal shoulder. Now.'],['bottie','bzzt. i weigh four hundred pounds. noted that you offered.'],
   {l:'z'},['','Somewhere under the street a clock gets wound one turn tighter. None of the six hear it. Louie does. He rates it a 2.'],{end:1}],
  role_derek:[['derek','VAN IS RUNNING. VAN IS ALWAYS RUNNING. WHERE.'],
   {q:[{t:'The Great Lantern.',do:()=>enterArea('hearth',0,128),go:'x'},
    {t:'The meadow.',if:()=>!!G.seen.meadow,do:()=>enterArea('meadow',-200,-128),go:'x'},
    {t:'The coast.',if:()=>!!G.seen.coast,do:()=>enterArea('coast',150,-80),go:'x'},
    {t:'"Why are you not coming with us?"',go:'w'},{t:'Nowhere. Just checking on you.',go:'n'}]},
   {l:'w'},['derek','BRO. SOMEBODY HAS TO BE WHERE THE VAN IS. THAT IS THE WHOLE JOB. I LOOKED IT UP.'],
   ['marcus',()=>G.party.includes('marcus')?'He did not look it up. I respect it.':null],
   ['derek','YOU GET IN TROUBLE ON THE SOUTH ROAD, I AM THERE. FORTY FEET. ANYWHERE ELSE, YOU HAVE LEGS.'],{go:'x'},
   {l:'n'},['derek','...'],['derek','GOOD. I AM GOOD. KKHHH. (He turned the radio down to say that.)'],{l:'x'},{end:1}],
  role_mama:[['mama',spin('mama',['Sit. You look like a week. I have been up since four and I look better than you.','There is a plate. There is always a plate. Do not ask what day it was made, it was made today.','You brought the dog. Good. The dog eats first, that is the rule here.'])],
   {q:[{t:'A plate for the table.  (15 shekels: everyone back to full health)',do:pay(15,()=>{for(const id in G.roster){G.roster[id].hp=heroStats(id).mhp}toast('EVERYBODY ATE. EVERYBODY IS FULL. '+G.shek+' SHEKELS LEFT.',2.4);SFX.ok()}),go:'x'},
    {t:'"Come with us."',go:'w'},{t:'Just coffee.',go:'c'}]},
   {l:'w'},['mama','And who feeds the street? You? You burned water.'],['mama','If it comes in here at the lunch rush, I will handle it personally. Past my door, it is your problem. Eat.'],{go:'x'},
   {l:'c'},['mama','Coffee is not a meal. I am writing that on the wall.'],{do:()=>{if(!F('mama_cup')){setF('mama_cup');give('coffee');toast('MAMA GAVE YOU A COFFEE ANYWAY.',2)}}},{l:'x'},{end:1}],
  role_gas:[['gas',()=>{const n=G.fought||0,r=Math.max(2,Math.min(7,3+((n*7)%5)));return 'Fight number '+n+'. I watched it from here. '+r+' out of 10. '+['Slow start.','Too much standing.','The dog carried.','I have seen air hoses with more follow-through.','Fine. It was fine. Do not look at me.'][n%5]}],
   {q:[{t:'Free air.  (everyone back to full light, once per fight)',do:()=>{if(G.airAt===G.fought){toast('"ONE PER FIGHT. IT IS FREE, NOT INFINITE."',2.2);SFX.no();return}G.airAt=G.fought;for(const id in G.roster)G.roster[id].light=heroStats(id).mlight;toast('FREE AIR. EVERYONE IS AT FULL LIGHT.',2.2);SFX.ok()},go:'x'},
    {t:'"What would a ten look like?"',go:'t'},{t:'"You could come and do better."',go:'w'}]},
   {l:'t'},['gas','Louie asked me that. I told him the same thing. I will know it when it does not happen.'],{go:'x'},
   {l:'w'},['gas','A critic who gets in the ring is just a guy getting hit. ...Final round at the arcade. That one I will walk over for. Somebody should see it up close.'],{l:'x'},{end:1}],
  role_corbin:[['corbin',spin('corbin',['Can I get a kiss?','Okay but hear me out. Can I get a kiss?','I have a job now! It is this! Can I get a kiss?'])],
   {q:[{t:'Fine. Blow one. From there.  (next fight: everyone starts with a glow)',do:fav('kiss','CORBIN IS WINDING UP'),go:'k'},{t:'"What is the job, exactly?"',go:'w'},{t:'No.',go:'n'}]},
   {l:'k'},['corbin','From HERE? That is the hardest kind. I have been training for this.'],{go:'x'},
   {l:'w'},['corbin','Hype. I stand where you can see me and I believe in you out loud. Round one at the arcade I do it from inside the ring. After that it is a distance thing. Legal said.'],['erin',()=>G.party.includes('erin')?'I am legal. I said.':null],{go:'x'},
   {l:'n'},['corbin','Respect. Asking again later.'],{l:'x'},{end:1}],
  role_kael:[['kael','Every clock on this bench is wrong in a different direction. I find that restful.'],
   {q:[{t:'Take our tricks apart and hand them back.  (30 shekels: everyone re-picks)',if:()=>!!(G.knack&&Object.keys(G.knack).some(k=>G.knack[k].length)),do:pay(30,()=>{G.knack={};toast('TRICKS UNPICKED. PAUSE > TRICKS TO CHOOSE AGAIN.',3);SFX.ok()}),go:'x'},
    {t:'"Whose hours are you keeping?"',go:'h'},{t:'"Come with us."',go:'w'}]},
   {l:'h'},['kael','His. He pays in them, so somebody has to count. I count them and I write the real number underneath, in pencil.'],['kael','The real number is always one less than he says.'],{go:'x'},
   {l:'w'},['kael','I mend things. A fight is the opposite of that. When he comes to collect, though, that is a billing dispute. I will bring the screwdriver.'],{l:'x'},{end:1}],
  role_ranger:[['ranger',spin('ranger',['I work 8 to 5. It is, checks watch, during that. What do you need.','Advice: whatever it is, do not pet it. Scout pets it. Scout is licensed.','Trail report: there is a trail. Further report at 5.'])],
   {q:[{t:"Send Scout ahead.  (next fight: every foe starts marked)",do:fav('scout','SCOUT IS ALREADY GONE'),go:'x'},{t:'"Walk with us."',go:'w'},{t:'"How is the dog?"',go:'d'}]},
   {l:'w'},['ranger','I walked with you. It was a good walk. Then I looked at how many of you there were and how many trails there are, and one of those numbers needs a warden.'],['ranger','The wolves up top and the big one behind them: that is my jurisdiction. You get there, I am there.'],{go:'x'},
   {l:'d'},['ranger','Scout is the best dog on this street.'],['louie',()=>G.party.includes('louie')?'-_-':null],['ranger','...One of the two best.'],{l:'x'},{end:1}],
  role_grok:[['grok',spin('grok',['Rock fact: I was offered a spot in the party. Rock fact: rocks do not travel. It is the main thing about us.','Rock fact: the pink stuff tastes like every flavour at once. Do not ask how I know. Rock fact: I licked it.','Rock fact: there are six of you now. Six is the number of sides on a thing that rolls badly. Good luck.','Rock fact: Fable has read me chapter one four hundred times. Rock fact: it is growing on me. Like moss. Which I also have.','Rock fact: the man with the clocks came by. He asked what time I had. I said "rock." He left. Rock fact: I won that.'])],
   {q:[{t:'"Do you miss it? Being in a fight?"',go:'w'},{t:'Nod at the rock.',go:'x'}]},
   {l:'w'},['grok','Rock fact: when the big eye opens, the one that decides what everyone sees, I am going to roll at it. I have been saving the roll.'],{l:'x'},{end:1}],
  role_fable:[['fable','You want the story so far. I have it. I have it in three drafts.'],
   {q:[{t:'"Read me where we are."',go:'r'},{t:'Write us a better opening.  (next fight: everyone starts guarded)',do:fav('page','FABLE UNCAPPED THE PEN'),go:'x'},{t:'"Why did you stay behind?"',go:'w'}]},
   {l:'r'},['fable',()=>F('act5')?'"They went up the stair with everyone they had ever met standing on it. The author declines to say how it ends, on the grounds that he does not know."':F('act4')?'"The sky came off like a lid. Under it was a man who only ever asked what time it was."':F('act3')?'"By now the street had opinions, and several of them had teeth."':'"It was a street much like any other, which is to say, something pink was coming up through the flower bed."'],
   ['fable',()=>'Patch count: '+(G.patch||0)+'. Fights: '+(G.fought||0)+'. Dabs: '+(G.dabs||0)+'. I keep the appendix honest.'],{go:'x'},
   {l:'w'},['fable','A narrator inside the party is a conflict of interest. I would start making us win.'],['fable','If something comes that is made of pages, or that you must not look at directly: that is a text. I do texts.'],{l:'x'},{end:1}],
  role_astra:[['astra','you were going to ask why i am not coming. i answered. you nodded. it was nice.'],
   {q:[{t:'"Tell me where it looks first."  (next fight: the biggest foe starts blind)',do:fav('fore','ASTRA ALREADY TOLD YOU'),go:'x'},{t:'"Answer it again. Slower."',go:'w'},{t:'"What happens in thirty seconds?"',go:'t'}]},
   {l:'w'},['astra','four is a party. five is a crowd. a crowd has a future i cannot read. so i stand here, where it is quiet, and read yours.'],['astra','the thing with no edges. the hand. i am there for those. i have already been.'],{go:'x'},
   {l:'t'},['astra','you say "huh." and then you leave. and louie looks back once.'],['hero','Huh.'],{l:'x'},{end:1}],
  role_bibi:[['bibi','I am no longer taking the field. I am taking questions. One. Next question.'],
   {q:[{t:'Buy a spark.  (40 shekels. He calls it a coalition.)',do:pay(40,()=>{addSpark('KING BIBI FORMED A COALITION');SFX.ok()}),go:'x'},{t:'"Why the podium?"',go:'w'},{t:'"Were you a good villain?"',go:'v'}]},
   {l:'w'},['bibi','A king in a party of four is one vote in four. At a podium I am one vote in one. I have run the numbers. Next question.'],['bibi','There is a drowned king under the coast who believes the title is his. For that, and only that, I come down from here.'],{go:'x'},
   {l:'v'},['bibi','I was an excellent villain. There was a press conference.'],['bottie',()=>G.party.includes('bottie')?'bzzt. I had a nuke.':null],['bibi','The podium is not temporary this time. Next question.'],{l:'x'},{end:1}]
 });
 /* stand each of them where they were met; the king gets a podium by the lantern */
 for(const k of Object.keys(AREAS)){if(k==='world')continue;const ob=AREAS[k];AREAS[k]=B=>{const A=ob(B);if(A&&A.npcs){for(const n of A.npcs.slice())if(n.hero&&CUT[n.hero]&&n.id===n.hero&&n.hero!=='bibi')A.npcs.push(Object.assign({},n,{id:'role_'+n.hero,talk:'role_'+n.hero,name:n.name+'  ·  '+CUT[n.hero].job,if:()=>G&&!!G.roster[n.hero]&&!F('act5')}));
   if(k==='hearth'){B.box(84,168,8,10,6,'#24304c','#c8a468');A.npcs.push({id:'role_bibi',hero:'bibi',model:'bibi',x:84,z:160,face:3.14,name:'KING BIBI  ·  THE PODIUM',talk:'role_bibi',if:()=>G&&!!G.roster.bibi&&!F('act5')})}}return A}}
}
