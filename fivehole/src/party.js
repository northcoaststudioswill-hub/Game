/* ---------------- v0.82 goals: the net, the celebration, the replay ----------------
   Everything after the puck crosses the line. */

/* ---- the net is string now, and it gives. t since it was hit, z and y where, a how hard ---- */
const NETB={},NSTR={};
function netHit(x,z,y,sp){const s=sgn(x);NETB[s]={t:0,z:clamp(z*s,-GW+2,GW-2),y:clamp(y+1,1,GH-1.5),a:clamp(sp/150,.4,1.3)*6.4}}
/* strings along the four sides, with the push added in. k<0 is it coming back */
function twine(z0,y0,k){const b=new MB(),W='#ffffff',n=.17;
 const back=(u,v)=>{let x=v<.8?GD*v/.8:GD,y=v<.8?GH-(GH-2)*v/.8:2-2*(v-.8)/.2,z=-GW+2*GW*u;const d=k*Math.exp(-((z-z0)*(z-z0)/22+(y-y0)*(y-y0)/14));return[x+d,y+d*.3,z+(z-z0)*d*-.03]};
 const side=s=>(u,v)=>{const x=GD*u,top=GH-(GH-2)*u;return[x,top*(1-v),s*(GW+k*.16*Math.sin(u*3.14)*Math.sin(v*3.14))]};
 const line=(F,A,B,q,m)=>{let p=F(A[0],A[1]);for(let i=1;i<=m;i++){const w=i/m,r=F(A[0]+(B[0]-A[0])*w,A[1]+(B[1]-A[1])*w);b.quad([p[0]-q[0],p[1]-q[1],p[2]-q[2]],[r[0]-q[0],r[1]-q[1],r[2]-q[2]],[r[0]+q[0],r[1]+q[1],r[2]+q[2]],[p[0]+q[0],p[1]+q[1],p[2]+q[2]],W);p=r}};
 for(let i=0;i<=16;i++)line(back,[i/16,0],[i/16,1],[0,0,n*.55],10);for(let j=1;j<=8;j++)line(back,[0,j/8.5],[1,j/8.5],[n*.5,n*.5,0],16);
 for(const s of[-1,1]){const F=side(s);for(let i=1;i<6;i++)line(F,[i/6,0],[i/6,1],[n*.55,0,0],3);for(let j=1;j<5;j++)line(F,[0,j/5],[1,j/5],[0,n*.55,0],4)}return b.done()}
function netDraw(s){const q=NETB[s];if(!NSTR.o)NSTR.o=twine(0,5,0);let m=NSTR.o;if(q){if(ADT>0&&!RN.mir)q.t+=ADT;if(q.t>1.5)delete NETB[s];else{const e=Math.exp(-2.9*q.t),k=q.a*(q.t<.05?q.t/.05:e*(.32+.68*Math.cos(q.t*13)));
   if(!RN.mir){if(NSTR[s])gl.deleteBuffer(NSTR[s].buf);NSTR[s]=twine(q.z,q.y,k);if(typeof curMesh!=='undefined')curMesh=null}m=NSTR[s]||m}}
 drawT(m,{c:[1,1,1],a:.62,nocull:true,unlit:true});drawT(RK.net,{c:[1,1,1],a:.1,nocull:true})}

/* it stays in there: caught in the mesh, down the back, and dead */
function netHold(dt){const G=GM,k=G.puck;if(G.phase!=='goal'||k.own||k.gown||!G.gEnd)return;const s=G.gEnd,a=k.x*s,b=clamp(a,GX+1.6,GX+GD-1.4);if(a!==b){k.x=b*s;k.vx*=-.15}const z=clamp(k.z,-GW+1.8,GW-1.8);if(z!==k.z){k.z=z;k.vz*=-.2}const d=Math.max(0,1-2.6*dt);k.vx*=d;k.vz*=d}

