/* FLOW PROS: THE PINBALL, the picture: the lamps, the ball, the water, and what happens when it is off. createDraw(G,S,species,H) -> {on(),update(dt,k),draw(),over,dispose()} */
import {THREE,part,merge,ball as ico,clamp,lerp,damp,rng,MAT} from '../../../core/kit.js';import {createTable,createBits,PINK} from './table.js';import {createBall} from './ball.js';import {W,L,R,BUMP,PIPES,DOGS} from './rules.js';
const V3=THREE.Vector3,PI=Math.PI,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},OW=['Ow.','Ow.','I just ate.','That is not a button.','Ow. Again.','Other side.'],BUTT=['BRO.','Occupied.','I almost got it.','BRO.'];
export function createDraw(G,S,species,H){const scene=new THREE.Scene(),trash=[],keep=x=>{trash.push(x);return x},rnd=rng(8);scene.background=new THREE.Color('#0a0614');const TB=createTable(G,keep),BT=createBits(keep);scene.add(TB.group,BT.m);
 scene.add(new THREE.HemisphereLight('#d8d0ff','#6a2a5a',1.55));const key=new THREE.DirectionalLight('#fff0de',2.3);key.position.set(-3,9,3);scene.add(key);const rim=new THREE.DirectionalLight('#ff5aa8',1.1);rim.position.set(6,3,-9);scene.add(rim);
 /* the room behind it: other people's lights, a long way off */{const n=46,m=new THREE.InstancedMesh(keep(new THREE.CircleGeometry(1,16)),keep(new THREE.MeshBasicMaterial({transparent:true,opacity:.16,toneMapped:false,depthWrite:false})),n),q=new THREE.Matrix4(),c=new THREE.Color();for(let i=0;i<n;i++){const s=.6+rnd()*1.7;q.makeRotationX(-.75);q.scale(new V3(s,s,s));q.setPosition((rnd()-.5)*64,-9-rnd()*4,-L-6+rnd()*46-8);m.setMatrixAt(i,q);m.setColorAt(i,c.set([PINK,'#38d8ff','#ffb03a','#7a4aff'][i%4]))}m.frustumCulled=false;scene.add(m);trash.push({dispose:()=>m.dispose()})}
 const B=createBall(G,species,keep,scene,R),cam=new THREE.PerspectiveCamera(30,1,.3,140),v=new V3(),v2=new V3();
 const vs=new THREE.Scene(),vc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),veil=new THREE.Mesh(keep(new THREE.PlaneGeometry(2,2)),keep(new THREE.MeshBasicMaterial({transparent:true,depthTest:false,toneMapped:false,color:'#000'})));vs.add(veil);let vk=0,vr=3;const flash=(c,k,r)=>{veil.material.color.set(c);vk=k;vr=r};
 const D={scene,cam,TB,B,over:false,et:0,sfx:null,creature:B.c};let t=0,shake=0,sx=0,follow=6,fit={},ow=0,owT=0,bw=0,bwT=0,say0=0,say1=0,sq=1,hid=false,wave=0,squ=null,pops=0,mv=new V3();const say=(n,...a)=>D.sfx&&D.sfx(n,...a);
 /* the camera, once for each way of holding it: the whole table upright; sideways a long piece of it, and it goes along */
 function place(tall,a){const key2=tall+'_'+a.toFixed(3);if(fit.key===key2)return;fit.key=key2;const pit=(tall?66:52)*PI/180,T=Math.tan(15*PI/180);fit.p=pit;const pts=tall?[[W+.78,.5,-1.2],[W+.78,.5,L+1],[4.4,4.0,L+1.2],[W+.3,-1.2,-1.6]]:[[W+1.6,.5,3]];let d=20,c=7.2;for(let n=0;n<40;n++){let lo=9,hi=-9,wd=0;for(const[x,h,y]of pts){const dy=y-c,z=d-dy*-Math.cos(pit)*1-h*Math.sin(pit),up=dy*Math.sin(pit)+h*Math.cos(pit),dist=d+dy*Math.cos(pit)-h*Math.sin(pit);hi=Math.max(hi,up/(dist*T));lo=Math.min(lo,up/(dist*T));wd=Math.max(wd,x/(dist*T*a))}if(!tall)break;const o=Math.max(wd/.965,(hi-lo)/1.90);d*=lerp(1,o,.7);c+=(hi+lo)/2*d*T/Math.sin(pit)*.5}
  if(!tall){d=20.5}fit.d=d;fit.c=c}
 const ringAt=(x,y,k)=>TB.U.rip.value.set(x,y,.3,k),bits=(n,x,y,h,s,col,sz,up=4,l=.6,soft=0,gr=14)=>{for(let i=0;i<n;i++){const a=rnd()*6.283,q=s*(.3+rnd());BT.add(x,y,h,Math.cos(a)*q,Math.sin(a)*q,up*(.4+rnd()*.8),sz*(.5+rnd()),l*(.5+rnd()*.8),Array.isArray(col)?col[i%col.length]:col,soft,gr)}};
 D.on=(n,a,b,c)=>{const x=S.x,y=S.y,wet=S.sub>.3;
  if(n==='bump'){TB['g'+a]=1;const j=TB.jig;B.hit(9,Math.atan2(b,-c));shake=Math.max(shake,.22);if(a===0){j.v-=5;j.vx-=b*5;j.vz+=c*5;owT-=1;if(owT<=0&&!say1){const w=OW[ow++%OW.length];owT=3;say1=1.15;H.say(1,w);say('ow',ow)}bits(6,x,y,1,4,['#ffb48c','#ffffff'],.16)}else if(a===1){TB.hv-=6;bits(6,x,y,1,4,['#ffe14a','#ffffff'],.16)}else if(a===2){TB.bv-=6;bits(8,x,y,1,4,['#ffd0a0','#ffffff'],.16);bits(3,TB.boil.position.x,-TB.boil.position.z,1.7,.6,'#ffffff',.5,3,.8,1,-1)}else{TB.mv-=7;TB.M_=1;if(!say0){H.say(0,BUTT[bw++%BUTT.length]);say0=1.1;say('bro',bw)}bits(8,x,y,1,4,['#7aa8f0','#ffffff'],.16)}}
  else if(n==='digit'){TB.setSign(a,1);D.signT=.25;flash('#38d8ff',.10,1.2)}
  else if(n==='shot'){B.hit(6+Math.min(6,b*.3),0);shake=Math.max(shake,.10+b*.006);bits(5,x,y-.4,.4,3,[PINK,'#ffffff'],.13,3,.35)}
  else if(n==='wall'){if(a>7){B.hit(a*.35,x>0?1.57:-1.57);shake=Math.max(shake,.08)}}
  else if(n==='pipe'){const p=TB.pipes[a],s=PIPES[a].s;p.sv-=9;shake=Math.max(shake,.3);B.hit(8,1.57);bits(8,p.x-s*.4,y,.8,4,['#ffd0a0','#ffffff','#ff8a3a'],.15);bits(5+b*3,p.x-s*.3,p.y+(rnd()-.5),.8,1.2,'#ffffff',.55,2.5,.9,1,-2)}
  else if(n==='burst'){const p=TB.pipes[a];p.sv+=14;shake=.95;flash('#bdf6ff',.55,2.2);bits(46,p.x-p.s*.4,p.y,.8,7,['#7fe8ff','#ffffff','#38b8ff'],.26,9,1.1);ringAt(p.x,p.y,1)}
  else if(n==='woof'){const o=TB.dogs[a];o.sv-=9;bits(5,DOGS[a].x,DOGS[a].y,.8,3,['#ffffff','#ffe14a'],.14)}
  else if(n==='dogs'){TB.up=1;D.upT=1.6;flash('#ffe14a',.22,1)}
  else if(n==='splash'){bits(12,x,S.water,.6,3.4,['#bff6ff','#ffffff'],.20,5);ringAt(x,S.water,.7)}
  else if(n==='paddle'){const s=a?1:-1;B.hit(-5,0);for(let i=0;i<9;i++)BT.add(x+s*.3+(rnd()-.5)*.5,y-.55,.6,s*(1+rnd()*2.5),-3-rnd()*3,1+rnd()*2,.14+rnd()*.16,.6,i%2?'#ffffff':'#9ff0ff',0,6);ringAt(x,y-.4,.8)}
  else if(n==='drain'){hid=true;bits(8,0,.4,.2,1.5,['#5a4a8a','#38d8ff'],.16,3)}
  else if(n==='spit'){hid=false;B.hit(-9,0);shake=Math.max(shake,.25);bits(14,0,.7,.3,2.6,['#ffffff','#9ff0ff',PINK],.20,5);ringAt(0,.6,.8)}
  else if(n==='lucky'){bits(24,0,.5,.4,5,['#ffe14a','#ffffff','#8fe06a'],.20,6);shake=.4;flash('#8fe06a',.25,1.5)}
  else if(n==='nudge'){shake=Math.max(shake,.55);sx=.22*(S.x>0?-1:1)}
  else if(n==='pop'){shake=1;flash('#ffffff',.9,2.6);D.fly=.0001;TB.loose=0;H.say(0,null);H.say(1,null);bits(40,0,BUMP[3].y,1,6,['#7fe8ff','#ffffff'],.28,9,1.2)}
  else if(n==='calm'){hid=true;D.end=1}};
 D.update=(dt,k)=>{t+=dt;const a=innerWidth/innerHeight,tall=a<1;place(tall,a);shake=Math.max(0,shake-dt*2.6);sx=damp(sx,0,7,dt);vk=Math.max(0,vk-dt*vr);if(D.signT>0&&(D.signT-=dt)<=0)TB.setSign(S.digits);if(D.upT>0&&(D.upT-=dt)<=0)TB.up=0;owT-=dt;
  const x=lerp(S.px,S.x,k),y=lerp(S.py,S.y,k);if(S.mode==='pop'||D.end)TB.jig.v+=0;TB.update(dt,t,S,hid?0:x,hid?-9:y);
  /* burst pipes never stop */for(let i=0;i<3;i++){const q=S.pipes[i],p=TB.pipes[i];if(q.burst&&S.mode!=='calm'&&S.mode!=='done'&&rnd()<dt*42)BT.add(p.x-p.s*.35,p.y+(rnd()-.5)*.6,.8,-p.s*(3.5+rnd()*4),(rnd()-.5)*2,2+rnd()*3,.13+rnd()*.17,.9,rnd()<.5?'#dffcff':'#7fe0ff');else if(q.hits&&!q.burst&&rnd()<dt*5*q.hits)BT.add(p.x-p.s*.3,p.y+(rnd()-.5),.9,-p.s*.8,0,1.5,.3+rnd()*.2,.7,'#ffffff',1,-2)}
  /* ---- the ball ---- */
  const wet=S.sub,gg=B.group;gg.visible=!hid&&S.mode!=='start'&&S.mode!=='gone';sq=damp(sq,1+.20*wet,5,dt);if(S.mode==='play'||S.mode==='pop'){const h=R+.02+wet*.45+(S.clear>0?Math.sin(clamp(S.clear/.5,0,1)*PI)*.9:0)+(S.mode==='pop'?ss(1.0,1.7,S.mt)*.5:0);gg.position.set(x,h,-y);const sp=Math.hypot(S.vx,S.vy);B.spin(S.vx*(1-.7*wet),S.vy*(1-.7*wet),dt);B.face(-fit.p*.75,sp<2.5||wet>.3?5:.0+(sp<6?1.6:0),dt);B.update(dt);const z=S.mode==='pop'?1-.55*ss(1.1,1.85,S.mt):1;gg.scale.multiplyScalar(sq*z);if(S.mode==='pop'&&S.mt>1.85)gg.visible=false}
  /* the plug: Marcus goes, and he is not coming back that way */
  const M=TB.marcus;if(D.fly){D.fly+=dt;const f=D.fly;if(f<2.6){M.visible=f<1.5;M.position.set(Math.sin(f*2)*2.2,.72+f*13-f*f*5.5,-BUMP[3].y-.02+f*5);M.rotation.set(f*9,f*5,0)}
   if(S.mode==='pop'){for(let i=0;i<3;i++){const q=rnd()*6.283,r=3+rnd()*5;BT.add(Math.cos(q)*r*.6,BUMP[3].y-1-rnd()*r,.9,-Math.cos(q)*r*.9,2+rnd()*r*1.4,.6,.14+rnd()*.2,.6,rnd()<.5?'#ffffff':'#7fe0ff',0,0)}shake=Math.max(shake,.35);sx=.05*Math.sin(t*40)}}
  /* ---- captions follow what they belong to ---- */
  const cap=(i,X,h,Y)=>{v.set(X,h,-Y).project(cam);H.say(i,undefined,(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight)};
  if(say1>0&&!D.end){say1-=dt;if(say1<=0){say1=0;H.say(1,null)}else cap(1,S.bx,2.0,S.by+1.6)}if(say0>0&&!D.end){say0-=dt;if(say0<=0){say0=0;H.say(0,null)}else cap(0,0,1.8,BUMP[3].y+.6)}
  if(D.end)end(dt,tall,cap);
  /* ---- the eye ---- */
  if(tall){v.set(0,0,-fit.c)}else{const want=clamp(D.end?7.6:y+Math.max(-1.5,Math.min(2.0,S.vy*.12)),5.2,11.6);follow=damp(follow,want,S.vy<-9?6:3.6,dt);v.set(0,0,-follow)}
  const s=shake*shake*(G.shell&&G.shell.still?.25:1),d=fit.d*(D.zoom||1);cam.aspect=a;cam.position.set(v.x+sx+s*.16*Math.sin(t*61),v.y+Math.sin(fit.p)*d+s*.12*Math.sin(t*53),v.z+Math.cos(fit.p)*d);cam.rotation.set(-fit.p,0,s*.012*Math.sin(t*47)+sx*.03);cam.updateProjectionMatrix();cam.updateMatrixWorld();BT.update(dt)};
 /* ---- "Is it off?" ---- */
 const done={};const at=(s,f)=>{if(!done[s]&&D.et>=s){done[s]=1;f()}};let mc=null,mh=0;
 function end(dt,tall,cap){D.et+=dt;const g=D.et,mx=1.75,my=5.6;if(!D.init){D.init=1;TB.marcus.visible=false;if(G.chars){mc=G.chars.make('MARCUS');G.scene.remove(mc.root);scene.add(mc.root);mc.root.scale.setScalar(1.75);trash.push({dispose:()=>mc.dispose&&mc.dispose()})}}
  S.by=damp(S.by,BUMP[0].y,7,dt);S.bx=damp(S.bx,0,7,dt);
  /* he comes down again */if(mc){const u=clamp((g-.15)/.35,0,1),h=(1-u*u)*13;mc.root.position.set(mx,h+Math.max(0,Math.sin(clamp((g-.5)/.25,0,1)*PI))*.35,-my);mc.root.rotation.y=-.25;mc.root.visible=g>.15;mc.lookAt&&mc.lookAt(g>.9&&g<2.2?v2.set(0,1.6,-9):cam.position);if(g<4)mc.update(dt)}
  at(.5,()=>{shake=.6;say('land');bits(10,mx,my,.1,3,['#5a4a8a','#ffffff'],.18,2)});at(.95,()=>{TB.up=0;H.say(1,'Is it off?');say('ow',2)});if(g>.95&&g<2.0)cap(1,0,2.0,BUMP[0].y+1.6);at(2.0,()=>{H.say(1,null);H.say(0,"It's off, bro.");say('bro',9);mc&&mc.play&&mc.play('shrug')});if(g>2.0&&g<3.35)cap(0,mx,3.6,my);
  /* a drip. Then the rest */at(2.85,()=>say('drip'));if(g>2.95&&g<3.75){shake=Math.max(shake,.25+(g-2.95)*.8);at(2.95,()=>say('rumble'));if(rnd()<.5)bits(1,(rnd()-.5)*8,rnd()*L,.2,.5,'#7fe0ff',.2,3)}
  at(3.35,()=>H.say(0,null));at(3.62,()=>{S.water=L+3;S.goal=L+3;say('burst');flash('#dffcff',.6,3);bits(60,0,L-1,1,9,['#7fe8ff','#ffffff'],.4,9,1)});if(g>3.62&&g<4.0)for(let i=0;i<8;i++)BT.add((rnd()-.5)*8,L-(g-3.62)*36+rnd()*3,1,(rnd()-.5)*4,-22-rnd()*8,2+rnd()*5,.3+rnd()*.6,.7,rnd()<.5?'#ffffff':'#7fe0ff',0,6);
  /* and somebody is in it */if(g>3.72){hid=false;const u=clamp((g-3.72)/.26,0,1),e=u*u,q=B.group;q.visible=true;at(3.98,()=>{say('splat');shake=.8;B.sq=0;flash('#ffffff',.35,4)});cam.updateMatrixWorld();const z=lerp(-fit.d*.98,-3.1,e),sl=u<1?0:Math.pow(Math.max(0,g-4.45),1.35)*.42,yy=lerp(.6,.12,e)-sl;v2.set(0,yy,z).applyMatrix4(cam.matrixWorld);B.update(dt,0);q.position.copy(v2);q.quaternion.copy(cam.quaternion);B.body.rotation.set(u<1?(1-u)*14:0,0,u<1?0:.06*Math.sin(g*3));const f=u<1?1:1.0+.10*Math.exp(-(g-3.98)*5)*Math.sin((g-3.98)*40);const wz=tall?1:1.05;q.scale.set(wz*(u<1?1:1.30*f),wz*(u<1?1:1.12/f+sl*.18),u<1?1:.30);B.shell.visible=u<1;if(g>4.45){D.sqk=(D.sqk||0)-dt;if(D.sqk<=0&&g<5.7){D.sqk=.34;say('squeak')}}}
  if(g>5.75)D.over=true}
 const cc=new THREE.Color();
 D.draw=()=>{const r=G.renderer,tm=r.toneMapping,ac=r.autoClear,au=r.shadowMap.autoUpdate,al=r.getClearAlpha();r.getClearColor(cc);r.toneMapping=THREE.NoToneMapping;r.shadowMap.autoUpdate=false;r.autoClear=true;r.setRenderTarget(null);r.render(scene,cam);if(vk>0){veil.material.opacity=Math.min(1,vk);r.autoClear=false;r.render(vs,vc)}r.toneMapping=tm;r.shadowMap.autoUpdate=au;r.autoClear=ac;r.setClearColor(cc,al)};
 D.dispose=()=>{B.c.dispose();TB.dispose();for(const q of trash)q.dispose()};
 return D}
