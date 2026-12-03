/* =====================================================================
   ROUND 8: FINISHING TOUCHES.
   - Louie's agility course (south side, east of the garden): hoop, jump,
     tunnel, weave poles, pause table. Run it against the clock for
     ribbons. Louie's dog friends place; the podium cutscene on first gold.
   - The GALLERY phone tab: postcards, ribbons, scenes seen, garden and
     trail and museum progress, one place to look back.
   - A pile of new achievements across the street's systems.
   - Beauty pass: sidewalk planters, crosswalk, bunting, hedges, lamp
     birds, butterflies, window glow, puddles in rain.
   ===================================================================== */
const AGX=26.5,AGZ=[7.2,8.8,10.4,12,13.6],AGS=[AGX,5.4];
const AGN=['HOOP','JUMP','TUNNEL','WEAVE POLES','PAUSE TABLE'];
const AGLINE=[["Louie sails through the hoop. The hoop is impressed."],["A clean jump. His ears go last."],["Into the tunnel. Out of the tunnel. A different, calmer dog."],["Weave, weave, weave. Weave. He has never done this before and does it perfectly."],["He hops on the table, sits, and looks at the crowd. He knows."]];
const agI=()=>S.agi||(S.agi={runs:0,best:0,gold:0,silver:0,bronze:0,part:0,day:-1,today:0});
const agRank=t=>t<=13?'GOLD':t<=19?'SILVER':t<=30?'BRONZE':'PARTICIPATION';
on('drawOut',near=>{if(!near(AGX,10))return;const nx=S.agr?S.agr.i:-1;
 c3Box(AGX-.9,0,AGS[1]-.05,AGX-.8,1.4,AGS[1]+.05,'#8a5a38');c3Box(AGX-.95,1.1,AGS[1]-.06,AGX+.95,1.5,AGS[1]+.06,'#3a78c8','#78b0f0');c3Box(AGX-.7,1.2,AGS[1]-.08,AGX+.7,1.25,AGS[1]-.06,'#fff8d8');c3Box(AGX+.8,0,AGS[1]-.05,AGX+.9,1.4,AGS[1]+.05,'#8a5a38');
 const hl=i=>i===nx?'#ffd040':null,z0=AGZ[0],z1=AGZ[1],z2=AGZ[2],z3=AGZ[3],z4=AGZ[4];
 for(let q=0;q<16;q++){const a=q/16*Math.PI*2;c3Box(AGX+Math.cos(a)*.55-.05,.55+Math.sin(a)*.55,z0-.04,AGX+Math.cos(a)*.55+.05,.65+Math.sin(a)*.55,z0+.04,hl(0)||(q%2?'#f85888':'#f8f8f8'))}
 c3Box(AGX-.75,0,z1-.05,AGX-.65,.8,z1+.05,'#8a5a38');c3Box(AGX+.65,0,z1-.05,AGX+.75,.8,z1+.05,'#8a5a38');c3Box(AGX-.7,.6,z1-.04,AGX+.7,.7,z1+.04,hl(1)||'#e83030');c3Box(AGX-.7,.4,z1-.03,AGX+.7,.46,z1+.03,hl(1)||'#f8f8f8');
 c3Box(AGX-.5,0,z2-.55,AGX+.5,.6,z2+.55,hl(2)||'#58a8e0','#88d0f8');c3Box(AGX-.35,0,z2-.57,AGX+.35,.42,z2+.57,'#102030');
 for(let q=0;q<5;q++)c3Box(AGX-.8+q*.4-.03,0,z3-.03+(q%2)*.08,AGX-.8+q*.4+.03,.8,z3+.03+(q%2)*.08,hl(3)||(q%2?'#f8f8f8':'#e83030'));
 c3Box(AGX-.5,.3,z4-.4,AGX+.5,.38,z4+.4,hl(4)||'#a8683a','#c88848');c3Box(AGX-.45,0,z4-.35,AGX-.35,.3,z4+.35,'#6a4428');c3Box(AGX+.35,0,z4-.35,AGX+.45,.3,z4+.35,'#6a4428');
 if(S.agr&&S.agr.on){c3Glow(AGX,1.2,AGZ[S.agr.i],1.2+Math.sin(time*5)*.2,'#ffd040',.5)}});
