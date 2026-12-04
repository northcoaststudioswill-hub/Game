// profiles, WHO IS PLAYING, glyph prompts
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
// an old save with machine-wide records must become profile 1
await p.addInitScript(()=>{if(!localStorage.getItem('lanternbay-v1'))localStorage.setItem('lanternbay-v1',JSON.stringify({sfx:0,music:0,voice:0,games:7,gcCrowns:1,st:{bibi:[5,3]}}))});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(900);
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||160)};
const shot=n=>p.screenshot({path:'/tmp/claude-0/-home-user/330b1217-c652-5b97-a9ab-9dcde2136e79/scratchpad/who_'+n+'.png'});
const ev=f=>p.evaluate(f);const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)process.exitCode=1};
await shot('title');
ok(await ev(()=>__lb.SET.pf.length===1&&__lb.SET.pf[0].games===7&&__lb.SET.gcCrowns===1),'old save migrated into PLAYER 1');
await key('KeyK',300);ok(await ev(()=>__lb.G.scr==='who'&&__lb.G.who.m.kb1.side===0&&__lb.G.who.m.kb1.pi===0),'title A opens WHO IS PLAYING, keys seated as P1 on PLAYER 1');
await key('Numpad5',300);ok(await ev(()=>__lb.G.who.m.kb2&&__lb.G.who.m.kb2.side===1&&__lb.G.who.m.kb2.pi===-1),'numpad joins as P2, guest (profile 1 is taken)');
await shot('join');
// P2 makes a profile: down to NEW, A, letters, START
await key('ArrowDown');ok(await ev(()=>__lb.G.who.m.kb2.pi===__lb.SET.pf.length),'P2 cycles to NEW PROFILE (skips the taken one)');
await key('Numpad5');await key('ArrowDown');await key('Numpad5');await key('ArrowUp');await key('Numpad5');await shot('edit');await key('NumpadEnter',300);
ok(await ev(()=>__lb.SET.pf.length===2&&__lb.SET.pf[1].n==='BA'&&__lb.G.who.m.kb2.pi===1),'name entry made profile BA');
await key('Numpad5');await key('KeyK',900);
ok(await ev(()=>__lb.G.scr==='menu'&&__lb.G.seat[0].dev.id==='kb1'&&__lb.G.seat[1].pf.n==='BA'),'both ready goes to the menu with seats set');await shot('menu');
// versus: P2 already seated, no join prompt
await key('KeyK',400);ok(await ev(()=>__lb.G.scr==='select'&&__lb.G.p[1].dev&&__lb.G.p[1].dev.id==='kb2'),'versus starts with player 2 already holding the numpad');await shot('select');
await key('KeyK',300);await key('Numpad5',500);await key('KeyK',900);await key('KeyK',1200);await key('KeyK',1200);
await ev(()=>{__lb.FT.pt=9});await p.waitForTimeout(600);await shot('hud');
const ids=await ev(()=>__lb.FT.f.map(f=>f.ch.id));
await ev(()=>{const F=__lb.FT;F.f[0].wins=1;F.f[1].hp=1;F.f[0].x=-10;F.f[1].x=10;F.f[0].z=F.f[1].z=0;__lb.SET.replay=0});for(let i=0;i<5;i++)await key('KeyL',200);await p.waitForTimeout(9000);
const st=await ev(()=>({scr:__lb.G.scr,pf:__lb.SET.pf.map(p=>({n:p.n,games:p.games,st:p.st,last:p.last}))}));console.log(JSON.stringify(st));
ok(st.pf[0].games===8&&st.pf[1].games===1&&st.pf[0].st[ids[0]]&&st.pf[1].st[ids[1]]&&st.pf[1].st[ids[1]][0]===1,'the match went on both profiles, each with their own fighter');
ok(st.pf[0].last===ids[0]&&st.pf[1].last===ids[1],'each profile remembers its last fighter');
// saved copy has no top-level duplicates and survives a reload
const saved=await ev(()=>JSON.parse(localStorage.getItem('lanternbay-v1')));ok(saved.pf.length===2&&saved.games===undefined&&saved.st===undefined,'save file keeps records inside profiles only');
await p.reload();await p.waitForTimeout(900);await key('KeyK',300);ok(await ev(()=>__lb.G.who.m.kb1.pi===0&&__lb.SET.pf[1].n==='BA'),'profiles survive a reload');
// guest keeps nothing; delete a profile
await key('KeyS');ok(await ev(()=>__lb.G.who.m.kb1.pi===1),'P1 can cycle to BA when nobody else holds it');
await p.keyboard.down('KeyI');await p.waitForTimeout(1600);await p.keyboard.up('KeyI');ok(await ev(()=>__lb.SET.pf.length===1&&__lb.G.who.m.kb1.pi===-1),'hold Y deletes the profile and drops to GUEST');
await key('KeyK',900);ok(await ev(()=>__lb.G.scr==='menu'&&!__lb.G.seat[0].pf&&__lb.SET.games===undefined),'guest in seat 1: no records loaded');
await key('KeyL',300);ok(await ev(()=>__lb.G.scr==='who'),'B on the menu returns to WHO IS PLAYING');await key('KeyW');await key('KeyK',900);
ok(await ev(()=>__lb.SET.games===8&&__lb.SET.gcCrowns===1),'back on PLAYER 1: records and the Vexa unlock are back');
// how to play: Xbox first, keyboard pages; options prompt toggle
await ev(()=>{__lb.G.sel=MENU.findIndex(m=>m[2]==='how')});await key('KeyK',300);await shot('how0');await key('KeyD',300);await shot('how1');await key('KeyL');
await ev(()=>{__lb.go('opt')});await p.waitForTimeout(200);await shot('opt');
ok(await ev(()=>__lb.SET.prompts===0),'Xbox prompts are the default');
await ev(()=>{__lb.fight('bibi','glenn','sunkeep',{mode:'train',skip:1})});await p.waitForTimeout(400);await key('Enter',300);await key('KeyS');await key('KeyK',300);await shot('list');
console.log(errs.length?'ERRORS '+errs.join('\n'):'no page errors');if(errs.length)process.exitCode=1;await b.close()})();
