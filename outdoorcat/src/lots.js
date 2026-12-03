/* ---------------- the parking lots, laid out on purpose ----------------
   The trace gives lots as rough patches of grey with thin lines of grass through them (its islands, half drawn).
   lotClean (before anything is built): the thin grass lines through a lot become lot, and specks of lot out in the
   grass become grass, so each lot is one clean patch.
   lotLayout (once the buildings and streets are down): each lot on its own, in the way it fits best (rows running
   east-west or north-south, and where the rows start), gets double rows of stalls with a driving aisle between
   each pair:
   - a stall is painted only if the whole of it is lot, clear of any building, of a shop's entry pad and of the
     driveways in from the road; stalls come in runs of at least three;
   - each run has a wheel stop in every stall, a planted island at each end, and a lot light on every other island;
   - cars are nosed into some of the stalls (they are the same parked cars as ever: solid, and a roof to sit on).
   lotBacks: round the back of each store, a dumpster pad with a screen fence, a stack of pallets and a grease drum.
   M.lots: [{cells,stalls:[{x,y,w,h,horiz,car}],islands:[{x,y}],or}]  M.storeBacks: [{store,x,y,dump}] */
function lotClean(M){const cols=M.cols,rows=M.rows,cg=M.cg;let n=0;
 for(let it=0;it<2;it++){const ch=[];for(let r=2;r<rows-2;r++)for(let c=2;c<cols-2;c++){const i=r*cols+c;if(cg[i]!==0)continue;let lot=0,gr=0;
   for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){const v=cg[i+dr*cols+dc];if(v===4)lot++;else if(v===0)gr++}if(lot>=11&&gr<=12)ch.push(i)}
  for(const i of ch){cg[i]=4;n++}}
 /* specks of lot out on the grass */
 const seen=new Uint8Array(cols*rows);for(let i=0;i<cols*rows;i++){if(seen[i]||cg[i]!==4)continue;const q=[i],comp=[];seen[i]=1;while(q.length&&comp.length<8){const j=q.pop();comp.push(j);for(const k of[j-1,j+1,j-cols,j+cols]){if(k<0||k>=cg.length||seen[k]||cg[k]!==4)continue;seen[k]=1;q.push(k)}}
  if(!q.length&&comp.length<8){let gr=0;for(const j of comp)for(const k of[j-1,j+1,j-cols,j+cols])if(cg[k]===0)gr++;if(gr>=comp.length)for(const j of comp){cg[j]=0;n++}}}
 M.lotClean=n;return n}
