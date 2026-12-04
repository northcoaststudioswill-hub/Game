/* =====================================================================
   OUTDOOR CAT — drawing the 3D picture
   The camera sits behind and above the cat and never turns, so "up" on
   the stick is always "away from you" - the same deal as Rootdeep 64.
   ===================================================================== */
'use strict';
const CAM={x:160,z:120,init:false};
function shadow(x,z,r,a){mPush();mT(x,.35,z);mS(r,1,r*.92);drawT(MESH.disc,{c:BLACK,a:a||.34,unlit:true});mPop()}
function prop(m,x,y,z,ry,s,o){mPush();mT(x,y,z);if(ry)mRY(ry);if(s)mS(s);draw(m,o);mPop()}
function ringAt(x,z,r,c,a,glow){mPush();mT(x,.5,z);mS(r);drawT(MESH.ring,{c:hex(c),a,unlit:true,glow:!!glow});mPop()}
function discAt(x,z,r,c,a,glow){mPush();mT(x,.45,z);mS(r);drawT(MESH.disc,{c:hex(c),a,unlit:true,glow:!!glow});mPop()}
function camSet(tx,tz,dt,D,pitch,snap){const k=CAM.init&&!snap?clamp(dt*(touchSeen?3.6:5),0,1):1;CAM.x=lerp(CAM.x,tx,k);CAM.z=lerp(CAM.z,tz,k);CAM.init=true;
 /* a tall phone sees a narrow slice, so pull back to keep the same width in view */
 D*=Math.pow(Math.max(1,1.5/RN.asp),.85);if(CAM.punch>0){D*=1-CAM.punch;CAM.punch=Math.max(0,CAM.punch-dt*.5)}
 let sx=0,sy=0;if(RUN&&RUN.shake>.05&&!SV.noshake){sx=R(-RUN.shake,RUN.shake)*.4;sy=R(-RUN.shake,RUN.shake)*.4}
 if(window.__cam){setCam(window.__cam[0],window.__cam[1],.6);RN.fog=[8000,9000];return} /* tests: an overhead camera, no fog */
 setCam([CAM.x+sx,Math.sin(pitch)*D+sy,CAM.z+Math.cos(pitch)*D],[CAM.x+sx,5+sy,CAM.z-8],.72)}
const seen=(x,z)=>Math.abs(x-CAM.x)<330&&z>CAM.z-420&&z<CAM.z+170;

/* any four-legged animal: Louie's pose and springs, somebody else's meshes */
function drawBeast(M,id,x,z,yaw,o){o=o||{};const dt=o.frozen?0:ADT,fast=o.atk>=0||o.hurt>=0||o.cast>=0||!!o.dash||o.charge>=0,S=aState(id,x,z,yaw);
 aStep(S,x,z,yaw,dt,fast);const P=louiePose(S,o);if(o.cat)catPose(S,P,o,dt);aSpring(S,P,dt,fast||o.jump>=0?1100:260,fast||o.jump>=0?44:21);if(o.ears&&M.headB)M=Object.assign({},M,{head:M.headB});
 const dr=(o.c||o.add)?{c:o.c,add:o.add}:null;mPush();mT(x,o.y||0,z);mRY(S.yaw);if(o.scale)mS(o.scale);if(o.crouch)mS(1.04,.74,1.06);if(o.spin){mRZ(o.spin);mRX(o.spin*.6)}
 drawLouie(M,S,o,dr);mPop();return S}
