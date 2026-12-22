const {chromium}=require('playwright');
const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await b.newPage({viewport:{width:960,height:540}});
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
 await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pg.goto(process.env.PAGE);await pg.waitForTimeout(5000);
 await pg.evaluate(()=>__bww.startGame());await pg.waitForTimeout(800);
 const ev=(f,a)=>pg.evaluate(f,a);
 const until=async(f,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){if(await pg.evaluate(f))return true;await pg.waitForTimeout(30)}return false};
 // plunger combo next to Mort
 await ev(()=>{const W=__bww,P=W.P,m=W.TOWN.find(n=>n.id==='mort');P.x=m.x;P.z=m.z-1.6;P.y=W.supportAt(P.x,P.z)[0];P.face=0;P.vx=P.vz=0;W.CAM.yaw=P.face+Math.PI+1.2;W.CAM.dist=6;W.CAM.pitch=.2});
 await pg.waitForTimeout(600);
 const seen=[];
 for(let i=0;i<3;i++){await pg.keyboard.press('KeyX');await until(()=>__bww.P.atk&&__bww.P.atk.t>.13,3000);if(i===0||i===2)await pg.screenshot({path:'tl-hit'+i+'.png'});
  seen.push(await ev(()=>[__bww.P.atk&&__bww.P.atk.n,__bww.TOWN.find(n=>n.id==='mort').hitT||0]));await until(()=>__bww.P.atk&&__bww.P.atk.t>.2,3000)}
 console.log('combo',JSON.stringify(seen));
 await until(()=>!__bww.P.atk,4000);
 // drain snake at City Hall wall: hall at x 0,z -31, w16 => east face at x=8.05
 await ev(()=>{const W=__bww,P=W.P;P.x=14;P.z=-31;P.y=W.supportAt(14,-31)[0];P.face=-Math.PI/2;P.vx=P.vz=0;P.mode='walk';W.CAM.yaw=P.face+Math.PI+.8;W.CAM.dist=9});
 await pg.waitForTimeout(500);await pg.keyboard.press('KeyG');await pg.waitForTimeout(150);await pg.screenshot({path:'tl-snake.png'});
 const h=await until(()=>__bww.P.mode==='hang',5000);console.log('snake hang',h,await ev(()=>[__bww.P.x.toFixed(2),__bww.P.y.toFixed(2)]));
 // dive into the wall to bonk
 await ev(()=>{const W=__bww,P=W.P;P.mode='walk';P.x=14;P.z=-31;P.y=W.supportAt(14,-31)[0];P.ground=true;P.face=-Math.PI/2;P.vx=-9;P.vz=0;W.CAM.yaw=P.face+Math.PI+1.4});
 await pg.keyboard.press('KeyC');
 for(let i=0;i<10;i++){console.log(await ev(()=>{const P=__bww.P;return [P.mode,P.x.toFixed(2),P.vx.toFixed(1),P.face.toFixed(2)].join(' ')}));await pg.waitForTimeout(80)}const bk=await until(()=>__bww.P.mode==='bonk',5000);await until(()=>__bww.P.ground,3000);await pg.waitForTimeout(250);await pg.screenshot({path:'tl-bonk.png'});console.log('bonk',bk);
 console.log(JSON.stringify(errs));await b.close()})();
