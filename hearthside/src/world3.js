/* =====================================================================
   LITTLE ROBOTS, THE SPROUT PATCH, AND GARDEN SPROUTS.
   Ten little robot guys are hidden around the street. Find them all.
   Out past the meadow there's a patch where wild sprouts grow out of the
   ground. Take one of each kind home: they live in a row along the garden,
   and once a day each one helps with what it's good at.
   ===================================================================== */
/* ---------- little robots ---------- */
const BOTS=[['out',-15.6,-17.4,'behind the cabin woodpile'],['out',27.2,-18.6,"behind Marcus's fence"],['out',-12.7,-4.4,"next to Derek's pipes"],['out',40.2,6,'by the pond'],['out',-30.4,14,'in the hangout corner'],
 ['out',12.6,15.2,'under the far trees'],['out',-38.6,-3,'past Sav\'s sign'],['in:home',10.5,6.4,'behind your plant'],['in:marcus',10.5,6.2,"in Marcus's corner"],['in:ranger',.6,6.3,"in Ranger's cabin"]];
function botMesh(x,y,z,i){c3Push();c3T(x,y,z);c3RY(i*1.3+Math.sin(time+i)*.3);c3Box(-.1,0,-.08,.1,.18,.08,'#888898','#c8c8d8');c3Box(-.08,.18,-.07,.08,.3,.07,'#a8a8b8','#e0e0f0');c3Box(-.05,.22,.07,-.02,.25,.08,'#40d8f8','#40d8f8',1);c3Box(.02,.22,.07,.05,.25,.08,'#40d8f8','#40d8f8',1);
 c3Box(-.01,.3,-.01,.01,.42,.01,'#383848');c3Push();c3T(0,.43,0);c3Ball(.025,.025,.025,((time*2+i)|0)%2?'#f05050':'#601818','#f05050',4,2,((time*2+i)|0)%2?1:0);c3Pop();for(const s of[-1,1])c3Box(s*.1-.02,.04,-.02,s*.1+.02,.14,.02,'#686878');c3Pop();}
on('drawActors',sc=>{for(const [i,b] of BOTS.entries())if(b[0]===sc&&!(S.bots||{})[i])botMesh(b[1],sc==='out'?c3G(b[1],b[2]):0,b[2],i)});
const botObjs=(sc,out)=>{for(const [i,b] of BOTS.entries())if(b[0]===sc&&!(S.bots||{})[i])out.push({k:'bot',x:b[1],z:b[2],r:.9,label:'LITTLE ROBOT',bi:i})};
on('objsOut',out=>botObjs('out',out));on('objsIn',(h,out)=>botObjs('in:'+h.id,out));
on('use',o=>{if(o.k!=='bot')return false;(S.bots||(S.bots={}))[o.bi]=1;const n=Object.keys(S.bots).length;SFX.ok();later(()=>snd(1400,.05,0,'square',.04),120);later(()=>snd(1800,.06,0,'square',.04),220);
 say(null,[pick(['A little robot. It beeps once. It seems relieved to be found.','A little robot, '+BOTS[o.bi][3]+'. It waves. You wave back. It writes that down.','A little robot. Its eyes blink blue. It says "found" in a tiny voice and goes quiet.']),'LITTLE ROBOTS: '+n+' / '+BOTS.length+'.']);
 if(n===BOTS.length)talk.then=botsFinale;return true});
