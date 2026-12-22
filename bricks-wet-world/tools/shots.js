const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/v29/';
const CAMS=JSON.parse(process.env.CAMS);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:200000});await pg.waitForTimeout(2000);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(3000);
for(const[nm,px,py,pz,tx,ty,tz]of CAMS){
 const url=await pg.evaluate(([px,py,pz,tx,ty,tz])=>{const W=__bww,T=W.THREE,R=W.renderer,S=W.scene;const cam=new T.PerspectiveCamera(55,1280/720,.3,1500);cam.position.set(px,py,pz);cam.lookAt(tx,ty,tz);cam.layers.enableAll();
  const hud=[];S.traverse(o=>{if(o.isSprite&&o.visible){hud.push(o);o.visible=false}});R.render(S,cam);const u=R.domElement.toDataURL('image/jpeg',.9);for(const o of hud)o.visible=true;return u},[px,py,pz,tx,ty,tz]);
 require('fs').writeFileSync(D+process.env.TAG+'_'+nm+'.jpg',Buffer.from(url.split(',')[1],'base64'));console.log(nm)}
console.log('errs',JSON.stringify(errs.slice(0,5)));await b.close()})();
