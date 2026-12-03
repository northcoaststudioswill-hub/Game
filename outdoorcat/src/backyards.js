/* =====================================================================
   OUTDOOR CAT — THE BACK YARDS
   Every house with room behind it has a back yard of its own, out to the
   property line (halfway to the house behind, or to the street, the lot or
   the park): a fence round it (wood privacy, white picket or chain link,
   or none) with a side gate, a patio or deck off the back of the house,
   and what people keep out back: a shed, a swing set, a trampoline, an
   above-ground pool, raised garden beds, a sandbox, a doghouse, a fire pit
   and chairs, a clothesline, a playhouse, a kiddie pool, a hammock, the
   compost bins, a bird bath, a vegetable patch, bushes along the fence.
   Fences are perches (jump up, walk along, hop down the other side); the
   gate lets anything that cannot jump through (Louie). Placed from where
   things are, so each yard is the same every time.
   ===================================================================== */
'use strict';
function backyards(M){const S=MCELL,G=6,gw=Math.ceil(M.w/G),gh=Math.ceil(M.h/G),claim=new Uint8Array(gw*gh);
 /* where buildings stand (coarse), to find the house behind */
 const bg=new Uint8Array(gw*gh);for(const B of M.blds)for(let y=Math.floor(B.y/G);y<=Math.floor((B.y+B.h)/G);y++)for(let x=Math.floor(B.x/G);x<=Math.floor((B.x+B.w)/G);x++)if(x>=0&&y>=0&&x<gw&&y<gh)bg[y*gw+x]=1;
 const inB=(x,y)=>{const c=Math.floor(x/G),r=Math.floor(y/G);return c>=0&&r>=0&&c<gw&&r<gh&&bg[r*gw+c]};
 const grass=(x,y)=>x>0&&y>0&&x<M.w&&y<M.h&&M.cell(x,y)===0;
 const nearWild=(x,y)=>(M.wilds||[]).some(W=>Math.hypot(W.x-x,W.y-y)<W.R+50)||(M.site&&x>M.site.x-40&&x<M.site.x+M.site.w+40&&y>M.site.y-40&&y<M.site.y+M.site.h+40);
 /* a fence is already there only if one runs right along it (within 4) for nearly all its length; otherwise build it */
 const FN=[];const dupFence=(a,b)=>FN.some(f=>{const hz=a[1]===b[1];if((f[1]===f[3])!==hz)return false;const L=hz?Math.abs(b[0]-a[0]):Math.abs(b[1]-a[1]);
  if(hz){if(Math.abs(f[1]-a[1])>4)return false;const o=Math.min(Math.max(f[0],f[2]),Math.max(a[0],b[0]))-Math.max(Math.min(f[0],f[2]),Math.min(a[0],b[0]));return o>=L*.92}
  if(Math.abs(f[0]-a[0])>4)return false;const o=Math.min(Math.max(f[1],f[3]),Math.max(a[1],b[1]))-Math.max(Math.min(f[1],f[3]),Math.min(a[1],b[1]));return o>=L*.92});
 const STY=[['privacy','#9a7048',16],['picket','#f2efe6',10],['chain','#9aa0a6',12],['privacy','#7a5a3a',16],['picket','#f2efe6',10]];
 /* a stretch of fence: solid, a perch, and its look (in pieces so each sits in its own piece of town) */
 let CURY=null;
 /* only the stretch no fence already runs along (within 4): two yards side by side share one fence, not two */
 const fence=(x0,y0,x1,y1,st)=>{if(Math.hypot(x1-x0,y1-y0)<2)return;const hz0=y0===y1;let segs=[[hz0?x0:y0,hz0?x1:y1]];
  for(const f of FN){if((f[1]===f[3])!==hz0)continue;if(hz0?Math.abs(f[1]-y0)>4:Math.abs(f[0]-x0)>4)continue;const c0=Math.min(hz0?f[0]:f[1],hz0?f[2]:f[3]),c1=Math.max(hz0?f[0]:f[1],hz0?f[2]:f[3]);
   segs=segs.flatMap(([a,b])=>{if(c1<=a||c0>=b)return[[a,b]];const o=[];if(c0>a)o.push([a,c0]);if(c1<b)o.push([c1,b]);return o})}
  for(const[a,b]of segs)if(b-a>=2)fence1(hz0?a:x0,hz0?y0:a,hz0?b:x1,hz0?y1:b,st)};
 const fence1=(x0,y0,x1,y1,st)=>{FN.push([x0,y0,x1,y1]);const[kind,col,ht]=st,hz=x0===x1;
  solid(M,Math.min(x0,x1)-(hz?1.5:0),Math.min(y0,y1)-(hz?0:1.5),hz?3:Math.abs(x1-x0),hz?Math.abs(y1-y0):3);const so=M.solids[M.solids.length-1];so.fence=1;const fo={x0,y0,x1,y1,ht,yard:1};(M.fences||(M.fences=[])).push(fo);
  /* its look is made once every yard is known to be reachable (see the end) */
  if(CURY)CURY.fs.push({so,fo,look:()=>fenceLook(x0,y0,x1,y1,kind,col,ht,hz)});else fenceLook(x0,y0,x1,y1,kind,col,ht,hz)};
 const fenceLook=(x0,y0,x1,y1,kind,col,ht,hz)=>{
  const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(L/140));for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,ax=x0+(x1-x0)*a,ay=y0+(y1-y0)*a,bx=x0+(x1-x0)*b,by=y0+(y1-y0)*b,mx=(ax+bx)/2,my=(ay+by)/2,l=Math.hypot(bx-ax,by-ay),yaw=hz?0:Math.PI/2;
   opAt(M,mx,my,q=>{q.xf(mx,0,my,0,yaw,0);const sd=shade(col,.78);
    /* one panel and a few posts a piece (a post every board would cost the phone too much) */
    const posts=l/Math.max(1,Math.round(l/(LITE?140:70)));
    if(kind==='privacy')q.box(0,ht/2,0,1.6,ht,l,sd,col);
    else if(kind==='picket')q.box(0,ht*.48,0,1,ht*.86,l,sd,col);
    else q.box(0,ht/2,0,.5,ht,l,shade(col,.9),'#c8ccd0');
    for(let z=-l/2;z<=l/2+.1;z+=posts)q.box(0,ht/2+.5,z,2.2,ht+1,2.2,shade(col,.6),shade(col,.9));
    q.rst()})}};
 const H=M.H.filter(h=>h.kind==='house'&&h!==M.homeH&&h!==M.marH);let yards=0,items={};const add=k=>{items[k]=(items[k]||0)+1};M.yardList=[];
 /* something already standing on a spot (not counting fences, which are checked on their own) */
 const thing=(x,y,r)=>{const L=solidsNear(M,x-r,y-r,x+r,y+r);for(const s of L){if(s.fence)continue;if(x>s.x-r&&x<s.x+s.w+r&&y>s.y-r&&y<s.y+s.h+r)return true}return M.cont.some(c=>Math.abs(c.x-x)<r+8&&Math.abs(c.y-y)<r+8)};
 const fenceAt=(x,y,r)=>(M.fences||[]).some(f=>x>Math.min(f.x0,f.x1)-r&&x<Math.max(f.x0,f.x1)+r&&y>Math.min(f.y0,f.y1)-r&&y<Math.max(f.y0,f.y1)+r);
 const claimed=(x0,y0,x1,y1)=>{for(let y=Math.floor(y0/G);y<=Math.floor(y1/G);y++)for(let x=Math.floor(x0/G);x<=Math.floor(x1/G);x++)if(x>=0&&y>=0&&x<gw&&y<gh&&claim[y*gw+x])return true;return false};
 /* a fence line is clear if every step along it is open lawn: no building, street, sidewalk, lot, water, tree, shed or other yard's things */
 const lineClear=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<=L;t+=3){const x=a[0]+(b[0]-a[0])*t/L,y=a[1]+(b[1]-a[1])*t/L;if(!grass(x,y)||inB(x,y)||thing(x,y,3))return false}return true};
 for(const h of H){const f=h.face||0,d=[[0,1],[0,-1],[1,0],[-1,0]][f],l=[Math.abs(d[1]),Math.abs(d[0])],fd=f<2?h.h:h.w,hw=f<2?h.w:h.h,cx=h.x+h.w/2,cy=h.y+h.h/2;
  const P=(u,v)=>[cx+l[0]*u-d[0]*(fd/2+v),cy+l[1]*u-d[1]*(fd/2+v)],r=hh(cx,cy,71),r2=hh(cy,cx,72),r3=hh(cx+cy,cx,73);
  const box=(u0,u1,v0,v1)=>{const a=P(u0,v0),b=P(u1,v1);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]};
  /* how deep: out the back until the grass ends; halfway if it is another house */
  let D=170;for(const u of[-hw/2+5,0,hw/2-5]){let t=4;for(;t<200;t+=4){const p=P(u,t);if(inB(p[0],p[1])){t=t/2;break}if(!grass(p[0],p[1])){t-=6;break}}D=Math.min(D,t)}
  D=Math.min(D,150);if(D<44)continue;
  /* how wide: out past each side of the house, halfway to the next house */
  const side=(s)=>{let t=2;for(;t<44;t+=3){const p=P(s*(hw/2+t),D*.5),q=P(s*(hw/2+t),8);if(inB(p[0],p[1])||inB(q[0],q[1])){t=t/2;break}if(!grass(p[0],p[1])){t-=4;break}}return Math.max(0,Math.min(t,34))};
  let sl=side(-1),sr=side(1);
  /* never into a yard already laid out: pull the back in, then the sides, until it fits */
  let ok=false;for(let k=0;k<40;k++){const B=box(-hw/2-sl,hw/2+sr,1,D);if(!claimed(B[0]+1,B[1]+1,B[2]-1,B[3]-1)){ok=true;break}if(D>50)D-=6;else if(sl>0||sr>0){sl=Math.max(0,sl-4);sr=Math.max(0,sr-4)}else break}
  if(!ok||D<44)continue;
  /* the fence lines must be clear lawn: if one is not, bring that side in (or the back), and try again */
  let U0=-hw/2-sl,U1=hw/2+sr,fenced=r<.6;
  if(fenced){let tries=0;for(;tries<24;tries++){U0=-hw/2-sl;U1=hw/2+sr;
    const back=lineClear(P(U0,D),P(U1,D)),left=lineClear(P(U0,2),P(U0,D)),right=lineClear(P(U1,2),P(U1,D));
    if(back&&left&&right)break;if(!back&&D>50)D-=6;if(!left&&sl>0)sl=Math.max(0,sl-4);if(!right&&sr>0)sr=Math.max(0,sr-4);if((!left&&sl===0)||(!right&&sr===0)||(!back&&D<=50)){fenced=false;break}}
   if(tries>=24)fenced=false}
  U0=-hw/2-sl;U1=hw/2+sr;const B=box(U0,U1,1,D),X0=B[0],Y0=B[1],X1=B[2],Y1=B[3];
  if(nearWild((X0+X1)/2,(Y0+Y1)/2))continue;
  for(let y=Math.floor(Y0/G);y<=Math.floor(Y1/G);y++)for(let x=Math.floor(X0/G);x<=Math.floor(X1/G);x++)if(x>=0&&y>=0&&x<gw&&y<gh)claim[y*gw+x]=1;yards++;
  const Y={h,x0:X0,y0:Y0,x1:X1,y1:Y1,fenced:false,gate:null,things:[],fs:[]};M.yardList.push(Y);CURY=Y;
  /* no fence round a pet's bowl (or anything else meant to be reached that sits there) */
  const inYard=(x,y)=>x>X0-6&&x<X1+6&&y>Y0-6&&y<Y1+6,keepOpen=(M.bowls||[]).some(b=>inYard(b.x,b.y))||M.ext.some(e=>inYard(e.x,e.y))||Object.values(M.quest||{}).some(q=>q&&inYard(q.x,q.y));
  /* the fence: from each back corner of the house out to the side, back to the property line, across the back.
     The gate goes in a side that opens onto open ground (not into the next yard); failing that, in the back. */
  if(fenced&&!keepOpen){const st=STY[(r2*STY.length)|0],g0=6,g1=22;
   const opens=(s)=>{const u=s<0?U0-10:U1+10,p=P(u,(g0+g1)/2);return grass(p[0],p[1])&&!inB(p[0],p[1])&&!thing(p[0],p[1],6)&&!fenceAt(p[0],p[1],6)&&!claimed(p[0]-2,p[1]-2,p[0]+2,p[1]+2)};
   const pref=r3<.5?-1:1;let gs=opens(pref)?pref:opens(-pref)?-pref:0,gBack=false;
   if(!gs){const p=P((U0+U1)/2,D+10);if(grass(p[0],p[1])&&!inB(p[0],p[1])&&!thing(p[0],p[1],6)&&!fenceAt(p[0],p[1],6))gBack=true}
   if(gs||gBack){
    for(const s of[-1,1]){const u=s<0?U0:U1,hu=s*hw/2;
     /* the short run from the house's back corner out to the side fence */
     if(Math.abs(u-hu)>.5){const a=P(hu,0),b=P(u,0);fence(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),st)}
     const a=P(u,0),b=P(u,D);if(s===gs){const ga=P(u,g0),gb=P(u,g1);fence(Math.min(a[0],ga[0]),Math.min(a[1],ga[1]),Math.max(a[0],ga[0]),Math.max(a[1],ga[1]),st);fence(Math.min(gb[0],b[0]),Math.min(gb[1],b[1]),Math.max(gb[0],b[0]),Math.max(gb[1],b[1]),st);Y.gate=P(u,(g0+g1)/2)}
     else fence(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),st)}
    if(gBack){const um=(U0+U1)/2,a=P(U0,D),b=P(um-8,D),c=P(um+8,D),e=P(U1,D);for(const[p,q]of[[a,b],[c,e]])fence(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),st);Y.gate=P(um,D)}
    else{const a=P(U0,D),b=P(U1,D);fence(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),st)}
    Y.fenced=true;Y.hu=[P(-hw/2,0),P(hw/2,0)];add('fence')}}
  /* the patio or deck off the back of the house */
  if(r2<.65){const pw=Math.min(hw*.7,64),pd=20,deck=r3<.45,p=P(0,pd/2+1),cl=['#e84a4a','#3a8ae8','#f8c830','#58b848'][(r*4)|0];Y.things.push([p[0],p[1],pd/2+2,'patio']);Y.patio={x:p[0],y:p[1],grill:!(r>.4),pw,deck,f};
   opAt(M,p[0],p[1],q=>{q.xf(p[0],0,p[1],0,f<2?0:Math.PI/2,0);q.box(0,deck?2:.25,0,pw,deck?4:.5,pd,deck?'#7a5638':'#b8b4aa',deck?'#a07a50':'#ccc8be');
    if(deck)for(let x=-pw/2+4;x<pw/2;x+=8)q.box(x,4.05,0,.4,.1,pd,'#8a6440');
    if(r>.4){q.cyl(-pw*.2,0,0,3.6,3.6,7,8,'#e8e8e8','#f4f4f4');q.cyl(-pw*.2,7,0,.6,.6,10,4,'#c8c8c8');q.cyl(-pw*.2,15,0,11,0,4,8,cl,shade(cl,1.1))}
    else{q.box(pw*.25,6,0,7,4,5,'#2a2a30','#3a3a40');q.box(pw*.25,3,0,1,6,1,'#2a2a30');for(const u of[-8,-1])q.box(u,3,3,5,1,5,cl),q.box(u,6,5.4,5,6,.8,cl)}
    q.rst()});add(deck?'deck':'patio')}
  /* what is out back: one or two things along the back half; each clear of the fence, the gate, the others and anything there already */
  const slots=[];const W=U1-U0,nmax=LITE?1:W>70?2:1;for(let i=0;i<nmax;i++)slots.push([U0+W*(i+.5)/nmax,D*.62+((i%2)?-D*.12:D*.08)]);
  const FEAT=['shed','swings','tramp','pool','beds','sandbox','doghouse','firepit','clothes','playhouse','kpool','hammock','compost','birdbath','veg','bushes'];
  slots.forEach(([u,v],i)=>{const k=FEAT[(hh(cx,cy,80+i)*FEAT.length)|0],need={shed:16,pool:22,tramp:20,swings:18,hammock:18,firepit:22,playhouse:14,clothes:20,veg:17,beds:16,compost:12,sandbox:14}[k]||12;
   if(v+need>D-4||v-need<22||u-need<U0+3||u+need>U1-3)return;const p=P(u,v),x=p[0],y=p[1];
   if(!grass(x,y)||thing(x,y,need)||fenceAt(x,y,need-2)||Y.things.some(t=>Math.hypot(t[0]-x,t[1]-y)<t[2]+need+2)||Y.gate&&Math.hypot(Y.gate[0]-x,Y.gate[1]-y)<need+14)return;
   const yaw=f<2?0:Math.PI/2,cl=['#c84a3a','#3a6ad8','#58a848','#e8b030','#8a5ac8'][(hh(x,y,9)*5)|0];Y.things.push([x,y,need,k]);
   add(k);yardFeature(M,k,x,y,yaw,cl,hh(y,x,10))})}
 CURY=null;mapIndex(M);
 {const g=4,cols=Math.ceil(M.w/g),rows=Math.ceil(M.h/g),seen=new Uint8Array(cols*rows),fr=(c,r)=>!mapBlocked(M,c*g+g/2,r*g+g/2,5),q=[[M.home.x/g|0,M.home.y/g|0]];seen[q[0][1]*cols+q[0][0]]=1;
  while(q.length){const[c,r]=q.pop();for(const[dc,dr]of[[1,0],[-1,0],[0,1],[0,-1]]){const C=c+dc,R=r+dr;if(C<0||R<0||C>=cols||R>=rows||seen[R*cols+C]||!fr(C,R))continue;seen[R*cols+C]=1;q.push([C,R])}}
  const drop=new Set();let shut=0;
  for(const Y of M.yardList){if(!Y.fenced)continue;let any=false;for(let r=Math.floor((Y.y0+8)/g);r<=Math.floor((Y.y1-8)/g)&&!any;r++)for(let c=Math.floor((Y.x0+8)/g);c<=Math.floor((Y.x1-8)/g);c++)if(seen[r*cols+c]){any=true;break}
   if(!any){shut++;Y.fenced=false;Y.gate=null;for(const F of Y.fs){drop.add(F.so);F.fo.dropped=1}Y.fs=[]}}
  if(drop.size){M.solids=M.solids.filter(s=>!drop.has(s));M.fences=M.fences.filter(f=>!f.dropped);items.fence-=shut}M.yardShut=shut}
 for(const Y of M.yardList)for(const F of Y.fs)F.look();
 M.backyards={yards,items};return M.backyards}