const LOTSZ={sw:27,sd:50,aisle:30};
function lotLayout(M,o){const cols=M.cols,rows=M.rows,cg=M.cg,S=MCELL,lotAt=(x,y)=>x>=0&&y>=0&&x<M.w&&y<M.h&&cg[((y/S)|0)*cols+((x/S)|0)]===4;
 const rnd=o.rnd,kept=o.kept,COL=['#c03a3a','#3a6ac0','#e8e0d0','#3a8a5a','#e8b030','#888a90','#2a2a30','#6a3a8a','#d8d8dc','#5a3a2a'];
 /* keep clear: in front of every shop door, and the driveways in */
 const clear=[];for(const m of STORES||[]){const F=storeFrame(m);for(const B of m.bays){const a=F.wp(B.lx-B.bw*.42,F.FD/2),b=F.wp(B.lx+B.bw*.42,F.FD/2+34);clear.push([Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])])}
  if(m.back){const F2=storeFrame(m),a=F2.wp(-F2.FW*.25-14,-F2.FD/2),b=F2.wp(-F2.FW*.25+50,-F2.FD/2-40);clear.push([Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])])}}
 for(const d of M.lotDrives||[]){const ex=d.x+d.nx*60,ey=d.y+d.ny*60;clear.push([Math.min(d.x,ex)-20,Math.min(d.y,ey)-20,Math.max(d.x,ex)+20,Math.max(d.y,ey)+20])}
 const isClear=(x0,y0,x1,y1)=>!clear.some(r=>x0<r[2]&&x1>r[0]&&y0<r[3]&&y1>r[1]);
 /* each lot */
 const seen=new Uint8Array(cols*rows),L=M.lots=[];let total=0,parked=0;
 for(let i0=0;i0<cols*rows;i0++){if(seen[i0]||cg[i0]!==4)continue;const q=[i0],cells=[];seen[i0]=1;let c0=1e9,c1=0,r0=1e9,r1=0;
  while(q.length){const j=q.pop();cells.push(j);const c=j%cols,r=(j/cols)|0;c0=Math.min(c0,c);c1=Math.max(c1,c);r0=Math.min(r0,r);r1=Math.max(r1,r);for(const k of[j-1,j+1,j-cols,j+cols]){if(k<0||k>=cg.length||seen[k]||cg[k]!==4)continue;seen[k]=1;q.push(k)}}
  if(cells.length<60)continue;const X0=c0*S,X1=(c1+1)*S,Y0=r0*S,Y1=(r1+1)*S;
  /* stalls for one way of laying it out: horiz = cars lie east-west (rows run north-south) */
  const stallOk=(x,y,w,h)=>{for(const[px,py]of[[x+2,y+2],[x+w-2,y+2],[x+2,y+h-2],[x+w-2,y+h-2],[x+w/2,y+h/2],[x+w/2,y+2],[x+w/2,y+h-2],[x+2,y+h/2],[x+w-2,y+h/2]])if(!lotAt(px,py))return false;
   return!mapBlocked(M,x+w/2,y+h/2,Math.min(w,h)/2+2)&&isClear(x,y,x+w,y+h)};
  const plan=(horiz,pa,pb)=>{const runs=[],mod=LOTSZ.sd*2+LOTSZ.aisle;
   if(!horiz){for(let y=Y0+pa;y+LOTSZ.sd<=Y1;y+=mod)for(const[yy,back]of[[y,1],[y+LOTSZ.sd,0]]){let run=[];for(let x=X0+pb;x+LOTSZ.sw<=X1+.1;x+=LOTSZ.sw){if(stallOk(x,yy,LOTSZ.sw,LOTSZ.sd))run.push({x,y:yy,w:LOTSZ.sw,h:LOTSZ.sd,horiz:false,back});else{if(run.length>=3)runs.push(run);run=[]}}if(run.length>=3)runs.push(run)}}
   else{for(let x=X0+pa;x+LOTSZ.sd<=X1;x+=mod)for(const[xx,back]of[[x,1],[x+LOTSZ.sd,0]]){let run=[];for(let y=Y0+pb;y+LOTSZ.sw<=Y1+.1;y+=LOTSZ.sw){if(stallOk(xx,y,LOTSZ.sd,LOTSZ.sw))run.push({x:xx,y,w:LOTSZ.sd,h:LOTSZ.sw,horiz:true,back});else{if(run.length>=3)runs.push(run);run=[]}}if(run.length>=3)runs.push(run)}}
   return runs};
  let best=null,bn=0;for(const horiz of[false,true])for(let pa=0;pa<LOTSZ.sd*2+LOTSZ.aisle;pa+=26)for(let pb=0;pb<LOTSZ.sw;pb+=9){const R=plan(horiz,pa,pb),n=R.reduce((a,r)=>a+r.length,0);if(n>bn){bn=n;best={horiz,R}}}
  /* a patch with no room for a stall and no building beside it is a stain on the grass, not a lot: lawn again */
  if(!best&&!M.solids.some(q=>!q.car&&q.w*q.h>400&&q.x<X1+24&&q.x+q.w>X0-24&&q.y<Y1+24&&q.y+q.h>Y0-24&&cells.some(j=>{const cx=(j%cols)*S+S/2,cy=((j/cols)|0)*S+S/2;return cx>q.x-24&&cx<q.x+q.w+24&&cy>q.y-24&&cy<q.y+q.h+24}))){for(const j of cells)cg[j]=0;M.lotGone=(M.lotGone||0)+cells.length;continue}
  /* trim each lot to what it is for: its rows of stalls and their aisles, an apron along the walls of the buildings on it,
     and where it meets the street; the ragged rest of the trace's patch goes back to lawn */
  {const B=M.solids.filter(q=>!q.car&&q.w*q.h>400&&q.x<X1+40&&q.x+q.w>X0-40&&q.y<Y1+40&&q.y+q.h>Y0-40);let cut=0;const ST=best?best.R.flat():[];
   for(const j of cells){const cx=(j%cols)*S+S/2,cy=((j/cols)|0)*S+S/2;let d=1e9;for(const q of B){const dx=Math.max(q.x-cx,0,cx-q.x-q.w),dy=Math.max(q.y-cy,0,cy-q.y-q.h);d=Math.min(d,Math.hypot(dx,dy))}
    if(d>40&&ST.some(t=>cx>t.x-34&&cx<t.x+t.w+34&&cy>t.y-34&&cy<t.y+t.h+34))d=0;
    if(d>40){let road=false;for(const k of[j-1,j+1,j-cols,j+cols,j-2,j+2,j-2*cols,j+2*cols])if(cg[k]===1||cg[k]===2)road=true;if(!road){cg[j]=0;cut++}}}
   M.lotTrim=(M.lotTrim||0)+cut}
  const lot={cells:cells.length,stalls:[],islands:[],or:best?(best.horiz?'h':'v'):null,x0:X0,y0:Y0,x1:X1,y1:Y1,R:best?best.R:[]};L.push(lot);if(best)total+=bn}
 /* then paint them, and park an even share of cars in every lot */
 const share=Math.min(.45,260/Math.max(1,total));
 for(const lot of L){for(const run of lot.R){
   /* the paint: a line each side of every stall, a wheel stop at its head */
   const h=run[0].horiz;opAt(M,run[0].x,run[0].y,b=>{for(const s of run){if(!h){b.box(s.x,.14,s.y+s.h/2,1.1,.2,s.h-4,'#ecece4');const wy=s.back?s.y+4:s.y+s.h-4;b.box(s.x+s.w/2,.45,wy,9,.9,1.6,'#a8a49c','#bcb8b0')}
     else{b.box(s.x+s.w/2,.14,s.y,s.w-4,.2,1.1,'#ecece4');const wx=s.back?s.x+4:s.x+s.w-4;b.box(wx,.45,s.y+s.h/2,1.6,.9,9,'#a8a49c','#bcb8b0')}}
    const e=run[run.length-1];if(!h)b.box(e.x+e.w,.14,e.y+e.h/2,1.1,.2,e.h-4,'#ecece4');else b.box(e.x+e.w/2,.14,e.y+e.h,e.w-4,.2,1.1,'#ecece4')});
   /* the cars */
   for(const s of run){const cx=s.x+s.w/2,cy=s.y+s.h/2;if(rnd()<share&&!kept(cx,cy,30)&&!mapBlocked(M,cx,cy,Math.min(s.w,s.h)/2)){if(!h)car(M,s.x+2.5,s.back?s.y+2:s.y+s.h-48,COL[(parked*7)%COL.length],false);else car(M,s.back?s.x+2:s.x+s.w-48,s.y+2.5,COL[(parked*7)%COL.length],true);s.car=true;parked++}lot.stalls.push(s)}
   /* an island at each end of the run, planted; a light on every other one */
   for(const[k,s]of[[0,run[0]],[1,run[run.length-1]]]){const ix=!h?(k?s.x+s.w+1:s.x-11):s.x,iy=!h?s.y:(k?s.y+s.h+1:s.y-11),iw=!h?10:s.w,ih=!h?s.h:10;
    let ok=true;for(const[px,py]of[[ix+1,iy+1],[ix+iw-1,iy+1],[ix+1,iy+ih-1],[ix+iw-1,iy+ih-1]])if(!lotAt(px,py)||mapBlocked(M,px,py,1))ok=false;if(!ok)continue;
    const cx=ix+iw/2,cy=iy+ih/2,lit=lot.islands.length%2===0;lot.islands.push({x:cx,y:cy,lit});
    opAt(M,cx,cy,b=>{b.box(cx,.4,cy,iw,.8,ih,'#c8c4ba','#d4d0c6');b.box(cx,.82,cy,iw-1.6,.1,ih-1.6,'#3e8a3a','#4a9a40');
     if(lit){b.cyl(cx,0,cy,1.4,1.1,46,6,'#3a3e46','#5a606a');for(const d of[-1,1]){const hx=!h?cx:cx+d*6,hz=!h?cy+d*6:cy;b.box((cx+hx)/2,46,(cy+hz)/2,!h?1:12,1,!h?12:1,'#3a3e46');b.box(hx,45,hz,4,1.6,4,'#3a3e46','#fff3c0')}}});
    if(lit)M.lamps.push({x:cx,y:cy});else bush(M,cx,cy,5+rnd()*2)}}delete lot.R}
 M.lotDbg={stalls:total,parked,lots:L.length};return L}