/* a cat, on top of the four-legged rig: tail flicks, the loaf, the big stretch, the jump */
function catPose(S,P,o,dt){const t=S.t;
 /* the tail flicks on its own; hunting, the tip twitches */
 S.fT=(S.fT===undefined?R(1,3):S.fT)-dt;if(S.fT<=0){S.fT=o.hunt?R(.5,1.2):R(1.8,4.5);S.fU=0;S.fD=Math.random()<.5?-1:1}
 let fk=0;if(S.fU!==undefined&&S.fU<1){S.fU+=dt/.4;fk=Math.sin(Math.min(1,S.fU)*Math.PI)}
 /* sat a while: down into a loaf; a long while, up for a big stretch, then back down */
 const still=o.nosit||o.jump>=0?0:S.still;if(still<1)S.lf=0;else S.lf=(S.lf||0)+dt;
 if(S.lf>18&&S.stU===undefined){S.stU=0;S.lf=2}if(o.stretch>=0&&S.stU===undefined)S.stU=o.stretch;
 const lw=o.loafOK&&S.stU===undefined?ss(6,7.4,S.lf):0;S.lw=lerp(S.lw||0,lw,Math.min(1,dt*4));
 if(S.lw>.01)ov(P,S.lw,{ry:-3.5,rp:.02,fl:0,fr:0,bl:0,br:0,tx:1.15,tz:1.3+Math.sin(t*.6)*.06,hx:.2+Math.sin(t*.8)*.03,hy:P.hy*.5,sq:-.05});
 if(S.stU!==undefined){S.stU+=dt/1.5;const a=S.stU,W=ss(0,.2,a)*(1-ss(.75,1,a));if(still<1&&o.stretch<0&&a<.2)S.stU=undefined;else{
   ov(P,W,{rp:.5,ry:-1.3,fl:1.2,fr:1.2,bl:-.3,br:-.3,hx:-.4+Math.sin(a*9)*.05,tx:-1.15,tz:Math.sin(t*3)*.25,sq:-.14});if(a>=1)S.stU=undefined}}
 /* the flick goes on top of whatever else the cat is doing */
 P.tz+=fk*(S.fD||0)*(o.hunt?.5:S.lw>.5?.6:1);P.tx-=fk*.3;if(o.hunt)P.tz+=Math.sin(t*21)*.1;
 /* the jump: reach up, tuck, land on the front paws */
 if(o.jump>=0){const u=o.jump,dn=ss(.35,.8,u);ov(P,1,{fl:lerp(1.3,.5,dn),fr:lerp(1.2,.45,dn),bl:lerp(-1.2,.6,dn),br:lerp(-1.1,.55,dn),rp:lerp(-.4,.3,dn),ry:lerp(.6,-.3,dn),tx:-1,tz:0,hx:lerp(-.3,.2,dn),sq:lerp(.12,-.1,dn)})}}
/* where the cat is drawn mid-jump: an arc from where it took off */
function jumpArc(c){const J=c.jA;if(!J)return null;J.t+=ADT;const u=J.t/J.d;if(u>=1){c.jA=null;return null}const e=u*u*(3-2*u),z1=c.up?c.z:0;
 return{x:lerp(J.x0,c.x,e),y:lerp(J.y0,c.y,e),z:lerp(J.z0,z1,u)+Math.sin(u*Math.PI)*(J.h||9),u}}
function drawCat(run){const yaw=Math.atan2(C.ax,C.ay),o={nosit:run&&(C.sneak||C.swing>0),crouch:C.sneak&&!C.dashT,cat:1,hunt:run&&C.sneak,loafOK:!C.sneak&&!C.mouth&&!C.down,stretch:C.stretch>0?1-C.stretch/1.5:-1,jump:-1,
  ears:run&&RUN&&(C.hissA>0||C.hurt>0||(C.inv>0&&!C.dashT)||(typeof heatLv==='function'&&RUN.heat!==undefined&&heatLv()>=3)),
  atk:C.swing>0?1-C.swing/C.swingD:-1,dash:C.dashT>0,hurt:C.hurt>0?1-C.hurt/.25:-1,down:C.down,cast:C.hissA>0?1-C.hissA/.5:-1,cheer:C.cheer>0?1-C.cheer/1.1:-1,happy:!run,
  add:C.hurt>0?.6:(C.inv>0&&C.dashT<=0&&!C.down?.12+.1*Math.sin(time*26):0)};
 const hid=run&&C.sneak&&hideSpot(RUN.M,C.x,C.y);if(C.up){o.nosit=false;o.y=C.z}if(C.stretch>0)C.stretch-=ADT;
 const J=jumpArc(C);let px=C.x,pz=C.y;if(J){px=J.x;pz=J.y;o.y=J.z;o.jump=J.u;o.nosit=true}
 shadow(px,pz,5.4);if(hid)o.c=[.6,.8,.6];
 /* somewhere to jump up to, right here: show it (the POUNCE button lights up on a phone too) */
 if(run&&!C.up&&!C.down&&!C.mouth&&!J&&RUN&&!RUN.inside){const p=perchNear(RUN.M,C);C.perchOK=!!p;if(p){ringAt(p.x,p.y,7,'#a8f080',.45+.3*Math.sin(time*6),true);sprite(p.x,p.h+8+Math.sin(time*5)*1.5,p.y,4,hex('#a8f080'),.9,true)}}else C.perchOK=false;
 drawBeast(C.look?catModel(C.look.coat,C.look.collar):myCat(),'cat'+(C.seat||''),px,pz,yaw,o);if(run)drawMouth();
 /* seen through walls and trees: a soft silhouette, only where something stands in front */
 mPush();mT(C.x,C.up?C.z:0,C.y);mS(7.5,12,7.5);drawT(MESH.cyl,{c:hex(C.col||'#ffd94d'),a:.42,unlit:true,behind:true});mPop();
 if(C.swing>0&&C.swing>C.swingD-.14){const sa=clamp((C.swing-(C.swingD-.14))/.14,0,1),rg=CATBASE.range+(C.combo===2?5:0);
  mPush();mT(C.x,6,C.y);mRY(yaw+(1-sa)*(C.combo===1?-1:1));mS(rg,1,rg);drawT(MESH.arc,{c:[1,1,.9],a:.85*sa,unlit:true,glow:true,nocull:true});mPop();
  if(C.combo===2)ringAt(C.x,C.y,rg*(1.5-sa*.7),'#ffd94d',.4*sa,true)}
 if(C.dashT>0)sprite(C.x-C.ax*8,6,C.y-C.ay*8,16,[1,.9,.6],.4,true)}

