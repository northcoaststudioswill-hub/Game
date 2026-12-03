/* The whole street, polished: every junction designed (rounded curb corners, sidewalk round each corner, a crossing on
   each way in), streets running unbroken through their bends, the ground under it all matching, the parking lots laid
   out in rows with islands, lights and cars, driveways in off the road, and the bins round the back of the stores.
   usage: node test/mainroad.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage();const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc,null,{timeout:120000});
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 const j=await ev(()=>{const M=CITY,t={};let corners=0,cross=0,app=0,lump=0,zone=0;
  for(const J of M.juncs){for(const K of J.corners)t[K.type]=(t[K.type]||0)+1;
   /* every street cell round a junction is inside its asphalt or down one of the streets coming in */
   const S=MCELL;for(let r=Math.floor((J.y-J.R)/S);r<=Math.floor((J.y+J.R)/S);r++)for(let c=Math.floor((J.x-J.R)/S);c<=Math.floor((J.x+J.R)/S);c++){const px=c*S+S/2,py=r*S+S/2;if(Math.hypot(px-J.x,py-J.y)>J.R-6)continue;const i=r*M.cols+c;if(M.cg[i]!==1)continue;zone++;
    if(inPoly(J.poly,px,py))continue;if(J.ap.some(A=>plNear(A.P,px,py,J.R+30)[0]<=A.hw+S))continue;lump++}}
  /* a crossing painted on each way into each junction */
  const zebra=[];for(const L of M.ribs.values())for(const q of L)if(q[4]==='#ecece4'&&q[5]===.11)zebra.push([(q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2]);
  for(const J of M.juncs)for(const A of J.ap){if(A.L<A.S+30)continue;app++;const q=plAt(A.P,A.S+5);if(zebra.some(z=>Math.hypot(z[0]-q[0],z[1]-q[1])<A.hw+4))cross++}
  return{n:M.juncs.length,t,lump,zone,app,cross,chains:M.chains.length,edges:MAPDATA.edges.filter(e=>(e[5]||1)!==4).length,mainRuns:M.chains.filter(c=>c.k===3).length}});
 ok(j.n>50&&j.t.fillet>100,'every junction designed: '+j.n+' junctions, '+j.t.fillet+' rounded curb corners, '+(j.t.miter||0)+' straight-on, '+(j.t.round||0)+' round the outside');
 ok(j.lump<j.zone*.01,'no lumps of street left round a junction: '+j.lump+' stray street cells of '+j.zone);
 ok(j.cross/j.app>.9,'a crossing painted on the way into each junction: '+j.cross+' of '+j.app);
 ok(j.chains<j.edges,'streets run unbroken through their bends: '+j.edges+' pieces of street joined into '+j.chains+' runs ('+j.mainRuns+' for the main road)');
 /* curbs: each rounded corner meets the curbs either side of it */
 const c=await ev(()=>{const M=CITY,curb=[];for(const L of M.ribs.values())for(const q of L)if(q[4]==='#c8c4ba')curb.push([(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2]);let n=0,met=0;
  for(const J of M.juncs)J.corners.forEach((K,i)=>{if(K.type!=='fillet')return;const A=J.ap[i],B=J.ap[(i+1)%J.ap.length];if(A.L<A.tL+40||B.L<B.tR+40)return;n++;
   const e0=K.arc[0],e1=K.arc[K.arc.length-1],near=p=>curb.some(c=>Math.hypot(c[0]-p[0],c[1]-p[1])<14);if(near(e0)&&near(e1))met++});return{n,met}});
 ok(c.met/c.n>.85,'the curb runs on round each corner without a gap: '+c.met+' of '+c.n+' corners');
 /* the lots */
 const l=await ev(()=>{const M=CITY;let st=0,bad=0,cars=0,inStall=0,big=0,parkedLots=0,isl=0,lit=0;
  for(const L of M.lots){st+=L.stalls.length;isl+=L.islands.length;lit+=L.islands.filter(i=>i.lit).length;if(L.stalls.length>=10){big++;if(L.stalls.some(s=>s.car))parkedLots++}
   for(const s of L.stalls){for(const[x,y]of[[s.x+2,s.y+2],[s.x+s.w-2,s.y+s.h-2],[s.x+s.w/2,s.y+s.h/2]])if(M.cell(x,y)!==4){bad++;break}}}
  for(const c of M.cars){cars++;const cx=c.x+c.w/2,cy=c.y+c.h/2;if(M.lots.some(L=>L.stalls.some(s=>cx>s.x&&cx<s.x+s.w&&cy>s.y&&cy<s.y+s.h)))inStall++}
  return{lots:M.lots.length,st,bad,big,parkedLots,isl,lit,cars,inStall,drives:(M.lotDrives||[]).length,backs:(M.storeBacks||[]).length,dumps:(M.storeBacks||[]).filter(b=>b.dump&&M.cont.includes(b.dump)).length}});
 ok(l.st>1000&&l.bad===0,'the lots laid out in rows of stalls, every stall on the lot: '+l.st+' stalls in '+l.lots+' lots');
 ok(l.parkedLots>=l.big*.8,'cars parked across the lots, not bunched in a few: '+l.parkedLots+' of '+l.big+' lots with room have some');
 ok(l.inStall>=200,'the parked cars sit in stalls: '+l.inStall+' of '+l.cars+' cars');
 ok(l.isl>50&&l.lit>20,'planted islands at the ends of the rows ('+l.isl+'), lot lights on '+l.lit+' of them');
 ok(l.drives>30,'driveways in off the big roads: '+l.drives);
 ok(l.backs>=30&&l.dumps===l.backs,'round the back of '+l.backs+' stores: a dumpster pad, and every dumpster is one a cat can get into');
 /* nothing stands in the road */
 const r=await ev(()=>{const M=CITY,on=(x,y)=>M.cell(x,y)===1&&M.rk[((y/MCELL)|0)*M.cols+((x/MCELL)|0)]!==4;
  return{h:M.H.filter(h=>on(h.x+h.w/2,h.y+h.h/2)).length,t:M.trees.filter(t=>on(t.x,t.y)).length,l:M.lamps.filter(t=>on(t.x,t.y)).length,b:M.bushes.filter(t=>on(t.x,t.y)).length}});
 ok(r.h+r.t+r.l+r.b===0,'no house, tree, bush or lamp stands in the road ('+[r.h,r.t,r.b,r.l].join(', ')+')');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
