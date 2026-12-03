/* The streets as they really run: kinds of street, sidewalks, houses facing their street, the real shops.  usage: node test/streets.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 const a=await ev(()=>{const M=CITY,n=[0,0,0,0,0];for(const v of M.rk)n[v]++;const E=MAPDATA.edges,k=[0,0,0,0,0];for(const e of E)k[e[5]||0]++;
  /* each kind of street is its own width */
  const hw=K=>{const L=E.filter(e=>e[5]===K).map(e=>e[2]);return L.reduce((a,b)=>a+b,0)/Math.max(1,L.length)};
  /* a house faces the side its nearest street is on */
  let good=0,tot=0;for(const h of M.H){if(h.kind!=='house'||h===M.homeH||h===M.marH)continue;tot++;const S=[[h.x+h.w/2,h.y+h.h,0,1],[h.x+h.w/2,h.y,0,-1],[h.x+h.w,h.y+h.h/2,1,0],[h.x,h.y+h.h/2,-1,0]];let bd=1e9,bf=0;
   S.forEach(([x,y,dx,dy],f)=>{for(let t=2;t<400;t+=3)if(M.cell(x+dx*t,y+dy*t)===1){if(t<bd-3){bd=t;bf=f}break}});if(bf===h.face)good++}
  /* sidewalks run along the streets: most street edges have one */
  let edge=0,walked=0;for(let r=1;r<M.rows-1;r+=3)for(let c=1;c<M.cols-1;c+=3){const i=r*M.cols+c;if(M.cg[i]!==1||M.rk[i]===4)continue;for(const j of[i-1,i+1,i-M.cols,i+M.cols])if(M.cg[j]!==1){edge++;if(M.cg[j]===2)walked++;break}}
  return{n,k,hw:[hw(1),hw(2),hw(3)],face:good/tot,walk:walked/edge,shops:(M.shops||[]).map(s=>s.name),places:PLACES.map(p=>p[0]),streets:new Set(STREETS.map(s=>s[0])).size}});
 ok(a.n[1]>0&&a.n[2]>0&&a.n[3]>0,'three kinds of street on the ground: side streets '+a.n[1]+', avenues '+a.n[2]+', the main road '+a.n[3]+' cells');
 ok(a.hw[2]>a.hw[1]&&a.hw[1]>a.hw[0],'the main road is widest, then the avenues, then the side streets ('+a.hw.slice().reverse().map(v=>v.toFixed(1)).join(' > ')+')');
 ok(a.face>.85,'houses face their own street: '+Math.round(a.face*100)+'%');
 ok(a.walk>.6,'sidewalks along the streets: '+Math.round(a.walk*100)+'% of street edges');
 ok(a.shops.length>=15&&a.shops.every(n=>a.places.includes(n)),'the real shops, with invented names, each a place you can walk into the name of ('+a.shops.length+': '+a.shops.slice(0,5).join(', ')+'...)');
 ok(a.streets>=40,'every street has an invented name along it ('+a.streets+' names)');
 const b=await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.stats.trips=5;__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();
  const s=CITY.shops[0];let nm='';for(let t=0;t<60&&!nm;t+=4)for(const[dx,dy]of[[0,1],[0,-1],[1,0],[-1,0]]){const x=s.x+dx*(t+30),y=s.y+dy*(t+30);const n=areaName(CITY,x,y);if(n===s.name){nm=n;break}}
  miniBuild();const L=mapLegend().map(e=>e[1]);return{nm,want:s.name,leg:L.some(t=>/MAIN ROAD/.test(t))&&L.some(t=>/SHOPS/.test(t)),w:MINI.width}});
 ok(b.nm===b.want,'walk up to a shop and its name shows: '+b.want);
 ok(b.leg,'the map key says which street is which, and marks the shops');
 const c=await ev(()=>{let on=0,n=0;for(const E of NETW.edges){if(E.link)continue;for(let s=0;s<=E.len;s+=20){const q=edgeAt(E,s);n++;if(CITY.cell(q[0],q[1])===1)on++}}return{n:NETW.edges.length,on:on/n}});
 ok(c.n>100&&c.on>.97,'the traffic network runs down the middle of the streets ('+Math.round(c.on*100)+'% of it on the road)');
 const n=await ev(()=>{const M=CITY;if(!M.limY)return null;let roadPast=0,shops=0,fenced=0,tries=0;
  for(let x=20;x<M.w;x+=40){const L=M.limY(x);for(let y=10;y<L-20;y+=30)if(M.cell(x,y)===1)roadPast++;
   const step=[0,-1];let px=x,py=L+30;for(let t=0;t<90&&py>L-60;t++){if(mapBlocked(M,px,py-3,4))break;py-=3}tries++;if(py>L-40)fenced++}
  /* the main road now runs right across the top of town, with its north side built */
  let mainEast=0;for(let y=0;y<M.h;y+=6)if(M.cell(M.w-8,y)===1&&M.rk[((y/MCELL)|0)*M.cols+(((M.w-8)/MCELL)|0)]===3)mainEast++;
  for(const s of M.shops||[])if(s.y<NY*MU)shops++;return{roadPast,fenced:fenced/tries,mainEast,shops,ny:NY}});
 ok(n&&n.roadPast===0,'the town ends north of the shops on the main road: no street goes on past the town limit');
 ok(n&&n.fenced>.95,'a fence runs all along the town limit ('+Math.round(n.fenced*100)+'% of it stops the cat)');
 ok(n&&n.mainEast>0&&n.shops>=3,'the main road runs right across to the east edge, with '+n.shops+' shops on the new north side');
 const rp=await ev(()=>{const M=CITY,U=MU;let walks=0,curbs=0,yel=0,off=0,yelIn=0;const deg={};for(const e of MAPDATA.edges){deg[e[0]]=(deg[e[0]]||0)+1;deg[e[1]]=(deg[e[1]]||0)+1}
  const J=[];for(const n in deg)if(deg[n]>=3){const N=MAPDATA.nodes[n];J.push([N[0]*U,N[1]*U])}
  for(const L of M.ribs.values())for(const q of L){const x=(q[0][0]+q[2][0])/2,z=(q[0][1]+q[2][1])/2;if(q[4]==='#c8c4ba')curbs++;else if(q[5]===.05)walks++;else if(q[4]==='#e8c040'){yel++;if(J.some(j=>Math.hypot(j[0]-x,j[1]-z)<14))yelIn++}if(x<0||z<0||x>M.w||z>M.h)off++}
  return{walks,curbs,yel,yelIn,off}});
 ok(rp.walks>2000&&rp.curbs>2000,'smooth sidewalks and a curb along the streets ('+rp.walks+' pieces of sidewalk, '+rp.curbs+' of curb)');
 ok(rp.yel>500&&rp.yelIn===0,'the yellow lines run unbroken and stop short of every junction ('+rp.yel+' pieces, '+rp.yelIn+' inside a junction)');
 ok(rp.off>100,'a street that reaches the side of the map runs on past it, out of sight ('+rp.off+' pieces beyond the edge)');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