/* ---------- the sky: day, dusk, night ---------- */
function skyNow(){const S=skyClear();if(!RUN||!RAINY[RUN.today])return wxSky(S);return[S[0],[S[1][0]*.45,S[1][1]*.48,S[1][2]*.56],[S[2][0]*.78,S[2][1]*.8,S[2][2]*.9],mix3(S[3],'#4a5460',.7)]}
function skyClear(){const t=RUN?RUN.t:0,D=[[.35,.85,.45],[.86,.82,.72],[.52,.54,.58],'#9cc8ec'],K=[[.6,.5,.3],[.95,.56,.34],[.46,.38,.44],'#e09060'],N=[[.2,.8,.5],[.3,.36,.58],[.2,.24,.4],'#0e1228'];
 const mixS=(a,b,u)=>[[lerp(a[0][0],b[0][0],u),lerp(a[0][1],b[0][1],u),lerp(a[0][2],b[0][2],u)],mix3(a[1],b[1],u),mix3(a[2],b[2],u),mix3(a[3],b[3],u)];
 if(t<RAID.dusk-30)return mixS(D,D,0);if(t<RAID.dusk)return mixS(D,K,(t-(RAID.dusk-30))/30);if(t<RAID.night-30)return mixS(K,K,0);if(t<RAID.night)return mixS(K,N,(t-(RAID.night-30))/30);return mixS(N,N,0)}
const darkness=()=>RUN?clamp((RUN.t-(RAID.night-40))/40,0,1):0;

