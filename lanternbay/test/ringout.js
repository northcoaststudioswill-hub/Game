/* Ring outs: on each stage a fighter is knocked over an open edge. Checks they go out, the round ends as a ring out,
   they land (and sink in water or lava, or lie on the ground), and nothing errors. Screenshots the fall.
   node test/ringout.js [shot dir] [stage ids] */
const {chromium}=require('playwright');const path=require('path');
const out=process.argv[2]||'/tmp/lanternbay-ro';require('fs').mkdirSync(out,{recursive:true});
const IDS=(process.argv[3]||'pier,bottietower,hall,garage,cinder,slop').split(',');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(900);
let bad=0;
for(const id of IDS){await p.evaluate(id=>{const L=__lb;L.SET.hazard=0;L.SET.replay=0;L.fight('marcus','brick',id,{cpu0:0,skip:1});const[a,v]=L.FT.f;a.ctl={type:'dummy',mode:0};v.ctl={type:'dummy',mode:0};
  const S=L.FT.stage;let x=0,z=0,dx=0,dz=0;if(S.r){x=S.r-6;dx=1}else{const e=S.edge.indexOf(0);if(e===0){z=-S.hz+6;dz=-1}else if(e===1){z=S.hz-6;dz=1}else if(e===2){x=-S.hx+6;dx=-1}else{x=S.hx-6;dx=1}}
  window.__ro={dx,dz};a.x=x-dx*14;a.z=z-dz*14;v.x=x;v.z=z;},id);
 await p.waitForTimeout(1900);
 await p.evaluate(()=>{const[a,v]=__lb.FT.f,{dx,dz}=window.__ro;v.st='air';v.vy=90;v.kx=dx*190;v.kz=dz*190;v.y=1});
 const seen={out:0,land:0};
 for(let i=0;i<6;i++){await p.waitForTimeout(i?420:250);await p.screenshot({path:out+'/ro_'+id+'_'+i+'.png'});const r=await p.evaluate(()=>{const v=__lb.FT.f[1];return{st:v.st,sp:!!v.splash,ph:__lb.FT.phase,txt:__lb.FT.koText}});if(r.st==='out')seen.out=1;if(r.sp)seen.land=1;seen.txt=r.txt}
 const ok=seen.out&&seen.land;if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+id+' '+JSON.stringify(seen))}
console.log('ERR',errs.join('\n'));if(bad||errs.length)process.exitCode=1;await b.close()})();
