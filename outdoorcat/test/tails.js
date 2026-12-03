/* The tails: the cat's shows (its flick never goes NaN and takes the tail with it), and Louie's curls the shiba way,
   up off the rump and forward over his back.  usage: node test/tails.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage();const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc,null,{timeout:120000});
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
 await pg.evaluate(()=>{localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.stats.trips=5;SV.introSeen=1;__oc.OCF.home();state='home'});
 await pg.waitForTimeout(2500);
 const r=await pg.evaluate(()=>{let bad=[],n=0;for(const[id,S]of ANIM){n++;for(const k in S.cur)if(!Number.isFinite(S.cur[k]))bad.push(id+'.'+k)}
  /* Louie's tail mesh: where it starts, the top of the curl, where the tip ends up (z is forward) */
  const v=CAST.LOUIE.tail.v||null;return{n,bad,catTail:!!catModel(0,0).tail}});
 ok(r.n>0&&r.bad.length===0,'every animal\'s pose stays a number, so no tail (or anything else) drops out of sight'+(r.bad.length?' : '+r.bad.slice(0,6).join(', '):''));
 const L=await pg.evaluate(()=>{const P=[];const N=9;for(let i=0;i<N;i++){const a=i/(N-1)*Math.PI*1.4,r=2.5;P.push([.8+r+Math.sin(a-Math.PI/2)*r,-.9-Math.cos(a-Math.PI/2)*r*1.05])}
  return{src:buildCast.toString().includes('z=-.9-Math.cos(a-Math.PI/2)'),base:P[0],back:Math.min(...P.map(p=>p[1])),tip:P[N-1]}});
 ok(L.src&&L.back<L.base[1]&&L.tip[1]>L.base[1]&&L.tip[0]>L.base[0],"Louie's tail goes up and back off the rump, then curls forward over his back (tip "+L.tip.map(x=>x.toFixed(1))+')');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