function drawFoe(e){const F=FOES[e.kind];if(!seen(e.x,e.y))return;const dy=e.dead?e.dyT:0,sc=F.sc*(e.dead?Math.max(.05,1-Math.max(0,dy-.7)*3):1),fl=e.flash>0?.5:0;
 const wind=e.st==='wind';let o={id:0,nosit:e.al||e.kind==='dog',scale:sc,add:fl+(wind?.1+.1*Math.sin(time*40):0),c:e.hunt?[1.05,.9,.9]:null,
  atk:e.st==='lunge'?1-e.t/.2:-1,charge:wind?1:-1,hurt:e.flash>0?1-e.flash/.14:-1,y:e.dead?Math.sin(dy*3.14159)*12:0,spin:e.dead?dy*5:0,frozen:e.stun>0&&!e.dead,happy:false};
 if(e.kind==='goose'){shadow(e.x,e.y,6,.3);const mv=e.mv?1:0,wb=Math.sin(time*(e.mv?14:3)+e.id*7),hiss=wind||e.st==='lunge',flap=hiss?Math.sin(time*30)*.9+.6:.05;
  mPush();mT(e.x,(e.dead?Math.sin(dy*3.14159)*10:0),e.y);mRY(e.yaw);if(e.dead){mRZ(dy*6);mS(Math.max(.05,1-dy*.8))}mRZ(wb*.12*mv);if(e.flash>0)mRX(-.3);
  const od={add:fl+(wind?.25:0),c:wind?[1.4,.8,.8]:null};draw(MESH.goose,od);
  mPush();mT(0,8.6,3.4);mRX(hiss?.95:.12+.08*Math.sin(time*2+e.id));draw(MESH.gooseNeck,od);mPop();
  for(const sd of[-1,1]){mPush();if(sd<0){mS(-1,1,1);gl.frontFace(gl.CW)}mT(3.4,7.6,-.4);mRZ(flap);draw(MESH.gooseW,od);if(sd<0)gl.frontFace(gl.CCW);mPop()}mPop();
  if(e.dead)return;if(e.hp<e.max&&e.flash>0)ringAt(e.x,e.y,e.r+3,'#ffffff',.3);
  if(wind){mPush();mT(e.x+e.dx*29,.5,e.y+e.dy*29);mRY(Math.atan2(e.dx,e.dy));mS(e.r*1.6,1,58);drawT(MESH.cube,{c:hex('#ff6a5a'),a:.28,unlit:true});mPop()}return}
 if(e.kind==='crow'||e.kind==='owl'||e.kind==='hawk'){const MB_=MESH[e.kind],MW=MESH[e.kind+'W'],z=e.z||0;shadow(e.x,e.y,5*(1-z/60),.3);const fp=z>2?Math.sin(time*18+e.id*9)*.8:.15;
  mPush();mT(e.x,5+z+(e.dead?Math.sin(dy*3.14159)*10:0),e.y);mRY(e.yaw);if(e.st==='swoop')mRX(.5);if(e.dead){mRZ(dy*6);mS(Math.max(.05,1-dy*.8))}
  if(e.kind!=='crow')mS(F.sc/1.0*.8);const od={add:fl+(wind?.3:0),c:wind?[1.6,.7,.7]:null};draw(MB_,od);mPush();mT(1.6,1,-.5);mRZ(fp);draw(MW,od);mPop();mPush();mS(-1,1,1);gl.frontFace(gl.CW);mT(1.6,1,-.5);mRZ(fp);draw(MW,od);gl.frontFace(gl.CCW);mPop();mPop();
  if(wind){mPush();mT(e.x+e.dx*60,.5,e.y+e.dy*60);mRY(Math.atan2(e.dx,e.dy));mS(5,1,120);drawT(MESH.cube,{c:hex('#ff6a5a'),a:.3,unlit:true});mPop()}
  return}
 shadow(e.x,e.y,e.r*1.1);
 if(e.kind==='skunk'&&e.st==='stamp'){o.charge=1;o.add=(o.add||0)+.15*Math.abs(Math.sin(time*20))}
 if(e.kind==='deer')o.y=(o.y||0)+3*sc/1.7;
 if(e.kind==='coyote')o.c=wind?[1,.6,.55]:[.78,.7,.6];
 const m=e.kind==='deer'?(e.id>.7?ANI.buck:ANI.deer):e.kind==='dog'||e.kind==='coyote'?CAST.LOUIE:e.kind==='tom'?ANI.tom:e.kind==='king'?ANI.raccoon:e.kind==='alleycat'?(e.id>.5?ANI.alleycat:ANI.alleycat2):ANI[e.kind];
 if(e.kind==='dog')o.c=wind?[.75,.45,.45]:[.5,.42,.4];
 const S=drawBeast(m,'f'+e.id,e.x,e.y,e.yaw,o);
 if(e.dead)return;
 if(e.kind==='king'){mPush();mT(e.x,0,e.y);mRY(S.yaw);mS(sc);mT(0,13.4+S.cur.ry,7);draw(MESH.crown,{unlit:true,add:.1});mPop()}
 if(e.root>0)ringAt(e.x,e.y,e.r+4,'#c8a060',.9);
 if(e.stun>0)for(let i=0;i<3;i++){const a=time*7+i*2.094;sprite(e.x+Math.cos(a)*(e.r+1),13*sc+Math.sin(time*9+i),e.y+Math.sin(a)*(e.r+1),3,hex('#ffd94d'),1,true)}
 if(e.bleed>0&&Math.random()<.3)sprite(e.x+R(-3,3),6,e.y+R(-3,3),3,hex('#ff5040'),.8,false);
 if(wind&&F.lunge){const L=e.big?F.leap:F.lunge;mPush();mT(e.x+e.dx*L*.5,.5,e.y+e.dy*L*.5);mRY(Math.atan2(e.dx,e.dy));mS(e.r*1.6,1,L);drawT(MESH.cube,{c:hex('#ff6a5a'),a:.28,unlit:true});mPop()}}

function drawCont(c){if(c.kind==='dig'||c.kind==='tdig')return;const looted=RUN.looted[c.id],dim=looted?{c:[.62,.62,.66]}:null,k=c.kind,sr=RUN.search&&RUN.search.c===c?Math.sin(time*40)*.6:0;
 if(k==='can'){prop(PROP.can,c.x+sr,0,c.y,0,1,dim);if(looted){mPush();mT(c.x+8,.6,c.y+4);mRZ(.2);draw(PROP.canLid,dim);mPop()}else prop(PROP.canLid,c.x+sr,11,c.y)}
 else if(k==='dump'){prop(PROP.dump,c.x+sr,0,c.y,0,1,dim);mPush();mT(c.x,18.6,c.y-(looted?10:0));if(looted)mRX(-1.1);mT(0,looted?0:0,looted?10:0);draw(PROP.dumpLid,dim);mPop()}
 else if(k==='pond'){if(!looted)sprite(c.x+Math.sin(time*2)*6,2,c.y-14,7,hex('#ff8a50'),.6+.3*Math.sin(time*5),true);return}
 else{const m=PROP[k]||PROP.crate;mPush();mT(c.x+sr,0,c.y);if(looted&&k!=='feeder'&&k!=='hoard'){mRZ(.5);mT(0,1,0)}draw(m,dim);mPop()}
 if(!looted){const tw=.5+.5*Math.sin(time*4+c.id);sprite(c.x,(k==='dump'?22:k==='feeder'?28:14)+tw*2,c.y,4+tw*2,[1,1,.75],.5+.4*tw,true)}}