function yardFeature(M,k,x,y,yaw,cl,r){const O=f=>opAt(M,x,y,q=>{q.xf(x,0,y,0,yaw,0);f(q);q.rst()});
 if(k==='shed'){solid(M,x-12,y-10,24,20);O(q=>{const w=['#b8a888','#8a9a7a','#a88a6a','#c8c0b0'][(r*4)|0];q.box(0,8,0,24,16,20,shade(w,.8),w);q.xf(0,17,5,.45,0,0).box(0,0,0,26,1.4,12,'#5a4a42','#6a5a50').rst();q.xf(0,17,-5,-.45,0,0).box(0,0,0,26,1.4,12,'#5a4a42','#6a5a50').rst();q.box(0,7,10.2,8,13,.5,shade(w,.6));q.box(8,10,10.2,4,4,.4,'#2a3a4a','#8ac8e8')})}
 else if(k==='swings'){solid(M,x-2,y-2,4,4,true);O(q=>{for(const s of[-14,14])for(const z of[-4,4])q.xf(s,10,z*.0,z*.05,0,0).box(0,0,z,1.4,22,1.4,'#e84a5f').rst();q.box(0,21,0,32,1.6,1.6,'#e84a5f');for(const s of[-6,6]){q.box(s,14,0,.4,14,.4,'#c8c8d0');q.box(s,7,0,5,1,3,'#303038')}q.xf(10,4,4,-.7,0,0).box(0,0,0,5,1,12,'#ffd94d').rst()})}
 else if(k==='tramp'){O(q=>{q.cyl(0,8,0,16,16,1,10,'#2a2a30','#1a1a20');q.cyl(0,8.6,0,16.6,16.6,.6,10,'#3a6ad8');for(let i=0;i<4;i++){const a=i*1.571+.785;q.box(Math.cos(a)*14,4,Math.sin(a)*14,1,8,1,'#8a8a90')}})}
 else if(k==='pool'){solid(M,x-17,y-17,34,34);O(q=>{q.cyl(0,0,0,18,18,9,10,'#4a88c8','#c8d8e8');q.cyl(0,8.6,0,16.6,16.6,.4,10,'#58c0f0','#78d8ff');q.box(19,5,0,4,10,6,'#c8c8c8');if(r>.5)q.box(4,9.2,-3,4,1,4,'#ffd94d','#ffe060')})}
 else if(k==='beds'){solid(M,x-14,y-10,28,20,true);O(q=>{for(const z of[-6,6]){q.box(0,1.6,z,28,3.2,8,'#7a5a3a','#5a3a20');for(let i=0;i<5;i++)q.box(-11+i*5.5,4.4,z,3.6,2.6,3.6,i%2?'#3a9a3a':'#58b848',i===2?'#e84a3a':'#78c858')}})}
 else if(k==='sandbox'){O(q=>{q.box(0,1.2,0,20,2.4,20,'#8a6a48','#e8d098');q.box(4,3,3,4,3,4,'#e84a4a','#ff6a6a');q.box(-4,2.6,-3,2,2,6,'#3a8ae8')})}
 else if(k==='doghouse'){solid(M,x-7,y-7,14,14);O(q=>{q.box(0,6,0,14,12,14,cl,shade(cl,1.1));q.xf(0,13,3.5,.6,0,0).box(0,0,0,16,1.2,9,'#5a4a42').rst();q.xf(0,13,-3.5,-.6,0,0).box(0,0,0,16,1.2,9,'#5a4a42').rst();q.box(0,4.5,7.2,6,8,.4,'#1a1410');q.cyl(0,0,12,3,3,1.4,8,'#c8c8c8','#a8a8a8')})}
 else if(k==='firepit'){solid(M,x-6,y-6,12,12,true);O(q=>{q.cyl(0,0,0,7,7,3,8,'#8a8682','#3a3230');for(let i=0;i<3;i++)q.xf(0,3,0,0,i*1.05,0).box(0,0,0,1.6,1.6,9,'#6a4a2a').rst();for(let i=0;i<3;i++){const a=i*2.09+.5,cx=Math.cos(a)*17,cz=Math.sin(a)*17;q.box(cx,3,cz,7,1,7,cl);q.box(cx,6.5,cz+3.2*Math.sign(cz||1),7,7,1,cl)}})}
 else if(k==='clothes'){O(q=>{for(const s of[-18,18])q.box(s,9,0,1.2,18,1.2,'#8a8a90');q.box(0,17.4,0,36,.3,.3,'#e8e8e8');const c=['#e84a4a','#f8f8ff','#3a6ad8','#f8c830'];for(let i=0;i<4;i++)q.box(-12+i*8,14,0,6,6,.4,c[i])})}
 else if(k==='playhouse'){solid(M,x-8,y-7,16,14);O(q=>{q.box(0,7,0,16,14,14,'#f4e8d0',cl);q.xf(0,15,3.5,.6,0,0).box(0,0,0,18,1.2,9,cl).rst();q.xf(0,15,-3.5,-.6,0,0).box(0,0,0,18,1.2,9,cl).rst();q.box(-3,5,7.2,5,9,.4,shade(cl,.7));q.box(4,9,7.2,4,4,.4,'#2a3a4a','#8ac8e8')})}
 else if(k==='kpool'){O(q=>{q.cyl(0,0,0,11,11,2.6,10,'#58c8f8','#88e0ff')})}
 else if(k==='hammock'){solid(M,x-17,y-2,4,4,true);solid(M,x+13,y-2,4,4,true);O(q=>{for(const s of[-15,15])q.box(s,8,0,2,16,2,'#6a4a30');for(let i=0;i<7;i++){const t=-12+i*4,sag=4.2-Math.abs(t)*.25;q.box(t,sag+4,0,4.2,.5,7,cl)}})}
 else if(k==='compost'){solid(M,x-10,y-5,20,10,true);O(q=>{for(const s of[-5,5])q.box(s,4.5,0,9,9,9,'#3a3a40','#2a2a30');q.box(5,9.2,0,9.4,.6,9.4,'#58a848')})}
 else if(k==='birdbath'){solid(M,x-3,y-3,6,6,true);O(q=>{q.cyl(0,0,0,2.2,1.6,8,8,'#b8b8b0','#d8d8d0');q.cyl(0,8,0,6.4,5,1.8,8,'#b8b8b0','#58a8f8');for(let i=0;i<4;i++){const a=i*1.571;q.box(Math.cos(a)*9,1.4,Math.sin(a)*9,1.6,1.4,1.6,['#f070c8','#f8e070','#ffffff','#e84a4a'][i%4])}})}
 else if(k==='veg'){O(q=>{q.box(0,.4,0,30,.8,22,'#5a3a20','#6a4a2a');for(let row=0;row<3;row++)q.box(0,1.8,-7+row*7,26,2.2,3,row===1?'#4a8a3a':'#3a9a3a',row===1?'#e86a3a':'#58b848');for(const s of[-14,14])q.box(s,5,-11,.6,10,.6,'#8a6a40')})}
 else if(k==='bushes')bush(M,x,y,8+r*4)}
backyards(CITY);reachFix(CITY);mapIndex(CITY);
