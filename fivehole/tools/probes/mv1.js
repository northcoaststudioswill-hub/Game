/* v0.57 the moves on film: each deke from behind (the game camera) and from the side, frame by frame,
   glued into one contact sheet per move: OUT/mv_<tag>_<move>.png. TAG=before / after */
const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');const TAG=process.env.TAG||'now';const {execSync}=require('child_process');
const MOVES=(process.env.MOVES||'deke,toe,btl,spin,lax,sh,carry').split(',');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:360,height:300}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'fs',tier:0})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(100);
await p.evaluate(()=>{window.__view=0;matchCam=function(){const y=GM.P[GM.you],a=y.yaw,f=[Math.sin(a),Math.cos(a)],r=[f[1],-f[0]];
  if(window.__view===0)setCam([y.x-f[0]*52,26,y.z-f[1]*52],[y.x+f[0]*8,8,y.z+f[1]*8],.6);else setCam([y.x+r[0]*50+f[0]*4,14,y.z+r[1]*50+f[1]*4],[y.x+f[0]*3,8,y.z+f[1]*3],.62)};
  window.localInput=function(q){q.in.mx=Math.sin(q.yaw)*.35;q.in.mz=Math.cos(q.yaw)*.35;q.in.turbo=false;q.in.bHeld=false;q.in.a=false;q.in.sp=false;q.in.bDown=false;if(window.__sh!==undefined)q.sh=window.__sh}});
const N=8;
for(const mv of MOVES)for(const view of [0,1]){const files=[];
 await p.evaluate(([mv,view])=>{window.__view=view;window.__sh=undefined;const y=GM.P[GM.you],pk=GM.puck;y.x=-40;y.z=0;y.yaw=Math.PI/2;y.vx=24;y.vz=0;y.st='skate';y.t=0;y.cdM=0;y.lax=0;
  Object.assign(pk,{own:y,gown:null,x:y.x+7,z:y.z,y:0,vx:24,vz:0});},[mv,view]);
 await p.clock.runFor(500);
 const dur=await p.evaluate(mv=>{const y=GM.P[GM.you];if(mv==='deke'){y.st='deke';y.t=0;y.dk=1;return .34}if(mv==='sh')return 1.2;if(mv==='carry')return 1.0;startMove(y,mv,1);return mv==='lax'?.9:MV[mv].dur},mv);
 for(let i=0;i<N;i++){if(mv==='sh')await p.evaluate(i=>{window.__sh=Math.sin(i/7*6.283)},i);await p.clock.runFor(Math.round(dur*1000/N));const f=OUT+`/_mv${i}.png`;await p.screenshot({path:f});files.push(f)}
 const out=OUT+`/mv_${TAG}_${mv}_${view?'side':'back'}.png`;
 execSync(`python3 -c "from PIL import Image;fs=${JSON.stringify(files).replace(/"/g,"'")};im=[Image.open(f) for f in fs];w,h=im[0].size;W=Image.new('RGB',(w*4,h*2));[W.paste(x,((i%4)*w,(i//4)*h)) for i,x in enumerate(im)];W.save('${out}')"`)}
console.log(errs.length?'FAIL '+errs.join('\n'):'no errors');await b.close()})();
