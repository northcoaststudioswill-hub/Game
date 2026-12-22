/* v0.54 fresh save, the first five minutes: quick key taps (press = down+up inside one frame) must land,
   title -> WHO ARE YOU -> roster pick -> FIRST TIME ON THE ICE -> RUN ONE NOW -> a live game with the skate hint;
   BUILD YOUR OWN -> YOUR NAME box sits inside the panel; typing a name sticks. Desktop and iPhone. */
const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[],bad=[];
const ok=(c,m)=>{if(!c)bad.push(m)};
{const p=await (await b.newContext({viewport:{width:960,height:540}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
 await p.clock.install();await p.goto(GAME);await p.clock.runFor(2500);
 const st=()=>p.evaluate(()=>__fh.SCR+'|'+__fh.MENUS.map(m=>m.title).join('>'));
 await p.keyboard.press('Enter');await p.clock.runFor(700);ok((await st()).startsWith('who|WHO ARE YOU?'),'title->who '+await st());
 await p.keyboard.press('Enter');await p.clock.runFor(700);ok((await st()).includes('THE ROSTER'),'roster '+await st());
 await p.keyboard.press('Enter');await p.clock.runFor(900);ok((await st())==='hub|FIRST TIME ON THE ICE?','first stop '+await st());
 await p.keyboard.press('Enter');await p.clock.runFor(900);ok((await st())==='match|','run one now '+await st());
 for(let i=0;i<30;i++){await p.clock.runFor(400);if(await p.evaluate(()=>__fh.GM.phase==='live'))break}
 await p.clock.runFor(600);await p.screenshot({path:OUT+'/fr1_hint.png'});
 /* the hint wants two seconds of live skating: a whistle or a goal in there doesn't count towards it */
 await p.keyboard.down('KeyW');for(let i=0,lv=0;i<60&&lv<13;i++){if(await p.evaluate(()=>__fh.GM.phase==='live'&&!__fh.GM.fight))lv++;await p.clock.runFor(200)}await p.keyboard.up('KeyW');
 ok(await p.evaluate(()=>(__fh.GM.skated||0)>=1),'skate hint never cleared');await p.context().close()}
{const p=await (await b.newContext({...devices['iPhone 13']})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
 await p.clock.install();await p.goto(GAME);await p.clock.runFor(2500);
 for(const k of ['Enter','ArrowDown','Enter','Enter']){await p.keyboard.press(k);await p.clock.runFor(800)}
 const r=await p.evaluate(()=>{const a=document.getElementById('nameIn').getBoundingClientRect();return{t:a.top,b:a.bottom,menu:__fh.MENUS.map(m=>m.title).join('>')}});
 await p.screenshot({path:OUT+'/fr1_name.png'});ok(r.menu.endsWith('YOUR NAME'),'name menu '+r.menu);
 await p.keyboard.type('Gus');await p.keyboard.press('Enter');await p.clock.runFor(800);
 ok(await p.evaluate(()=>__fh.S.name==='GUS'&&document.getElementById('nameIn').style.display==='none'),'name not kept');
 console.log('name box top/bottom',Math.round(r.t),Math.round(r.b));await p.context().close()}
console.log(errs.length||bad.length?'FAIL '+JSON.stringify({errs,bad}):'no errors');await b.close()})();