on('objsOut',out=>{out.push({k:'agsign',x:AGS[0],z:AGS[1]+.8,r:1.4,label:"LOUIE'S AGILITY COURSE"});const a=S.agr;if(a&&a.on)out.push({k:'agob',x:AGX,z:AGZ[a.i]+(a.i===4?-.9:-.9),r:1.1,i:a.i,label:'GO! '+AGN[a.i]})});
function agStart(){const A=agI();if(A.day!==S.day){A.day=S.day;A.today=0}if(A.today>=3){say(null,"Louie's had three runs today. He's lying down in the middle of the course. Tomorrow.");return}
 A.today++;S.agr={on:1,i:0,t0:time};const d=dogs[0];if(d){d.scene='out';d.x=AGS[0]-.9;d.z=AGS[1]+1.4;d.st='stay'}toast('GO! TOUCH EACH OBSTACLE IN ORDER, FAST. LOUIE DOES THE RUNNING.')}
function agDone(){const a=S.agr,A=agI(),sec=Math.round((time-a.t0)*10)/10,rk=agRank(sec);S.agr=null;A.runs++;S.min+=25;S.stats.agiRuns=(S.stats.agiRuns||0)+1;
 if(!A.best||sec<A.best)A.best=sec;const first=rk==='GOLD'&&!A.gold;if(rk==='GOLD')A.gold++;else if(rk==='SILVER')A.silver++;else if(rk==='BRONZE')A.bronze++;else A.part++;
 const pay=(A.today>=3?0:{GOLD:10,SILVER:7,BRONZE:4,PARTICIPATION:1}[rk]);S.shek+=pay;bumpDog(dogs[0],1);S.stats.agiGold=A.gold;
 const end=()=>{SFX.ok();toast(rk+'! '+sec+' SECONDS. +₪'+pay+(A.best===sec?'  (A NEW BEST)':'')+'  BEST: '+A.best)};
 if(first)podium(end);else end()}
function podium(done){const [px,pz]=[29.8,13.2];const stage=t=>{c3Box(px-.6,0,pz-.6,px+.6,.7,pz+.6,'#c89050');c3Box(px-1.9,0,pz-.6,px-.7,.45,pz+.6,'#b8b8c0');c3Box(px+.7,0,pz-.6,px+1.9,.3,pz+.6,'#a87048');
  c3Dog(px,pz,-1.57,{y:.7,sit:1,band:DOGS[0].band,eyes:'happy'});const d2=DOGS[1]||DOGS[0],d3=DOGS[2]||DOGS[0];c3Dog(px-1.3,pz,-1.57,{y:.45,sit:1,band:d2.band,col:d2.col,col2:d2.col2});c3Dog(px+1.3,pz,-1.57,{y:.3,sit:1,band:d3.band,col:d3.col,col2:d3.col2});
  c3Box(px-.1,1.0,pz-.1,px+.1,1.2,pz+.1,'#f8c020','#fff0a0');for(const [id,dx,dz] of [['MARCUS',-2.6,-1.6],['RANGER',2.6,-1.6],['ERIN',-1.6,1.6],['WILL',1.6,1.6]])c3Person(px+dx,pz+dz,Math.atan2(-dx,-dz),Object.assign({},lookOf(id),{arm:Math.abs(Math.sin(t*4+dx))*1.2}))},
  cam=t=>[px+4,1.5,pz-.5+Math.sin(t*.5),px,.9,pz,48],sh=(w,s)=>({cap:[w,s],sc:'out',env:'gold',cam,stage});
 cut=mkCut([sh('',"First place goes to... LOUIE. Time: a very good number. Second: PRINCE, who was distracted by a leaf. Third: SCOUT, who took the course very seriously and was not fast."),sh('MARCUS',"BRO. LOUIE. You're a LEGEND. A tiny orange legend. I'm going to cry. In a manly way. Into my hat."),sh('RANGER',"Scout, you did fine. Don't look at Louie's ribbon. It's just a ribbon. ...It's a very good ribbon."),sh(heroErin()?'ERIN':'WILL',heroErin()?"I didn't think I'd ever be a dog-sport person. Now I'm a dog-sport person with a stopwatch.":"That's my dog. That's MY dog. On a podium. I'm so proud I could do a lap."),sh('LOUIE',"WOOF. (Thank you. I would like to thank the hoop.)")],()=>{addHeart('MARCUS',1);addHeart('RANGER',1);give('pack');done()})}