/* building the town costs time: a frame builds what is nearest first and leaves the rest for the next frames, so a
   camera that jumps somewhere new (a cutscene, a teleport) never stalls the game for a second or more */
let BUILDT0=0;const buildOK=near=>near||!BUILDT0||performance.now()-BUILDT0<7;
function drawMap(M){BUILDT0=performance.now();for(const t of M.tiles){if(!window.__cam&&!t.all&&(Math.abs(t.x-CAM.x)>830||t.y<CAM.z-920||t.y>CAM.z+670))continue;if(!t.built){if(!buildOK(!M.gen||(Math.abs(t.x-CAM.x)<MAPCH*.55&&Math.abs(t.y-CAM.z)<MAPCH*.55)))continue;tileBuild(M,t)}if(t.ground)draw(t.ground,{tex:TEXGROUND});if(t.mesh)draw(t.mesh)}}
/* buildings between the camera and the cat turn to glass */
/* buildings by 700-unit tile, so a view only looks at the ones near it */
function bldsNear(M,x0,x1,z0,z1){if(!M.bldG){M.bldG=new Map();for(const B of M.blds){const k=Math.floor((B.x+B.w/2)/MAPCH)+','+Math.floor((B.y+B.h/2)/MAPCH);let L=M.bldG.get(k);if(!L)M.bldG.set(k,L=[]);L.push(B)}
  M.bgPad=M.blds.reduce((a,B)=>Math.max(a,B.w,B.h),0)/2}
 const out=[],p=M.bgPad,a=Math.floor((x0-p)/MAPCH),b=Math.floor((x1+p)/MAPCH),c=Math.floor((z0-p)/MAPCH),d=Math.floor((z1+p)/MAPCH);
 for(let ky=c;ky<=d;ky++)for(let kx=a;kx<=b;kx++){const L=M.bldG.get(kx+','+ky);if(L)for(const B of L)out.push(B)}return out}
/* houses far behind the camera give back their memory, and are built again on the way back */
let BLDGC=0;/* memory: only free buildings well outside any view */
function bldGC(M){if(++BLDGC%90)return;let n=0;for(const B of M.blds){if(!B.mesh||Math.abs(B.x+B.w/2-CAM.x)<2000&&Math.abs(B.y+B.h/2-CAM.z)<2000)continue;gl.deleteBuffer(B.mesh.buf);B.mesh=null;if(++n>60)break}}
function drawBlds(M){if(!window.__cam&&M.gen)bldGC(M);const V=window.__cam?null:viewBox()||[CAM.x-340,CAM.x+340,CAM.z-430,CAM.z+180];
 const L=V?bldsNear(M,V[0],V[1],V[2],V[3]):M.blds;
 for(const B of L){if(V&&(B.x>V[1]||B.x+B.w<V[0]||B.y>V[3]||B.y+B.h<V[2]))continue;
  /* close by: built now; further out in view: a few each frame, nearest first (and the spare-time builder has usually done them already) */
  if(!B.mesh&&V&&!buildOK(Math.abs(B.x+B.w/2-CAM.x)<500&&Math.abs(B.y+B.h/2-CAM.z)<500))continue;
  draw(bldMesh(B))}}
