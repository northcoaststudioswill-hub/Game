/* The wild places, the back yards, the six kinds of find, the finds book and the den.  usage: node test/wilds.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false}});
 /* the places */
 const w=await ev(()=>{const W=CITY.wilds,M=CITY;const clear=W.every(P=>!(M.H||[]).some(h=>h.x<P.x+40&&h.x+h.w>P.x-40&&h.y<P.y+40&&h.y+h.h>P.y-40)&&M.cell(P.x,P.y)===0);
  const kinds=new Set(M.cont.filter(c=>W.some(P=>Math.hypot(c.x-P.x,c.y-P.y)<P.R+30)).map(c=>c.kind));const reach=W.every(P=>M.cont.some(c=>Math.hypot(c.x-P.x,c.y-P.y)<P.R+30&&!mapBlocked(M,c.x,c.y,4)));
  return{n:W.length,ids:W.map(P=>P.id).join(' '),clear,kinds:kinds.size,reach,far:Math.min(...W.map(P=>Math.hypot(P.x-M.home.x,P.y-M.home.y)))|0}});
 ok(w.n===12,'twelve wild places in the open ground ('+w.ids+')');
 ok(w.clear&&w.far>=600,'each sits on open grass, clear of the houses, away from home (nearest '+w.far+')');
 ok(w.kinds>=18&&w.reach,'with their own things to search ('+w.kinds+' kinds), none of them stuck inside a wall');
 const f=await ev(()=>{__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(30);const P=CITY.wilds.find(p=>p.id==='orchard');const map0=(()=>{return areaName(CITY,P.x,P.y)})();
  const said=[];const sy=say;say=function(m){said.push(m);return sy.apply(this,arguments)};put(P.x,P.y+P.R*.4);__oc.step(1/60,4);say=sy;const got=!!(SV.wild&&SV.wild.orchard),msg=said.join(' | ');const xp=SV.xp;return{got,msg,map0}});
 ok(f.got&&/FOUND A WILD PLACE: THE OLD ORCHARD/.test(f.msg)&&f.map0==='THE OLD ORCHARD','walk in and it is found, named on screen and kept for good');
 const c=await ev(()=>{const P=CITY.wilds.find(p=>p.id==='colony');C.hp=10;put(P.x,P.y+20);__oc.step(1/60,4);const a=C.hp;C.hp=10;put(P.x+2,P.y+22);__oc.step(1/60,4);return{a,b:C.hp,max:catStats().hp}});
 ok(c.a===c.max&&c.b===10,'the Cat Colony lets you rest once a trip: full health ('+c.a+'/'+c.max+'), and not twice');
 await ev(()=>{const P=CITY.wilds.find(p=>p.id==='colony');put(P.x,P.y+P.R*.5)});await pg.waitForTimeout(400);await pg.screenshot({path:path.join(__dirname,'shots','wilds-colony.png')});
 const s=await ev(()=>{const c=CITY.cont.find(c=>c.kind==='hollow');put(c.x,c.y+8);RUN.pack.length=0;KB.KeyZ=true;__oc.step(1/60,200);KB.KeyZ=false;__oc.step(1/60,60);
  const drops=RUN.drops.filter(d=>Math.hypot(d.x-c.x,d.y-c.y)<40).map(d=>d.it).concat(RUN.pack);return{looted:!!RUN.looted[c.id],drops}});
 ok(s.looted&&s.drops.length>=1,'search the hollow in the oak ('+s.drops.join(', ')+')');
 /* back yards */
 const y=await ev(()=>{const K=['grill','clothes','veg','wood','kpool','toys','tramp','coop'],L=CITY.cont.filter(c=>K.includes(c.kind));const by={};for(const c of L)by[c.kind]=(by[c.kind]||0)+1;
  const near=L.filter(c=>Math.hypot(c.x-CITY.home.x,c.y-CITY.home.y)<1500).length;return{n:L.length,by,near,open:L.every(c=>!mapBlocked(CITY,c.x,c.y,3)||['coop','wood'].includes(c.kind))}});
 ok(y.n>=300&&Object.keys(y.by).length===8,'back yards: '+y.n+' things to search behind the houses ('+Object.entries(y.by).map(e=>e.join(' ')).join(', ')+')');
 ok(y.near>=10,'and plenty of them close to home ('+y.near+' within a short run)');
 /* six kinds, research */
 const k=await ev(()=>{const L=Object.keys(ITEMS).filter(id=>!ITEMS[id].q&&!ITEMS[id].tr&&!ITEMS[id].lf);const by={};for(const id of L){const c=ITEMS[id].k;by[c]=(by[c]||0)+1}
  const bad=L.filter(id=>!['food','soft','build','toy','shiny','curio'].includes(ITEMS[id].k));const where=L.filter(id=>/Somewhere out there/.test(fWhere(id)));return{n:L.length,by,bad,where}});
 ok(k.bad.length===0&&k.n>=70,'every find is one of six kinds ('+k.n+' finds: '+Object.entries(k.by).map(e=>e.join(' ')).join(', ')+')');
 ok(k.where.length<=3,'and the finds book knows where nearly all of them turn up ('+(k.where.join(', ')||'all')+')');
 const r=await ev(()=>{RUN.pack.length=0;RUN.pack.push('geode','apple');const xp0=SV.xp,l0=SV.lvl;extractNow();const st=state;__oc.step(1/60,40);return{geo:!!SV.stats.found.geode,msg:banMsg,st}});
 ok(r.geo,'bring a new thing home and it is researched in the finds book');
 await ev(()=>{__oc.OCF.home();state='stash';stashPage=3;fSel=0});await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,'shots','wilds-finds.png')});
 const p=await ev(()=>{const r={};for(const s of[0,1,2,3]){stashPage=s;__oc.step(1/60,1)}tap('ArrowRight');r.wrap=stashPage;tap('ArrowRight');r.next=stashPage;
  const c0=COLLARS.length;for(const id of Object.keys(ITEMS))if(ITEMS[id].k==='toy'&&!ITEMS[id].q)SV.stats.found[id]=1;fResearch({});r.col=COLLARS.length-c0;r.name=COLLARS[COLLARS.length-1][0];state='home';return r});
 ok(p.wrap===0&&p.next===1,'four pages of the stash now: STASH, NOTES, TREASURES, FINDS');
 ok(p.col===1&&p.name==='CONFETTI','research every toy and you get the CONFETTI collar');
 /* the den */
 const d=await ev(()=>{__oc.OCF.home();Object.assign(SV.stash,{apple:20,feather:6,wool:3,fluff:4,twigs:5,cardboard:4,nails:8});SV.skills={};
  const C=__oc.C;C.x=DENPT.x;C.y=DENPT.y+22;__oc.step(1/60,3);const pr=PROMPT&&PROMPT.k;tap('KeyZ');const st=state==='denin'?(state='den','den'):state;
  const hp0=catStats().hp,pk0=catStats().pack;denSel=0;tap('KeyZ');const hp1=catStats().hp;
  denSel=1;const f0=SV.stash.feather;tap('KeyZ');tap('KeyZ');const nest=denLv('nest'),feath=SV.stash.feather;
  denSel=2;tap('KeyZ');tap('KeyZ');const pk1=catStats().pack,bench=denLv('bench');tap('KeyX');return{pr,st,hp0,hp1,apple:SV.stash.apple,nest,feath,f0,pk0,pk1,bench,back:state}});
 ok(d.pr==='den'&&d.st==='den','THE DEN: a cardboard fort in the corner of the yard');
 ok(d.hp1===d.hp0+8&&d.apple===15,'build the PANTRY from food: +8 health ('+d.hp0+' to '+d.hp1+', 5 apples used)');
 ok(d.nest===1&&d.feath>=5,'the NEST takes soft things, but leaves the feathers a skill still needs ('+d.f0+' to '+d.feath+')');
 ok(d.bench===2&&d.pk1===d.pk0+2&&d.back==='home','the WORKBENCH: carry more ('+d.pk0+' to '+d.pk1+')');
 await ev(()=>{state='den'});await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,'shots','wilds-den.png')});
 const n=await ev(()=>{state='home';SV.den.nest=2;TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(30);const P=CITY.wilds.find(p=>p.id==='meadow');put(P.x,P.y);C.hp=20;KB.KeyV=true;__oc.step(1/60,300);KB.KeyV=false;__oc.step(1/60,1);return C.hp});
 ok(n>24,'the NEST: sneak and hold still and you nap, and heal (20 to '+Math.round(n)+')');
 const cu=await ev(()=>{__oc.OCF.home();SV.den.curio=2;__oc.OCF.go();__oc.step(1/60,5);const n=RUN.digs.filter(d=>d.found).length;window.__cdbg=[RUN.today,!!RUN.inside,RUN.curioTodo,RUN.digs.length,state,denLv('curio')].join(',');return n});
 const cdbg=await ev(()=>window.__cdbg);ok(cu>=4,'the CURIO CABINET marks buried things when you head out ('+cu+(cu<4?' '+cdbg:'')+')');
 const sh=await ev(()=>{__oc.OCF.home();SV.den.shiny=0;const a=mktValue('watch');SV.den.shiny=3;const b=mktValue('watch');return[a,b]});
 ok(sh[1]>sh[0],'the SHINY SHELF: the Crow pays more ('+sh.join(' to ')+')');
 /* the map */
 const m=await ev(()=>{state='pause';mapOpen();__oc.step(1/60,2);return mapLegend().some(e=>e[0]==='wild'&&/WILD PLACES: \d+\/12/.test(e[1]))});
 ok(m,'the town map: a ? on every wild place not found yet, and a count in the legend');
 await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,'shots','wilds-map.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
