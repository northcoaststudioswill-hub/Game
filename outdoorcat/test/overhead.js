/* Accuracy check: renders the neighborhood from straight overhead at a few spots (given in screenshot pixels),
   to lay beside the same patches of the map screenshot. The screenshot itself is not in the repo.
   usage: node test/overhead.js [unused] [outdir]  */
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
(async()=>{const shot=process.argv[2],out=process.argv[3]||path.join(__dirname,'shots');fs.mkdirSync(out,{recursive:true});
 const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:900,height:900}});await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 await pg.evaluate(()=>{__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();document.getElementById('hud').style.display='none'});
 const SPOTS={home:[683,686],parkW:[320,600],parkE:[1000,700],plaza:[760,90]},H=1300;
 for(const k in SPOTS){const[px,py]=SPOTS[k];await pg.evaluate(([x,z,H])=>{z+=NY*MU;__oc.OCF.tp(x,z);window.__cam=[[x,H,z+5],[x,0,z]]},[px*6,py*6,H]);await pg.waitForTimeout(900);
  await pg.screenshot({path:path.join(out,'over-'+k+'.png')})}
 console.log('half width (map px):',Math.round(H*Math.tan(.3)/6));await br.close()})();
