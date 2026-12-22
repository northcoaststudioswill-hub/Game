// kit.js page on a virtual clock, 30 real frames a second of game time, as fast as the machine goes. The bot runs in the page: it presses keys
// (KeyboardEvents, the game's own listeners) and turns the camera (CAM.yaw), nothing else.
const{open}=require('../kit.js');
// no sound: the clock here outruns the audio clock, and thousands of unfinished tones ate 3 GB
{const pw=require('playwright'),l=pw.chromium.launch.bind(pw.chromium);pw.chromium.launch=async o=>{const b=await l(o),n=b.newPage.bind(b);b.newPage=async q=>{const p=await n(q);await p.addInitScript(()=>{delete window.AudioContext;delete window.webkitAudioContext;window.AudioContext=undefined});return p};return b}}
const inpage=()=>{const B=__bww,V=window.__V={t:performance.now(),q:[],n:1e7,raf:[],bot:null,log:[],steps:0};
 performance.now=()=>V.t;
 window.setTimeout=(f,ms=0,...a)=>{const id=++V.n;V.q.push({id,at:V.t+(+ms||0),f,a});return id};window.setInterval=(f,ms=0,...a)=>{const id=++V.n;ms=Math.max(+ms||0,4);V.q.push({id,at:V.t+ms,f,a,rep:ms});return id};
 const ct=window.clearTimeout.bind(window);window.clearTimeout=window.clearInterval=id=>{const i=V.q.findIndex(q=>q.id===id);if(i>=0)V.q.splice(i,1);else ct(id)};
 window.requestAnimationFrame=f=>{V.raf.push(f);return ++V.n};window.cancelAnimationFrame=()=>{};
 const DT=window.__DT||1000/30;/* 30 frames a second, a phone's rate and the harder case */{const c=document.getElementById('map').getContext('2d');for(const k in c)if(typeof c[k]==='function')c[k]=()=>{}}
 V.step=()=>{V.steps++;if(V.bot){try{const r=V.bot.next();if(r.done){V.ret=r.value;V.bot=null;K.up()}}catch(e){V.err=e.stack;V.bot=null}}
  V.t+=DT;for(const q of V.q.filter(q=>q.at<=V.t).sort((a,b)=>a.at-b.at)){if(!V.q.includes(q))continue;if(q.rep)q.at+=q.rep;else V.q.splice(V.q.indexOf(q),1);typeof q.f==='function'&&q.f(...q.a)}
  const r=V.raf;V.raf=[];for(const f of r)f(V.t)};
 V.run=(sec,maxReal=20)=>{/* until the bot is done or sec game seconds */const D0=Date.now(),t1=V.t+sec*1000;while(V.bot&&V.t<t1&&Date.now()-D0<maxReal*1000)V.step();return{done:!V.bot,ret:V.ret,err:V.err,gt:V.t}};
 V.adv=sec=>{const t1=V.t+sec*1000;while(V.t<t1)V.step()};
 const down={},K=window.K={key(c,on){on=!!on;if(!!down[c]===on)return;down[c]=on;dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:c,bubbles:true}))},up(){for(const c in down)K.key(c,0)}};
 const P=B.P,CAM=B.CAM;
 const Lc=()=>{const L=B.BLV.cur;return L?[P.x-L.ox,P.y-L.oy,P.z-L.oz]:[P.x,P.y,P.z]};
 const angD=(a,b)=>{let d=(a-b)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
 K.L=Lc;K.t=()=>V.t/1000;K.J=()=>B.BLV.cur&&B.BLV.cur.JB;K.log=(...a)=>V.log.push(a.map(x=>typeof x==='number'?+x.toFixed(2):typeof x==='object'?JSON.stringify(x):x).join(' '));
 K.at=()=>Lc().map(v=>+v.toFixed(1)).join(',');
 K.aim=(x,z)=>{const[px,,pz]=Lc();CAM.yaw=Math.atan2(x-px,z-pz)+Math.PI;if(CAM.cur)CAM.cur=null};
 K.wait=function*(s){const t=V.t+s*1000;K.key('KeyW',0);while(V.t<t)yield};
 K.tap=function*(c,hold=.06){K.key(c,1);const t=V.t+hold*1000;while(V.t<t)yield;K.key(c,0);yield};
 /* steer toward (x,z): hold W when he is slower than he could still stop from, else let go */
 K.steer=(x,z,acc,slow)=>{const[px,,pz]=Lc(),dx=x-px,dz=z-pz,d=Math.hypot(dx,dz);K.aim(x,z);const v=(P.vx*dx+P.vz*dz)/(d||1),want=Math.sqrt(2*acc*Math.max(0,d-.05));K.key('KeyW',d>.12&&v<want);K.key('ShiftLeft',!!slow);return d};
 /* run to a spot. through: don't brake */
 K.go=function*(x,z,o={}){const t0=V.t,sj=o.stop||(()=>false);for(;;){const[px,py,pz]=Lc(),d=Math.hypot(x-px,z-pz);if(d<(o.r||.35))break;if(sj())break;if(V.t-t0>(o.t||8)*1000){K.log('go timeout',x,z,'at',K.at(),P.mode);K.key('KeyW',0);return false}
   if(o.through){K.aim(x,z);K.key('KeyW',1);K.key('ShiftLeft',0)}else K.steer(x,z,60,o.slow);yield}if(!o.through)K.key('KeyW',0);K.key('ShiftLeft',0);return true};
 /* jump toward (x,z) and land there. dj: 'apex' second jump at the top; h: hold time of the first press; from: run-up handled by the caller */
 K.jump=function*(x,z,o={}){const j0=V.t;K.key('KeyW',0);const y0=Lc()[1];K.aim(x,z);if(o.run)K.key('KeyW',1);K.key('Space',1);let dj=!o.dj,rel=0,t=0,air=false;const y=o.y??-1e9;
  for(;;){yield;t=(V.t-j0)/1000;const[px,py,pz]=Lc();if(!P.ground)air=true;if(t>(o.hold||.45)&&!rel){K.key('Space',0);rel=1}
   if(!dj&&air&&P.vy<(o.djv??.5)&&t>.15){if(!rel){K.key('Space',0);rel=1;yield}K.key('Space',1);yield;yield;dj=true;rel=0;continue}
   const d=Math.hypot(x-px,z-pz);if(o.late&&t<o.late){K.aim(x,z);K.key('KeyW',0)}else if(o.free){K.aim(x,z);K.key('KeyW',1)}else K.steer(x,z,28);
   if(P.mode==='hang'){K.key('KeyW',1);yield*K.wait(.05);K.key('Space',1);yield;K.key('Space',0);for(let i=0;i<60&&P.mode!=='walk';i++)yield}
   if(air&&(P.ground||P.mode!=='walk')&&t>.12)break;if(t>(o.t||4))break}
  K.key('Space',0);K.key('KeyW',0);const[px,py,pz]=Lc();return{ok:P.ground&&Math.abs(py-y)<.8,p:[px,py,pz].map(v=>+v.toFixed(2)),mode:P.mode}};
 K.B=B;K.P=P;K.CAM=CAM;K.angD=angD};
