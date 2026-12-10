// v0.43 feel: phone (Android-style vibrate stub) and iPhone (no vibrate: the switch), real events: a check on you, one you land, boards, post, goals, FEEL off
const {chromium,devices}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html'),OUT=P.resolve(__dirname,'out');
(async()=>{const b=await chromium.launch();const errs=[];const ALL={};
for(const dev of['Pixel 7 landscape','iPhone 13 landscape']){const ctx=await b.newContext({...devices[dev]});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 if(!dev.startsWith('Pixel'))await p.addInitScript(()=>{Object.defineProperty(Navigator.prototype,'vibrate',{value:undefined,configurable:true})});
 if(dev.startsWith('Pixel'))await p.addInitScript(()=>{window.__vib=[];navigator.vibrate=v=>{__vib.push(v);return true}});
 await p.goto(GAME);await p.waitForTimeout(900);
 await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
 for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.waitForTimeout(250);
 await p.evaluate(()=>{window.__k=[];window.__sw=0;const f0=feel;feel=function(k,s){__k.push(k);return f0(k,s)};const c0=HTMLElement.prototype.click;HTMLElement.prototype.click=function(){if(this.tagName==='LABEL')__sw++;return c0.call(this)}});
 const R={};const sl=ms=>p.waitForTimeout(ms);
 // a check on you, then one you land: a real check state, run the game
 const checkScene=me=>p.evaluate(me=>{const G=GM,y=G.P[G.you],o=G.P.find(q=>q.team!==y.team&&!q.goalie);for(const q of G.P)if(q!==y&&q!==o&&!q.goalie){q.x=-200;q.z=q.i*10}
  y.x=0;y.z=0;y.vx=y.vz=0;y.st='skate';o.st='skate';G.puck.own=me?o:y;FEELT=0;
  const a=me?y:o,v=me?o:y;a.x=v.x-6;a.z=0;a.yaw=1.5708;a.vx=60;a.vz=0;v.vx=0;a.st='check';a.t=0;a.hitDone=false;a.cdC=1;a.stam=100;a.attr.chk=99},me);
 await checkScene(false);await sl(500);R.onMe=await p.evaluate(()=>__k.slice());
 await p.evaluate(()=>{__k.length=0});await checkScene(true);await sl(500);R.iHit=await p.evaluate(()=>__k.slice());
 R.boards=await p.evaluate(()=>{__k.length=0;FEELT=0;boardsHit(GM.P[GM.you],140);return __k.slice()});
 R.goals=await p.evaluate(()=>{__k.length=0;FEELT=0;goal(0);FEELT=0;GM.phase='live';goal(1);GM.phase='live';return __k.slice()});
 await p.evaluate(()=>{FEELT=0;feel('hitme',1)});await sl(30);await p.screenshot({path:OUT+'/fe1_'+(dev[0])+'.png'});
 R.flash=await p.evaluate(()=>document.getElementById('feel').style.boxShadow.slice(0,40));
 R.off=await p.evaluate(()=>{S.set.feel=0;__k.length=0;const n=(window.__vib||[]).length,s=__sw;FEELT=0;feel('hitme',1);const r={vibAfter:(window.__vib||[]).length-n,swAfter:__sw-s};S.set.feel=1;return r});
 R.buzz=await p.evaluate(()=>({vibrate:(window.__vib||[]).length,switchFlips:__sw}));
 ALL[dev]=R;await ctx.close()}
console.log(JSON.stringify(ALL,null,1));console.log(errs.join('\n')||'no errors');await b.close()})();