on('use',o=>{if(o.k==='agsign'){const A=agI(),O=[];if(S.agr&&S.agr.on)O.push({l:'CANCEL THE RUN',f:()=>{S.agr=null;toast('RUN CANCELED.')}});else O.push({l:'RUN THE COURSE',r:(3-(A.day===S.day?A.today:0))+' RUNS LEFT TODAY',f:agStart});
  O.push({l:'RIBBONS & BEST TIME',f:()=>say(null,['BEST TIME: '+(A.best?A.best+' SECONDS':'NONE YET')+'. RUNS: '+A.runs,'GOLD '+A.gold+'  SILVER '+A.silver+'  BRONZE '+A.bronze+'  PARTICIPATION '+A.part,'GOLD: 13 SECONDS OR LESS. SILVER: 19. BRONZE: 30. (ONLY THE FIRST TWO RUNS OF THE DAY PAY. THE THIRD IS FOR GLORY.)']),off:0});
  O.push({l:'HOW IT WORKS',f:()=>say(null,['Press the glowing obstacle in order: HOOP, JUMP, TUNNEL, WEAVE POLES, PAUSE TABLE. The clock starts when you say go.','Louie does the actual running. You do the pointing. It is a partnership.'])});choose("LOUIE'S AGILITY COURSE",O);return true}
 if(o.k==='agob'){const a=S.agr;if(!a||!a.on||a.i!==o.i)return true;SFX.pluck();const d=dogs[0];if(d){d.x=AGX;d.z=AGZ[a.i];d.hop=.5}const [x,z]=[AGX,AGZ[a.i]];heartFx(x,.8,z,1);say(null,AGLINE[a.i][0]);if(a.i>=4)agDone();else a.i++;return true}return false});
on('tick',()=>{const a=S&&S.agr;if(a&&a.on&&time-a.t0>45){S.agr=null;toast('TIME. LOUIE GOT DISTRACTED BY A LEAF. TRY AGAIN.')}});
on('overlay',()=>{const a=S&&S.agr;if(!a||!a.on||P.scene!=='out')return;const t=Math.max(0,time-a.t0);r('rgba(24,16,32,.85)',W/2-50,6,100,14);text('RUN '+t.toFixed(1)+'S  '+(a.i+1)+'/5',W/2-44,9,1,t>19?'#ff8080':t>13?'#f8d060':'#78e0c8',null)});
/* ---- gallery tab ---- */
PTABS.push('GALLERY');
on('phoneUpdate',m=>{if(PTABS[m.tab]!=='GALLERY')return false;return scrollTab(m)});
on('phoneDraw',(m,x,y,w,h,top,bot)=>{if(PTABS[m.tab]!=='GALLERY')return false;const TH=phoneTheme();S.stats.galleryOpen=1;
 const pc=S.postcards||[],A=S.agi||{},C=S.cg||{},R2=S.rt||{},SE=S.sec||{},G=S.garden||{},ach=typeof ACH!=='undefined'?ACH.length:0,done=Object.keys(S.ach||{}).length;
 const rows=[['h','THE GALLERY'],['s','THINGS THE STREET REMEMBERS'],['h','POSTCARDS ('+pc.length+')'],...(pc.length?pc.flatMap(p=>wrapRows('t',p.n+' (DAY '+p.d+')',w)):[['s','NONE YET. TRY A ROAD TRIP.']]),
  ['h','RIBBONS'],['t','AGILITY: '+((A.gold||0)+(A.silver||0)+(A.bronze||0)+(A.part||0))+' (GOLD '+(A.gold||0)+')'],['t','BEST COURSE TIME: '+(A.best?A.best+'S':'NONE')],
  ['h','WILL AND ERIN SCENES'],...POVS.map(s=>['t',((S.metaSeen||{})[s.k]?'[x] ':'[ ] ')+s.title+((S.povBy||{})[s.k]?' ('+S.povBy[s.k]+')':'')]),
  ['h','THE STREET'],['t','COMMUNITY GARDEN: '+(C.total||0)+' HARVESTED'+(C.party>=2?' (PARTY HELD)':'')],['t',"RANGER'S TRAIL: "+(R2.st>=5?'OPEN. '+(R2.hikes||0)+' HIKES':R2.st>=1?'IN PROGRESS':'NOT STARTED')],["t","LOUIE'S NIGHTS: "+(SE.n||0)+' / 5'+(SE.n>=5?' (MUSEUM FOUND)':'')],['t','FLOWERS HARVESTED: '+(G.total||0)],
  ['h','ACHIEVEMENTS'],['t',done+' / '+ach],['bar','',ach?clamp(done/ach,0,1):0]];drawRows(rows,m,x,w,top,bot,TH);return true});
