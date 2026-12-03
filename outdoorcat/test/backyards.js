/* Back yards, checked one by one: no two overlap, every fence runs on open lawn and meets the house, every fenced
   yard can be walked into through its gate, and what is in a yard sits inside it and clear of the rest.  usage: node test/backyards.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage();const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
 const a=await pg.evaluate(()=>{const M=CITY,Y=M.yardList,out={n:Y.length,fenced:Y.filter(y=>y.fenced).length,overlap:[],fenceBad:[],corner:[],unreach:[],thing:[],gate:[]};
  /* 1. no two yards overlap */
  const G=6,gw=Math.ceil(M.w/G),own=new Int32Array(gw*Math.ceil(M.h/G)).fill(-1);
  Y.forEach((y,i)=>{for(let r=Math.floor((y.y0+1)/G);r<=Math.floor((y.y1-1)/G);r++)for(let c=Math.floor((y.x0+1)/G);c<=Math.floor((y.x1-1)/G);c++){const k=r*gw+c;if(own[k]>=0&&own[k]!==i){if(out.overlap.length<5)out.overlap.push([i,own[k]]);out.overlapN=(out.overlapN||0)+1}own[k]=i}});
  /* 2. every back-yard fence on open lawn: no building, street, sidewalk, lot, water or anything standing there */
  const inBld=(x,y)=>M.blds.some(B=>x>B.x+.5&&x<B.x+B.w-.5&&y>B.y+.5&&y<B.y+B.h-.5);
  for(const f of M.fences.filter(f=>f.yard)){const L=Math.hypot(f.x1-f.x0,f.y1-f.y0);for(let t=3;t<=L-3;t+=3){const x=f.x0+(f.x1-f.x0)*t/L,y=f.y0+(f.y1-f.y0)*t/L,c=M.cell(x,y);
   const hit=c!==0?'ground '+c:inBld(x,y)?'building':solidsNear(M,x-2,y-2,x+2,y+2).some(s=>!s.fence&&x>s.x-1&&x<s.x+s.w+1&&y>s.y-1&&y<s.y+s.h+1)?'something standing':null;
   if(hit){out.fenceBad.push([Math.round(x),Math.round(y),hit]);break}}}
  /* 2b. no two fences cross each other (an X); meeting at a corner or a T is fine */
  {const F=M.fences.filter(f=>f.yard),Hz=F.filter(f=>f.y0===f.y1),Vt=F.filter(f=>f.x0===f.x1);out.cross=0;
   for(const h of Hz){const x0=Math.min(h.x0,h.x1),x1=Math.max(h.x0,h.x1);for(const v of Vt){const y0=Math.min(v.y0,v.y1),y1=Math.max(v.y0,v.y1);if(v.x0>x0+2&&v.x0<x1-2&&h.y0>y0+2&&h.y0<y1-2)out.cross++}}}
  /* 3. the fence meets the house at its back corners (no gap to squeeze through but the gate) */
  for(const y of Y){if(!y.fenced)continue;for(const p of y.hu){const near=M.fences.some(f=>{if(!f.yard)return false;const vx=f.x1-f.x0,vy=f.y1-f.y0,L=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((p[0]-f.x0)*vx+(p[1]-f.y0)*vy)/L));return Math.hypot(p[0]-f.x0-vx*t,p[1]-f.y0-vy*t)<1});if(!near)out.corner.push(p.map(Math.round))}}
  /* 4. every fenced yard can be walked into, through its gate, from home */
  const g=4,cols=Math.ceil(M.w/g),rows=Math.ceil(M.h/g),seen=new Uint8Array(cols*rows),free=(c,r)=>!mapBlocked(M,c*g+g/2,r*g+g/2,5);const q=[[M.home.x/g|0,M.home.y/g|0]];seen[q[0][1]*cols+q[0][0]]=1;
  while(q.length){const[c,r]=q.pop();for(const[dc,dr]of[[1,0],[-1,0],[0,1],[0,-1]]){const C=c+dc,R=r+dr;if(C<0||R<0||C>=cols||R>=rows||seen[R*cols+C]||!free(C,R))continue;seen[R*cols+C]=1;q.push([C,R])}}
  for(const y of Y){if(!y.fenced)continue;let any=false;for(let r=Math.floor((y.y0+8)/g);r<=Math.floor((y.y1-8)/g)&&!any;r++)for(let c=Math.floor((y.x0+8)/g);c<=Math.floor((y.x1-8)/g);c++)if(seen[r*cols+c]){any=true;break}if(!any)out.unreach.push([Math.round((y.x0+y.x1)/2),Math.round((y.y0+y.y1)/2)])}
  /* 5. what is in a yard sits inside it, clear of the fence and of each other */
  for(const y of Y){const T=y.things;for(let i=0;i<T.length;i++){const[x,z,r,k]=T[i];if(x-r*.6<y.x0-2||x+r*.6>y.x1+2||z-r*.6<y.y0-2||z+r*.6>y.y1+2)out.thing.push([k,'outside its yard']);
   for(let j=i+1;j<T.length;j++)if(Math.hypot(T[j][0]-x,T[j][1]-z)<T[j][2]+r-2)out.thing.push([k,T[j][3],'on top of each other'])}}
  return out});
 ok(a.n>800&&a.fenced>300,'back yards laid out: '+a.n+' ('+a.fenced+' fenced)');
 ok(!a.overlapN,'no two yards overlap'+(a.overlapN?' ('+a.overlapN+' cells, e.g. '+JSON.stringify(a.overlap)+')':''));
 ok(!a.fenceBad.length,'every fence runs on open lawn: no house, street, sidewalk, lot, tree or shed in its way'+(a.fenceBad.length?' ('+a.fenceBad.length+': '+JSON.stringify(a.fenceBad.slice(0,4))+')':''));
 ok(!a.cross,'no two fences cross each other'+(a.cross?' ('+a.cross+')':''));
 ok(!a.corner.length,'every fence meets the back corners of its house'+(a.corner.length?' ('+a.corner.length+' gaps, e.g. '+JSON.stringify(a.corner.slice(0,3))+')':''));
 ok(!a.unreach.length,'every fenced yard can be walked into through its gate'+(a.unreach.length?' ('+a.unreach.length+' cannot: '+JSON.stringify(a.unreach.slice(0,4))+')':''));
 ok(!a.thing.length,'what is in each yard sits inside it, clear of the others'+(a.thing.length?' ('+a.thing.length+': '+JSON.stringify(a.thing.slice(0,4))+')':''));
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
