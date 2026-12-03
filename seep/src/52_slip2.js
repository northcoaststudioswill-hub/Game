/* =====================================================================
   THE SEEP: the slip gets into the rules. People who slipped in flicker.
   Fights load wrong: a foe renders twice, the field reshuffles, Astra
   moves somebody thirty seconds early. The Page scrolls under your feet.
   ===================================================================== */
{const da=drawActor;drawActor=function(u,o){const g=u.copy||(u.npc&&(u.npc.id==='gs'||u.npc.id==='ghost'));if(!g)return da(u,o);const f=(TIME*20+(u.seed||0)*7)|0;if(f%5===0)return;
  const x=u.x;if(f%3===0)u.x+=Math.sin(f*12.9)*2.5;da(u,o||(f%4===0?{c:hex(f%8?'#f048c8':'#40e8a8'),add:.25}:null));u.x=x}}
{const MOD={halluc:[[2,'copy']],van:[[3,'copy']],unrend:[[2,'shuffle'],[4,'ahead']],diner:[[3,'copy']],feed:[[3,'copy'],[5,'shuffle']],hollow:[[4,'shuffle']],toothbed:[[3,'copy']],algo:[[3,'shuffle'],[5,'ahead'],[7,'shuffle']],
  basilisk:[[3,'copy']],ko2:[[3,'shuffle']],swarm:[[2,'copy']],shades:[[3,'shuffle'],[6,'ahead']],collect:[[3,'ahead']],wild_n1:[[2,'copy']],wild_n2:[[3,'shuffle']],wild_s1:[[3,'shuffle']],wild_s2:[[2,'copy']],wild_f1:[[3,'ahead']]};
 function loadWrong(kind){const C0=CB;if(!C0||C0.phase==='won'||C0.phase==='lost')return;const fs=C0.units.filter(u=>u.foe&&alive(u)),hs=C0.units.filter(u=>u.hero&&alive(u));if(!fs.length||!hs.length)return;
  if(kind==='copy'){const t=fs.filter(u=>!BOSSX[u.foe.id]&&!u.copy).sort((a,b)=>a.mhp-b.mhp)[0];if(!t||fs.length>7)return;const f=mkFoe(t.foe.id,t.x+16,t.z+10,C0.enc.tier);f.hp=f.mhp=1;f.copy=1;f.face=t.face;C0.units.push(f);C0.order.push(f);
   glitch(2,.6);burst(f.x,12,f.z,'#f048c8',16,50,5);floatText(f,'(COPY)','#f048c8',2);C0.call={s:'IT RENDERED TWICE',who:'',col:'#f048c8',sub:'THE COPY HAS 1 HP. IT STILL HITS.',t:2.2}}
  else if(kind==='shuffle'){if(fs.length<2)return;const P=fs.map(u=>[u.x,u.z]);P.push(P.shift());fs.forEach((u,i)=>{burst(u.x,12,u.z,'#40e8a8',10,40,4);u.x=P[i][0];u.z=P[i][1]});glitch(2,.7);C0.call={s:'THE FIGHT LOADED WRONG',who:'',col:'#40e8a8',sub:'EVERYTHING IS STANDING SOMEWHERE ELSE.',t:2.2}}
  else{const t=hs.slice().sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0],met=!!G.roster.astra;t.st.guard=Math.max(t.st.guard||0,2);glitch(1,.5);floatText(t,'MOVED','#ffd400',2);burst(t.x,14,t.z,'#ffd400',14,40,4);
   C0.call={s:'THIRTY SECONDS AHEAD',who:met?'ASTRA':'? ? ?',col:'#ffd400',sub:'"it hits '+((HEROES[t.hero]||{}).n||'you').toLowerCase()+' next. i moved the hit."',t:2.4}}}
 const sf=startFight;startFight=function(enc){if(typeof enc==='string')enc=Object.assign({id:enc},FIGHTS[enc]);const L=MOD[enc.id];
  if(L&&!enc._m){const o=enc.onRound;enc=Object.assign({},enc,{_m:1,onRound:r=>{o&&o(r);for(const b of L)if(b[0]===r)loadWrong(b[1])}})}return sf(enc)}}
/* the Page scrolls: every so often the floor goes under you */
{let T=7,run=0;const eu=exploreUpdate;exploreUpdate=function(dt){eu(dt);if(MODE!=='explore'||CB||!AREA||AREA.id!=='slop'||!G||F('ended')||F('won_algo'))return;const a=PA[0];if(!a)return;
  if(run>0){run-=dt;if(Math.abs(a.x)<30&&a.z<350)for(const p of PA)if(Math.abs(p.x)<34)p.z=Math.min(360,p.z+34*dt)}else{T-=dt;if(T<=0){T=9+Math.random()*6;run=1.8;glitch(1,.5,'FOR YOU  ·  SCROLLING')}}}}