/* round the back of each store: somewhere for the bins */
function lotBacks(M,o){const B=M.storeBacks=[];for(const m of STORES||[]){if(!m.back||!m.bays.length)continue;const F=storeFrame(m);
  /* along the back wall, off to the side of the service door */
  for(const side of[1,-1]){const lx=-F.FW*.25+side*30,p=F.wp(lx,-F.FD/2-14);if(Math.abs(lx)>F.FW/2-22)continue;
   let ok=true;for(const a of[-30,0,30])for(const d of[6,14,26,34]){const q=F.wp(lx+a,-F.FD/2-d);const cc=M.cell(q[0],q[1]);if(mapBlocked(M,q[0],q[1],2)||cc===1||cc===2||cc===9||cc===8||M.limY&&q[1]<M.limY(q[0])+50)ok=false}
   {const q=F.wp(lx-side*36,-F.FD/2-10);if(mapBlocked(M,q[0],q[1],8))ok=false}if(!ok)continue;
   const d=o.dumpAt(p[0],p[1]);B.push({store:m,x:p[0],y:p[1],dump:d});
   /* the pad, a screen fence behind and to one side, pallets and a drum beside */
   opAt(M,p[0],p[1],b=>{b.xf(F.cx,0,F.cz,0,F.ry,0);const z=-F.FD/2-14;b.box(lx,.1,z,56,.2,30,'#a8a49c','#bcb8b0');
    b.box(lx,7,z-14,52,14,1.4,'#6a5038','#8a6a48');for(let k=-24;k<=24;k+=4)b.box(lx+k,7,z-14.9,.5,14,.3,'#5a4230');b.box(lx+side*26,7,z-1,1.4,14,28,'#6a5038','#8a6a48');
    const px=lx-side*36;for(let k=0;k<3;k++)b.box(px,1+k*2.2,z+4,14,1.6,12,'#9a7a50','#b8946a');b.cyl(px,0,z-8,4,4,10,8,'#2a5a8a','#3a6a9a');b.rst()});
   const pp=F.wp(lx-side*36,-F.FD/2-10);solid(M,pp[0]-7,pp[1]-7,14,14,true);M.solids[M.solids.length-1].vault=true;break}}
 return B}
