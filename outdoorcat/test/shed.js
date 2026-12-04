/* Grandpa Joe's shed (the hook), Sprout, the garden, tinkering, the radio, the journal and the trunk; gifts for Will and Erin.  usage: node test/shed.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:1100,height:620}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'),{timeout:180000});await pg.waitForFunction(()=>window.__oc,null,{timeout:180000});
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.introSeen=1;SV.stats.trips=0;__oc.OCF.home();
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||2)};window.at=(x,y)=>{C.x=x;C.y=y;__oc.step(1/60,2)};
  window.bank=it=>{RUN.pack.push(it);extractNow()}});
 /* the hook */
 const h=await ev(()=>{const a=SH().quest;SV.stats.trips=1;homeEnter(true);return{a,q:SH().quest}});
 await new Promise(r=>setTimeout(r,1300));
 const h2=await ev(()=>{const read=!!SHREAD&&SHREAD.pages[0][0];SHREAD=null;at(SHEDPT.door.x,SHEDPT.door.y);return{read,locked:PROMPT&&PROMPT.n}});
 ok(!h.a&&h.q===1&&h2.read==='WILL','coming home from the first trip, Will tells you about the shed');
 ok(/PADLOCKED/.test(h2.locked||''),'the shed is padlocked ('+h2.locked+')');
 const k=await ev(()=>{SHREAD=null;tap('KeyZ',3);const still=state;__oc.OCF.go();const d=RUN.drops.find(q=>q.it==='q_shedkey');const P=nbPlaces(CITY).playE;const g=RUN.shedGoal;
  bank('q_shedkey');return{still,drop:!!d,near:d&&Math.hypot(d.x-P[0],d.y-P[1])<5,goal:g&&g.n,key:SH().key}});
 ok(k.still==='home','pressing A at the locked shed does not open it');
 ok(k.drop&&k.near&&k.goal==="GRANDPA'S KEY",'out on a trip, the key is by the playground bench with an arrow to it');
 ok(k.key===1,'bringing the key home unlocks the shed');
 /* inside */
 const i=await ev(()=>{homeEnter(true);SHREAD=null;at(SHEDPT.door.x,SHEDPT.door.y);tap('KeyZ',3);const s=state;const n0=Object.values(SV.stash).reduce((a,b)=>a+b,0);
  at(SHD.piles[0].x,SHD.piles[0].y+12);tap('KeyZ',3);SHREAD=null;const n1=Object.values(SV.stash).reduce((a,b)=>a+b,0);at(SHD.piles[0].x,SHD.piles[0].y+12);const again=PROMPT&&PROMPT.k;return{s,open:SH().open,got:n1-n0,pages:SH().pages,again}});
 ok(i.s==='shedin'&&i.open===1,'with the key, A goes into the shed');
 ok(i.got>=2&&i.pages===1&&i.again!=='pile','a junk pile gives finds and a journal page, once');
 /* Sprout: sit, feed, play, a day at a time */
 const s=await ev(()=>{const S=SH();S.trust=0;Object.assign(SV.stash,{apple:5,toymouse:4,catnip:3});at(KIN.x-30,KIN.y+30);C.sneak=true;KB.KeyV=true;__oc.step(1/60,60*8);KB.KeyV=false;const sat=S.trust;
  at(SHD.bowl.x,SHD.bowl.y);tap('KeyZ',3);const fed=S.trust;at(SHD.bowl.x,SHD.bowl.y);const feedAgain=PROMPT&&PROMPT.k==='feed';
  SV.stats.trips++;kDay();at(KIN.x-30,KIN.y+30);KB.KeyV=true;__oc.step(1/60,60*5);KB.KeyV=false;at(SHD.bowl.x,SHD.bowl.y);tap('KeyZ',3);const st1=kStage();__oc.step(1/60,120);at(KIN.x,KIN.y);const play=PROMPT&&PROMPT.k;tap('KeyZ',3);return{sat,fed,feedAgain,st1,play,t:S.trust}});
 ok(s.sat>=9.9&&s.sat<=10.1,'sitting quietly near Sprout builds trust, ten a day at most ('+s.sat.toFixed(1)+')');
 ok(s.fed>s.sat&&!s.feedAgain,'food in his dish helps, once a day');
 ok(s.st1>=1&&s.play==='play'&&s.t>s.fed,'a few days on he peeks out, and you can play with him ('+Math.round(s.t)+' trust)');
 /* fixing things up */
 const f=await ev(()=>{const S=SH();Object.assign(SV.stash,{nails:0,plank:0,rope:0});at(SHD.bench.x+16,SHD.bench.y);const before=PROMPT&&PROMPT.n;tap('KeyZ',3);const notYet=!S.fix.bench;Object.assign(SV.stash,{nails:3,plank:2,rope:1});tap('KeyZ',3);
  const fixed=S.fix.bench&&stashN('nails')===0;Object.assign(SV.stash,{cap:5});const caps=stashN('cap');tap('KeyZ',3);const tk=state;const L=tinkRows();tinkSel=L.findIndex(R=>R.k==='shiny'&&R.r===0);const unc=()=>Object.keys(SV.stash).filter(id=>ITEMS[id]&&ITEMS[id].k==='shiny'&&ITEMS[id].r===1).reduce((a,id)=>a+SV.stash[id],0);const u0=unc();
  __oc.step(1/60,20);tap('KeyZ',3);const r={before,notYet,fixed,tk,spent:caps-stashN('cap'),got:unc()-u0};tap('KeyX',3);r.back=state;return r});
 ok(/NAILS 0\/3/.test(f.before)&&f.notYet,'a broken thing says exactly what it needs, and will not fix without it ('+f.before+')');
 ok(f.fixed,'with the finds, the workbench is fixed (and they are spent)');
 ok(f.tk==='tinker'&&f.spent>=1&&f.got===1&&f.back==='shedin','tinker: three common shiny finds make one uncommon ('+f.spent+' caps used)');
 const rd=await ev(()=>{const S=SH();S.fix.radio=1;TODAY='quiet';at(SHD.radio.x,SHD.radio.y+18);const t0=TODAY;tap('KeyZ',3);const t1=TODAY;tap('KeyZ',3);return{t0,t1,t2:TODAY}});
 ok(rd.t1!==rd.t0&&rd.t2===rd.t1,'the radio retunes what kind of day it is, once a day ('+rd.t0+' to '+rd.t1+')');
 /* the garden */
 const g=await ev(()=>{const S=SH();S.fix.pots=1;tap('KeyZ',1);state='home';SV.stash.catnip=2;SV.stash.apple=0;SV.stash.berries=0;SV.stash.carrot=0;at(PLOTS[0][0],PLOTS[0][1]+10);const p0=PROMPT&&PROMPT.n;tap('KeyZ',3);const planted=S.plots[0]&&S.plots[0].it;
  at(PLOTS[0][0],PLOTS[0][1]+10);tap('KeyZ',3);const early=stashN('catnip');SV.stats.trips+=3;at(PLOTS[0][0],PLOTS[0][1]+10);const ready=PROMPT&&PROMPT.n;tap('KeyZ',3);const after=stashN('catnip');const nip=!!(SV.buff&&SV.buff.nip);
  __oc.OCF.go();const t=RUN.nipT,sp=catStats().spd;RUN.nipT=0;const sp0=catStats().spd;return{p0,planted,early,ready,after,nip,t,fast:sp>sp0}});
 ok(/PLANT CATNIP/.test(g.p0)&&g.planted==='catnip','a planter in the yard: plant what you have');
 ok(/PICK THE CATNIP/.test(g.ready)&&g.after===g.early+3,'it grows over trips, then you pick it ('+g.early+' to '+g.after+')');
 ok(g.nip&&g.t===90&&g.fast,'catnip gives a rush: faster for the first 90 seconds of the next trip');
 /* the journal, out along Captain's route */
 const j=await ev(()=>{const S=SH();S.piles={0:1,1:1,2:1};S.pages=3;S.read=2;raidStart();const before=!!RUN.drops.find(d=>d.it==='q_page');S.read=3;raidStart();const d=RUN.drops.find(q=>q.it==='q_page'),P=nbPlaces(CITY).creek;
  bank('q_page');const p4=S.pages;raidStart();const none=!RUN.drops.find(q=>q.it==='q_page');S.read=4;raidStart();const d5=RUN.drops.find(q=>q.it==='q_page'),P5=nbPlaces(CITY).culvert;
  return{before,at:d&&Math.hypot(d.x-P[0],d.y-P[1])<5,p4,none,at5:d5&&Math.hypot(d5.x-P5[0],d5.y-P5[1])<5}});
 ok(!j.before&&j.at,'page 4 waits at the creek, once page 3 (which says so) has been read');
 ok(j.p4===4&&j.none&&j.at5,'each page leads to the next: read page 4 and page 5 is at the culvert');
 const t=await ev(()=>{const S=SH();S.pages=6;S.read=6;homeEnter(true);SHREAD=null;at(SHEDPT.door.x,SHEDPT.door.y);tap('KeyZ',3);SHREAD=null;const xp=SV.xp,lv=SV.lvl;at(SHD.trunk.x+4,SHD.trunk.y-14);const p=PROMPT&&PROMPT.n;tap('KeyZ',3);
  return{p,trunk:S.trunk,col:COLLARS.some(c=>c[0]==='CAPTAIN'),read:!!SHREAD,xp:SV.xp!==xp||SV.lvl!==lv}});
 ok(/OPEN GRANDPA'S TRUNK/.test(t.p)&&t.trunk&&t.col&&t.read&&t.xp,'all six pages open the trunk: Captain\'s collar, the photo, XP');
 /* Sprout out on trips */
 const o=await ev(()=>{SHREAD=null;state='home';const S=SH();S.trust=100;S.stay=0;const p0=(RUN=null,catStats().pack);__oc.OCF.go();const K=RUN.kit;const p1=catStats().pack;C.x+=200;__oc.step(1/60,60*4);const near=K&&Math.hypot(K.x-C.x,K.y-C.y)<60;
  K.t=0;__oc.step(1/60,5);const mark=!!K.mark;S.stay=1;homeEnter(true);__oc.OCF.go();const stay=!RUN.kit;S.stay=0;return{kit:!!K,p0,p1,near,mark,stay}});
 ok(o.kit&&o.p1===o.p0+1,'a BUDDY comes on trips and carries one thing ('+o.p0+' to '+o.p1+')');
 ok(o.near,'he keeps up with you');
 ok(o.mark,'now and then he sniffs out a bin you have not searched');
 ok(o.stay,'at the gate you can leave him home');
 /* Will and Erin */
 const w=await ev(()=>{homeEnter(true);state='house';SV.fam=null;Object.assign(SV.stash,{cap:4,feather:3,mouse:1});at(40,120);const p=PROMPT&&PROMPT.n;tap('KeyZ',3);const w1=FAM().will;tap('KeyZ',3);const w2=FAM().will;
  SV.fam.erin=6;SV.stats.trips++;state='house';at(HPT.bowl.x,HPT.bowl.y);tap('KeyZ',3);const fed=SV.buff&&SV.buff.fed;SV.fam.will=15;SV.fam.erin=15;FAM().de=-1;at(212,122);tap('KeyZ',3);
  return{p,w1,w2,fed,col:COLLARS.some(c=>c[0]==='HOMEBODY')}});
 ok(/BOTTLE CAP/.test(w.p)&&w.w1===3&&w.w2===3,'Will gets a present he loves (a bottle cap): a heart, once a day');
 ok(w.fed===2,'two hearts with Erin: dinner is extra good (+25)');
 ok(w.col,'five hearts each: the HOMEBODY collar');
 await ev(()=>{state='shedin';SH().fix.lamp=1;at(110,100);__oc.step(1/60,20);drawScene(1/60);drawHud()});await pg.screenshot({path:path.join(__dirname,'shots','shed-inside.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 await br.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})();
