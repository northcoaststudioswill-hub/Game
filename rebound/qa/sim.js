// Physics test bot — drives the game ONLY through a simulated Xbox controller.
// T.run(sec, stick, presses): stick = {lx,ly,rx,ry,lt,rt} held for the run;
// presses = {frame: ['A','-A','B',...]} press/release named buttons.
const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:+(process.env.VW||800),height:+(process.env.VH||450)}}); await require('./cdn.js')(p);
 p.on('pageerror',e=>console.log('PAGEERROR:',e.message, e.stack?.split('\n').slice(0,4).join(' | ')));
 await p.addInitScript(()=>{
   const pad={id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:()=>Promise.resolve('complete')}};
   window.__pad=pad; navigator.getGamepads=()=>[pad,null,null,null];
 });
 await p.goto((process.env.REBOUND_URL || 'http://localhost:8123/index.html')); await p.waitForTimeout(3000);
 await p.evaluate(()=>{
   const BTN={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,VIEW:8,MENU:9,L3:10,R3:11,UP:12,DOWN:13,LEFT:14,RIGHT:15};
   const g=window.game, pad=window.__pad;
   const set=(n,on)=>{ const b=pad.buttons[BTN[n]]; b.pressed=on; b.value=on?1:0; };
   set('UP',true); g.input.update(1/60); set('UP',false); g.input.update(1/60); // wake the pad
   g.start(false); if(!window.SKATER){ g.settings.padLayout='standard'; g.applySettings(); } g.missions.s.intro=1; g.dlg=null; g.player.locked=false; g.talking=false; g.hud.dialogue(null);
   g.renderer.setAnimationLoop(null);
   if (g.film) g.film.hold = true; /* and no district arrivals (film.txt) */ if (g.rep) g.rep.hold = true; // bots set the story any way they like: no rank-up scenes unless a bot asks (rep.txt)
   window.T = {
     set, BTN, shots: [],
     // render now and keep a JPEG of the frame (written by sim.js as SHOTS/<name>.jpg)
     // close(): 3/4 close-up of Kip from the side for animation review
     close(name, side=1, dist=3.2, fwd=0.6, up=1.2){ const P=g.player, c=g.camera, s=Math.sin(P.yaw), co=Math.cos(P.yaw); const o=c.position.clone(), q=c.quaternion.clone();
       c.position.set(P.pos.x + co*dist*side + s*dist*fwd, P.pos.y + up, P.pos.z - s*dist*side + co*dist*fwd); c.lookAt(P.pos.x, P.pos.y+0.7, P.pos.z); c.updateMatrixWorld();
       this.snap(name); c.position.copy(o); c.quaternion.copy(q); },
     snap(name){ if (g.draw) g.draw(); else g.renderer.render(g.scene, g.camera); this.shots.push([name, g.renderer.domElement.toDataURL('image/jpeg', 0.85)]); },
     // one simulated frame with the given stick
     frame(st={}){ pad.axes[0]=st.lx||0; pad.axes[1]=st.ly||0; pad.axes[2]=st.rx||0; pad.axes[3]=st.ry||0; pad.buttons[6].value=st.lt||0; pad.buttons[7].value=st.rt||0; pad.buttons[7].pressed=(st.rt||0)>0.5; g.input.update(1/60); g.step(1/60,true); },
     run(sec, st={}, presses={}) {
       const n=Math.round(sec*60), log=[];
       for (let i=0;i<n;i++){
         if (presses[i]) for (const a of presses[i]) { if (a.startsWith('-')) set(a.slice(1),false); else set(a,true); }
         this.frame(st);
         const P=g.player; if (i%10===0) log.push([+(i/60).toFixed(2), P.pos.x.toFixed(2),P.pos.y.toFixed(2),P.pos.z.toFixed(2),P.state,P.mode,P.speedH.toFixed(1),P.vel.y.toFixed(1)].join(' '));
       }
       for (const k in BTN) set(k,false); this.frame({});
       return log;
     },
     // camera looks along yaw, so stick-up (ly=-1) moves along yaw
     place(x,y,z,yaw,mode='foot',vel=[0,0,0]) { const P=g.player; P.setMode(mode, true); P.pos.set(x,y,z); P.yaw=yaw; P.vel.set(...vel); P.state='air'; P.normal.set(0,1,0); P.groundCol=null; P.vertAir=false; P.special=null; P.pumpT=0; g.camRig.yaw=yaw; g.camRig.snap(P); g.camRig.yaw=yaw; },
   };
 });
 const tests = JSON.parse(process.argv[2]);
 for (const t of tests) {
   console.log('=== '+t.name);
   const r = await p.evaluate("(()=>{" + t.code + "})()");
   if (Array.isArray(r)) console.log(r.join('\n')); else console.log(JSON.stringify(r));
 }
 const shots = await p.evaluate(()=>{ const s=window.T.shots; window.T.shots=[]; return s; });
 if (shots.length) { const fs=require('fs'), dir=process.env.SHOTS||'.'; fs.mkdirSync(dir,{recursive:true}); for (const [n,d] of shots) fs.writeFileSync(require('path').join(dir,n+'.jpg'), Buffer.from(d.split(',')[1],'base64')); console.log(shots.length+' shots in '+dir); }
 if (process.argv[3]) { await p.evaluate(()=>{ const g=window.game; if (g.draw) g.draw(); else g.renderer.render(g.scene, g.camera); }); await p.screenshot({path:process.argv[3]}); }
 await b.close();
})();
