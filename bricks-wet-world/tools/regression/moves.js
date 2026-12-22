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
 const peak=async(ms)=>{let m=-99,t=Date.now();const y0=await ev(()=>__bww.P.y);while(Date.now()-t<ms){const s=await ev(()=>({y:__bww.P.y,g:__bww.P.ground}));m=Math.max(m,s.y);if(s.g&&Date.now()-t>500)break;await pg.waitForTimeout(25)}return +(m-y0).toFixed(2)};
 const reset=()=>ev(()=>{const P=__bww.P;P.x=64;P.z=48;P.y=__bww.supportAt(64,48)[0];P.vx=P.vy=P.vz=0;P.mode='walk';P.face=0});
 {
 await reset();await pg.waitForTimeout(400);await pg.keyboard.down('Space');const pj=await peak(3000);await pg.keyboard.up('Space');console.log('plain jump',pj);
 // backflip
 await reset();await pg.waitForTimeout(400);await pg.keyboard.down('KeyC');await until(()=>__bww.P.crouch);await ev(()=>{__bww.CAM.yaw=__bww.P.face+2.2;__bww.CAM.dist=6});await pg.waitForTimeout(500);
 await pg.screenshot({path:'mv-crouch.png'});
 await pg.keyboard.down('Space');const bk=await peak(3000);await pg.keyboard.up('Space');await pg.keyboard.up('KeyC');console.log('backflip',bk);
 // pound jump
 await reset();await ev(()=>{const P=__bww.P;P.y+=6;P.ground=false;P.airT=1});await pg.keyboard.press('KeyC');
 await until(()=>__bww.P.poundT>0);await pg.keyboard.down('Space');const pd=await peak(3000);await pg.keyboard.up('Space');console.log('pound jump',pd);
 // side flip: run along +x then reverse
 await reset();await ev(()=>{__bww.CAM.yaw=Math.PI/2+Math.PI});await pg.waitForTimeout(200);
 await pg.keyboard.down('KeyW');await until(()=>Math.hypot(__bww.P.vx,__bww.P.vz)>8);await pg.keyboard.up('KeyW');await pg.keyboard.down('KeyS');
 const sk=await until(()=>__bww.P.skid>0,3000);await pg.keyboard.down('Space');const sf=await peak(3000);await pg.keyboard.up('Space');await pg.keyboard.up('KeyS');console.log('skid',sk,'side flip',sf);
 }
 const box=await ev(()=>{const C=__bww.COLS.filter(c=>c.k!=='cyl'&&!c.floorOnly&&!c.jet&&c.hx>2&&c.hz>2&&c.y1-c.y0>2.5&&c.y1<12&&c.dx===undefined);
  for(const c of C){const ox=c.x+(c.hx+.56)*c.cs,oz=c.z-(c.hx+.56)*c.sn;const g=__bww.supportAt(ox,oz)[0];if(c.y1-g>3){return{x:c.x,z:c.z,hx:c.hx,cs:c.cs,sn:c.sn,y1:c.y1,g,ox,oz}}}});
 console.log('box',JSON.stringify(box));
 if(box){await ev((B)=>{const P=__bww.P;P.x=B.ox;P.z=B.oz;P.y=B.y1-1.0;P.vx=P.vz=0;P.vy=0;P.ground=false;P.mode='walk';P.airT=1;P.face=Math.atan2(-B.cs,B.sn);
   const yaw=Math.atan2(B.cs,-B.sn);__bww.CAM.yaw=yaw},box);
  // camera forward = (-sin yaw,-cos yaw) must point into the wall: wall normal out =(cs,-sn) so forward=(-cs,sn) -> yaw=atan2(cs,-sn)
  await pg.keyboard.down('KeyW');const g=await until(()=>__bww.P.mode==='hang',4000);await pg.keyboard.up('KeyW');console.log('hang',g,await ev(()=>__bww.P.y.toFixed(2)));
  await pg.waitForTimeout(100);await ev(()=>{__bww.CAM.yaw+=0.9;__bww.CAM.pitch=.15;__bww.CAM.dist=6});await pg.waitForTimeout(600);await pg.screenshot({path:'mv-hang.png'});
  await pg.keyboard.press('Space');const c=await until(()=>__bww.P.mode==='walk'&&__bww.P.ground,4000);console.log('climbed',c,await ev(()=>[__bww.P.y.toFixed(2),__bww.P.mode]));await pg.screenshot({path:'mv-top.png'})}
 console.log(JSON.stringify(errs));await b.close()})();