/* ---------- OUTSIDE ---------- */
function sceneRaid(dt){const M=RUN.M,S=skyNow(),dk=darkness();setLight(S[0],S[1],S[2]);setFog(S[3],...wxFog());if(RUN.inside)indoorLight();
 /* the look-ahead: less on a phone (less swing), far out through the collar cam */
 {const la=(touchSeen?.45:1)*(C.camOn?3.2:1);camSet(C.x+C.ax*14*la,C.y+C.ay*10*la,dt,172,1.04)}frameBegin();
 drawMap(M);drawBlds(M);
 if(dk>0){const warm=hex('#ffa040');for(const B of bldsNear(M,CAM.x-340,CAM.x+340,CAM.z-430,CAM.z+180)){if(!B.win||B.x>CAM.x+340||B.x+B.w<CAM.x-340||B.y>CAM.z+180||B.y+B.h<CAM.z-430)continue;if(RUN.powerOut){if(((B.x*3+B.y*5)|0)%10>2)continue;const fl=.7+.3*Math.sin(time*11+B.x);for(const w of B.win){sprite(w[0],w[1]-2,w[2],4*fl,hex('#ffb050'),.95*dk,true);sprite(w[0],w[1],w[2]+2,14,hex('#ff9030'),.25*fl*dk,true)}continue}if(((B.x*7+B.y*13)|0)%10>6)continue;for(const w of B.win){sprite(w[0],w[1],w[2],9,warm,.95*dk,true);sprite(w[0],w[1],w[2]+2,30,warm,.45*dk,true)}}}
 if(dk>0&&!RUN.powerOut)for(const l of M.lamps){if(!seen(l.x,l.y))continue;sprite(l.x,39,l.y+6,26+2*Math.sin(time*3+l.x),hex('#ffe9a0'),.75*dk,true);discAt(l.x,l.y+8,38,'#ffe9a0',.16*dk,true)}
 for(const c of M.cont)if(seen(c.x,c.y)&&(!c.ev||c.ev===RUN.today))drawCont(c);
 for(const c of RUN.cont||[])if(seen(c.x,c.y))drawCont(c);
 for(let i=0;i<M.bowls.length;i++){const w=M.bowls[i];if(seen(w.x,w.y))prop(RUN.bowls[i]?PROP.bowlEmpty:PROP.bowl,w.x,0,w.y)}
 /* the ways home */
 for(const x of extAll()){if(!seen(x.x,x.y))continue;const on=RUN.ext===x,pr=on?clamp(RUN.extT/RAID.extractT,0,1):0;ringAt(x.x,x.y,22,'#a8f080',.55+.25*Math.sin(time*4),true);if(pr>0)discAt(x.x,x.y,22*pr,'#a8f080',.4,true);
  for(let i=0;i<3;i++){const t=(time*.5+i/3)%1;sprite(x.x+Math.sin(i*2.1+time)*10,t*34,x.y+Math.cos(i*2.1)*8,3,hex('#a8f080'),1-t,true)}}
 for(const c of RUN.clouds){const a=clamp(c.t/1.2,0,1)*(c.t>4.6?(5-c.t)/.4:1);for(let i=0;i<7;i++){const an=i*.9+time*.5,rr=i?c.r*.55:0;mPush();mT(c.x+Math.cos(an)*rr,5+Math.sin(time*1.7+i)*2+(i%2)*3,c.y+Math.sin(an)*rr*.8);mS(c.r*.42+(i%3)*2);drawT(MESH.sph,{c:hex(i%2?'#b8d070':'#d8e8a0'),a:.28*a,unlit:true});mPop()}discAt(c.x,c.y,c.r,'#a8c860',.16*a)}
 if(C.stink>0&&!C.down&&Math.random()<.35){const t=(time*1.3)%1;sprite(C.x+R(-5,5),6+t*14,C.y+R(-4,4),2.4,hex('#b8d070'),.7,true)}
 /* sprinklers, ticking round in the morning */
 if(RUN.spr&&RUN.t<85)for(const s of RUN.spr){if(!seen(s.x,s.y))continue;prop(MESH.sprinkler,s.x,0,s.y,time*s.sp+s.ph);const a=time*s.sp+s.ph,ca=Math.cos(a),sa=Math.sin(a);
  for(let k=1;k<=10;k++){const u=k/10,h=Math.sin(u*3.14159)*14+2;for(const o of[-.18,0,.18]){const c2=Math.cos(a+o),s2=Math.sin(a+o);sprite(s.x+c2*u*38,h,s.y+s2*u*38,3.4,hex('#cfefff'),.85,true)}}discAt(s.x+ca*30,s.y+sa*30,9,'#7fc8f0',.25)}
 if(C.wet>0&&Math.random()<.3)RUN.parts.push({x:C.x,y:C.y,z:6,vx:R(-10,10),vy:R(-10,10),vz:0,life:.4,c:'#9ad8ff'});
 for(const t of RUN.traps)prop(PROP.trap,t.x,0,t.y,0,t.arm>0?.6:1,t.arm>0?{c:[.6,.6,.6]}:null);
 for(const d of RUN.drops){if(!seen(d.x,d.y))continue;const I=ITEMS[d.it],bob=Math.sin(time*5+d.x)*1.2,hop=d.t<.35?Math.sin(d.t/.35*3.14159)*10:0,c=hex(I.c);
  shadow(d.x,d.y,2.6);prop(PROP.loot,d.x,4+bob+hop,d.y,time*2.4+d.x,d.q?1.5:1,{c,add:.08});sprite(d.x,4+bob+hop,d.y,d.q?22:10+I.r*4,c,d.q?.5:.28+I.r*.1,true);
  if(d.q){const t=(time*.8)%1;sprite(d.x,5+t*24,d.y,2.6,c,1-t,true)}}
 for(const e of RUN.foes)drawFoe(e);
 drawTraffic();drawNeighbors();drawLost();drawWeather();drawLoot();drawDoors();drawTeam();drawSouth();drawStorm();drawHeist();drawWaterworks();drawSite();drawTut();drawLouieOut();drawMoving();drawBoard();drawVet();drawSmell();
 drawCats();
 for(const p of RUN.projs){shadow(p.x,p.y,2,.3);prop(MESH.sph,p.x,7,p.y,0,p.big?3.4:2.2,{c:hex(p.c)});sprite(p.x,7,p.y,p.big?12:8,hex('#ff6a5a'),.35,true)}
 for(const q of RUN.parts)sprite(q.x,Math.max(1,q.z),q.y,2.4,hex(q.c),clamp(q.life*3,0,1),true);
 if(RAINY[RUN.today]&&!RUN.inside){const rc=hex('#c8d8ff'),st=RUN.today==='storm',NR=st?280:170;for(let i=0;i<NR;i++){const fx=((i*97.3)%560)-280+(st?((time*260+i*37)%80)*.45:0),fz=((i*61.7)%520)-380,h=(70-((time*260+i*37)%80));sprite(CAM.x+fx,h,CAM.z+fz,1.2,rc,.55,true,9);if(h<6)ringAt(CAM.x+fx,CAM.z+fz,1.5+(6-h)*.6,'#c8d8ff',.35)}}
 for(const g of RUN.rings){const t=1-g.t/.5;ringAt(g.x,g.y,g.r*(.3+.7*clamp(t,0,1)),g.c,clamp(g.t*2.5,0,1),true)}
 if(RUN.search){const c=RUN.search.c;ringAt(c.x,c.y,13,'#ffd94d',.7,true)}
 frameEnd()}