/* ---- more achievements ---- */
ACH.push(['ARCHIVIST','Open the gallery',()=>!!S.stats.galleryOpen,5],['AGILE','Run the agility course',()=>(S.stats.agiRuns||0)>=1,10],['GOOD BOY. GOLD BOY.','Win a gold ribbon',()=>(S.stats.agiGold||0)>=1,30],['COURSE RECORD','Run it in under 11 seconds',()=>S.agi&&S.agi.best&&S.agi.best<11,40],['TEN LAPS','Run the course 10 times',()=>(S.stats.agiRuns||0)>=10,25],
 ['FIRST HARVEST DAY','Harvest 5 from the community garden',()=>(S.stats.cgHarv||0)>=5,10],['SPROUT UNION RELUCTANT','Put 6 sprouts to work in total',()=>(S.stats.cgPut||0)>=6,20],['PEOPLE PERSON','Reach 5 hearts with 4 neighbors',()=>['MARCUS','SAV','DEREK','RANGER','MAMA','RUBY'].filter(k=>(S.hearts[k]||0)>=5).length>=4,30],['SIX WEEKS','Reach day 42',()=>S.day>=42,30],['THE HUNDREDTH','Reach day 100',()=>S.day>=100,60],['PRETTY RICH','Hold ₪500',()=>S.shek>=500,15],['A BIT MUCH','Hold ₪2000',()=>S.shek>=2000,30]);
