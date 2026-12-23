// The Quiet Between: her two-person moves in live play. Each one is set off the way a player would (stick, buttons, a spawned
// enemy who really winds up or charges, a real wall), then followed frame by frame: did it fire, did her hands and the damage
// arrive together, did he answer in the right direction, did anyone sink, float or jump, is she back in guard, and does a press
// made just before the end come out as the next move.
//   cd quiet-between/prototype && python3 -m http.server 8765
//   node ../tests/moves-live.cjs [port] [throw,counter,...]      (needs playwright) · PASS/FAIL per move, exit code 1 on a FAIL
// The page's clock is stepped by hand at 60 frames a second and nothing is drawn, so the result doesn't depend on the machine.
const STRIKES=['jab','cross','hook','bodyhook','elbow','lowkick','headbutt','teep','roundhouse','knee','takedown'];
const {chromium}=require('playwright');const PORT=process.argv[2]||'8765',ONLY=(process.argv[3]||'').split(',').filter(Boolean);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];let bad=0;
const p=await (await b.newContext({viewport:{width:320,height:180}})).newPage();p.on('pageerror',e=>errs.push(e.message+' '+((e.stack||'').split('\n')[1]||'')));
await p.addInitScript(()=>{localStorage.setItem('qb-save',JSON.stringify({coldOpen:1,onboarded:1,tutDone:1,weekDone:1}));
  const R=requestAnimationFrame.bind(window),N=performance.now.bind(performance);let man=false,q=[],clk=0;
  window.requestAnimationFrame=f=>man?(q.push(f),1):R(t=>{if(man)q.push(f);else f(t);});performance.now=()=>man?clk:N();
  window.__man=()=>{clk=N();man=true;};window.__step=ms=>{clk+=ms;const l=q;q=[];for(const f of l)f(clk);};});