/* ---- it's your goal: skate it off. The left stick goes where you like, SHOOT goes to the next celly you own, and the glass is there to be jumped into ---- */
function myCellys(){return CELLYS.map((c,i)=>i).filter(i=>S.owned.includes(CELLYS[i].id))}
function partyStep(p,dt){const G=GM,sc=G.scorer;if(p!==sc||G.phase!=='goal'||p.human!=='local'||G.so)return false;const w=stickWorld(),m=hyp(w[0],w[1]);
 if(!p.lp&&IN.pr.b&&G.pt>.25){const L=myCellys();if(L.length>1){p.celly=L[(Math.max(0,L.indexOf(p.celly))+1)%L.length];p.t=0;fxs('tick')}}
 if(p.lp||m<.25||p.pil)return false;const k=1-Math.exp(-3.2*dt),v=66;p.vx+=(w[0]/Math.max(1,m)*v-p.vx)*k;p.vz+=(w[1]/Math.max(1,m)*v-p.vz)*k;const sp=hyp(p.vx,p.vz);if(sp>8)p.yaw+=clamp(wrapA(Math.atan2(p.vx,p.vz)-p.yaw),-7*dt,7*dt);p.stT=(p.stT||0)+dt;if(p.stT>.6)life('skoff',dt);
 /* into the glass */
 const dx=RX-Math.abs(p.x),dz=RZ-Math.abs(p.z);if(sp>42&&Math.min(dx,dz)<9&&G.t-(p.leapT===undefined?-9:p.leapT)>1.6){const ex=dx<dz,out=ex?p.vx*sgn(p.x):p.vz*sgn(p.z);if(out>30){p.leapT=G.t;p.yaw=ex?sgn(p.x)*1.5708:p.z>0?0:3.1416;p.vx*=.15;p.vz*=.15;fxs('board');fxs('crowd');G.shake=Math.max(G.shake,.3);G.cheer=Math.max(G.cheer||0,2);pop('INTO THE GLASS',p.x,20,p.z,'#ffd94d');life('leaps')}}
 return true}
const leapY=p=>{const a=GM.t-(p.leapT===undefined?-9:p.leapT);return a<.75?7.5*Math.sin(a/.75*3.1416):0};

/* ---- the last one: everybody on top of whoever scored it ---- */
function pileStep(p,dt){const G=GM,sc=G.scorer;if(G.phase!=='over'||!G.over||p.team!==G.over.win||!sc||sc.team!==p.team||sc.box>0||p.box>0||G.fight)return false;
 if(p===sc){if(G.pt>.55&&!p.pil){p.pil=1;p.pilT=G.t;p.pilY=0;fxs('stop')}p.vx*=1-2.4*dt;p.vz*=1-2.4*dt;return true}
 const L=G.P.filter(q=>q.team===p.team&&q!==sc),n=L.indexOf(p),ya=sc.yaw+(n?2:-1.7),hx=sc.x-Math.sin(sc.yaw)*7-Math.sin(ya)*7.5,hz=sc.z-Math.cos(sc.yaw)*7-Math.cos(ya)*7.5,dx=hx-p.x,dz=hz-p.z,l=hyp(dx,dz);
 if(p.pil){p.x+=dx*Math.min(1,dt*6);p.z+=dz*Math.min(1,dt*6);p.vx=p.vz=0;return true}
 const k=Math.min(1,dt*4);p.vx+=(dx/(l||1)*92-p.vx)*k;p.vz+=(dz/(l||1)*92-p.vz)*k;p.yaw+=clamp(wrapA(Math.atan2(dx,dz)-p.yaw),-9*dt,9*dt);if(sc.pil&&l<9+n*3){p.pil=1;p.pilT=G.t;p.pilY=2.7+n*2.6;p.yaw=ya;fxs('hit');G.shake=Math.max(G.shake,.15)}return true}
