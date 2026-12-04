const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const out=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;const K=__fh.KEYS,R={};
 const S1=(n)=>{for(let i=0;i<(n||1);i++){pollInput(1/60);__fh.step(1)}};const keys=o=>{for(const k of['KeyW','KeyA','KeyS','KeyD','KeyL'])K[k]=!!o[k]};
 const ang=v=>Math.atan2(v[0],v[1]);
 // 1. cuts: free skate, carrying up ice, hold L, tap A / D / S / neutral->W
 __fh.start({mode:'fs',tier:1});__fh.step(200);let G=__fh.GM,y=G.P[G.you],pk=G.puck;G.phase='live';
 const setup=()=>{y.x=-60;y.z=0;y.yaw=1.5708;y.vx=60;y.vz=0;y.st='skate';y.stam=100;y.cutT=-9;pk.own=y;pk.gown=null;keys({KeyW:1});S1(20)};
 const seq=(steps)=>{const log=[];for(const [o,n] of steps){keys(o);for(let i=0;i<n;i++){S1(1);if(y.mvShowT>0&&log[log.length-1]!==y.mvName)log.push(y.mvName)}}return log};
 setup();const v0=[y.vx,y.vz],mv0=y.stats.mv;
 let L=seq([[{KeyW:1,KeyL:1},4],[{KeyA:1,KeyL:1},3]]);const v1=[y.vx,y.vz];
 L=L.concat(seq([[{KeyW:1,KeyL:1},4],[{KeyD:1,KeyL:1},3],[{KeyW:1,KeyL:1},4],[{KeyA:1,KeyL:1},3]]));
 R.cuts={names:L.join(' > '),turnDeg:+((ang(v1)-ang(v0))*57.3).toFixed(0),moves:y.stats.mv-mv0,own:pk.own===y};
 setup();const s0=hyp(y.vx,y.vz);L=seq([[{KeyW:1,KeyL:1},4],[{KeyS:1,KeyL:1},3]]);R.pull={names:L.join(' > '),speed:[+s0.toFixed(0),+hyp(y.vx,y.vz).toFixed(0)],own:pk.own===y};
 setup();L=seq([[{KeyL:1},4],[{KeyW:1,KeyL:1},2]]);R.chip={names:L.join(' > '),loose:pk.own!==y,pkv:+hyp(pk.vx,pk.vz).toFixed(0)};for(let i=0;i<80;i++)S1(1);R.chip.regained=pk.own===y;
 // slow steer with L held must NOT cut
 setup();let n0=y.stats.mv;keys({KeyW:1,KeyL:1});for(let i=0;i<30;i++){const a=i/30*1.4;__fh.IN&&0;S1(1)}R.noCutWhenHeldStraight=y.stats.mv===n0;
 keys({});
 // 2. bite: a CPU defender straight ahead; cut vs no cut, poke success afterwards
 __fh.start({mode:'l1',tier:1,lad:0});__fh.step(200);G=__fh.GM;y=G.P[G.you];pk=G.puck;let beat=0,tries=30;
 for(let k=0;k<tries;k++){G.phase='live';const d=tdir(y.team),o=G.P.find(q=>q.team!==y.team);y.x=-d*20;y.z=0;y.yaw=d>0?1.5708:-1.5708;y.vx=d*55;y.vz=0;y.st='skate';y.cutT=-9;pk.own=y;pk.gown=null;
  o.x=y.x+d*24;o.z=0;o.vx=o.vz=0;o.st='skate';o.cdP=0;o.cdC=0;o.ai&&(o.ai.t=9);keys({KeyW:1,KeyL:1});S1(3);const cp=o.cdP;keys({KeyA:1,KeyL:1});S1(2);if(o.cdP>=.3&&cp<.3)beat++;keys({});S1(30)}
 R.bite={tries,beat};
 // 3. strafe: no puck, hold L, push D: facing stays on the puck, moves sideways
 __fh.start({mode:'fs',tier:1});__fh.step(200);G=__fh.GM;y=G.P[G.you];pk=G.puck;G.phase='live';pk.own=null;pk.x=40;pk.z=0;pk.vx=pk.vz=0;y.x=0;y.z=0;y.vx=y.vz=0;y.st='skate';
 keys({KeyL:1,KeyD:1});for(let i=0;i<40;i++){pk.x=40;pk.z=0;pk.vx=pk.vz=0;S1(1)}
 const face=Math.atan2(pk.x-y.x,pk.z-y.z),err=Math.abs(wrapA(face-y.yaw));R.strafe={strafe:y.in.strafe,faceErrDeg:+(err*57.3).toFixed(0),vel:[+y.vx.toFixed(0),+y.vz.toFixed(0)],speed:+hyp(y.vx,y.vz).toFixed(0),max:+(maxSpd(y)*.8).toFixed(0)};
 keys({});S1(10);
 // 4. explosive start: time to 60% of max from a standstill
 y.x=-60;y.z=0;y.vx=y.vz=0;y.yaw=1.5708;y.st='skate';pk.own=null;pk.x=100;pk.z=60;keys({KeyW:1});let t=0;const ms=maxSpd(y)*.6;for(let i=0;i<200;i++){S1(1);t++;if(hyp(y.vx,y.vz)>=ms)break}R.start={frames:t,secs:+(t/60).toFixed(2)};keys({});
 return JSON.stringify(R,null,1)});
console.log(out);console.log(errs.join('\n')||'no errors');await b.close()})();
