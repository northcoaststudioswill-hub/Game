/* ---------------- v0.79 three more moves, and sticks that bend ----------------
   KICK TO STICK: back to the skates, up off the blade of one, and gone. SLAPPER DRAG: wind it right up, he goes down to block it, take it round him.
   THE LONG REACH: one hand, puck as far out as it goes, tucked in behind a keeper who's sliding the other way.
   Bought at the Pro Shop or earned on the Road. Everything works in FREE SKATE and STICK SCHOOL before you own it. */
Object.assign(MV,{kick:{n:'KICK TO STICK',dur:.52,ev:.4,poke:1,cd:1.1,st:8},fslap:{n:'SLAPPER DRAG',dur:.78,ev:.55,poke:1,cd:1.5,st:12},fors:{n:'THE LONG REACH',dur:.68,ev:.5,poke:1,cd:1.5,st:11}});
MVC.push('kick','fslap','fors');
Object.assign(CARRY,{kick:1,fslap:1,fors:1});
const HMOVES=[{id:'kick',n:'KICK TO STICK',cost:700,rank:1,step:18,how:['LB + A','B','DEKE TWICE FAST'],d:'Leave it back at your skates, kick it up ahead, and burst. For when a man is reaching for it.'},
 {id:'fslap',n:'SLAPPER DRAG',cost:1100,rank:2,step:24,how:['WINDING UP: LB','WINDING UP: L','WINDING UP: DEKE'],d:'Load the slapper and mean it. He goes down to block. Pull it round him.'},
 {id:'fors',n:'THE LONG REACH',cost:1600,rank:3,step:32,how:['LB + RB','N','DEKE + PASS'],d:'One hand on the stick, puck way out wide. In tight it tucks in at the post he just left.'}];
const HMX={};for(const h of HMOVES)HMX[h.id]=h;
function mvsS(){if(!Array.isArray(S.mvs))S.mvs=[];return S.mvs}
const mvOwn=k=>!HMX[k]||mvsS().includes(k)||!!GM&&(GM.cfg.mode==='fs'||!!GM.dr);
const howOf=h=>h.how[IN.touch?2:IN.px&&IN.px.on||PAD()?0:1];

/* where the puck goes: [ahead, side, up] */
Object.assign(MVP,{
 kick(p){const u=mvU(p),a=ss(0,.3,u),b=ss(.46,.82,u);return[8-9.8*a*(1-b)+4.6*b,lerp(CL,.6,a*(1-b)),b>0&&b<1?1.3*Math.sin(b*3.14):0]},
 fslap(p){const u=mvU(p),s=p.dk||1,e=ss(.48,.8,u);return[7.6-4.4*Math.sin(e*3.14),LAT(s*(.35*ss(.3,.46,u)*(1-e)-.95*e)),0]},
 fors(p){const u=mvU(p),s=p.dk||1,a=ss(.06,.5,u),b=ss(.8,1,u),w=s>0?1.75:-1.75;return[8+3.4*a-2.4*b,LAT(w*a*(1-.5*b)),0]}});
Object.assign(MSH,{kick:u=>3*ss(.1,.5,u),fslap:u=>1.5*ss(.3,.45,u)-14*ss(.5,.95,u),fors:u=>-6.5*ss(.08,.6,u)});
Object.assign(MVCS,{kick:0,fslap:-.75,fors:.6});Object.assign(MVEX,{fslap:-1,fors:-1});
Object.assign(PLANT,{kick:[[.5,-1]],fslap:[[.5,1],[.85,1]],fors:[[.12,1]]});

/* what it does to them the moment it starts */
Object.assign(MVGO,{
 kick(p){p.vx*=.94;p.vz*=.94},
 /* everybody near enough to be scared of it has to choose. Computer defenders go down for a real one more often the better your hands and the worse theirs */
 fslap(p){const G=GM,d=G.half?1:tdir(p.team),gx=d*GX;p.chg=0;p.vx*=.86;p.vz*=.86;
  for(const q of G.P){if(q.team===p.team||q.box>0||q.st!=='skate')continue;const dx=q.x-p.x,dz=q.z-p.z,l=hyp(dx,dz);if(l>50||(gx-p.x)*dx-p.z*dz<0)continue;
   if(q.human===null&&Math.random()<.4+p.attr.hnd*.004-q.attr.hnd*.003){dropBlock(q);q.blkBit=G.t+1;q.blkUntil=0;if(isMe(p)||p.lp)pop('DOWN HE GOES',q.x,13,q.z,'#ffd94d')}}
  const g=G.G[1-p.team];if(g&&hyp(gx-p.x,p.z)<120&&Math.random()>G.gkq[g.team]*.5){g.bite=.55;g.bz=p.dk||1}fxs2('tick')},
 fors(p,side){const G=GM,d=G.half?1:tdir(p.team),f=fwd(p),g=G.G[1-p.team];p.vx*=.95;p.vz*=.95;p.frs=0;
  /* the keeper reads your body, and your body's going the other way */
  if(g&&hyp(d*GX-p.x,p.z)<64&&(d*GX-p.x)*d>0&&Math.random()<.42+p.attr.hnd*.005-G.gkq[g.team]*.28){g.bite=.85;g.bz=-sgn((-f[0])*side)||1}}});
