/* The rules of a level: a flat course, one body, no three.js, no sound. Same presses, same run, in a browser or in plain node.
   createSim(world,{kind,tune}) -> S. S.step({x:-1..1,jump,act}) moves it one STEP. S.ev is a list of [name,value,...] that the drawing empties.
   A piece of ground is [x0,x1,top,o]: o.to = the top at x1 (a slope), o.b = its underside, o.thin = you can jump up through it, o.live = current in it: fast.
   keys [x0,x1,top,v] throw you up. reds [x,y0,y1] are walls for slow people. winds [x0,x1,y0,y1] blow against open wings, and only against those.
   cables {x,y,to,ty}: at x a loose end hangs itself on your backside. The line you fly from there is a road from the moment you stop flying it. */
import {STEP,TUNES,KIND,FAN,TOP,LIVE,SMASH} from './level-feel.js';
export function createSim(W,{kind='GLIDE',tune='snappy',at=0,free=true}={}){
 const K=KIND[kind],solids=[],holes=W.fixes||[],ev=[];
 const add=(p,fix)=>{const o=p[3]||{};solids.push({a:p[0],z:p[1],t:p[2],u:o.to===undefined?p[2]:o.to,b:o.b===undefined?(o.thin?p[2]-.3:-40):o.b,thin:!!o.thin,fix:!!fix,live:!!o.live,hang:!!o.hang,key:!!o.key,red:false,off:false})};
 for(const p of W.ground)add(p);
 for(const p of W.keys||[])add([p[0],p[1],p[2],{key:1,b:p[2]-1.6}]);
 const reds=(W.reds||[]).map((q,i)=>{add([q[0]-.35,q[0]+.35,q[2],{b:q[1]}]);const s=solids[solids.length-1];s.red=true;s.i=i;return s});
 const S={t:0,x:0,y:0,px:0,py:0,vx:0,vy:0,face:1,on:null,air:0,jumped:false,push:0,up:false,buf:0,lock:0,flaps:0,gliding:false,fan:null,charge:0,cd:0,aired:false,
  keep:0,keepT:0,mode:'run',mt:0,cp:0,crashes:0,where:[],same:{},fixed:[],got:0,run:0,first:-1,ev,solids,W,kind,K,F:TUNES[tune],tune,jumpWas:false,actWas:false,last:0,maxX:0,reds,wind:false,cab:null,path:[],pt:0,swoops:0,yanks:0};
 S.cabs=(W.cables||[]).map((c,i)=>({i,x:c.x,y:c.y,to:c.to,ty:c.ty,pts:[[c.x,c.y]],n:1,done:false,tries:0,segs:[]}));
 const crumbs=S.crumbs=(W.crumbs||[]).map(c=>({x:c[0],y:c[1],got:false}));
 const topAt=(s,x)=>s.t===s.u?s.t:s.t+(s.u-s.t)*Math.max(0,Math.min(1,(x-s.a)/(s.z-s.a)));
 /* highest ground under the feet that is not above `lim` */
 const under=(x,lim,w)=>{let b=null,t=-1e9;for(const s of solids){if(s.off||x+w<=s.a||x-w>=s.z)continue;const h=topAt(s,x);if(h<=lim&&h>t){t=h;b=s}}S._t=t;return b};
 S.groundUnder=(x,y)=>under(x,y,.05)?S._t:-1e9;
 S.setTune=n=>{S.tune=n;S.F=TUNES[n]};
 function place(i){const f=W.saves[i];S.cp=i;S.x=S.px=f[0];S.y=S.py=f[1];S.vx=S.vy=0;S.on=under(S.x,S.y+.3,S.F.w);S.air=0;S.jumped=S.up=false;S.buf=0;S.charge=0;S.cd=0;S.keepT=0;S.gliding=false;S.fan=null;S.flaps=K.flaps||0;S.aired=false;S.face=1;S.last=S.y}
 S.place=place;
 /* the flight is over: what you flew is pulled tight and hard. The part where you were only falling is not a road */
 function harden(c,end,help){const P=c.pts,n=c.n,F0=S.F.h;if(!end||help)while(P.length>n){const q=P[P.length-1],o=P[P.length-2];if(solids.some(s=>s.hang&&!s.off&&q[0]>s.a-5&&q[0]<s.z&&q[1]+F0>s.b-.2)||q[1]<c.y-2.6||(q[1]-o[1])/(q[0]-o[0])<-.8)P.pop();else break}
  if(end)P.push([c.to,c.ty]);const a=P[n-1],b=P[P.length-1],m=P.length-n;if(m<1)return;for(let i=n;i<P.length-1;i++){const k=(P[i][0]-a[0])/(b[0]-a[0]);P[i][1]+=((a[1]+(b[1]-a[1])*k)-P[i][1])*.36}
  for(let j=0;j<3;j++)for(let i=n;i<P.length-1;i++)P[i][1]=(P[i-1][1]+P[i][1]*2+P[i+1][1])/4;
  for(let i=n;i<P.length-1;i++)P[i][1]=Math.min(P[i][1],P[i-1][1]+1.2*(P[i][0]-P[i-1][0])); /* nothing steeper than a buddy can run */
  /* it never hangs more than a metre below where it is tied: every try starts a little higher than the last one ended */
  const z=P[P.length-1],low=Math.max(c.y,c.ty)-1-z[1];if(!end&&low>0){for(let i=1;i<P.length;i++)P[i][1]+=low*(P[i][0]-P[0][0])/(z[0]-P[0][0])}
  /* under a window there is room for somebody */
  for(const s of solids)if(s.hang&&!s.off)for(let i=1;i<P.length-(end?1:0);i++){const o=Math.max(0,s.a-1.5-P[i][0],P[i][0]-s.z-1.5);P[i][1]=Math.min(P[i][1],s.b-F0-.45+o*.8)}
  {let j=1;for(const s of solids)if(s.own===c){s.t=P[j-1][1];s.u=P[j][1];s.b=Math.min(s.t,s.u)-.2;j++}}
  for(let i=n;i<P.length;i++){const p=P[i-1],q=P[i];solids.push({a:p[0],z:q[0],t:p[1],u:q[1],b:Math.min(p[1],q[1])-.2,thin:true,fix:true,live:true,own:c,off:false})}c.n=P.length}
 S.lineEnd=c=>c.pts[c.n-1][0];
 function yank(){const c=S.cab;c.tries++;S.yanks++;S.mode='yank';S.mt=0;S.from=[S.x,S.y];S.vx=S.vy=0;S.on=null;S.gliding=false;S.charge=0;S.fan=null;S.wind=false;ev.push('yank',c.i)}
 function crash(why){if(S.cab)return yank();S.crashes++;const w=Math.round(S.x);S.where.push(w);S.mode='crash';S.mt=0;ev.push('crash',S.x,why);
  /* the same hole three times: somebody nails a board over it */
  for(let i=0;i<holes.length;i++){const h=holes[i];if(S.x>h[3]&&S.x<h[4]){S.same[i]=(S.same[i]||0)+1;if(S.same[i]>=3&&!S.fixed.includes(i)){S.fixed.push(i);S.hot=i}}}}
 S.step=I=>{const F=S.F,d=STEP;S.t+=d;S.px=S.x;S.py=S.y;
  if(S.mode==='crash'){S.mt+=d;if(S.mt>=.36&&S.mt-d<.36){place(S.cp);ev.push('back',S.cp);if(S.hot!==undefined){const h=holes[S.hot];add([h[0],h[1],h[2],{to:h[5],thin:1}],true);ev.push('hotfix',S.hot);S.hot=undefined}}if(S.mt>=.6){S.mode='run'}S.jumpWas=I.jump;S.actWas=I.act;return}
  if(S.mode==='yank'){/* the end of the rope: a moment of nothing, then home, backside first */
   S.mt+=d;const c=S.cab,q=S.from,k=Math.max(0,Math.min(1,(S.mt-.22)/.40)),e=k*k*(3-2*k);S.x=q[0]+(c.x-1.3-q[0])*e;S.y=q[1]+(c.y-q[1])*e+Math.sin(k*Math.PI)*3.2-(k?0:Math.sin(Math.min(1,S.mt/.2)*Math.PI)*.5);S.run+=d;
   if(k>=1){const help=c.tries>=4;harden(c,help,help);if(help){c.done=true;S.cab=null;S.fixed.push('cable');ev.push('plug',c.i,'fix',c.i)}S.mode='run';S.x=c.x-1.3;S.y=c.y;S.vx=S.vy=0;S.on=under(S.x,S.y+.3,F.w);S.air=0;S.jumped=S.up=false;S.buf=0;S.cd=0;S.aired=false;S.flaps=K.flaps||0;S.face=1;S.last=S.y;ev.push('tight',c.i)}
   S.jumpWas=I.jump;S.actWas=I.act;return}
  if(S.mode==='done'){S.mt+=d;return}
  S.run+=d;if(S.run>=S.pt){S.pt+=.1;S.path.push(Math.round(S.x*20)/20,Math.round(S.y*20)/20)}
  const jp=I.jump&&!S.jumpWas,jr=!I.jump&&S.jumpWas,ap=I.act&&!S.actWas;S.jumpWas=I.jump;S.actWas=I.act;
  if(jp){S.buf=F.buffer;if(S.first<0)S.first=S.run}else if(S.buf>0)S.buf-=d;
  const ix=Math.max(-1,Math.min(1,I.x)),dir=ix>.05?1:ix<-.05?-1:0;if(dir&&S.charge<=0)S.face=dir;
  /* ---- the ability ---- */
  if(S.cd>0)S.cd-=d;
  if(K.charge){if(ap&&S.cd<=0&&S.charge<=0&&!S.aired){S.charge=K.chargeT;S.cd=K.chargeT+K.chargeCd;S.vx=S.face*Math.max(Math.abs(S.vx),K.charge);if(!S.on){S.aired=true;S.vy=Math.max(S.vy,1.5)}ev.push('charge',S.face)}
   if(S.charge>0){S.charge-=d;if(dir&&dir!==S.face){S.charge=0}else if(Math.abs(S.vx)<K.charge)S.vx=S.face*Math.min(K.charge,Math.abs(S.vx)+120*d);if(S.charge<=0)ev.push('chargeEnd',0)}}
  /* ---- along the ground, or the air ---- */
  const g=!!S.on,m=g?1:F.air,lv=g&&S.on.live,max=(S.gliding?K.ahead:lv?LIVE.v:K.run)*Math.abs(ix),sp=Math.abs(S.vx),s0=Math.sign(S.vx);
  if(S.charge<=0){if(!dir){const b=(g?F.brake:F.drift)*d;S.vx=sp<=b?0:S.vx-s0*b}
   else if(sp>.01&&s0!==dir){const v=S.vx+dir*F.turn*m*d;S.vx=v*dir>0?dir*Math.min(3,Math.abs(v)):v}
   else if(sp<max)S.vx=dir*Math.min(max,sp+(sp<6?F.acc:lv?LIVE.acc/m:K.slow)*m*d);
   else if(sp>max)S.vx=dir*Math.max(max,sp-(S.gliding&&K.swoop?K.swoop.fade:F.over*(g?1:.5))*d)}
  if(g&&S.on.t!==S.on.u){const k=(S.on.u-S.on.t)/(S.on.z-S.on.a);if(S.vx*k<0)S.vx+=Math.sign(S.vx)*Math.abs(k)*F.hill*d;S.vx=Math.max(-TOP,Math.min(TOP,S.vx))}
  /* ---- a jump, on time, a little late or a little early ---- */
  if(g){S.air=0;S.jumped=false;S.flaps=K.flaps||0;S.aired=false}else S.air+=d;
  if(S.buf>0&&(g||S.air<(S.late||F.coyote)&&!S.jumped)){S.vy=F.v0;S.push=F.push;S.up=true;S.jumped=true;S.on=null;S.buf=0;S.gliding=false;ev.push('jump',S.vx)}
  /* a fresh press in the air is a flap, unless the ground is so near that it was meant for the landing */
  else if(jp&&!g&&K.flaps&&S.air>.05&&!(S.vy<0&&under(S.x,S.y+.05,F.w)&&S.y-S._t<Math.min(1.1,-S.vy*F.buffer))&&(S.flaps>0||S.vy<-K.swoop.from)){
   if(S.vy<-K.swoop.from){const f=-S.vy,w=K.swoop;S.vx=S.face*Math.max(Math.abs(S.vx),Math.min(w.most,Math.max(Math.abs(S.vx),K.ahead)+(f-3)*w.k));S.vy=-f*.3;S.up=false;S.buf=0;S.jumped=true;S.swoops++;ev.push('swoop',f)}
   else{S.flaps--;S.vy=Math.max(S.vy,K.flapV);S.up=false;S.buf=0;S.jumped=true;S.gliding=false;ev.push('flap',S.flaps)}}
  let fan=null;
  if(!S.on){
   if(S.push>0&&S.up&&I.jump){S.push-=d;S.vy=F.v0}
   else{if(S.up&&!I.jump&&S.vy>0){S.vy*=F.cut;S.up=false}if(S.vy<=0)S.up=false;
    let G=F.g;if(I.jump&&Math.abs(S.vy)<F.half)G*=F.soft;if(S.vy<0)G*=F.fall;if(S.charge>0)G*=F.flat;S.vy-=G*d}
   const was=S.gliding,T=K.glide?Math.max(0,Math.abs(S.vx)-K.ahead)*K.swoop.lift-K.glide:0;S.gliding=!!K.glide&&I.jump&&(S.vy<0||was&&S.vy<=T+1);if(S.gliding){if(S.vy<T)S.vy=Math.min(T,S.vy+(K.catchUp+F.g*F.fall)*d);if(!was&&S.vy>-K.glide-.5)ev.push('glide',0)}
   S.wind=false;for(const f of W.winds||[])if(S.x>f[0]&&S.x<f[1]&&S.y>f[2]&&S.y<f[3]&&S.gliding){S.wind=true;S.vx=Math.max(-5,S.vx-85*d);if(!S.windWas)ev.push('wind',0)}S.windWas=S.wind;
   for(const f of W.fans)if((f[4]===undefined||S.cabs[f[4]].done)&&S.x>f[0]-.3&&S.x<f[1]+.3&&S.y>f[2]&&S.y<f[3]){if(I.jump){fan=f;S.vy=Math.max(S.vy,Math.min(FAN.up,S.vy+(FAN.acc+F.g)*d));S.flaps=K.flaps||0;S.aired=false}}
   if(fan&&S.fan!==fan)ev.push('fan',0);
   S.vy=Math.max(-F.maxFall,S.vy)}
  S.fan=fan;
  /* ---- move along, and what stands in the way ---- */
  let nx=S.x+S.vx*d,hit=false;
  for(const s of solids){if(s.off||s.thin||nx+F.w<=s.a||nx-F.w>=s.z)continue;const h=topAt(s,nx);if(S.y>=h-.001||S.y+F.h<=s.b)continue;
   if(S.x+F.w>s.a+.02&&S.x-F.w<s.z-.02&&s.t!==s.u)continue; /* already over this slope: the feet follow it below */
   if(h-S.y<=F.step+(g?.0:.02)&&S.vy<=2){S.y=h;if(!g){land(s)}continue}
   if(s.red&&(sp>=SMASH||S.charge>0)){s.off=true;S.cd=0;S.aired=false;if(S.charge>0)S.charge=Math.max(S.charge,.3);ev.push('smash',s.i);continue}
   /* red walls and windows count: run into one three times and it gives up */
   if((s.red||s.hang)&&dir&&(s.lean=(s.lean||0)+d)>1.6){s.hits=2;s.ht=-9}
   if((s.red||s.hang)&&(sp>4||s.lean>1.6)&&S.t-(s.ht||-9)>.4){s.ht=S.t;s.hits=(s.hits||0)+1;if(s.hits>=3){s.off=true;if(s.red)ev.push('smash',s.i);else ev.push('close',solids.indexOf(s));continue}if(sp<=7.5)ev.push('bonk',sp)}
   if(sp>7.5&&Math.sign(S.vx)===(s.a>S.x?1:-1))ev.push('bonk',sp);
   if(S.x<s.a+.31)nx=Math.min(nx,s.a-F.w);else nx=Math.max(nx,s.z+F.w);if(!g&&sp>2){S.keep=S.vx;S.keepT=fan?F.keepFan:F.keep}S.vx=0;S.charge=0;hit=true}
  S.x=nx;
  /* only just missed the edge: over the top a moment later, you still have the speed you came with */
  if(S.keepT>0){S.keepT-=d;if(!hit&&S.keep*dir>0){S.vx=S.keep;S.keepT=0}else if(!dir)S.keepT=0}
  /* ---- up and down ---- */
  if(S.on){const s=under(S.x,S.y+F.step+(S.on.live?Math.abs(S.vx)*d*2:0),F.w);if(s&&S._t>=S.y-(.12+Math.abs(S.vx)*d*1.2)){S.y=S._t;S.on=s;S.vy=0;S.last=S.y}else{const o=S.on;S.late=o.own?.26:0;const k=o.live&&o.t!==o.u?(o.u-o.t)/(o.z-o.a):0;S.on=null;S.vy=k*S.vx>0?Math.min(9,k*S.vx):0;S.air=0}}
  else{let ny=S.y+S.vy*d;
   if(S.vy>0){for(const s of solids){if(s.off||s.thin||S.x+F.w<=s.a||S.x-F.w>=s.z||S.y+F.h>s.b+.02||ny+F.h<=s.b)continue;
      const l=S.x+F.w-s.a,r=s.z-(S.x-F.w);if(l<=F.nudge){S.x-=l+.01;continue}if(r<=F.nudge){S.x+=r+.01;continue}ny=s.b-F.h;if(S.vy>3)ev.push('head',0);S.vy=0}
     S.y=ny}
   else{const s=under(S.x,S.y+.001,F.w);if(s&&ny<=S._t){S.y=S._t;land(s)}else S.y=ny}}
  /* ---- keys as big as beds: they throw you ---- */
  if(S.on&&W.keys)for(let i=0;i<W.keys.length;i++){const k=W.keys[i];if(S.x>k[0]-.1&&S.x<k[1]+.1&&Math.abs(S.y-k[2])<.05){S.vy=k[3];S.on=null;S.air=.2;S.jumped=true;S.up=false;S.push=0;S.flaps=K.flaps||0;S.aired=false;S.cd=0;ev.push('key',i);if(W.last&&k[0]>=W.last){S.mode='done';S.mt=0;ev.push('done',S.run);return}break}}
  /* ---- the loose end ---- */
  if(S.cab){const c=S.cab,p=c.pts[c.pts.length-1];if(S.x>p[0]+.4&&S.x<c.to&&!(S.on&&S.on.own))c.pts.push([S.x,S.y]);
   /* the socket takes it as you fly past. Too low, or flat against the wall in front of it: that was all the rope there is */
   if(S.x>=c.to&&S.y>c.ty-.4){harden(c,true);c.done=true;S.cab=null;ev.push('plug',c.i)}
   else if(S.x>c.x&&S.y<c.y-3.2||hit&&S.x>c.to-1&&S.y<c.ty-.4&&S.vy<=0){yank();return}}
  else if(S.on)for(const c of S.cabs)if(!c.done&&S.x>c.x-2.2&&S.x<c.x+.5&&Math.abs(S.y-c.y)<.4){S.cab=c;ev.push('hook',c.i)}
  /* ---- what lies about ---- */
  for(let i=0;i<crumbs.length;i++){const c=crumbs[i];if(!c.got&&Math.abs(c.x-S.x)<.62&&Math.abs(c.y-S.y-.5)<.95){c.got=true;S.got++;ev.push('crumb',i)}}
  for(let i=S.cp+1;i<W.saves.length;i++)if(S.x>=W.saves[i][0]){S.cp=i;ev.push('save',i)}
  if(S.x>S.maxX)S.maxX=S.x;
  if(S.x>=(W.last?W.last+.5:W.plug[0])){S.mode='done';S.mt=0;ev.push('done',S.run)}
  else if(S.vy<0&&S.y<S.last-4.5&&under(S.x+.6*Math.sign(S.vx),S.y,1.2)===null||S.y<(W.low||-9))crash('fall');else for(const f of W.fans)if(S.x>f[0]&&S.x<f[1]&&S.y<f[2]-.2)return crash('fan')};
 function land(s){ev.push('land',-S.vy);S.on=s;S.vy=0;S.last=S.y;S.up=false;S.push=0;if(S.gliding){S.gliding=false}S.fan=null}
 place(at);return S}