await p.goto(`http://localhost:${PORT}/index.html?nocine#outpost`);await p.waitForFunction(()=>window.QB&&!document.getElementById('start').disabled,null,{timeout:300000});await p.click('#start');
await p.waitForFunction(()=>QB.G.phase==='play',null,{timeout:300000});await p.evaluate(()=>{const o=document.getElementById('onboard');if(o)document.getElementById('obGo').click();__man();});await p.waitForTimeout(300);
await p.evaluate(()=>{const V=QB.camera.position.constructor,P=QB.player,G=QB.G;window.T={
  step(n=1){for(let i=0;i<n;i++)__step(1000/60);},
  until(f,max=600){let n=0;while(!f()&&n++<max)T.step();return n<max;},
  arena(list,o={}){QB.stick.x=QB.stick.y=0;G.sprintHeld=false;G.atkHeld=false;if(P.state==='ragdoll')T.until(()=>P.state==='idle');for(const e of QB.enemies){e.alive=false;e.h.root.visible=false;if(e.h.rdMesh)e.h.rdMesh.visible=false;if(e.bar)e.bar.g.visible=false;if(e.chg)QB.scene.remove(e.chg.lane);}QB.enemies.length=0;
    P.x=o.x??0;P.z=o.z??-18;P.vx=P.vz=0;P.state='idle';P.st=0;P.hp=100;P.inv=0;P.combo=0;P.comboT=-9;P.openT=0;P.buf=null;P.buffer=false;P.sprintT=0;P.runAcc=0;P.yaw=o.yaw??Math.PI;QB.camSet(P.yaw+Math.PI,.3);if(QB.HBS)QB.HBS.filter=1;G.hitstop=0;G.slowmo=0;
    for(const [t,x,z,o2] of list){const e=QB.spawnEnemy(t,x,z,Math.atan2(P.x-x,P.z-z));e.wake=.05;e.cd=.3;Object.assign(e,o2||{});}window.E=QB.enemies[0];T.step(3);T.g0=Math.min(.011,T.low(P.h,0)); /* her guard stands at .011 by these radii; higher means this frame caught her mid-step */ T.e0=Math.min(0,T.low(E.h,0));},
  // the lowest point of a figure over the floor (its joints, with the thickness of the suit round them), and where its hips are
  low(h,y0){h.root.updateMatrixWorld(true);let lo=9;const v=new V();for(const [k,r] of [['head',.13],['chest',.15],['hips',.13],['lKnee',.07],['rKnee',.07],['lAnkle',.085],['rAnkle',.085],['lToe',.03],['rToe',.03]]){h.parts[k].getWorldPosition(v);lo=Math.min(lo,v.y-r*h.scale);}return lo-y0;},
  // how far her nearer hand is from the surface of his body (trunk, head, arms; the ragdoll's once he's down)
  hand(){const w=(h,n)=>{const v=new V();h.parts[n].getWorldPosition(v);return v;},R=E.h.rd&&E.h.rd.on?E.h.rd.R:null,s=E.T.scale||1;P.h.root.updateMatrixWorld(true);E.h.root.updateMatrixWorld(true);
    const S=(R?[['pel','chest',.17],['chest','head',.13],['lSh','lEl',.06],['lEl','lHa',.05],['rSh','rEl',.06],['rEl','rHa',.05]]:[['spine','neck',.17],['neck','head',.13],['lArm','lFore',.06],['lFore','lWrist',.05],['rArm','rFore',.06],['rFore','rWrist',.05]]).map(([a,b,r])=>[R?R[a].p:w(E.h,a),R?R[b].p:w(E.h,b),r*s]);
    let m=9;for(const k of ['lWrist','rWrist']){const q=w(P.h,k);for(const [a,b,r] of S){const ab=b.clone().sub(a),t=Math.max(0,Math.min(1,q.clone().sub(a).dot(ab)/ab.lengthSq()));m=Math.min(m,q.distanceTo(a.clone().addScaledVector(ab,t))-r);}}return Math.max(0,m);},
  hips(h){const v=new V();if(h.rd&&h.rd.on)return h.rd.R.pel.p.clone();h.root.updateMatrixWorld(true);h.parts.hips.getWorldPosition(v);return v;},
  // follow a move that has started: st = her state, then = the button to press just before it ends
  follow(st,then,max=120){const r={fired:P.state===st,sp:P.special,hp0:E.hp,st0:P.state};if(!r.fired){r.fired=false;return r;}
    const g0=T.g0; // measured against her plain guard
    let ph=T.hips(P.h),t=0,done=false,pressed=false;Object.assign(r,{gap:9,hand:9,jump:0,sink:0,rise:0,vsink:0,hurt:0,e0:[E.x,E.z],side:0,next:null,back:false});const hp=P.hp,dur=P.dur;
    while(t++<max){if(then&&!pressed&&P.state===st&&P.st>P.dur-.2){pressed=true;QB.press(then);}const held=P.state==='throw'&&!P.hitDone?T.hand():9;T.step();
      const h=T.hips(P.h),d=h.distanceTo(ph);if(P.state===st)r.jump=Math.max(r.jump,d);ph=h;const lo=T.low(P.h,0)-g0;r.sink=Math.min(r.sink,lo);if(P.state===st)r.rise=Math.max(r.rise,lo);if(E.alive)r.vsink=Math.min(r.vsink,T.low(E.h,0)-T.e0);
      if(P.hitDone&&!done&&P.state===st){done=true;r.hitT=P.st;r.dmg=r.hp0-E.hp;r.hand=r.sp||st!=='throw'?T.hand():held; /* a plain throw lets go on this frame and he leaves at 16 m/s: take the last frame she had him */r.d=Math.hypot(E.x-P.x,E.z-P.z);r.evic=E.vic&&E.vic.k+'/'+E.vic.ph;r.es=E.state;}
      if(P.state!==st){if(then)T.until(()=>P.state!=='idle',4);r.next=P.state;r.t=t/60;r.back=true;break;}}
    r.hurt=hp-P.hp;r.hp=E.hp;r.dE=Math.hypot(E.x-P.x,E.z-P.z);return r;},
  settle(max=150){let n=0;while(n++<max){if(P.state==='idle'&&(!E||!E.vic))break;T.step();}T.step(20);return {st:P.state,tilt:Math.abs(P.h.tilt.rotation.x),etilt:E&&E.alive?Math.abs(E.h.tilt.rotation.x):0,vic:!!(E&&E.vic),guard:P.h.cur.lFore[0]};}};
  QB.renderer.render=()=>{}; // nothing here looks at the picture: leave the drawing out
  T.until(()=>G.input,900);});
