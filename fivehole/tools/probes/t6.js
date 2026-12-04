const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
const MOCK=()=>{const tab=Math.random().toString(36).slice(2,9);
 const mk=name=>{const bc=new BroadcastChannel('room:'+name),peers={},fns=[];let mine={};
  const fire=()=>{const L=[{peer:tab,sameTab:true,isMe:true,presence:mine}];for(const k in peers)L.push({peer:k,sameTab:false,presence:peers[k]});fns.forEach(f=>{try{f({peers:L})}catch(e){console.error('onPeers',e.message,e.stack)}})};
  bc.onmessage=e=>{const m=e.data;if(m.t==='hello'){bc.postMessage({t:'p',id:tab,p:mine})}else if(m.t==='p'){peers[m.id]=m.p;fire()}else if(m.t==='bye'){delete peers[m.id];fire()}};
  setTimeout(()=>bc.postMessage({t:'hello'}),0);
  return{presence(patch){for(const k in patch){if(patch[k]===null)delete mine[k];else mine[k]=patch[k]}const s=JSON.stringify(mine);if(s.length>4096)console.error('PRESENCE TOO BIG '+s.length);window.__maxP=Math.max(window.__maxP||0,s.length);bc.postMessage({t:'p',id:tab,p:JSON.parse(s)});fire()},
   onPeers(f){fns.push(f);fire()},async join(n){return mk(name+'/'+n)},leave(){bc.postMessage({t:'bye',id:tab});bc.close()}}};
 const root=mk('lobby');window.claude={use:async n=>n==='room'?root:null}};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width:844,height:390}});await ctx.addInitScript(MOCK);const errs=[];
const mkp=async(n,id)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+' PE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));p.on('console',m=>{if(m.type()==='error')errs.push(n+' CE '+m.text())});
 await p.goto(GAME+'');await p.waitForTimeout(500);await p.evaluate(id=>{__fh.pick(id);__fh.hub()},id);return p};
const A=await mkp('A','will'),B=await mkp('B','zeke');
const st=async(p,l)=>console.log(l,await p.evaluate(()=>JSON.stringify(Object.assign(__fh.state(),{peers:__fh.NET.peers.map(p=>p.n+'/'+p.w),err:__fh.NET.err,me:__fh.NET.me,net:__fh.GM&&__fh.GM.net,you:__fh.GM&&__fh.GM.you,lag:__fh.NET.lag}))));
// background tabs throttle rAF: drive both with step loops
const pump=async(ms)=>{const t=Date.now();while(Date.now()-t<ms){for(const p of[A,B]){await p.bringToFront();await p.waitForTimeout(120)}}};
await pump(1500);await st(A,'A');await st(B,'B');
await A.bringToFront();await A.screenshot({path:'n_hubA.png'});
await A.evaluate(()=>netInvite(__fh.NET.peers[0],'vs'));await pump(1500);await st(B,'B invite');
await B.bringToFront();await B.screenshot({path:'n_inv.png'});await B.keyboard.press('KeyK');await pump(2500);await st(A,'A go');await st(B,'B go');
await pump(6000);await st(A,'A live');await st(B,'B live');
await B.bringToFront();await B.keyboard.down('KeyA');await B.waitForTimeout(100);
const pos=async()=>[await A.evaluate(()=>{const p=__fh.GM.P[3];return[Math.round(p.x),Math.round(p.z)]}),await B.evaluate(()=>{const p=__fh.GM.P[__fh.GM.you];return[__fh.GM.you,Math.round(p.x),Math.round(p.z)]})];
console.log('before',JSON.stringify(await pos()));await pump(2500);await B.keyboard.up('KeyA');console.log('after',JSON.stringify(await pos()));
await B.bringToFront();await B.waitForTimeout(300);await B.screenshot({path:'n_gameB.png'});await A.bringToFront();await A.waitForTimeout(300);await A.screenshot({path:'n_gameA.png'});
console.log('maxP',await A.evaluate(()=>window.__maxP),await B.evaluate(()=>window.__maxP));
// make it end: host autos everything with fast stepping
await A.evaluate(()=>{__fh.auto();const G=__fh.GM;G.score=[4,0]});
for(let i=0;i<60;i++){await pump(1500);const s=await A.evaluate(()=>__fh.SCR);const s2=await B.evaluate(()=>__fh.SCR);if(s==='results'&&s2==='results')break}
await st(A,'A end');await st(B,'B end');
console.log(await B.evaluate(()=>JSON.stringify(__fh.MENUS[0]&&__fh.MENUS[0].rows.filter(r=>!r.sep).map(r=>r.t+' '+(r.r||'')))));
console.log(errs.slice(0,10).join('\n'));await b.close()})();
