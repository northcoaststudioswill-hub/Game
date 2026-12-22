/* v0.72 no press is lost: a quick tap on a pad reaches the game exactly once, whatever the screen's refresh rate, for P1 and for couch players, and during a hit freeze */
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:200}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
await p.addInitScript(()=>{const mk=i=>({connected:true,id:'Xbox '+i,index:i,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),timestamp:0});window.__pads=[mk(0),mk(1)];navigator.getGamepads=()=>window.__pads});
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();COUCH.p1='pad';COUCH.pl[0].dev=1;COUCH.pl[0].team=1;COUCH.pl[0].ch='june';couchGo(0)});
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(100);
/* drive the loop by hand at a chosen refresh rate, no drawing, and count what each player's input code sees */
const r=await p.evaluate(()=>{render=function(){};requestAnimationFrame=()=>0;matchStep=function(dt){if(GM.hs>0){GM.hs-=dt;return}GM.t+=dt;for(const q of GM.P)if(q.human==='local'){if(q.lp)asMe(q,()=>see(1));else see(0)}};
 let n;window.see=w=>{if(IN.pr.a)n[w].a++;if(IN.px&&IN.px.rbPr)n[w].rbPr++;if(IN.px&&IN.px.ltRel)n[w].ltRel++};
 let ts=performance.now()+50;const out={};const fr=hz=>{ts+=1000/hz;frame(ts)};
 for(const hz of[30,60,75,120,144,240]){n=[{a:0,rbPr:0,ltRel:0},{a:0,rbPr:0,ltRel:0}];const T=60;for(let i=0;i<20;i++)fr(hz);n=[{a:0,rbPr:0,ltRel:0},{a:0,rbPr:0,ltRel:0}];
  for(let k=0;k<T;k++){const set=v=>{for(const q of __pads)for(const b of[7,5,6]){q.buttons[b].pressed=v;q.buttons[b].value=v?1:0}};const hold=Math.ceil(hz*.07);set(true);for(let i=0;i<hold+k%3;i++)fr(hz);set(false);for(let i=0;i<hold+(k%2);i++)fr(hz)}out[hz]=n.map(o=>Object.values(o))}
 /* a tap that starts and ends inside a hit freeze is still a tap */
 n=[{a:0,rbPr:0,ltRel:0},{a:0,rbPr:0,ltRel:0}];for(let k=0;k<20;k++){GM.hs=.09;for(const q of __pads){q.buttons[7].pressed=true}fr(60);fr(60);for(const q of __pads)q.buttons[7].pressed=false;for(let i=0;i<12;i++)fr(60)}out.freeze=n.map(o=>o.a);return out});
for(const hz of[30,60,75,120,144,240])chk(hz+' Hz: 60 taps, P1 and P2 [pass, RB down, LT up]',r[hz].every(a=>a.every(v=>v===60)),r[hz]);
chk('20 taps inside a hit freeze',r.freeze.every(v=>v===20),r.freeze);
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