/* each step while one's on, and as it ends */
function handsStep(p,dt){const G=GM,pk=G.puck;if(p.st==='fors'&&!p.frs&&pk.own===p&&mvU(p)>.4){const d=G.half?1:tdir(p.team),b=(d*GX-pk.x)*d,out=Math.abs(pk.z)-GW;/* let it go while there's still an angle: the further outside the post the puck is, the sooner */if(b>4&&b<(mvU(p)>.72?26:12+Math.max(0,out)*1.6)&&out<b*1.5){p.frs=1;const g=G.G[1-p.team],zz=sgn(pk.z-(g?g.z:p.z)||1)*(GW-1.8);p.st='wind';p.aimZ=zz;p.acc=1;p.in.wrist=false;p.in.qc=0;shoot(p,.12);pk.th=.6;pk.vy=Math.min(pk.vy,6);p.st='follow';p.t=0;p.tuck=G.t;if(isMe(p)||p.lp){p.mvName='TUCKED';p.mvShowT=.9}}}
 if(p.st==='kick'&&pk.own===p&&!p.kgo&&mvU(p)>.55){p.kgo=1;const f=fwd(p),k=16+p.attr.spd*.08;p.vx+=f[0]*k;p.vz+=f[1]*k;fxs2('skate');beatGuess(p,p.dk||1,.04)}else if(p.st!=='kick')p.kgo=0}

/* ---- asking for them. Pad: LB and a button. Keys: B and N. Phone: the DEKE button ---- */
const LOCKT={t:-9};
function handsInput(p,I){const G=GM,has=G.puck.own===p;const kb=!!KEYS.KeyB,kn=!!KEYS.KeyN,bE=kb&&!p.kb0,nE=kn&&!p.kn0;p.kb0=kb;p.kn0=kn;if(IN.pr.sp){p.dkP2=G.t-(p.dkP1===undefined?-9:p.dkP1)<.32;p.dkP1=G.t}
 if(!has||G.phase!=='live'||p.lax>0||G.fight||G.dr&&G.dr.hold)return;const X=IN.px&&IN.px.on&&twoStick()?IN.px:null,dk=IN.cur.sp;let k=null;
 if(p.st==='wind'&&IN.pr.sp)k='fslap';else if(X&&dk&&X.aPr)k='kick';else if(X&&dk&&X.rbPr){k='fors';X.rbUsed=true}else if(bE)k='kick';else if(nE)k='fors';
 else if(IN.touch&&dk&&IN.pr.a){k='fors';PSS.on=false;I.a=false}else if(IN.touch&&IN.pr.sp&&p.dkP2){p.dkP2=false;k='kick'}
 if(!k)return;if(!mvOwn(k)){if(time-LOCKT.t>5){LOCKT.t=time;toast(HMX[k].n+': PRO SHOP, OR STEP '+HMX[k].step+' OF THE ROAD','#ffd94d')}if(k!=='fslap')return;k='toe'}
 const f=fwd(p),cr=I.mx*f[1]-I.mz*f[0],d=G.half?1:tdir(p.team);let side=Math.abs(cr)>.25?sgn(cr):p.dk||1;
 /* nothing asked for in tight: reach it to the side with more net */
 if(k==='fors'&&Math.abs(cr)<=.25){const g=G.G[1-p.team];if(g&&(d*GX-p.x)*d<70)side=sgn(f[1]*0-f[0]*((p.z>g.z?-1:1)))*-1||1}
 if(k==='fslap'||k==='toe'&&p.st==='wind'){RSG.w=0;RSG.fired=true;RSG.path.length=0}
 if(startMove(p,k,side)){I.bHeld=I.wrist=I.slap=I.roll=I.fake=I.sp=I.a=I.protect=false;I.cut=0;I.mv=0;I.sauce=false;if(p.human==='local'&&!p.lp)life('mv_'+k)}}