/* ---- beauty pass ---- */
const PL=[[-24,'#f85888'],[-13,'#f8c020'],[-2,'#9068d8'],[9,'#f06050'],[20,'#58b8f0'],[31,'#f8f8f8']];
on('drawOut',near=>{if(!S)return;const nf=typeof nightF==='function'?nightF(hour()):0;
 for(const [x,c] of PL){if(!near(x,0))continue;for(const z of[-4.35,4.35]){c3Box(x-.4,0,z-.18,x+.4,.35,z+.18,'#8a5a38','#b88858');c3Box(x-.36,.35,z-.14,x+.36,.4,z+.14,'#3a2410');for(let i=0;i<5;i++){const sw=Math.sin(time*1.4+i+x)*.03;c3Box(x-.3+i*.15+sw-.05,.4,z-.06,x-.3+i*.15+sw+.05,.58+(i%2)*.08,z+.06,i%2?c:'#f8f8e8','#ffffff')}}}
 if(near(2,0)){for(let i=0;i<7;i++)c3Box(.2+i*.55,.012,-3.3,.62+i*.55,.016,3.3,'#f4f4f4');}
 /* bunting around the plaza */
 if(near(-2,6)){const pts=[[-8,3.3],[3,3.3],[14,3.3]];for(let k=0;k<pts.length-1;k++){const [a,b]=[pts[k],pts[k+1]];for(let i=1;i<10;i++){const u=i/10,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,y=2.5-Math.sin(u*Math.PI)*.35-.1,sw=Math.sin(time*2+i+k)*.04;c3Box(x-.12,y-.22+sw,z-.01,x+.12,y,z+.01,['#e83030','#f8c020','#3a78c8','#58b848','#f85888'][(i+k)%5])}}}
 /* low hedges along the north sidewalk gaps */
 for(const x0 of[-17,-9,-1,9,24]){if(!near(x0,-5))continue;for(let i=0;i<6;i++){c3Box(x0+i*.55-.3,0,-5.1,x0+i*.55+.3,.45+(i%2)*.05,-4.8,'#2c7a30','#58b048')}}
 /* birds on the lamps */
 if(nf<.3)for(const [x,z] of LAMPS){if(!near(x,z))continue;const w=Math.sin(time*.9+x)>.6?1:0;c3Push();c3T(x,3.0,z);c3Box(-.07,0,-.05,.07,.1,.07,'#4a6a98','#78a0d8');c3Box(-.03,.1,.03,.03,.16,.09,'#4a6a98');if(w)c3Box(-.14,.03,-.03,.14,.05,.03,'#4a6a98');c3Pop()}
 /* butterflies by day */
 if(nf<.2&&P&&P.scene==='out')for(let i=0;i<4;i++){const a=time*.4+i*1.7,x=P.x+Math.cos(a)*4+Math.sin(time*.9+i)*1.2,z=P.z+Math.sin(a*1.1)*4,y=.9+Math.sin(time*2+i)*.4,f=Math.abs(Math.sin(time*14+i)),c=['#f8a8e8','#f8d060','#a8c8ff','#f8f8f8'][i];c3Box(x-.02,y,z-.01,x+.02,y+.1,z+.01,'#282028');c3Box(x-.12*f-.02,y,z-.02,x-.02,y+.1,z+.02,c);c3Box(x+.02,y,z-.02,x+.12*f+.02,y+.1,z+.02,c)}
 /* house windows glow at night */
 if(nf>.25)for(const hx of[-34,-22,2,16]){if(!near(hx,-5))continue;c3Glow(hx-2.1,1.7,-5.5,1,'#ffd890',.28*nf);c3Glow(hx+2.1,1.7,-5.5,1,'#ffd890',.28*nf)}
 /* puddles in the rain */
 if(typeof rainNow==='function'&&rainNow()&&P&&P.scene==='out')for(let i=0;i<5;i++){const x=Math.round(P.x/3)*3+((i*7)%9)-4,z=((i*5)%7)-3.5;c3Box(x-.7,.02,z-.4,x+.7,.03,z+.4,'#6a8aa8','#a8c8e0',.5)}});
Object.assign(NEWS_T,{agiRuns:["AGILITY COURSE OPENS TO THE PUBLIC","A hoop, a jump and a tunnel have appeared on the south lawn. One dog has been seen using all three. He was timed. He was displeased with the time."],agiGold:["LOCAL DOG WINS GOLD","Ribbon-winner declined an interview, citing 'a nap.' His owners are proud and insufferable."],galleryOpen:["THE STREET KEEPS A SCRAPBOOK","Residents may now review the postcards, scenes and ribbons that make up the neighborhood's story."]});
/* ---- feel: toasts cap at 4 (oldest fall off faster), cutscene cameras never sit on top of the subject ---- */
const toast0=toast;toast=function(s){toast0(s);while(toasts.length>4)toasts.shift();for(let i=0;i<toasts.length-3;i++)if(toasts[i].t>1.2)toasts[i].t=1.2};
const mkCut0=mkCut;mkCut=function(shots,done){for(const s of shots){if(!s||typeof s.cam!=='function'||(s.sc&&s.sc!=='out'))continue;if(s._cm)continue;s._cm=1;const c0=s.cam;s.cam=t=>{const c=c0(t);if(!c||c.length<6)return c;const dx=c[0]-c[3],dz=c[2]-c[5],d=Math.hypot(dx,dz);if(d>.05&&d<2.7){const k=2.7/d;return[c[3]+dx*k,Math.max(c[1],1.1),c[5]+dz*k,c[3],c[4],c[5],c[6]]}return c}}return mkCut0(shots,done)};
