/* THE SEEP: co-op parity check. Standing rule: anything one player can do or see, every player can.
   Run after any change:  cd seep && python3 build.py && node tests/coop_parity.js
   Needs Playwright with Chromium. Fakes a second controller as pad 0; player one is the keyboard. Prints PASS/FAIL per check. */
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);
await p.evaluate(()=>{const mk=()=>({connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))});window.__pads=[mk()];
 window.tap=async i=>{__pads[0].buttons[i].pressed=true;await new Promise(r=>setTimeout(r,120));__pads[0].buttons[i].pressed=false;await new Promise(r=>setTimeout(r,120))};
 SEATS=[{dev:'kb',prof:0},{dev:'pad0',prof:1}];SCR=null;newRun('will');setF('movie');G.flags.won_bed=1;G.flags.t_bed=1;recruit('marcus');G.party=['will','erin','louie','marcus'];syncParty();MODE='explore';enterArea('hearth',0,104,true)});
for(let i=0;i<300;i++){const m=await p.evaluate(()=>{G.pend=[];if(CB){CB=null;MODE='explore'}if(MODE==='dialog'&&DLG){if(DLG.q)DLG.sel=0;DLG.ch=999}return MODE});if(m==='explore'){await p.waitForTimeout(300);if(await p.evaluate(()=>MODE)==='explore')break}await p.keyboard.press('Enter');await p.waitForTimeout(90)}
let fails=0;const ok=(n,c,d)=>{console.log((c?'PASS ':'FAIL ')+n+(c?'':'  '+(d||'')));if(!c)fails++};
const ev=(f,a)=>p.evaluate(f,a);
/* 1. split screen: both views get the whole HUD */
await ev(()=>{const b=seatBody(1);b.x+=260;pushOut(b,b.r)});await p.waitForTimeout(1200);
ok('screen splits when apart',await ev(()=>splitOn()));
ok('each player owns members',await ev(()=>[0,1].every(s=>PA.some((a,i)=>ownerOf(i)===s))));
/* 2. a player two finds a place alone */
const found=await ev(()=>{const b=seatBody(1),rg=regionAt(b.x,b.z),P=POI[rg],o=O[rg];if(!P)return 'no places in '+rg;const i=P.findIndex((q,k)=>!poiHas(rg,k));b.x=P[i][1]+o[0]+6;b.z=P[i][2]+o[1];return rg+':'+i});
await p.waitForTimeout(700);ok('player two finds places',await ev(k=>!!(G.poi&&G.poi[k]),found),found);
/* 3. personal menus */
await ev(()=>{const b=seatBody(1);b.x+=200;pushOut(b,b.r)});await p.waitForTimeout(500);
await ev(()=>tap(9));await p.waitForTimeout(400);
const p1a=await ev(()=>seatBody(0).x);await p.keyboard.down('KeyD');await p.waitForTimeout(600);await p.keyboard.up('KeyD');
ok('player two menu is personal',await ev(()=>MODE==='explore'&&!!PANE[1]));
ok('player one walks while it is open',(await ev(()=>seatBody(0).x))!==p1a);
await ev(()=>tap(1));await p.waitForTimeout(300);ok('player two closes it',await ev(()=>!PANE[1]));
/* 4. a talk by player two; player one listens in */
await ev(()=>{const n=NPCS.find(n=>n.talk&&n.name);const b=seatBody(1);b.x=n.x+12;b.z=n.z+12;pushOut(b,b.r)});await p.waitForTimeout(600);
await ev(()=>tap(0));await p.waitForTimeout(800);ok('player two can start a talk',await ev(()=>MODE==='dialog'&&COOPTALK===1));
await p.keyboard.press('r');await p.waitForTimeout(300);ok('player one can listen in',await ev(()=>LISTEN[0]===true));
await p.keyboard.press('r');
for(let k=0;k<60;k++){if(await ev(()=>MODE)==='explore')break;await ev(()=>{if(DLG){if(DLG.q)DLG.sel=0;DLG.ch=999}});await ev(()=>tap(0))}
ok('the talk ends',await ev(()=>MODE==='explore'));
/* 4b. player two uses a thing in the world (a sign, a box, a clock) */
const th=await ev(()=>{const b=seatBody(1);const t=(AREA.things||[]).find(t=>(!t.if||t.if())&&t.go);if(!t)return null;b.x=t.x+(t.r||10)*.6;b.z=t.z+(t.r||10)*.6;return t.name});
await p.waitForTimeout(500);await ev(()=>tap(0));await p.waitForTimeout(700);ok('player two can use things ('+th+')',await ev(()=>MODE==='dialog'||!!TOAST),'mode '+await ev(()=>MODE));
for(let k=0;k<60;k++){if(await ev(()=>MODE)==='explore')break;await ev(()=>{if(DLG){if(DLG.q)DLG.sel=0;DLG.ch=999}});await ev(()=>tap(0))}
/* 5. a door asks the other player */
const ex=await ev(()=>{const x=(AREA.exits||[]).find(e=>!e.if||e.if());if(!x)return null;const b=seatBody(1);b.x=x.x+300;b.z=x.z;pushOut(b,b.r);return {x:x.x,z:x.z}});
if(ex){await ev(e=>{const a=seatBody(0);a.x=e.x;a.z=e.z},ex);await p.waitForTimeout(500);ok('door asks player two',await ev(()=>!!GATHER&&GATHER.far.includes(1)));
 await ev(()=>tap(0));await p.waitForTimeout(800);ok('player two says yes and everyone goes',await ev(()=>AREA.id!=='world'))}else ok('found a door',false);