const say=(n,c,d)=>{if(!c)bad++;console.log(`${c?'PASS':'FAIL'}  ${n}${d?'  · '+d:''}`);};
const f2=v=>v===undefined?'-':(+v).toFixed(2);
const base=(r,s)=>[['fired',r.fired],['connected',r.dmg>0],['hands on him',r.hand<.2],['no jump',r.jump<.34],['on the floor',r.sink>-.06&&r.vsink>-.08&&r.rise<.08],['unhurt',r.hurt<=0],['back in guard',r.back&&s.st==='idle'&&s.tilt<.02&&s.etilt<.05&&!s.vic]];
const rep=(name,r,s,extra=[],note='')=>{const c=base(r,s).concat(extra),no=c.filter(x=>!x[1]).map(x=>x[0]);say(name,!no.length,no.length?'NOT: '+no.join(', ')+' '+JSON.stringify(r)+JSON.stringify(s):`damage ${Math.round(r.dmg)} at ${f2(r.hitT)} s from ${f2(r.d)} m, hands within ${f2(r.hand)} m, ${note}then ${r.next}`);};
const SC={
  // shove at a man in arm's reach
  throw:async()=>{const r=await p.evaluate(()=>{T.arena([['bruiser',0,-19.3,{cd:9}]]);QB.press('shove');T.step();const r=T.follow('throw','atk');r.far=0;for(let i=0;i<40;i++){T.step();r.far=Math.max(r.far,Math.hypot(E.x-QB.player.x,E.z-QB.player.z));}return r;});rep('throw',r,await p.evaluate(()=>T.settle()),[['he goes flying',r.far>4],['chains',STRIKES.includes(r.next)]],`thrown ${f2(r.far)} m, `);},
  // dodge into an unarmed man's swing
  counter:async()=>{const r=await p.evaluate(()=>{T.arena([['convict',0,-19.6]]);T.until(()=>E.state==='windup'&&E.st>E.T.windup*.6);QB.press('dodge');T.step();return T.follow('counter','atk');});rep('counter',r,await p.evaluate(()=>T.settle()),[['he staggers back',r.es==='stagger'&&r.dE>r.d],['chains',STRIKES.includes(r.next)]]);},
  // the same against a man with a bar
  disarm:async()=>{const r=await p.evaluate(()=>{T.arena([['bruiser',0,-19.6]]);T.until(()=>E.state==='windup'&&E.st>E.T.windup*.6);QB.press('dodge');T.step();const r=T.follow('counter','atk');r.dis=E.disarmed;r.bar=!!QB.player.bar;return r;});rep('disarm',r,await p.evaluate(()=>T.settle()),[['the bar changes hands',r.sp==='disarm'&&r.dis&&r.bar],['chains',STRIKES.includes(r.next)]]);},
  // jab, counter his answer, then a step after him and a strike while he reels with little left: no health is set by the test
  takedown:async()=>{const r=await p.evaluate(()=>{T.arena([['convict',0,-19.4,{cd:1.1}]]);QB.press('atk');T.until(()=>QB.player.state==='idle'&&QB.player.st>.2,90);const h1=E.hp;T.until(()=>E.state==='windup'&&E.st>E.T.windup*.6);QB.press('dodge');T.until(()=>QB.player.state==='counter',5);T.until(()=>QB.player.state==='idle',90);const h2=E.hp;T.until(()=>{const P=QB.player,y=QB.camYaw+CAMR.now.oy,d=Math.hypot(E.x-P.x,E.z-P.z)||1,ux=(E.x-P.x)/d,uz=(E.z-P.z)/d;QB.stick.y=-ux*Math.sin(y)-uz*Math.cos(y);QB.stick.x=ux*Math.cos(y)-uz*Math.sin(y);return d<2;},40);QB.stick.x=QB.stick.y=0;/* the stick pushed at him, whatever the camera's angle */const est=.4-E.st;QB.press('atk');T.step();const r=T.follow('takedown','');r.h=[h1,h2].map(Math.round);r.left=est;return r;});rep('takedown',r,await p.evaluate(()=>T.settle()),[['he is down',r.es==='down']],`after a jab and a counter (${r.h} health), ${f2(r.left)} s of stagger to spare, `);},
  // shove at a man with the survey module's wall behind him
  wallslam:async()=>{const r=await p.evaluate(()=>{T.arena([['bruiser',-6.5,-34,{cd:9}]],{x:-8,z:-34,yaw:Math.PI/2});QB.press('shove');T.step();const r=T.follow('throw','');r.wall=0;while(r.wall<1&&QB.inWalk(E.x+r.wall,E.z,.3))r.wall+=.02;return r;});rep('wall slam',r,await p.evaluate(()=>T.settle()),[['it was the slam',r.sp==='wallslam'],['his back is on the wall',r.wall<.12]],`${f2(r.wall)} m off the wall, `);},
  // and a strike straight after it finishes him
  slamfinish:async()=>{const r=await p.evaluate(()=>{T.arena([['bruiser',-6.5,-34,{cd:9}]],{x:-8,z:-34,yaw:Math.PI/2});QB.press('shove');T.step();T.follow('throw','atk');T.step();return T.follow('takedown','');});rep('wall slam into takedown',r,await p.evaluate(()=>T.settle()),[['he is down',r.es==='down']]);},
  // dodge as a charging boss is nearly on her
  reversal:async()=>{const r=await p.evaluate(()=>{T.arena([['foreman',0,-25,{chT:.1}]]);let win=0,ok=T.until(()=>E.charging,400);T.until(()=>Math.hypot(E.x-QB.player.x,E.z-QB.player.z)<4.2,60);QB.press('dodge');T.step();const r=T.follow('counter','atk');r.ch=ok;T.step(25);r.past=(E.z-QB.player.z);return r;});rep('reversal',r,await p.evaluate(()=>T.settle()),[['it was the reversal',r.sp==='reversal'],['he goes on past her',r.past>3]],`he ends ${f2(r.past)} m behind her, `);},
  // his charge catches her: down, and up again
  getup:async()=>{const r=await p.evaluate(()=>{T.arena([['foreman',0,-24,{chT:.1}]]);const P=QB.player,r={};r.down=T.until(()=>P.state==='ragdoll',400);r.hurt=100-P.hp;const pel=()=>T.hips(P.h);let a=null;T.until(()=>{a=pel();return P.state!=='ragdoll'&&P.state!=='down';},500);r.up=P.state;let q=pel(),n=0,sink=0,jump=0;while(P.state==='getup'&&n++<90){if(P.st>.7)QB.press('shove');T.step();const h=pel();jump=Math.max(jump,h.distanceTo(q));q=h;sink=Math.min(sink,T.low(P.h,0)-T.g0);}T.until(()=>P.state!=='idle',4);r.next=P.state;r.jump=jump;r.sink=sink;r.face=Math.abs(Math.atan2(Math.sin(P.yaw-Math.atan2(E.x-P.x,E.z-P.z)),Math.cos(P.yaw-Math.atan2(E.x-P.x,E.z-P.z))));return r;});const s=await p.evaluate(()=>T.settle());
    say('get-up after a charge',r.down&&r.up==='getup'&&r.jump<.15&&r.sink>-.06&&s.st==='idle'&&s.tilt<.02&&r.face<.9,`hit for ${r.hurt}, ${r.up}, hips move at most ${f2(r.jump)} m a frame, facing him within ${f2(r.face)} rad, then ${r.next}`);},
  // a flat-out sprint into the pier between the modules
  getupwall:async()=>{const r=await p.evaluate(()=>{T.arena([['bruiser',9,-14,{cd:99,wake:99}]],{x:-4.5,z:-11});QB.stick.y=1;QB.G.sprintHeld=true;const P=QB.player,r={};r.down=T.until(()=>P.state==='ragdoll',300);QB.stick.y=0;QB.G.sprintHeld=false;r.up=T.until(()=>P.state==='getup',400);r.back=T.until(()=>P.state==='idle',90);return r;});say('get-up after a sprint into a wall',r.down&&r.up&&r.back,`${r.down?'down':'never fell'}, ${r.up?'up':'stayed down'}, ${r.back?'back in guard':'stuck'}`);},
  // hold strike while walking: the feet work, and the heavy lands
  heavywalk:async()=>{const r=await p.evaluate(()=>{T.arena([['bruiser',0,-22.2,{cd:99,wake:99}]]);const P=QB.player,V=QB.camera.position.constructor,r={slip:0,n:0,gait:0},w=k=>{const v=new V();P.h.root.updateMatrixWorld(true);P.h.parts[k].getWorldPosition(v);return v;};QB.stick.y=1;T.step(12);QB.press('atk');QB.G.atkHeld=true;r.ch=T.until(()=>P.state==='charging',60);T.step(6);let a=['lToe','rToe'].map(w),lo=9,hi=-9,x0=P.z;for(let i=0;i<24;i++){T.step();const c=['lToe','rToe'].map(w);r.slip+=Math.min(...c.map((v,j)=>Math.hypot(v.x-a[j].x,v.z-a[j].z)));const s=(c[0].z-c[1].z);lo=Math.min(lo,s);hi=Math.max(hi,s);a=c;}r.dist=Math.abs(P.z-x0);r.gait=hi-lo;r.st=P.state;QB.G.atkHeld=false;QB.stick.y=0;T.step();r.f=T.follow('heavy','');return r;});
    say('heavy charged on the move',r.ch&&r.st==='charging'&&r.gait>.1&&r.slip<r.dist*.5&&r.f.fired&&r.f.dmg>0&&r.f.back,`walks ${f2(r.dist)} m, planted foot slips ${f2(r.slip)} m, stride varies ${f2(r.gait)} m, then ${r.f.dmg} damage`);},
};
for(const k in SC)if(!ONLY.length||ONLY.includes(k))try{await SC[k]();}catch(e){say(k,false,e.message.split('\n')[0]);}
console.log('errors',errs.join(' / ')||'none');await b.close();process.exit(bad||errs.length?1:0);})();
