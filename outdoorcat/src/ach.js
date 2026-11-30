/* =====================================================================
   OUTDOOR CAT — BADGES
   Little things you have done, on a badge wall at the back of the
   scrapbook (SELECT on the pause screen or in the yard). A chime and a
   banner when you earn one; they stay earned, through new cats too.
   ===================================================================== */
'use strict';
const NBV=id=>(SV.nb&&SV.nb[id])||{};
const BADGES=[
 ['gate','OUT THE GATE','Go out on a trip.',()=>SV.stats.trips>=1,'#a8f080'],
 ['perch','UP ON TOP','Jump up on a car, a fence or a dumpster.',()=>!!SV.perched,'#a8f080'],
 ['yowl','MROOOWWWRRR','Yowl ten times.',()=>(SV.stats.yowls||0)>=10,'#ffb060'],
 ['good','GOOD CAT','Reach 50 reputation.',()=>(SV.rep||0)>=50,'#a8f080'],
 ['wanted','MOST WANTED','Get to five paws of heat.',()=>(SV.stats.heat||0)>=5,'#ff5a4a'],
 ['everyone','KNOWS EVERYONE','Meet every neighbor.',()=>Object.keys(NBS).every(id=>NBV(id).met),'#f8c060'],
 ['bff','BEST FRIENDS','Five hearts with anyone.',()=>Object.keys(NBS).some(id=>(NBV(id).rel||0)>=5),'#f070a8'],
 ['shelf','THE WHOLE SHELF','Find all fifteen treasures.',()=>typeof TREASURES!=='undefined'&&TREASURES.every(t=>SV.treasure&&SV.treasure[t.id]),'#ffd94d'],
 ['south','PAST THE HIGHWAY','Go down south, past the highway.',()=>!!SV.stats.south,'#d8b880'],
 ['bridge','THE OVERPASS','Cross the highway on the overpass.',()=>!!SV.underTold,'#a8c8e8'],
 ['recess','TEACHER\'S PET','Get petted by three kids at recess.',()=>(NBV('POINTS').q||0)>=2,'#ff9a3a'],
 ['kick','MIDFIELDER','Bat the kickball at recess.',()=>(SV.stats.kicks||0)>=1,'#e84a3a'],
 ['shard','THE SECOND SHARD','Bring Old Thornback\'s sun shard home.',()=>(NBV('THORNBACK').q||0)>=3,'#ffe27a'],
 ['storm','WEATHERED IT','Get home from a storm night.',()=>(SV.stats.storms||0)>=1,'#a8c8ff'],
 ['heist','PARTNER IN CRIME','Pull a job with the raccoon crew.',()=>(SV.stats.heists||0)>=1,'#c8c8d8'],
 ['river','LAZY RIVER','Ride a floatie round Marcus Waterworks.',()=>(SV.stats.rides||0)>=1,'#58c8f8'],
 ['bro','BRO.','Open Marcus\'s valve.',()=>(SV.stats.sabotage||0)>=1,'#f8c060'],
 ['party','POOL PARTY','Go to the pool party.',()=>!!(SV.ww&&SV.ww.party),'#58c8f8'],
 ['cheese','SAY CHEESE','Take a photo for the scrapbook.',()=>Object.keys(SV.album||{}).length>=1,'#40a0ff'],
 ['page','A FULL PAGE','Eight photos in the scrapbook.',()=>Object.keys(SV.album||{}).length>=8,'#40a0ff'],
 ['moment','RIGHT PLACE, RIGHT TIME','Photograph three moments.',()=>Object.keys(SV.album||{}).filter(k=>k[0]==='m').length>=3,'#40a0ff'],
 ['site','SITE INSPECTOR','Climb the scaffolding at the build site.',()=>!!SV.stats.scaffold,'#ffd94d'],
 ['lunch','FREE LUNCH','Raid a lunchbox at the build site.',()=>(SV.stats.lunch||0)>=1,'#3a6ac0'],
 ['skid','NOT TODAY, SKID STEER','Have the skid steer go right past you.',()=>!!SV.stats.skidDodge,'#f8c020']];
function achTick(){if(!SV)return;const B=SV.badges||(SV.badges={});let got=null;
 if(RUN&&RUN.M&&typeof MAPEXT!=='undefined'&&C.y>MAPEXT.y0*MU+200&&!RUN.inside)SV.stats.south=1;
 for(const[id,n,,f,c]of BADGES){if(B[id])continue;let ok=false;try{ok=!!f()}catch(e){}if(ok){B[id]=(SV.stats.trips||0)+1;got=[n,c]}}
 if(got){say('BADGE: '+got[0],3,got[1]);[784,988,1175].forEach((f,i)=>setTimeout(()=>snd(f,.12,0,'triangle',.035),i*90));svSave()}}
let achT=0;
/* a storm survived counts when you get home */
(()=>{const ex=extractNow;extractNow=function(){if(RUN&&RUN.today==='storm')SV.stats.storms=(SV.stats.storms||0)+1;return ex.apply(this,arguments)}})();
(()=>{const gu=gameUpdate;gameUpdate=function(dt){gu(dt);achT-=dt;if(achT<=0&&(state==='raid'||state==='home'||state==='win')){achT=1;achTick()}}})();
/* the wall: the last page of the scrapbook */
function hudBadges(){const B=SV.badges||{},n=BADGES.filter(b=>B[b[0]]).length;ctext('BADGES '+n+'/'+BADGES.length,40,1,'#8d94a8');
 const cols=6,cw=Math.min(84,(VW-40)/cols),x0=(VW-cw*cols)/2;BADGES.forEach(([id,nm,d,,c],i)=>{const x=x0+(i%cols)*cw+cw/2,y=66+((i/cols)|0)*50,on=!!B[id];
  hx.fillStyle=on?c:'#2a2634';hx.beginPath();hx.arc(x,y,13,0,6.283);hx.fill();hx.lineWidth=2;hx.strokeStyle=on?'#ffffff':'#3a3644';hx.stroke();
  text(on?nm.replace(/[^A-Z]/g,'').slice(0,2):'?',x,y-5,1,on?'#1a1020':'#5a5664',null,'center');
  const w=nm.length>13?nm.slice(0,12)+'.':nm;text(on?w:'???',x,y+16,1,on?'#e8e4f5':'#5a5664',null,'center')});
 ctext('FILL THE WALL: SURVIVE A STORM, PULL A JOB, RIDE THE RIVER, CLIMB THE SCAFFOLDING...',VH-34,1,'#5a5664')}