/* 5b. ping and catch up */
await ev(()=>{CB=null;MODE='explore';enterArea('hearth',0,104,true);G.pend=[];DLG=null;MODE='explore'});await p.waitForTimeout(600);
for(let k=0;k<40;k++){if(await ev(()=>MODE)==='explore')break;await ev(()=>{if(DLG){if(DLG.q)DLG.sel=0;DLG.ch=999}});await ev(()=>tap(0))}
await ev(()=>tap(3));await p.waitForTimeout(300);ok('player two can ping',await ev(()=>PINGS.some(q=>q.s===1)));
await p.keyboard.press('r');await p.waitForTimeout(300);ok('player one can ping',await ev(()=>PINGS.some(q=>q.s===0)));
await ev(()=>{const b=seatBody(1);b.x+=320;pushOut(b,b.r)});await p.waitForTimeout(800);
const far=await ev(()=>Math.hypot(seatBody(0).x-seatBody(1).x,seatBody(0).z-seatBody(1).z));
await ev(()=>{__pads[0].buttons[2].pressed=true});await p.waitForTimeout(1300);await ev(()=>{__pads[0].buttons[2].pressed=false});await p.waitForTimeout(300);
const near=await ev(()=>Math.hypot(seatBody(0).x-seatBody(1).x,seatBody(0).z-seatBody(1).z));
ok('player two holds X to catch up ('+(far|0)+' -> '+(near|0)+')',near<60&&far>150);
await ev(()=>{const b=seatBody(0);b.x-=320;pushOut(b,b.r)});await p.waitForTimeout(500);
await p.keyboard.down('KeyF');await p.waitForTimeout(1300);await p.keyboard.up('KeyF');await p.waitForTimeout(300);
ok('player one holds X to catch up',await ev(()=>Math.hypot(seatBody(0).x-seatBody(1).x,seatBody(0).z-seatBody(1).z)<60));
/* 6. a fight: both players get turns */
await ev(()=>{CB=null;MODE='explore';enterArea('hearth',0,104,true);G.pend=[];DLG=null;MODE='explore';startFight('wild_n1')});await p.waitForTimeout(1200);

