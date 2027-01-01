/* NOT MY LAWN, what is true. No pictures, no sound, no clock of its own. x to the right, z down the picture, metres. The lawn is 18 by 20.
   createRules({seed}) -> S {step(I)}. I.x I.z: where to dig (nothing = lie still). What happened: S.ev [name,a,b, ...].
   You dig, the earth stays loose behind you for 22 m. Meet your own track and everything inside the ring goes down. Under the lawn is the sky: it comes down again from the top, into the wheelbarrow.
   One thumb, one line that closes, and what that does develops with the picture. S.act:
   0 NIGHT the ring is a HOLE: what is in it goes down. The last ring is the one round the pond. The pond goes down as well, and what goes down comes down
   1 WATER (S.wet) the lawn is a lake, everything floats, and the ring is a WHIRL: it pulls in whatever is near, in it or not. When all is gone the lake goes the same way (S.lake.dir -1)
   2 MORNING wet grass, long shadows. One more hole, and then the shed, which will not go down by one ring: round and round it, it turns with you like a SCREW (S.turn, radians)
   Nobody waits for ever: the pond gives way by itself after F.pond s, the lake runs out after F.lake s.
   Her light: 1.5 s warning, then 2.6 s. Whoever moves in it gets a slipper. */
export const STEP=1/120,W=9,D=10,F={v:6.5,turn:6.2,acc:26,loose:22,snap:.62,skip:4.4,warn:1.5,light:2.6,half:.34,see:.16,pond:34,lake:26,whirl:1.15,screw:2.4*Math.PI*2},HOUSE={x:-1.6,z:-12.4},GATE={x:3.4,z:12.1};
/* kind, x, z, how big. The three together are for one ring. The roses are hers, and they stand exactly where the big ring round both flamingos goes */
const LIST=[['gnome',0,3.6,.7],['gnome',-6.3,3.2,.7],['gnome',-4.6,2.2,.7],['gnome',-6.0,.9,.7],['flamingo',4.9,5.2,.6],['flamingo',7.3,2.8,.6],['marcus',4.6,-1.4,1.1],['grill',-1.6,-3.6,.9],['goose',1.5,-6.8,.6],['runner',-2.2,7.6,.7],['roses',6.2,4.1,.8],['roses',-6.4,-7.0,.8],['shed',5.4,-6.6,1.7],['pond',.9,-1.2,1.25],['duck',-1.6,1.4,.6],['duck',2.6,2.0,.6]];
export const ROCKS=[{x:.9,z:-1.2,r:1.25,pond:1},{x:7.6,z:7.8,r:.75},{x:-7.6,z:7.6,r:.75}];
const cl=(x,a,b)=>x<a?a:x>b?b:x,ang=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c};
/* S.gate: where the barrow stands. The picture may move it: held sideways it rolls along beside you */
export function createRules({seed=1,fast=1,far=0}={}){let r=seed*7919+13;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
 const things=LIST.map(([k,x,z,q],i)=>({i,k,x,z,hx:x,hz:z,r:q,st:'up',t:0,shake:0,soft:0,n:0,vx:0,vz:0,fx:0,fz:0,tx:0,tz:0,dir:0}));for(const q of things)if(q.k==='duck')q.st='off';const pond=things.find(q=>q.k==='pond'),shed=things.find(q=>q.k==='shed'),still=q=>q.k==='roses'||q.k==='shed'||q.k==='pond';
 const S={t:0,run:0,mode:'start',mt:0,x:0,z:7.4,a:-Math.PI/2,v:0,dig:0,pts:[0,7.4],len:0,things,ev:[],near:0,nx:0,nz:0,caught:0,rings:0,best:0,left:0,roses:0,light:{st:'off',t:0,a:0,a0:0,next:10,n:0,hit:false,on:false},idle:0,since:0,stun:0,pile:0,moved:0,under:0,phase:0,seen:0,duck:0,end:0,gate:{x:3.4,z:12.1},act:0,at:0,wet:false,plug:0,lake:null,whirls:[],turn:0,turns:0,half:0};
 const say=(n,a=0,b=0)=>S.ev.push(n,a,b),L=S.light,goals=()=>things.filter(q=>!still(q)),done=()=>S.act===2&&goals().every(q=>q.st==='pile');S.goals=goals;
 /* what is to be ringed next. Everything else may be ringed too, nobody minds */
 const first=q=>q.k==='gnome'||q.k==='flamingo'||q.k==='marcus'&&q.n<1;const wants=S.wants=q=>{if(q.k==='roses'||q.st!=='up')return false;if(q.k==='shed')return S.phase>=1;if(q.k==='pond')return S.act===0&&!things.some(o=>first(o)&&o.st==='up');if(S.act===0)return first(q);if(S.act===1)return q.k!=='marcus'||q.n<2;return true};
 S.busy=()=>pond.st==='down'||pond.st==='sky'||!!S.lake&&(S.lake.dir<0||S.lake.t<1.2);
 /* the ring in the water: whoever is near goes round, and round, and down */
 function whirl(x,z,r,all){let n=0;for(const q of things)if(q.st==='up'&&!still(q)&&!(all&&q.k==='marcus'&&q.n>1)){const h=Math.hypot(q.x-x,q.z-z);if(h<r||all){q.st='whirl';q.t=0;q.wa=Math.atan2(q.z-z,q.x-x);q.wh=h;q.wx=x;q.wz=z;q.wn=n++}}S.best=Math.max(S.best,all?0:n);if(n)S.since=0;S.whirls.push({x,z,r,t:0,n,all:!!all});say('whirl',n,all?1:0);return n}
 const cut=()=>{S.pts.length=0;S.pts.push(S.x,S.z);S.len=0;S.near=0};
 /* where he comes down next, still talking */
 const SPOT=[[-3.3,-.6],[-2.7,5.7]];
 function sink(q,poly,n){if(q.k==='pond'){S.plug=1;cut()}q.st='down';q.t=0;q.n++;if(q.k!=='roses')S.since=0;say('sink',q.i,n);if(q.k==='roses')S.roses++;else if(q.k!=='pond')S.caught++}
 function ring(k){const p=S.pts,poly=p.slice(k);const area=()=>{let a=0;for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2)a+=(poly[j]-poly[i])*(poly[j+1]+poly[i+1]);return Math.abs(a/2)};S.area=area();S.poly=poly;if(S.area<2.2){return false}
  if(S.phase>=1&&inside(poly,shed.x,shed.z))return false;/* the shed is a screw, and one ring is one turn */
  if(S.wet){let x=0,z=0;for(let i=0;i<poly.length;i+=2){x+=poly[i];z+=poly[i+1]}x/=poly.length/2;z/=poly.length/2;S.rings++;whirl(x,z,Math.max(4.1,Math.sqrt(S.area/Math.PI)+2.3));cut();return true}
  let n=0;for(const q of things)if(q.st==='up'&&inside(poly,q.x,q.z)&&(q.k!=='shed'||S.phase>=1))n++;S.rings++;S.best=Math.max(S.best,things.filter(q=>q.st==='up'&&q.k!=='roses'&&inside(poly,q.x,q.z)).length);say('ring',n&&Math.max(1,things.filter(q=>q.st==='up'&&q.k!=='roses'&&(q.k!=='shed'||S.phase)&&inside(poly,q.x,q.z)).length),S.area);let i=0;for(const q of things)if(q.st==='up'&&inside(poly,q.x,q.z)){if(q.k==='shed'&&S.phase<1){q.shake=1;say('stuck',q.i)}else sink(q,poly,i++)}cut();return true}
 function slipper(){S.stun=.95;S.v=0;S.dig=0;S.seen++;L.hit=true;cut();say('slipper')}
 const inBeam=(x,z)=>{const a=Math.atan2(z-HOUSE.z,x-HOUSE.x);return Math.abs(ang(L.a,a))<F.half};S.inBeam=inBeam;
 S.step=I=>{if(S.mode==='done')return;const d=STEP;S.t+=d;S.mt+=d;if(S.mode==='start'){if(S.mt>.9){S.mode='play';S.mt=0;say('go')}else return}
  if(S.mode==='end')return finale(d);S.run+=d;S.since+=d;
  /* ---- digging ---- */
  let ix=I.x||0,iz=I.z||0,l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l;l=1}S.duck=0;
  if(S.stun>0){S.stun-=d;S.v=0;if(S.stun<=0)say('up')}else{const go=l>.25,wet=S.wet,quick=fast*(1+.17*S.turns);if(go){S.idle=0;const want=Math.atan2(iz,ix),da=ang(S.a,want);if(S.v<.8)S.a=want;else S.a+=cl(da,-(wet?5.6:F.turn*quick)*d,(wet?5.6:F.turn*quick)*d)*(Math.abs(da)>2.6?1.6:1);S.v+=cl(F.v*quick-S.v,-F.acc*d,(wet?12:F.acc)*d)}else{S.idle+=d;S.v=Math.max(0,S.v-(wet?17:40)*d);if(S.v===0)S.duck=1}
   if(S.v>0){const ox=S.x,oz=S.z;S.x+=Math.cos(S.a)*S.v*d;S.z+=Math.sin(S.a)*S.v*d;S.x=cl(S.x,-W+.6,W-.6);S.z=cl(S.z,-D+.6,D-.6);for(const o of ROCKS){if(o.pond&&S.plug)continue;const dx=S.x-o.x,dz=S.z-o.z,h=Math.hypot(dx,dz),m=o.r+.55;if(h<m){S.x=o.x+dx/h*m;S.z=o.z+dz/h*m}}
    const m=Math.hypot(S.x-ox,S.z-oz);S.moved+=m;const p=S.pts,n=p.length,e=Math.hypot(S.x-p[n-2],S.z-p[n-1]);if(e>.22){p.push(S.x,S.z);S.len+=e;while(S.len>F.loose&&p.length>4){S.len-=Math.hypot(p[2]-p[0],p[3]-p[1]);p.splice(0,2)}
     /* have we been here before? */
     let arc=0,bk=-1,bd=9;for(let i=p.length-4;i>=0;i-=2){arc+=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]);if(arc<F.skip)continue;const h=Math.hypot(p[i]-S.x,p[i+1]-S.z);if(h<bd){bd=h;bk=i}}S.near=bk>=0&&bd<3.2&&arc>6?1-bd/3.2:0;if(bk>=0){S.nk=bk;S.nx=p[bk];S.nz=p[bk+1]}if(bk>=0&&bd<F.snap&&!ring(bk))0}}}
  /* ---- the things ---- */
  S.at+=d;const late=cl((S.run-40)/40,0,1),slow=(S.helped?3.5:12)*(1-.7*late),hurry=S.since>slow;let nq=null,nd=9e9;for(const q of things){q.t+=d;q.shake=Math.max(0,q.shake-d*2.5);
   if(q.st==='up'){const h=Math.hypot(q.x-S.x,q.z-S.z);if(h<q.r+.5&&S.v>1&&!q.over){q.over=1;q.shake=1;say('under',q.i)}if(h>q.r+1)q.over=0;const on=wants(q);if(on&&h<nd){nd=h;nq=q}
     /* earth that has been dug through again and again gives way by itself, after a long time without luck */
     if(on&&q.k!=='shed'&&hurry&&h<q.r+1.7&&S.v>1){q.soft+=d;if(q.soft>(S.helped?.9:2.6)){S.helped=1;give(q);q.soft=0}}
     /* the lake carries whatever can float, and brings it together a little */
     if(S.wet&&!still(q)&&q.k!=='goose'){const k=1-1.3*d;q.fx*=k;q.fz*=k;q.x+=(q.fx+.35*Math.sin(S.t*.7+q.i*2)-q.x*.05)*d;q.z+=(q.fz+.35*Math.cos(S.t*.6+q.i)-q.z*.05)*d;q.x=cl(q.x,-W+1.3,W-1.3);q.z=cl(q.z,-D+1.6,D-1.6)}
     if(q.k==='goose'){q.dir+=d*.55;q.x=q.hx+Math.cos(q.dir)*1.9-1.0;q.z=q.hz+Math.sin(q.dir*2)*.9}
     /* the one that has understood */
     if(q.k==='runner'){if(!q.awake&&(S.caught>=8||S.act&&S.at>1.4)&&L.st==='off'){q.awake=1;q.t=0;say('runs',q.i)}if(q.awake&&!L.on){const s=h<3.6?(S.wet?2.5:3.3):1.1;if(q.t>.5){let ax=q.x-S.x,az=q.z-S.z;const m=Math.hypot(ax,az)||1;ax/=m;az/=m;if(h>=3.6){q.dir+=(rnd()-.5)*.25;ax=Math.cos(q.dir);az=Math.sin(q.dir)}ax-=q.x/W*1.1*Math.abs(q.x/W);az-=q.z/D*1.1*Math.abs(q.z/D);const k=Math.hypot(ax,az)||1;q.vx+=(ax/k*s-q.vx)*5*d;q.vz+=(az/k*s-q.vz)*5*d;q.x=cl(q.x+q.vx*d,-W+1.8,W-1.8);q.z=cl(q.z+q.vz*d,-D+1.8,D-1.8)}}else q.vx=q.vz=0}
     if(q.over&&q.shake<.2&&h<q.r)q.shake=.4}
   else if(q.st==='whirl'){const u=cl(q.t/F.whirl,0,1),h=q.wh*(1-u*u)+.25*(1-u);q.wa+=(1.6+7.5*u)*d;q.x=q.wx+Math.cos(q.wa)*h;q.z=q.wz+Math.sin(q.wa)*h;if(q.t>F.whirl+q.wn*.09){q.x=q.wx;q.z=q.wz;sink(q,null,q.wn)}}
   else if(q.st==='down'&&q.t>1.05){q.st='sky';q.t=0;if(q.k==='pond'){q.tx=q.hx;q.tz=q.hz;q.bar=0;say('sky',q.i);continue}const again=q.k==='marcus'&&q.n<=SPOT.length;q.bar=0;if(again){[q.tx,q.tz]=SPOT[q.n-1]}else if(q.k==='roses'){q.tx=q.hx;q.tz=q.hz}else if(q.k==='shed'){q.ox=0;q.oz=-.0;q.bar=1}else{q.ox=(rnd()-.5)*.7;q.oz=-.2;q.bar=1}say('sky',q.i)}
   else if(q.st==='sky'&&(q.bar&&(q.tx=S.gate.x+q.ox,q.tz=S.gate.z+q.oz),1)&&q.t>(q.k==='shed'?1.9:q.k==='pond'?1.5:1.0)){q.t=0;q.x=q.tx;q.z=q.tz;q.shake=1;
    /* all of it, at once */
    if(q.k==='pond'){q.st='off';S.act=1;S.at=0;S.wet=true;S.since=0;S.lake={x:q.x,z:q.z,t:0,dir:1};cut();for(const o of things){if(o.st==='up'&&!still(o)){const dx=o.x-q.x,dz=o.z-q.z,h=Math.hypot(dx,dz)||1,f=3.4/(1+h*.10);o.fx=dx/h*f;o.fz=dz/h*f}if(o.k==='duck'){o.st='sky';o.t=-.5-.35*(o.i%2);o.tx=o.x;o.tz=o.z;o.duck=1}}say('flood',q.i);continue}
    if(q.duck){q.duck=0;q.st='up';q.over=1;say('land',q.i,1);continue}if(q.k==='shed'){q.st='pile';S.mode='end';S.mt=0;L.st='off';L.on=false;say('crash');continue}if(q.k==='marcus'&&q.n<=SPOT.length||q.k==='roses'){q.fx=q.fz=0;q.st='up';q.over=1;say('land',q.i,1)}else{q.st='pile';S.pile++;q.pi=S.pile;say('land',q.i,0)}}}
  S.left=goals().filter(q=>q.st!=='pile').length;if(!S.phase&&done()){S.phase=1;S.since=0;say('shed')}
  /* somebody who gets nowhere is not left alone: when nobody looks, the next thing comes a little closer */
  if(nq&&S.since>slow+1&&L.st!=='on'&&nd>1.2&&!still(nq)){const m=2.4*d/nd,k=nq.k==='goose'?'h':'';nq[k+'x']+=(S.x-nq.x)*m;nq[k+'z']+=(S.z-nq.z)*m;if(nq.k==='runner')nq.awake=0}
  if(nq&&S.since>slow+(nq.k==='shed'?6:7.5)*(1-.6*late)&&S.idle<3){S.helped=1;give(nq)}
  S.nq=nq?nq.i:-1;
  /* ---- the picture changes ---- */
  if(S.act===0&&pond.st==='up'&&S.run>F.pond&&L.st!=='on'&&S.idle<3)give(pond);
  const K=S.lake;if(K){K.t+=d;if(K.dir>0&&!S.busy()&&(S.at>F.lake&&S.idle<3||S.at>2.5&&!things.some(q=>(wants(q)||q.st==='whirl'||q.st==='sky'&&q.duck)))){const w=S.whirls[S.whirls.length-1];K.dir=-1;K.t=0;K.x=w?w.x:S.x;K.z=w?w.z:S.z;whirl(K.x,K.z,30,true);say('drain')}
   else if(K.dir<0&&K.t>2.1){S.lake=null;S.wet=false;S.act=2;S.at=0;S.since=0;cut();say('dawn')}}
  for(let i=S.whirls.length-1;i>=0;i--){const w=S.whirls[i];w.t+=d;const h=Math.hypot(w.x-S.x,w.z-S.z);if(w.t<1.2&&h<w.r+1&&h>.2){const k=2.6*d*cl(1.2-w.t,0,.6)/h;S.x+=(w.x-S.x)*k-(w.z-S.z)*k*.8;S.z+=(w.z-S.z)*k+(w.x-S.x)*k*.8;S.x=cl(S.x,-W+.6,W-.6);S.z=cl(S.z,-D+.6,D-.6)}if(w.t>(w.all?2.3:1.7)&&S.whirls.length>1)S.whirls.splice(i,1)}
  /* ---- the shed: round, and round ---- */
  if(S.phase>=1&&shed.st==='up'){const th=Math.atan2(S.z-shed.z,S.x-shed.x),h=Math.hypot(S.z-shed.z,S.x-shed.x);if(S.v>1&&h<shed.r+3.6&&S.th!==undefined){S.turn+=ang(S.th,th);const n=Math.floor(Math.abs(S.turn)/(Math.PI*2)+.02);if(Math.abs(S.turn)>S.half+Math.PI*.5){S.half=Math.abs(S.turn);S.since=0}if(n>S.turns){S.turns=n;shed.shake=.6;say('turn',shed.i,n)}if(Math.abs(S.turn)>F.screw){S.rings++;say('slip',shed.i);sink(shed,null,0)}}S.th=th}
  /* ---- her ---- */
  L.t+=d;if(L.st==='off'){L.next-=d;const fly=things.some(q=>q.st==='sky'&&q.k==='shed'||q.st==='down'&&q.k==='shed');if(L.next<0&&S.caught>1&&!fly&&!S.busy()){L.st='warn';L.t=0;L.n++;L.hit=false;L.on=false;L.see=0;const a=Math.atan2(S.z-HOUSE.z,S.x-HOUSE.x),s=rnd()<.5?-1:1;L.a0=cl(a+s*.30,.35,2.75);L.s=-s;L.a=L.a0;say('warn',L.n)}}
  else if(L.st==='warn'){if(L.t>F.warn){L.st='on';L.t=0;L.on=true;say('light')}}
  else{L.a=L.a0+L.s*.60*(L.t/F.light);const vis=inBeam(S.x,S.z);L.vis=vis&&S.stun<=0;if(vis&&S.v>1.2&&!L.hit&&S.stun<=0){L.see+=d;if(L.see>F.see+(L.n===1?.25:0))slipper()}if(L.t>F.light){L.st='off';L.on=false;L.next=S.phase?6.5:7+rnd()*2.5;say('dark',L.hit?1:0)}}};
 const give=q=>{if(S.wet)whirl(q.x,q.z,2.4);else{say('slip',q.i);sink(q,null,0)}};
 /* the shed lands on the barrow, and everything goes back to where it was */
 const order=()=>S.home=S.home||goals().slice().sort((a,b)=>a.z-b.z);
 function finale(d){const t=S.mt,H=order(),n=H.length;for(const q of things)q.t+=d;H.forEach((q,i)=>{const at=.10+i*.02,to=1.25+i*.14;if(q.st==='pile'&&t>at){q.st='fling';q.t=0;q.fx=S.gate.x+(rnd()-.5);q.fz=S.gate.z-.3;q.dur=to-at;if(q.home)[q.hx,q.hz]=q.home;q.x=q.hx;q.z=q.hz}if(q.st==='fling'&&t>=to){q.st='up';q.t=0;q.shake=1;say('home',q.i,i)}});const e=1.25+n*.14;if(S.plug&&t>1.15){S.plug=0;say('pond')}
  const at=x=>t-d<e+x&&t>=e+x;if(at(.35)){S.v=0;S.duck=1;say('door')}if(at(1.0)){L.st='on';L.on=true;L.all=1;L.a=Math.PI/2-.2;say('look')}if(at(1.75))say('hm');if(at(3.0)){L.st='off';L.on=false;L.all=0;say('night')}if(at(3.5))say('derek');if(at(5.1)){S.mode='done';say('done')}S.v=0;S.duck=1}
 for(const q of things)if(q.k==='duck'){q.home=[pond.hx+(q.i%2?.45:-.5),pond.hz+(q.i%2?-.35:.3)]}
 if(far){S.act=2;S.plug=1;pond.st='off';for(const q of goals()){q.st='pile';S.pile++;q.pi=S.pile}S.caught=11;S.mode='play'}
 return S}