/* the computer's better hands know them too */
function handsAI(p,I,no){if(p.attr.hnd<62||Math.random()>.5)return false;const d=GM.half?1:tdir(p.team),b=(d*GX-p.x)*d,l=dist(p,no);I.mv=b<44&&b>12&&Math.abs(p.z)<34?'fors':l>7&&b<135&&Math.random()<.6?'fslap':'kick';return true}

/* in alone and tight: now and then he reaches for it */
function handsAlone(p,I,d,bx){if(p.attr.hnd>62&&p.cdM<=0&&!I.mv&&p.st==='skate'&&bx<-26&&bx>-66&&Math.abs(p.z)<30&&Math.random()<.34*GM.ai){I.mv='fors';I.mvSide=p.z>0?1:-1}}

/* ---- the poses ---- */
function handsPose(P,f,T){const d=f.dk||1,st=f.st,u=clamp(T/MV[st].dur,0,1),a=d>0?'r':'l',b=d>0?'l':'r';
 if(st==='kick')mvKeys(P,u,[[.24,{rp:.16,cx:.5,hx:.35,lhx:.55,rhx:.55,lk:1.35,rk:1.35,cy:.1}],
  [.44,{rp:.1,cx:.34,hx:.4,rhx:-.35,rk:1.15,rhz:.25,rhy:.7,lhx:.95,lk:1.75,rr:.12,lsx:1.1}],
  [.66,{rp:.36,cx:.5,hx:-.3,rhx:1.25,rk:.75,rhz:.15,rhy:.35,lhx:.1,lk:.9,rr:-.05}],
  [.86,{rp:.5,cx:.56,hx:-.55,rhx:.95,rk:1.7,lhx:-.45,lk:.4,lhz:.35,rsx:.9,rsz:.5}]],.94);
 else if(st==='fslap')mvKeys(P,u,[[.2,{tw:.5,cy:.95,cx:.5,rp:.24,rr:-.2,cz:.16,rhx:1,rk:1.9,rhz:.28,lhx:1.3,lk:1.1,lhz:.36,hy:-1.05,hx:-.28}],
  [.4,{tw:.56,cy:1.05,cx:.56,rp:.26,rr:-.24,cz:.2,rhx:1.05,rk:2,rhz:.28,lhx:1.4,lk:1.25,lhz:.36,hy:-1.15,hx:-.3}],
  [.62,{tw:0,rr:.38*d,cz:-.36*d,cy:.3*d,hy:.1*d,cx:.66,rp:.3,[a+'hz']:.95,[b+'hz']:.16,[a+'k']:.7,[b+'k']:2.4,[a+'hx']:.42,[b+'hx']:1.2,hx:-.35}],
  [.85,{rr:.3*d,cz:-.1*d,cy:-.36*d,tw:-.24*d,hy:-.4*d,cx:.5,rp:.46,[a+'hz']:.2,[b+'hz']:.3,[a+'k']:1.2,[b+'k']:2,[a+'hx']:1.05,[b+'hx']:.85,hx:-.55}]],.94);
 else mvKeys(P,u,[[.16,{rr:-.18*d,cy:.25*d,hy:.3*d,cx:.42,rp:.26,lk:1.8,rk:1.8,lhx:.95,rhx:.95}],
  [.5,{rr:.46*d,cz:-.62*d,cy:.5*d,tw:.15*d,hy:.2*d,cx:.72,rp:.34,[b+'hz']:.1,[a+'hz']:.85,[b+'k']:2.3,[a+'k']:.45,[b+'hx']:1.2,[a+'hx']:.2,hx:-.4,rsx:-.35,rsz:1.35,re:.35,lsz:.7}],
  [.8,{rr:.36*d,cz:-.5*d,cy:.2*d,tw:.05*d,hy:.4*d,cx:.66,rp:.36,[b+'hz']:.14,[a+'hz']:.7,[b+'k']:2.1,[a+'k']:.6,[b+'hx']:1.15,[a+'hx']:.1,hx:-.4,rsx:-.2,rsz:1.2,re:.4}]],.94)}
/* the stick in the wind-up half of the slapper drag: right up over the shoulder, and back down to the puck */
function handsStick(f,P,home){const u=clamp((f.t||0)/MV.fslap.dur,0,1);if(u>.5||!P)return null;const up=ss(.02,.2,u)*(1-ss(.38,.5,u)),B=v3.lerp(P,[6.4,14.5,-3.2],up);return B}