async function vopen(file,o){const k=await open(file,o);await k.E(inpage);await k.W(120);if(!o||!o.tex)await k.E(()=>{/* nothing is drawn in a bot run: 2D canvas calls with no frame to flush them ate the memory */const C=CanvasRenderingContext2D.prototype;for(const n of['drawImage','fillRect','strokeRect','clearRect','fillText','strokeText','fill','stroke','putImageData','clip','arc','ellipse','lineTo','moveTo','bezierCurveTo','quadraticCurveTo','rect'])C[n]=()=>{};const st=document.createElement('style');st.textContent='body>*{display:none!important}';document.head.append(st)});
 // bot: a generator function (source), arg. Runs in slices so the page stays responsive to the driver
 k.bot=async(gen,arg,{sec=120,quiet}={})=>{await k.E(([src,a,sec])=>{const G=(0,eval)('('+src+')');__V.log=[];__V.ret=__V.err=undefined;__V.end=__V.t+sec*1000;__V.t0=__V.t;__V.bot=G(a)},[gen.toString(),arg,sec]);let r;const R0=Date.now();
  for(;;){r=await k.E(()=>{const V=__V;const q=V.run(Math.max(.001,(V.end-V.t)/1000),4);q.over=V.t>=V.end-1;q.sec=(V.t-V.t0)/1000;return q});const l=await k.E(()=>__V.log.splice(0));if(!quiet)for(const q of l)console.log('   ·',q);if(r.done||r.over)break}
  const log=await k.E(()=>{K.up();const l=__V.log;__V.bot=null;return l});if(!quiet)for(const l of log)console.log('   ·',l);if(r.err)console.log('BOT ERR',r.err);r.real=(Date.now()-R0)/1000;return r};
 k.adv=s=>k.E(s=>__V.adv(s),s);
 return k}
module.exports={vopen};