ok('fight hands members to both players',await ev(()=>CB&&[0,1].every(s=>CB.units.some(u=>u.hero&&seatFor(u.slot)===s))));
/* 7. apart, at the same time: two talks, a fight that takes only who is near, going in alone */
const W=t=>p.waitForTimeout(t);
const clear=async()=>{for(let k=0;k<120;k++){const m=await ev(()=>{if(CB&&CB.phase!=='won'&&CB.phase!=='lost'){CB.q=[];endFight('won')}return MODE+'|'+!!DLG+'|'+SOLO.some(S=>S&&S.mode==='dialog')});if(m==='explore|false|false')break;
 await ev(()=>{if(DLG){if(DLG.q)DLG.sel=0;DLG.ch=999}for(const S of SOLO)if(S&&S.dlg){if(S.dlg.q)S.dlg.sel=0;S.dlg.ch=999}});await p.keyboard.press('Enter');await ev(()=>tap(0))}
 for(let k=0;k<20&&await ev(()=>SOLO.some(Boolean));k++){await ev(()=>{for(let s=0;s<SOLO.length;s++)if(SOLO[s]&&SOLO[s].mode==='explore')__solo.fold(s,'pos')});await W(100)}};
await clear();await ev(()=>{CB=null;MODE='explore';enterArea('hearth',0,104,true);G.pend=[];DLG=null;MODE='explore'});await W(600);await clear();
await ev(()=>{const ns=NPCS.filter(n=>n.talk&&n.name),a=ns[0],c=ns.find(n=>dist(n,a)>140)||ns[1],p1=seatBody(0),p2=seatBody(1);p1.x=a.x+12;p1.z=a.z+12;p2.x=c.x+12;p2.z=c.z+12;pushOut(p1,p1.r);pushOut(p2,p2.r)});
await W(700);await p.keyboard.press('Space');await W(600);await ev(()=>tap(0));await W(700);
ok('two talks at once (player one and player two)',await ev(()=>MODE==='dialog'&&COOPTALK===0&&!!SOLO[1]&&SOLO[1].mode==='dialog'));
await clear();await W(400);
await ev(()=>{const b=seatBody(1);b.x=seatBody(0).x+420;pushOut(b,b.r)});await W(500);
await ev(()=>{CTRL=0;startFight('wild_n1')});await W(1200);
ok('a fight leaves a far player two exploring',await ev(()=>!!CB&&!!SOLO[1]&&!CB.units.some(u=>u.hero&&SOLO[1].ids.includes(u.hero))));
await ev(()=>{const u=CB.units.find(u=>u.team===1),S=SOLO[1];S.pos[S.ids[0]]={x:u.x+60,z:u.z+40,f:0}});await W(500);await ev(()=>tap(0));await W(700);
ok('player two walks over and joins the fight',await ev(()=>!!CB&&!SOLO[1]&&CB.units.some(u=>u.hero&&seatFor(u.slot)===1)));
await clear();await W(400);
await ev(()=>{const b=seatBody(0);b.x=seatBody(1).x+420;pushOut(b,b.r)});await W(500);
await ev(()=>{CTRL=1;startFight('wild_n1')});await W(1200);
ok('a fight leaves a far player one exploring',await ev(()=>!!CB&&!!SOLO[0]));
await ev(()=>{const u=CB.units.find(u=>u.team===1),S=SOLO[0];S.pos[S.ids[0]]={x:u.x+60,z:u.z+40,f:0}});await W(500);await p.keyboard.press('Space');await W(700);
ok('player one walks over and joins the fight',await ev(()=>!!CB&&!SOLO[0]&&CB.units.some(u=>u.hero&&seatFor(u.slot)===0)));
await clear();await W(400);
const dx=await ev(()=>{const x=(AREA.exits||[]).find(e=>e.to==='home'&&(!e.if||e.if()));if(!x)return null;const b=seatBody(1);b.x=x.x+300;b.z=x.z;pushOut(b,b.r);return {x:x.x,z:x.z}});
if(dx){await ev(e=>{const a=seatBody(1);a.x=e.x;a.z=e.z;const b=seatBody(0);b.x=e.x+300;b.z=e.z;pushOut(b,b.r)},dx);await W(500);await ev(()=>tap(1));await W(800);
 ok('player two can go in alone',await ev(()=>!!SOLO[1]&&SOLO[1].area.id==='home'&&AREA.id==='world'));
 await ev(e=>{const a=seatBody(0);a.x=e.x;a.z=e.z},dx);await W(1200);await clear();await W(400);
 ok('player one follows in and they are together',await ev(()=>AREA.id==='home'&&!SOLO.some(Boolean)))}else ok('found the door home',false);