/* ---- passes with a shape. a = seconds since it left ---- */
function passPose(P,f,a){const k=f.psk,w=1-ss(.24,.44,a),h=ss(0,.08,a),e=ss(.04,.2,a),g=k==='bh'?-1:1;
 if(k==='sc')ov(P,w*h,{cx:.62-.3*e,rp:.24,cy:-.15,lk:1.9-.7*e,rk:1.9-.7*e,lhx:1,rhx:.9,hx:-.3,lsx:1.2+.35*e});
 else if(k==='dr')ov(P,w*h,{cy:.55,tw:.15,cx:.42,hy:.95,rp:.16,hx:.1});
 else{const big=k==='hd'?1:.6;ov(P,w*h,{cy:(.3-(.55+.5*big)*e)*g,tw:-.2*big*e*g,rr:.12*big*e*g,cx:.5,rp:.26+.1*big*e,lhx:1,lk:1.6,rhx:.35-.5*big*e,rk:.9+.3*big*e,rhz:.25,hx:-.38,hy:.2*e*g})}}
function passStick(f,a){const k=f.psk,u=eOut(clamp(a/.17,0,1)),w=ss(.26,.46,a),E=k==='sc'?[-.6,4.6,10.2]:k==='hd'?[-2.6,2.6,10.6]:k==='bh'?[7.2,1.2,9.4]:k==='dr'?[1.6,0,-2.4]:[-1.6,.8,10.2],S0=k==='bh'?[-4.4,0,6.2]:[CL,0,6.8];
 return v3.lerp(v3.lerp(S0,E,u),[CL+.8,.3,7.6],w)}

/* ---- the bend. Leaning on a wrist shot loads the shaft, a slapper bows it on the ice just behind the puck, then it snaps straight and a hair past ---- */
function stickBend(f){const st=f.st;if(st==='wind'&&f.has){const c=f.chg||0;return .55*ss(.05,.34,c)*(1-ss(.36,.55,c))}
 const a=f.shA;if(a<.24&&(st==='follow'||st==='skate')&&!f.tuck){const k=f.sk==='SLAP'||f.sk==='ONE-TIMER'?1:f.sk==='SNAP'?.6:.85;return k*(1.15*ss(0,.02,a)*(1-ss(.06,.105,a))-.45*Math.sin(clamp((a-.1)/.14,0,1)*3.14))}
 if(f.psk==='hd'&&f.psA<.16)return .5*(1-ss(.04,.1,f.psA));return 0}
function drawBent(ch,k,dr){const id=(ch.wpn||'').replace('hs_','').split('~')[0],s=STICKS.find(x=>x.id===id)||STICKS[0],n=7,L=13.2,X=z=>-k*2.1*Math.sin(z/L*3.1416);const D=dr||{};
 for(let i=0;i<n;i++){const z0=L*i/n,z1=L*(i+1)/n,x0=X(z0),x1=X(z1);mPush();mT((x0+x1)/2,0,(z0+z1)/2);mRY(Math.atan2(x1-x0,z1-z0));mS(.82,.82,hyp(x1-x0,z1-z0)+.12);draw(MESH.cube,Object.assign({},D,{c:D.c||hex(i===0?s.c2:s.c)}));mPop()}
 mPush();mT(-1.9,0,13.2);mRY(-k*.12);mS(4.6,1.2,1.5);draw(MESH.cube,Object.assign({},D,{c:D.c||hex(s.c2)}));mPop()}

/* ---- the shop, and the list ---- */
function handsRows(){const rk=rankOf(S.rep),R=[{sep:1,t:'MOVES · YOURS FOR GOOD'}];for(const h of HMOVES){const own=mvsS().includes(h.id),lock=!own&&h.rank>rk,pr=price(h);
  R.push({t:h.n,r:own?'YOURS':lock?RANKS[h.rank][0]:pr+' HC',rc:own?'#58d078':lock?'#e84a5f':'#ffd94d',dis:!own&&(lock||S.hc<pr),why:lock?'RANK UP FIRST':'NOT ENOUGH HC',d:h.d+' '+howOf(h)+'.'+(own?'':' Free at step '+h.step+' of the Road. Try it any time in FREE SKATE.'),
   on:()=>{if(own){sfx('ok');return}S.hc-=pr;mvsS().push(h.id);sfx('buy');toast('LEARNED '+h.n,'#58d078');save();homeTrophies()}})}return R}
COLL.push(['MOVES',()=>HMOVES.filter(h=>mvsS().includes(h.id)).length,()=>HMOVES.length]);
ACH.push({id:'m1',n:'NEW TRICKS',d:'Learn all three of the new moves.',k:'mvsN',t:3,hc:500},{id:'m2',n:'SOLD IT',d:'Pull the SLAPPER DRAG 25 times.',k:'mv_fslap',t:25,hc:250},{id:'m3',n:'TUCKED',d:'Score 5 with THE LONG REACH.',k:'tuckG',t:5,hc:400});