function botsFinale(){const st=t=>{for(let i=0;i<BOTS.length;i++){const a=i/BOTS.length*Math.PI-1.57;botMesh(LANTERN[0]+Math.cos(a)*2.6,0,LANTERN[1]+3.2+Math.sin(a)*.6,i+(t>3?Math.sin(t*6+i):0))}c3Person(LANTERN[0],LANTERN[1]+5,Math.PI,Object.assign({},WILL_LOOK,{up:-.2}));c3Dog(LANTERN[0]+.8,LANTERN[1]+5.2,Math.PI,{sit:1,up:-.2,eyes:'side',band:DOGS[0].band})};
 const sh=(w,s,c)=>({cap:[w,s],env:'dusk',cam:c||(t=>[LANTERN[0]+.4,1.4,LANTERN[1]+7.4,LANTERN[0],.6,LANTERN[1]+3.4,46]),stage:st});
 cut=mkCut([sh('',"That night, all ten little robots walk to the Lantern on their own and line up. Single file. Very organized."),sh('',"They beep in a little chord. Then they all turn and look at Will."),sh('WILL',"...Did I make you guys?"),sh('',"Ten tiny shrugs."),sh('',"Louie is not impressed. Louie has seen this kind of thing before.",t=>[LANTERN[0]+1.4,1,LANTERN[1]+6.6,LANTERN[0]+.8,.5,LANTERN[1]+5.2,40])],()=>{S.shek+=50;toast('ALL 10 LITTLE ROBOTS FOUND. +₪50. THEY SEEM HAPPY.')});}
ACH.push(['BEEP','Find a little robot',()=>Object.keys(S.bots||{}).length>=1,5],['ROBOT FRIENDS','Find all 10 little robots',()=>Object.keys(S.bots||{}).length>=BOTS.length,40]);

/* ---------- the wild sprout patch ---------- */
const SPATCH=[36.4,-15.6];
on('world',pickM=>{pickM(SPATCH[0]);c3Box(SPATCH[0]-1.6,0,SPATCH[1]-.9,SPATCH[0]+1.6,.06,SPATCH[1]+.9,'#5a3820','#7a5030');COLL.push({b:[SPATCH[0]-1.6,SPATCH[1]-.9,SPATCH[0]+1.6,SPATCH[1]+.9]})});
on('drawOut',near=>{if(!near(SPATCH[0],SPATCH[1]))return;for(let i=0;i<8;i++){const x=SPATCH[0]-1.3+(i%4)*.86,z=SPATCH[1]-.45+((i/4)|0)*.9,st=(i+((S&&S.day)||0))%3===0?1:0;c3Sprout(x,z,i%6,{y:.02-(st?0:.08),stage:st,ang:Math.sin(time*.6+i)*.6,hop:Math.abs(Math.sin(time*2+i))*.03})}});
on('objsOut',out=>out.push({k:'spatch',x:SPATCH[0],z:SPATCH[1]+1.5,r:1.5,label:'SPROUT PATCH'}));
const GS_DO={0:['EMBER','Light the hangout fire and warm the hot tub'],1:['PEB','Dig something up'],2:['DEW','Water every garden bed'],3:['ZIP','Pick every berry in the meadow'],4:['LEAF','Help every bed grow'],5:['LUCKY','Bring some luck for today']};
on('use',o=>{if(o.k!=='spatch')return false;const have=S.gsprouts||{},left=Object.keys(GS_DO).filter(k=>!have[k]);
 if(!left.length){say(null,'Little sprouts poke up out of the dirt. You already have one of every kind. They wave at their cousins.');return true}
 if(S.talked.adopt){say(null,'The patch is resting. You can bring another one home tomorrow.');return true}
 choose('TAKE A SPROUT HOME',left.map(k=>({l:GS_DO[k][0]+' SPROUT',r:GS_DO[k][1].toUpperCase().slice(0,20),f:()=>{(S.gsprouts||(S.gsprouts={}))[k]=1;S.talked.adopt=1;SFX.heart();toast('A '+GS_DO[k][0]+' SPROUT FOLLOWS YOU HOME. IT LIVES BY THE GARDEN NOW.');S.stats.gsprouts=Object.keys(S.gsprouts).length}})).concat([{l:'JUST LOOK',f:()=>say(null,'Tiny sprouts, just their heads poking up. One sneezes. They all sneeze.')}]));return true});