/* ---------- HOME ---------- */
function drawYard(){const M=HOME;drawMap(M);
 prop(PROP.scratch,HOMEPT.tree.x,0,HOMEPT.tree.y-12);shadow(HOMEPT.tree.x,HOMEPT.tree.y-12,9);
 prop(PROP.stash,HOMEPT.stash.x,0,HOMEPT.stash.y-10);prop(PROP.toybox,HOMEPT.decor.x,0,HOMEPT.decor.y-10,-.5);shadow(HOMEPT.decor.x,HOMEPT.decor.y-10,10);
 if(ptsLeft()>0)sprite(HOMEPT.tree.x,32+Math.sin(time*4)*1.5,HOMEPT.tree.y-12,7,hex('#ffd94d'),.9,true);
 for(const p of SV.deco.placed){const m=DM[p.id];if(!m)continue;shadow(p.x,p.y,8,.25);prop(m,p.x,0,p.y,p.r||0);if(p.id==='lights')sprite(p.x,24,p.y,40,hex('#ffe9a0'),.14+.04*Math.sin(time*3),true)}
 ringAt(HOMEPT.gate.x,HOMEPT.gate.y,13,'#a8f080',.5+.25*Math.sin(time*3),true)}
function drawFolks(){const lookAt=(x,y)=>Math.atan2(C.x-x,C.y-y),near=(x,y)=>Math.hypot(C.x-x,C.y-y);
 for(const who of['WILL','ERIN','MARCUS']){const p=HOMEPT[who],x=p.sx||p.x,y=p.sy||p.y,d=near(p.x,p.y),tk=state==='talk'&&talkWho===who;
  const base=who==='MARCUS'?-1.5708:who==='ERIN'?1.2:0;shadow(x,y,6);
  drawCast(who,x,y,d<70||tk?lerp(base,lookAt(x,y),who==='MARCUS'?.7:.9):base,{id:'n'+who,npc:who==='WILL'?null:who,talk:tk,look:d<90?lookAt(x,y):null,act:who==='ERIN'&&d>60&&Math.sin(time*.3)>0})}
 {const d=near(LOU.x,LOU.y);shadow(LOU.x,LOU.y,7);drawCast('LOUIE',LOU.x,LOU.y,d<24?lookAt(LOU.x,LOU.y):LOU.yaw,{id:'nLOUIE',happy:d<50,talk:state==='talk'&&talkWho==='LOUIE',look:lookAt(LOU.x,LOU.y)})}
 {const p=HOMEPT.CROW,tk=state==='talk'&&talkWho==='CROW';mPush();mT(p.sx,19+(tk?Math.abs(Math.sin(time*8))*1.2:0),p.sy+2);mRY(lookAt(p.sx,p.sy)+Math.sin(time*.7)*.3);draw(MESH.crow);
  for(const s of[-1,1]){mPush();if(s<0){mS(-1,1,1);gl.frontFace(gl.CW)}mT(1.6,1,-.5);mRZ(-1.25+(tk?Math.sin(time*14)*.3:0));draw(MESH.crowW);if(s<0)gl.frontFace(gl.CCW);mPop()}mPop()}}