/* how high he is in the pile: a jump, then flat out on top */
const pileY=p=>{if(!p.pil)return 0;const a=GM.t-p.pilT;return p.pilY?p.pilY*ss(0,.3,a)+4*Math.sin(clamp(a/.3,0,1)*3.14):0};
function pilePose(P,f){const u=ss(0,.3,f.pilA),w=Math.sin(f.pilA*11+(f.pilY||0)*2);if(f.pilY)ov(P,u,{rp:1.42,cx:.05,hx:-.55+.1*w,lsx:2.2+.25*w,rsx:2.2-.25*w,lsz:.5,rsz:.5,le:.4,re:.4,lhx:.05+.2*w,rhx:.05-.2*w,lk:.5+.4*Math.max(0,w),rk:.5+.4*Math.max(0,-w),lhz:.2,rhz:.2,rr:0,tw:0,cy:0,cz:0});
 else ov(P,u,{rp:-1.42,cx:.15,hx:.3,lsx:2.6+.2*w,rsx:2.6-.2*w,lsz:.6,rsz:.6,le:.2,re:.2,lhx:.5+.2*w,rhx:.5-.2*w,lk:.9,rk:.9,lhz:.25,rhz:.25,rr:0,tw:0,cy:0,cz:0})}
/* the man over the boards, and the keeper at the other end */
const benchMood=t=>{const G=GM,g=G.phase==='goal'&&G.gEnd?G.gEnd===tdir(t):G.phase==='over'&&G.over?G.over.win===t:null;return g===null?null:g?'celeb':'sad'};
function keeperParty(team){const g=GM.G[team];if(g&&g.st!=='gdown'){g.rx='snag';g.rxT=GM.t}}

/* ---- the replay: a different seat every time, and it slows right down for the bit that matters ----
   0 the boards, 1 behind the net, 2 over the shooter's shoulder, 3 up in the rafters */
const RPN=['','FROM BEHIND THE NET','FROM THE SLOT','FROM THE ROOF'];
function rpPick(R,kind){let n=0;R.f.forEach((f,i)=>{if(!R.ix&&Math.abs(f.k[0])>GX+.5&&Math.abs(f.k[2])<GW+1)R.ix=i});const L=kind==='tip'||kind==='reb'?[1,3,1]:kind==='brkg'?[2,1,2]:[0,1,2,3,1];rpPick.n=(rpPick.n===undefined?(Math.random()*4)|0:rpPick.n+1);n=L[rpPick.n%L.length];R.ang=R.ix?n:0;R.sh=R.sc?R.sc.i:null}
function rpRate(R){if(!R.ix)return .6;const d=R.ix-R.i;return d>70?.85:d>26?.6:d>-10?.26:.55}
function rpCross(R,k0){if(R.ix&&k0<R.ix&&R.i>=R.ix){const a=R.f[Math.max(0,R.ix-2)].k,b=R.f[R.ix].k;netHit(b[0],b[2],b[1],Math.max(90,hyp(b[0]-a[0],b[2]-a[2])*30));fxs('hit')}}
function rpSeat(R){const G=GM,pk=G.puck,e=R.ix?sgn(R.f[R.ix].k[0]):sgn(pk.x)||1;
 if(R.ang===1){const z=clamp(pk.z*.35,-10,10);return[[e*(GX+31),portrait?25:21,z-e*13],[e*(GX-26),3,pk.z*.55],portrait?.86:.7]}
 if(R.ang===3)return[[e*(GX-52),portrait?112:92,pk.z*.4],[e*(GX-22),0,pk.z*.4],portrait?.95:.72];
 if(R.ang===2){const p=R.sh!==null&&G.P[R.sh]||null;if(p){const dx=e*GX-p.x,dz=-p.z,l=hyp(dx,dz)||1,q=Math.max(l,30);return[[p.x-dx/l*26+dz/l*9,17,p.z-dz/l*26-dx/l*9],[p.x+dx/l*Math.min(q,44),5,p.z+dz/l*Math.min(q,44)],portrait?.95:.74]}}return null}
ACH.push({id:'r1',n:'INTO THE GLASS',d:'Jump into the glass after a goal, 5 times.',k:'leaps',t:5,hc:200},{id:'r2',n:'LAP OF HONOUR',d:'Skate off a goal for a minute, all told.',k:'skoff',t:60,hc:250});