/* ---------- garden sprouts: one of each kind, each helps once a day ---------- */
const GSPOS=k=>[-1.3+(+k)*.9,-10.9];
on('drawOut',near=>{if(!S||!S.gsprouts)return;for(const k in S.gsprouts){if(cgAway('g'+k))continue;const [x,z]=GSPOS(k);if(!near(x,z))continue;const used=(S.gsUsed||{})[k]===S.day;c3Sprout(x+Math.sin(time*.8+ +k)*.15,z,+k,{ang:Math.sin(time*.5+ +k)*.8,hop:used?0:Math.abs(Math.sin(time*3+ +k))*.06,stage:2})}});
on('objsOut',out=>{for(const k in S.gsprouts||{}){if(cgAway('g'+k))continue;const [x,z]=GSPOS(k);out.push({k:'gsprout',x,z,r:.8,label:GS_DO[k][0]+' SPROUT',gk:k})}});
on('use',o=>{if(o.k!=='gsprout')return false;const k=o.gk;if((S.gsUsed||{})[k]===S.day){say(null,'The '+GS_DO[k][0]+' sprout is resting. It helped already today.');return true}
 choose(GS_DO[k][0]+' SPROUT',[{l:GS_DO[k][1].toUpperCase(),f:()=>gsHelp(k)},{l:'PET IT',f:()=>{SFX.pluck();heartFx(GSPOS(k)[0],.7,GSPOS(k)[1]);toast('THE SPROUT HOPS. IT LIKES THAT.')}}]);return true});
function gsHelp(k){(S.gsUsed||(S.gsUsed={}))[k]=S.day;S.stats.gsHelp=(S.stats.gsHelp||0)+1;SFX.ok();const [x,z]=GSPOS(k);heartFx(x,.7,z,2);
 if(k==='2'){S.plots.forEach(p=>{if(p.st>0&&p.st<3)p.wet=true});if(S.grow&&S.grow.st>0)S.grow.wet=true;toast('THE DEW SPROUT WATERED EVERY BED.')}
 else if(k==='4'){let n=0;S.plots.forEach(p=>{if(p.st>0&&p.st<3){p.st++;n++}});toast(n?'THE LEAF SPROUT HELPED '+n+' BED'+(n>1?'S':'')+' GROW.':'NOTHING PLANTED YET. THE LEAF SPROUT LOOKS DISAPPOINTED.')}
 else if(k==='3'){let n=0;S.berries=S.berries.map(b=>{if(b){n++;give('berry',2)}return 0});toast(n?'THE ZIP SPROUT ZOOMED TO THE MEADOW. +'+n*2+' BERRIES.':'THE BUSHES ARE PICKED. THE ZIP SPROUT ZOOMS ANYWAY.')}
 else if(k==='0'){S.talked.emberTub=1;S.talked.emberFire=1;toast('THE EMBER SPROUT LIT THE HANGOUT FIRE AND WARMED THE HOT TUB.')}
 else if(k==='1'){const r2=Math.random();if(r2<.35){const c=RI(5,15);S.shek+=c;toast('THE PEB SPROUT DUG UP ₪'+c+'. NOBODY KNOWS WHOSE IT WAS.')}else if(r2<.65){give('seed',2);toast('THE PEB SPROUT DUG UP 2 SEEDS.')}else{give(pick(['seed_rose','seed_lav','seed_tomato']));toast('THE PEB SPROUT DUG UP A SEED PACKET.')}}
 else if(k==='5'){S.lucky=S.day;toast('THE LUCKY SPROUT SPINS. TODAY FEELS LUCKY. (SCRATCH TICKETS, RACES)')}}
/* luck: better scratch tickets and race picks today */
const scratch0=scratch;scratch=function(){if(S.lucky===S.day&&Math.random()<.5){S.shek+=10;toast('LUCKY: +₪10 BEFORE YOU EVEN SCRATCH IT.')}scratch0()};
ACH.push(['SPROUT GARDEN','Bring home one of every kind of sprout',()=>Object.keys(S.gsprouts||{}).length>=6,30]);