function drawOpie(){if(!SV.opie)return;const p=HOMEPT.OPIE,tk=state==='talk'&&talkWho==='OPIE',d=Math.hypot(C.x-p.x,C.y-p.y);
 /* plays dead when you come at it fast, and gets up again when you stop */
 const scared=!tk&&d<26&&C.mv;shadow(p.x,p.y,5,.3);drawBeast(ANI.opie,'opie',p.x,p.y,d<70?Math.atan2(C.x-p.x,C.y-p.y):2.6,{talk:tk,happy:false,down:scared,nosit:false});
 if(scared&&Math.random()<.04)sprite(p.x,10,p.y,6,hex('#ffffff'),.6,true)}
function sceneHome(dt){setLight([.35,.85,.45],[.86,.82,.72],[.52,.54,.58]);setFog('#9cc8ec',380,900);
 const tk=state==='talk'?(talkWho==='LOUIE'?LOU:HOMEPT[talkWho]):null;
 if(tk)camSet(lerp(C.x,tk.sx||tk.x,.5),lerp(C.y,tk.sy||tk.y,.5)+6,dt,96,.8);else camSet(lerp(160,C.x,.55),lerp(150,C.y,.6),dt,state==='place'?170:215,1);
 frameBegin();drawYard();drawFolks();drawOpie();drawCat(false);
 if(state==='place'){const m=DM[placing],ok=placeOK(),x=C.x+C.ax*12,y=C.y+C.ay*12;if(m){mPush();mT(x,0,y);mRY(Math.atan2(-C.ax,-C.ay));drawT(m,{c:ok?[.7,1.2,.7]:[1.3,.5,.5],a:.7})
   ;mPop()}ringAt(x,y,10,ok?'#a8f080':'#ff6a5a',.8,true)}
 frameEnd()}
/* ---------------- the title ---------------- */
function sceneTitle(dt){setLight([.6,.42,.3],[1,.66,.42],[.5,.4,.46]);setFog('#f0a070',300,820);const a=time*.07;
 CAM.init=false;setCam([160+Math.sin(a)*80,46+Math.sin(a*.7)*6,206+Math.cos(a)*36],[160,12,122],.72);frameBegin();drawYard();if(typeof drawFolks==='function'&&typeof LOU!=='undefined'){const lx=LOU.x,ly=LOU.y;LOU.x=-9999;LOU.y=-9999;try{drawFolks()}finally{LOU.x=lx;LOU.y=ly}}
 shadow(160,150,5.4);drawBeast(myCat(),'title',160,150,Math.sin(a)*.9+.2,{happy:true});shadow(205,140,7);drawCast('LOUIE',205,140,-1,{id:'tL',happy:true});
 sprite(250,70,-40,90,hex('#ffd090'),.35,true);sprite(250,70,-40,34,hex('#fff0c0'),.5,true);
 for(let i=0;i<26;i++){const px=60+((i*53.7+time*4)%220),pz=60+((i*31.3)%150),py=8+((i*17.1+time*3)%40);sprite(px,py,pz,.9+(i%3)*.3,hex('#fff0c8'),.35+.25*Math.sin(time*2+i),true)}frameEnd()}
/* the cat screen: the cat on the porch, turning slowly so you see the whole coat */
function sceneCat(dt){setLight([.35,.85,.45],[.86,.82,.72],[.52,.54,.58]);setFog('#9cc8ec',380,900);CAM.init=false;
 const cx=150,cz=100,tall=VH>VW*.9;if(tall)setCam([cx,40,cz+118],[cx,-8,cz+24],.62);else setCam([cx+25,30,cz+64],[cx+17,7,cz],.62);frameBegin();drawYard();
 const c=CT||SV.cat||{coat:0,collar:0};shadow(cx,cz,7,.35);drawBeast(catModel(c.coat,c.collar),'catscreen',cx,cz,time*.7,{happy:true,scale:1.5});frameEnd()}
function drawScene(dt){if(HSTOP>0&&state==='raid')dt=0;ADT=(state==='pause'||state==='tree'||state==='stash'||state==='decor'||state==='deploy')?0:dt;
 if(state==='title')return sceneTitle(dt);
 if(state==='cat')return sceneCat(dt);
 if(state==='splash'||state==='menu'||state==='settings'||state==='keys'||state==='credits')return sceneTitle(dt);
 if(state==='lobby')return sceneLobby(dt);
 if(state==='house'||(state==='pause'&&pauseFrom==='house'))return sceneHouse(state==='house'?dt:0);
 if(RUN&&coop()&&(state==='raid'||state==='pause'))return partyScene(state==='raid'?dt:0);
 if(RUN&&(state==='raid'||state==='pause'||state==='over'||state==='win'||state==='pend'))return sceneRaid(state==='raid'||state==='pend'?dt:0);
 return sceneHome(dt)}
