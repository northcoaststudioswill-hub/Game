/* The same build on a phone-sized touch screen, portrait and landscape. usage: node test/phone.js [outdir] */
const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||path.join(__dirname,'shots');require('fs').mkdirSync(out,{recursive:true});
 const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const[name,vp]of[['portrait',{width:430,height:932}],['landscape',{width:932,height:430}]]){
  const cx=await br.newContext({viewport:vp,hasTouch:true,isMobile:true,deviceScaleFactor:1});const pg=await cx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForTimeout(600);
  /* splash, title, then the menu's first row (NEW CAT) */
  await pg.touchscreen.tap(vp.width/2,vp.height*.3);await pg.waitForTimeout(400);await pg.touchscreen.tap(vp.width/2,vp.height*.3);await pg.waitForTimeout(400);await pg.screenshot({path:path.join(out,'p-'+name+'-menu.png')});
  const ry=await pg.evaluate(()=>{const h=HIT[0];const rc=stage.getBoundingClientRect();return h?rc.top+(h.y+h.h/2)/VH*rc.height:0});await pg.touchscreen.tap(vp.width/2,ry);await pg.waitForTimeout(400);
  const st=await pg.evaluate(()=>state);if(st!=='cat')errs.push('touch did not reach the cat screen: '+st);await pg.screenshot({path:path.join(out,'p-'+name+'-cat.png')});
  await pg.evaluate(()=>{CT.name='MOCHI';catDone()});await pg.waitForTimeout(500);await pg.screenshot({path:path.join(out,'p-'+name+'-home.png')});
  await pg.evaluate(()=>{__oc.OCF.lvl(4);__oc.OCF.open('tree')});await pg.waitForTimeout(300);await pg.screenshot({path:path.join(out,'p-'+name+'-tree.png')});
  await pg.evaluate(()=>{state='home';__oc.OCF.learn('hiss');__oc.OCF.learn('trap');__oc.OCF.go();__oc.OCF.tp(700,600+NY*MU)});await pg.waitForTimeout(900);await pg.screenshot({path:path.join(out,'p-'+name+'-park.png')});
  console.log(name,errs.length?errs.join('\n'):'no errors');await cx.close()}
 await br.close()})();
