/* OPTIONS > KEYBOARD KEYS and the colour-blind HUD: node test/keys.js [outdir] */
const {chromium}=require('playwright');const path=require('path');
const out=process.argv[2]||'/tmp/lb-keys';require('fs').mkdirSync(out,{recursive:true});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);await p.evaluate(()=>{localStorage.clear();delete __lb.SET.keys});
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(80);await p.keyboard.up(k);await p.waitForTimeout(w||220)};
await p.evaluate(()=>{__lb.go('opt');__lb.G.sel=OPTS.findIndex(o=>o[1]==='keys')});await key('KeyK',300);
ok(await p.evaluate(()=>__lb.G.scr==='keys'),'OPTIONS > KEYBOARD KEYS opens');
/* rebind THROW (rb) to Q */
await p.evaluate(()=>{__lb.G.sel=KROWS.findIndex(r=>r[0]==='rb')});await key('KeyK',300);ok(await p.evaluate(()=>__lb.G.listen==='rb'),'choosing a row waits for a key');
await p.screenshot({path:out+'/listen.png'});await key('KeyQ',300);
ok(await p.evaluate(()=>__lb.SET.keys&&__lb.SET.keys.rb==='KeyQ'&&BL.kb1.rb==='Q'),'pressing Q binds THROW to Q, and the prompts say Q');
/* the new key works in a fight; the old one does not */
const t=await p.evaluate(()=>new Promise(res=>{__lb.KEYS.KeyQ=true;setTimeout(()=>{const a=__lb.DEV.kb1.cur.rb;__lb.KEYS.KeyQ=false;__lb.KEYS.KeyO=true;setTimeout(()=>{const o=__lb.DEV.kb1.cur.rb;__lb.KEYS.KeyO=false;res([a,o])},100)},100)}));
ok(t[0]===true&&t[1]===false,'Q now throws and O does not');
/* a key already used swaps: give GUARD (a) the J key, which was HORIZONTAL */
await p.evaluate(()=>{__lb.G.sel=KROWS.findIndex(r=>r[0]==='a')});await key('KeyK',300);await key('KeyJ',300);
const sw=await p.evaluate(()=>({a:__lb.SET.keys.a,x:__lb.SET.keys.x}));ok(sw.a==='KeyJ'&&sw.x==='KeyK','a key already in use swaps ('+JSON.stringify(sw)+')');
await p.screenshot({path:out+'/keys.png'});
/* saved */
await p.reload();await p.waitForTimeout(1200);ok(await p.evaluate(()=>__lb.SET.keys&&__lb.SET.keys.rb==='KeyQ'&&BL.kb1.rb==='Q'),'the keys survive a reload');
await p.evaluate(()=>{__lb.go('how');__lb.G.howP=1});await p.waitForTimeout(300);await p.screenshot({path:out+'/how_kb.png'});
/* put them back */
await p.evaluate(()=>{__lb.go('keys');__lb.G.sel=KROWS.length});await key('KeyJ',300);ok(await p.evaluate(()=>!__lb.SET.keys&&BL.kb1.rb==='O'),'PUT THEM ALL BACK restores the defaults');
/* escape cancels */
await p.evaluate(()=>{__lb.G.sel=0});await key('KeyK',300);await key('Escape',300);ok(await p.evaluate(()=>!__lb.G.listen&&!__lb.SET.keys),'Esc cancels without binding');
/* colour-blind HUD */
await p.evaluate(()=>{__lb.go('opt')});await p.waitForTimeout(200);ok(await p.evaluate(()=>OPTS.some(o=>o[1]==='cb')),'COLOUR-BLIND HUD is in Options');
await p.evaluate(()=>{window.__hold=1;const L=__lb;L.SET.cb=1;L.fight('marcus','louie','ribcage',{mode:'cage',skip:1});const[a,o]=L.FT.f;a.ctl=o.ctl={type:'dummy',mode:0};o.ld=[30,12,20,0];o.lost=8;o.hp=o.max*.3;L.step(1/60,4);window.__hold=0});await p.waitForTimeout(400);await p.screenshot({path:out+'/cb_hud.png'});
await p.evaluate(()=>{__lb.SET.cb=0;window.__hold=1});
ok(!errs.length,'no page errors'+(errs.length?'\n'+errs.slice(0,3).join('\n'):''));
await b.close();process.exit(fails?1:0)})();