/* 8. auto teammates: each player keeps the one they lead; the rest play themselves */
await clear();await ev(()=>{CB=null;MODE='explore';enterArea('hearth',0,104,true);G.pend=[];DLG=null;MODE='explore';OPT.auto=1;OPT.bspd=2});await W(500);
const led=await ev(()=>[0,1].map(s=>seatBody(s).hero));
ok('auto leaves each player their own lead ('+led.join(', ')+')',await ev(()=>[0,1].every(s=>!isAutoHero(seatBody(s)))&&PA.some(a=>!a.st||true)));
ok('auto plays the other members',await ev(()=>PA.filter(a=>![0,1].some(s=>seatBody(s)===a)).every(a=>isAutoHero(a))));
await ev(()=>{OPT.auto=2;startFight('wild_n1')});let fin='';for(let k=0;k<200;k++){await W(300);fin=await ev(()=>CB?CB.phase:'none');if(fin==='won'||fin==='lost')break}
ok('EVERYONE plays a whole fight with no input ('+fin+')',fin==='won'||fin==='lost');
await ev(()=>{OPT.auto=0;OPT.bspd=0});await clear();
/* 9. saving while apart: continuing puts the player who was off alone back where they were */
await clear();await ev(()=>{CB=null;MODE='explore';enterArea('hearth',0,104,true);G.pend=[];DLG=null;MODE='explore'});await W(500);
const sx=await ev(()=>{const x=(AREA.exits||[]).find(e=>e.to==='home'&&(!e.if||e.if()));if(!x)return null;const a=seatBody(0);a.x=x.x+300;a.z=x.z;pushOut(a,a.r);return{x:x.x,z:x.z}});
if(sx){await ev(e=>{const b=seatBody(1);b.x=e.x;b.z=e.z},sx);await W(500);await ev(()=>tap(1));await W(800);
 const ok1=await ev(()=>SOLO.some(S=>S&&S.area!==AREA));
 await ev(()=>{saveRun();const sv=profLoad()[SEATS[0].prof].save;window.__sv=sv;for(let s=0;s<SOLO.length;s++)SOLO[s]=undefined;G=JSON.parse(JSON.stringify(sv));MODE='explore';enterArea(G.area,G.px,G.pz)});await W(1200);
 ok('saving while apart puts whoever was apart back there on continue',ok1&&await ev(()=>{const a=__sv.apart&&__sv.apart[0];if(!a)return false;const S=SOLO[a.s];return !!S&&(S.area.id===a.id||S.garea===a.id)&&S.area!==AREA}),await ev(()=>JSON.stringify({apart:__sv.apart,solo:SOLO.map(S=>S&&S.area.id),area:AREA.id})));
 ok('a save made together has no one apart',await ev(()=>{for(let s=0;s<SOLO.length;s++)if(SOLO[s])__solo.fold(s,'pos');saveRun();return !profLoad()[SEATS[0].prof].save.apart}))}
else ok('found the door home for the save check',false);
ok('no script errors',!errs.length,errs.join(' | ').slice(0,300));
console.log(fails?fails+' FAILED':'ALL CO-OP CHECKS PASS');await b.close();process.exit(fails?1:0)})();
