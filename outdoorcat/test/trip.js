/* A mediocre player takes real trips: walks at the nearest unsearched thing, holds A, claws whatever
   comes at it (no dodging), and heads for the nearest way home when the mouth is full or it is hurt.
   Prints what happened, to tune numbers against. usage: node test/trip.js [trips] */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForTimeout(500);
 const n=+process.argv[2]||6;
 const res=await pg.evaluate(n=>{window.__hold=true;const o=__oc,K=o.KEYS,C=o.C;localStorage.clear();o.OCF.reset();const out=[];
  const keys=(dx,dy)=>{K.KeyA=dx<-.3;K.KeyD=dx>.3;K.KeyW=dy<-.3;K.KeyS=dy>.3};
  /* the bot walks like the animals do: a distance map spread from its goal over the walkable grid, then downhill */
  const G=CITY.wG,cw=CITY.wcw,ch=CITY.wch;let goal=null,dist=null;
  const aim=(tx,ty)=>{const gx=(tx/G)|0,gy=(ty/G)|0,k=gx+','+gy;if(k===goal)return;goal=k;dist=new Int32Array(cw*ch).fill(-1);const q=[];
   for(let oy=-2;oy<=2;oy++)for(let ox=-2;ox<=2;ox++){const x=gx+ox,y=gy+oy;if(x>=0&&y>=0&&x<cw&&y<ch&&CITY.walk[y*cw+x]){dist[y*cw+x]=0;q.push(y*cw+x)}}
   for(let h=0;h<q.length;h++){const i=q[h],x=i%cw,y=(i/cw)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=cw||Y>=ch)continue;const j=Y*cw+X;if(dist[j]>=0||!CITY.walk[j])continue;dist[j]=dist[i]+1;q.push(j)}}};
  const step=(tx,ty)=>{aim(tx,ty);const x=(C.x/G)|0,y=(C.y/G)|0,here=dist[y*cw+x];if(here<=2)return[tx-C.x,ty-C.y];let b=null,bv=here<0?1e9:here;
   for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const v=dist[(y+oy)*cw+x+ox];if(v>=0&&v<bv&&(!ox||!oy||(dist[y*cw+x+ox]>=0&&dist[(y+oy)*cw+x]>=0))){bv=v;b=[ox,oy]}}
   return b?[(x+b[0]+.5)*G-C.x,(y+b[1]+.5)*G-C.y]:[tx-C.x,ty-C.y]};
  for(let t=0;t<n;t++){state='home';o.OCF.go();const R=o.RUN();let stuck=0,lx=C.x,ly=C.y,skip={},minhp=C.hp,side=1,f=0,hits=0,lasthp=C.hp;
   for(;f<60*420&&state==='raid';f++){const s=catStats(),full=R.pack.length>=s.pack,hurt=C.hp<s.hp*.4;if(C.hp<lasthp)hits++;lasthp=C.hp;minhp=Math.min(minhp,C.hp);
    let foe=null,fd=70;for(const e of R.foes){if(e.dead||!e.al||e.z>12)continue;const d=Math.hypot(e.x-C.x,e.y-C.y);if(d<fd){fd=d;foe=e}}
    let tx,ty,act=false;
    if(foe&&!hurt){tx=foe.x;ty=foe.y;K.KeyZ=fd<28&&f%8<3}
    else if(full||hurt||R.t>200){const x=CITY.ext.slice().sort((a,b)=>Math.hypot(a.x-C.x,a.y-C.y)-Math.hypot(b.x-C.x,b.y-C.y))[0];tx=x.x;ty=x.y;K.KeyZ=false;R.leftHome=true}
    else{let b=null,bd=1e9;for(const c of CITY.cont){if(R.looted[c.id]||skip[c.id]||c.kind==='hoard')continue;const d=Math.hypot(c.x-C.x,c.y-C.y);if(d<bd){bd=d;b=c}}
     if(!b)break;tx=b.x;ty=b.y;if(bd<17||R.search){K.KeyZ=true;act=true;tx=C.x;ty=C.y}else K.KeyZ=false;
     if(f%60===0){if(Math.hypot(C.x-lx,C.y-ly)<6&&!act){stuck++;side=-side;if(stuck>5){skip[b.id]=1;stuck=0}}else stuck=0;lx=C.x;ly=C.y}}
    let[dx,dy]=act?[0,0]:foe&&!hurt&&fd<40?[tx-C.x,ty-C.y]:step(tx,ty);if(stuck>2&&!act){const q=dx;dx=-dy*side+dx*.3;dy=q*side+dy*.3}
    keys(Math.abs(dx)>3?dx:0,Math.abs(dy)>3?dy:0);if(act&&K.KeyZ&&!R.search&&f%10===0){K.KeyZ=false}o.step(1/60,1)}
   K.KeyZ=false;keys(0,0);const r=R.result||{};out.push({end:state,t:Math.round(R.t),kills:R.kills,minhp:Math.round(minhp),hits,carried:R.pack.length,val:r.val||0,lvl:o.SV().lvl,searched:Object.keys(R.looted).length,cause:r.cause||(r.caught?"caught":undefined),heat:R.heatPeak});
   K.KeyZ=true;o.step(1/60,80);K.KeyZ=false;o.step(1/60,3)}
  return{out,stash:o.SV().stash,lvl:o.SV().lvl}},n);
 for(const r of res.out)console.log(JSON.stringify(r));console.log('after',n,'trips: level',res.lvl,JSON.stringify(res.stash));
 console.log(errs.length?'ERRORS '+errs.join('\n'):'no errors');await br.close()})();
