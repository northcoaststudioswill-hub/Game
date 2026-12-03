/* What a cat can do: jumping up, fences, the yowl, the mouth, and the sounds.  usage: node test/abilities.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();
  window.go=()=>{state='home';TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();RUN.npcs=[];const C=__oc.C;C.hp=60;C.inv=0;C.down=false;heatStart()};
  window.press=(k,n)=>{__oc.KEYS[k]=true;__oc.step(1/60,n||1);__oc.KEYS[k]=false;__oc.step(1/60,1)};
  window.face=(x,y)=>{const C=__oc.C,dx=x-C.x,dy=y-C.y,l=Math.hypot(dx,dy)||1;C.ax=dx/l;C.ay=dy/l}});
 /* jump up on a parked car: the loose dog cannot reach */
 const car=await ev(()=>{go();const C=__oc.C,r=CITY.cars.find(r=>!mapBlocked(CITY,r.x+r.w+12,r.y+r.h/2,6));C.x=r.x+r.w+9;C.y=r.y+r.h/2;face(r.x,r.y+r.h/2);press('ShiftLeft');__oc.step(1/60,20);const up=C.up&&C.up.perch,z=Math.round(C.z);
  const dog=__oc.OCF.foe('dog',C.x+50,C.y,{al:true,aw:1,mad:99});const hp=C.hp;__oc.step(1/60,60*5);const bit=hp-C.hp;press('ShiftLeft');__oc.step(1/60,10);return{up,z,bit,down:!C.up}});
 ok(car.up==='car'&&car.z>=14&&car.bit===0&&car.down,'POUNCE next to a parked car: up on the roof ('+car.z+' high), the dog could not reach, POUNCE again to jump down');
 /* over a fence: jump up, off the far side */
 const fe=await ev(()=>{go();const C=__oc.C;const f=CITY.fences.find(f=>Math.abs(f.x1-f.x0)>60&&f.y0===f.y1&&!mapBlocked(CITY,(f.x0+f.x1)/2,f.y0-14,6)&&!mapBlocked(CITY,(f.x0+f.x1)/2,f.y0+14,6));const mx=(f.x0+f.x1)/2;
  C.x=mx;C.y=f.y0-9;face(mx,f.y0);press('ShiftLeft');__oc.step(1/60,20);const up=C.up&&C.up.perch;__oc.KEYS.KeyS=true;press('ShiftLeft');__oc.KEYS.KeyS=false;__oc.step(1/60,30);return{up,side:Math.sign(C.y-f.y0)}});
 ok(fe.up==='fence'&&fe.side===1,'up on a fence, and down the other side into the next yard');
 /* squeeze under a fence while sneaking */
 const sq=await ev(()=>{go();const C=__oc.C;const f=CITY.fences.find(f=>Math.abs(f.x1-f.x0)>60&&f.y0===f.y1&&!mapBlocked(CITY,(f.x0+f.x1)/2,f.y0-14,6)&&!mapBlocked(CITY,(f.x0+f.x1)/2,f.y0+14,6));const mx=(f.x0+f.x1)/2;
  C.x=mx;C.y=f.y0-12;__oc.KEYS.KeyS=true;__oc.step(1/60,60);const walked=Math.sign(C.y-f.y0);C.x=mx;C.y=f.y0-12;__oc.KEYS.KeyV=true;__oc.step(1/60,90);__oc.KEYS.KeyV=false;__oc.KEYS.KeyS=false;return{walked,snuck:Math.sign(C.y-f.y0)}});
 ok(sq.walked===1&&sq.snuck===1,'walking into a fence: you hop over it; sneaking: you squeeze under it, quietly');
 /* yowl */
 const yw=await ev(()=>{go();const C=__oc.C;const e=__oc.OCF.foe('alleycat',C.x+60,C.y,{mad:99,al:true,aw:1});const s=__oc.OCF.foe('squirrel',C.x-50,C.y);__oc.KEYS.KeyX=true;__oc.step(1/60,50);__oc.KEYS.KeyX=false;const fled=e.flee>0&&s.flee>0,cd=Math.round(C.yowlCd);__oc.KEYS.KeyX=true;__oc.step(1/60,50);__oc.KEYS.KeyX=false;return{fled,cd,cd2:Math.round(C.yowlCd)}});
 ok(yw.fled&&yw.cd>=19&&yw.cd2<yw.cd,'hold B: YOWL. The angry alley cat and the squirrel both run; then a 20 second wait');
 /* the mouth */
 const mo=await ev(()=>{go();const C=__oc.C;dropItem('fish',C.x+20,C.y,false);RUN.drops[RUN.drops.length-1].t=9;__oc.KEYS.KeyD=true;__oc.step(1/60,20);__oc.KEYS.KeyD=false;const got=C.mouth,pack=RUN.pack.length;
  const x0=C.x;__oc.KEYS.KeyD=true;__oc.step(1/60,60);__oc.KEYS.KeyD=false;const slow=C.x-x0;const c2=C.charges;press('ShiftLeft');const pounced=C.charges<c2;
  C.inv=0;hurtCat(6);const dropped=!C.mouth&&RUN.drops.some(d=>d.it==='fish');return{got,pack,slow:Math.round(slow),pounced,dropped}});
 ok(mo.got==='fish'&&mo.pack===0,'A WHOLE FISH goes in your mouth, not the collar');
 ok(mo.slow<80&&!mo.pounced&&mo.dropped,'carrying it: slow ('+mo.slow+' in a second), no pouncing, and a hit makes you drop it');
 const mh=await ev(()=>{go();const C=__oc.C;C.mouth='chicken';RUN.pack=['cap'];const v0=SV.stash.chicken||0;extractNow();return{stash:(SV.stash.chicken||0)-v0,val:RUN.result.val}});
 ok(mh.stash===1&&mh.val>=95,'home with a rotisserie chicken in your mouth: banked, worth '+mh.val);
 /* sounds play without errors */
 const so=await ev(()=>{go();const C=__oc.C;let n=0;const s0=snd,n0=noise;window.snd=snd;snd=(...a)=>{n++;return s0(...a)};noise=(...a)=>{n++;return n0(...a)};__oc.KEYS.KeyD=true;__oc.step(1/60,60);__oc.KEYS.KeyD=false;C.held=1;__oc.step(1/60,30);snd=s0;noise=n0;return{n}});
 ok(so.n>=4,'footsteps and a purr while held: '+so.n+' sounds in 1.5s');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
