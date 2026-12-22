// Fast shared harness. The town only draws when you ask for a shot, so the simulation runs at full speed between shots.
const {chromium}=require('playwright');const fs=require('fs');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';
async function open(page,{w=1280,h=720,start=true,draw=false,keep=false}={}){
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await b.newPage({viewport:{width:w,height:h}});const errs=[];
 pg.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n').slice(1,3).join('|')));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
 await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pg.goto((page.startsWith('file:')?page:'file://'+page)+'?noopen');
 await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:120000});
 await pg.evaluate(d=>{const R=__bww.renderer;R.__r=R.render.bind(R);window.__draw=d;R.render=(s,c)=>{if(window.__draw)R.__r(s,c)}},draw);
 if(start){await pg.evaluate(k=>{if(!k)localStorage.clear();__bww.startGame()},keep);await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(800)}
 const E=(f,a)=>pg.evaluate(f,a),W=ms=>pg.waitForTimeout(ms);
 // free-camera picture of the world, no HUD: cam=[px,py,pz, tx,ty,tz]; at=[x,z] moves Brick near first so the area isn't distance-culled.
 async function cam(file,[px,py,pz,tx,ty,tz],{at=null}={}){
  if(at){await E(([x,z])=>{const P=__bww.P;P.x=x;P.z=z;P.y=(__bww.supportAt(x,z)||[0])[0]+.05;P.vx=P.vy=P.vz=0},at);await W(900)}
  // goes through the game's own camera (window.__free): the world culls tiles by it, so any other camera would show missing ground
  await E(c=>{window.__free=c},[px,py,pz,tx,ty,tz]);await W(700);
  const u=await E(()=>{const B=__bww,R=B.renderer,S=B.scene,h=[];S.traverse(o=>{if(o.isSprite&&o.visible){h.push(o);o.visible=false}});R.__r(S,B.camera);const i=R.info.render,r=[R.domElement.toDataURL('image/jpeg',.88),i.calls,i.triangles];for(const o of h)o.visible=true;window.__free=null;return r});
  fs.writeFileSync(file,Buffer.from(u[0].split(',')[1],'base64'));console.log('shot',file.split('/').pop(),'calls',u[1],'tris',u[2])}
 // what the player sees, HUD included
 async function shot(file){await E(()=>{window.__draw=true});await W(1500);await pg.screenshot({path:file,type:'jpeg',quality:85});await E(d=>{window.__draw=d},draw);console.log('shot',file.split('/').pop())}
 return{b,pg,errs,E,W,cam,shot}}
module.exports={open};
