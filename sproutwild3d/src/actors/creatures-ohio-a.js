/* Three Northeast Ohio buddies: PECKLET (the bird that fights windows), HONKOLITH (the statue with its toy truck), NEIGHSAYER (a horse and,
   some way behind it, its head). Data: core/species-ohio-a.js. Design: docs/OHIO.md A3.
   Each has its own way of moving: opt.move, called by creatures-anim.js once a frame after the common pose and before the feet are planted.
   X is what the animator hands over, P its channels, X.s what the body remembers between frames. Nothing is allocated per frame. */
import {THREE,damp,angDiff} from '../core/kit.js';
import {mix,tube,blade,flame,block,orb} from './creatures-geo.js';
import {T,FIRE,leaf,base,cutout,quad} from './creatures-species.js';
/* a plain box, 12 triangles: for the small things */
const slab=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,bump=(a,b,x)=>x<=a||x>=b?0:sin((x-a)/(b-a)*PI),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

const own=f=>X=>{X.s=null;X.pose=P=>f(X,P);return X};
/* ---------- PECKLET: a boxer the size of a bird ---------- */
function peck(X,P){const{b,t,dt,ph,mg,run,air,clip,ct}=X,s=X.s||(X.s={L:b('armL'),R:b('armR'),l:b('foreL'),r:b('foreR'),ch:b('chest'),hd:b('head'),bl:b('bill'),body:b('body'),cr:b('crest'),q:0,z:0,bk:0});
 const zz=clip==='sleep'||clip==='curl';s.q=damp(s.q,!clip&&mg<.1&&!air?1:0,6,dt);s.z=damp(s.z,zz?1:0,5,dt);s.bk=damp(s.bk,mg*cl(run*1.7),8,dt);const q=s.q,wk=mg*(1-run),u=(t*.27+X.c.seed)%1;
 /* always up on its toes, weight from foot to foot, and every few seconds two quick ones at nobody */
 const j1=q*bump(.02,.085,u),j2=q*bump(.09,.165,u),bb=abs(sin(t*4.6));s.body.position.y+=q*.016*bb;s.body.position.x+=q*.020*sin(t*2.3);s.ch.rotation.z+=-q*.05*sin(t*2.3)+wk*.17*sin(ph);s.ch.rotation.y+=.42*(j2-j1)+wk*.16*sin(ph);
 /* chin up. On a walk the head goes first, as with every bird; the shoulders think they are much wider than they are */
 s.hd.rotation.x+=-.10*q-.16*wk+.50*s.z-.22*s.bk;s.hd.position.z+=wk*.030*sin(ph*2)+.02*(j1+j2);s.hd.rotation.z+=q*.05*sin(t*1.15);s.ch.rotation.x+=-.12*wk+.30*s.bk;
 const g=.10*sin(t*9.2)*q,ar=s.bk,hu=P.hurt>.4?1:0;
 s.L.rotation.x+=g-.22*j1+2.35*ar+.75*s.z-.75*hu-.55*bump(.05,.95,clip==='happy'?ct/1.35:0);s.R.rotation.x+=-g-.22*j2+2.35*ar+.75*s.z-.75*hu-.55*bump(.05,.95,clip==='happy'?ct/1.35:0);s.L.rotation.z+=.25*ar;s.R.rotation.z-=.25*ar;s.L.rotation.y-=.35*hu;s.R.rotation.y+=.35*hu;s.l.rotation.x+=.35*j1;s.r.rotation.x+=.35*j2;s.L.position.z+=.09*j1;s.R.position.z+=.09*j2;
 /* a punch is a punch: straight from the shoulder, left, right */
 if(clip==='attack'||clip==='strong'||clip==='b_dash'||clip==='b_smash'){const w=clip==='attack'?.55:clip==='strong'?.95:clip==='b_dash'?.5:.85,v=ct/w,o=clip==='attack'?.20:.36,a=bump(o,o+.30,v),e=bump(o+.16,o+.56,v);s.L.rotation.x+=P.armF*.75;s.R.rotation.x+=P.armF*.75;s.L.rotation.y+=P.armF*.5+.25*a;s.R.rotation.y-=P.armF*.5+.25*e;s.L.rotation.z=s.R.rotation.z=0;s.L.position.z+=.10*a-.04*e;s.R.position.z+=.10*e-.04*a;s.l.rotation.x+=.35*a;s.r.rotation.x+=.35*e;s.ch.rotation.y+=.55*(e-a)}
 /* in the air the fists open into wings and beat */
 if(air>.02){const f=air*(.35+.55*sin(t*17));s.L.rotation.z+=f;s.R.rotation.z-=f;s.L.rotation.x+=.8*air;s.R.rotation.x+=.8*air}
 /* asleep it is still in the ring */
 const dr=s.z*bump(.40,.47,u);s.R.rotation.x-=1.6*dr;s.hd.rotation.z+=.12*dr;
 s.bl.rotation.x=.62*cl(P.mouth)+.10*(j1+j2);s.cr.rotation.x+=-.30*s.bk+.10*q*bb*.4;s.cr.scale.set(1,1+.10*cl(P.angry)+.06*P.glow*.5,1)}

/* ---------- HONKOLITH: arms and truck turn round one axis through the shoulders, so the hands never let go ---------- */
function honk(X,P){const{b,t,dt,ph,mg,run,clip,ct}=X,s=X.s||(X.s={L:b('armL'),R:b('armR'),l:b('foreL'),r:b('foreR'),ha:b('haul'),tr:b('truck'),wf:b('wheelF'),wb:b('wheelB'),ch:b('chest'),hd:b('head'),body:b('body'),ba:b('base'),w:0,y:0,p:0,z:0,hu:0,hp:0});
 /* it raises an arm, not itself */if(clip==='raise')s.ba.position.y=0;
 const zz=clip==='sleep'||clip==='curl';s.z=damp(s.z,zz?1:0,3,dt);s.hu=damp(s.hu,clip==='hurt'?1:0,14,dt);s.hp=damp(s.hp,clip==='happy'?1:0,8,dt);
 /* stone turns slowly */
 s.y=damp(s.y,s.hd.rotation.y,3.2,dt);s.p=damp(s.p,s.hd.rotation.x,5,dt);s.hd.rotation.y=s.y;s.hd.rotation.x=s.p+.34*s.z;
 const st=cl(P.lift),hit=cl(P.armF*.6,-.4,1.15),nod=.5+.5*sin(t*.55+X.c.seed),veer=(1-mg)*(clip?0:1)*sm(.55,.75,nod);
 /* th: how high the truck is held */
 const th=-.02*sin(t*1.5)-.20*mg*run-.05*mg*sin(ph*2)-.26*hit-.62*s.hp*(.75+.25*sin(t*13))+.30*s.hu-.10*s.z-.16*cl(P.arm)*(1-s.hp)*.8-.10*veer;
 s.L.rotation.set(th,0,.03*P.arm);s.R.rotation.set(th*(1-st)-1.02*st,-.50*st,-.03*P.arm-.12*st);s.l.rotation.set(0,0,0);s.r.rotation.set(-.30*st,-.10*st,0);
 const z=.055*hit-.030*s.hu;s.L.position.z+=z;s.R.position.z+=z*(1-st);s.ha.position.z+=z;s.ha.rotation.set(th,0,0);
 /* it drives. A little bend to the left, a little bend to the right */
 s.tr.rotation.set(-th*.55+.05*hit,.20*veer*sin(t*1.7),.10*veer*sin(t*1.7+.6)+.16*st+.08*s.hp*sin(t*26));s.tr.position.y+=.004*sin(t*31)*(mg*run+s.hp);
 s.w+=dt*(3.2*mg+9*mg*run+4*veer+22*s.hp+20*cl(hit));s.wf.rotation.x=s.w;s.wb.rotation.x=s.w;
 s.ch.rotation.y+=.62*s.hu;s.ch.rotation.x=s.ch.rotation.x*.4+.10*mg*run+.10*s.z;/* stone hardly gives */const bs=s.body.scale;bs.set(1+(bs.x-1)*.3,1+(bs.y-1)*.3,1+(bs.z-1)*.3);
 /* asleep on its feet: goes over a little further, and further, and catches itself */
 /* no knees: it cannot crouch */s.body.position.y+=X.k*.10*(P.crouch*.62+P.duck*.7);
 P.lid=Math.max(P.lid,.50-.46*cl(P.up*7-P.pupil*3)-.2*cl(P.angry));
 if(s.z>.01){const u=(t*.16)%1,l=sm(0,.86,u)-sm(.86,.91,u);s.body.rotation.z+=s.z*.115*l;s.hd.rotation.z+=s.z*.10*l}}

/* ---------- NEIGHSAYER: the body goes, the head finds out ---------- */
const _v=new THREE.Vector3(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ');
function neigh(X,P){const{b,t,dt,ph,mg,run,clip,ct,h,c}=X,hd=b('head'),R=c.root,s=X.s||(X.s={ba:b('base'),fl:b('flame'),f2:b('flame2'),ch:b('chin'),bL:b('browL'),bR:b('browR'),nk:b('neck'),x:0,z:0,y:0,yaw:0,on:0,f:0,lm:h*.42,zz:0,side:.5,sT:0,sd:1,sp:0,hu:0,ea:0});
 const zz=clip==='sleep'||clip==='curl'?1:0,out=clip==='faint'?1:0;s.zz=damp(s.zz,zz,3.5,dt);s.hu=damp(s.hu,clip==='hurt'?1:0,14,dt);s.ea=damp(s.ea,clip==='eat'?1:0,6,dt);
 /* round which side it looks past its own backside */
 s.sT-=dt;if(s.sT<0){s.sT=2.4+2.5*Math.random();s.sd=-s.sd}s.side=damp(s.side,abs((P.hy+X.ly))>.25?Math.sign((P.hy+X.ly)):s.sd,1.5,dt);
 /* HEAD START: over the top, bite, back */
 const go=clip==='attack'||clip==='strong'||clip==='b_dash'?cl((P.ht-.10)/.62):0;s.f=damp(s.f,Math.max(go,s.ea),go?70:9,dt);const f=s.f,k=X.k,bz=hd.position.z/k,by=hd.position.y/k,down=Math.max(s.zz,out*cl(ct*2.2));
 let x=.17*s.side*(1-f)*(1-down)+.02*sin(t*1.1)+.34*down*(1-s.zz),y=by+.022*sin(t*1.9)+.012*sin(t*3.1)+.30*sin(f*PI)*(1-s.ea*.4)-.05*f+.16*cl(P.up*4)*(1-f),z=bz+(.80+s.ba.position.z/k-bz)*f-.18*cl(-P.ht)+.56*s.zz+.25*out*down;
 y+=run*mg*.045*sin(ph*2+1);y=y*(1-down)+(.150+.235*s.zz+.010*sin(t*1.7))*down;y-=s.ea*f*.36;
 /* behind by a third of a second, on a short leash */
 const yw=R.rotation.y,sn=sin(yw),cs=cos(yw),wy=R.position.y+y*k*h;let wx=R.position.x+(x*cs+z*sn)*k*h,wz=R.position.z+(-x*sn+z*cs)*k*h,yt=yw;
 if(!s.on||!c.stay&&s.lm<h*.6&&Math.hypot(wx-s.x,wz-s.z)>h*3){s.on=1;s.x=wx;s.y=wy;s.z=wz;s.yaw=yw}
 /* c.stay {x,z,yaw}: the head waits there while the rest of it runs about. Afterwards it comes after it, on a leash that gets shorter */
 const sv=c.stay,r=f>.1?60:3.4;if(sv){wx=sv.x;wz=sv.z;yt=sv.yaw}s.x=damp(s.x,wx,r,dt);s.z=damp(s.z,wz,r,dt);s.y=damp(s.y,wy,6,dt);let dx=s.x-wx,dz=s.z-wz,d=Math.hypot(dx,dz),m=s.lm=sv?99:Math.max(h*.42,damp(Math.min(s.lm,d+.01),h*.42,3,dt));c.mesh.frustumCulled=!sv&&s.lm<h*.6;if(d>m){s.x=wx+dx*m/d;s.z=wz+dz*m/d;dx*=m/d;dz*=m/d}
 s.yaw+=angDiff(s.yaw,yt)*(1-Math.exp(-(f>.1?30:sv?6:2.6)*dt));const ty=angDiff(yw,s.yaw);
 /* back into the frame of the base, which may be spinning or lying down */
 _v.set((R.position.x+0+(s.x-R.position.x)*1-R.position.x),s.y-R.position.y,s.z-R.position.z);const lx=(_v.x*cs-_v.z*sn)/h,lz=(_v.x*sn+_v.z*cs)/h;_v.set(lx,_v.y/h,lz).sub(s.ba.position);_q.copy(s.ba.quaternion).invert();_v.applyQuaternion(_q);hd.position.copy(_v);
 /* it talks all the time. Nobody asked */
 /* c.thrown: seconds its head is somewhere else (HEAD START) */if(c.thrown>0){c.thrown-=dt;hd.scale.setScalar(.001)}else if(c.thrown<0){c.thrown=Math.min(0,c.thrown+dt)}
 const say=(1-down)*(clip&&clip!=='look'&&clip!=='paw'?0:1)*sm(-.05,.25,sin(t*.83+c.seed)+.35*sin(t*1.9)),mu=say*(.5+.5*sin(t*13+2*sin(t*5)));
 _e.set(((P.hp+X.lp*.8)*.75)-.06*say*sin(t*6.5)-.16*run*mg+.15*f,(P.hy+X.ly)*.95+ty-s.side*.10*(1-down)+.75*s.zz,.05*sin(t*1.3)+P.hr+.10*say*sin(t*3.3)+1.32*down*(1-.42*s.zz)+.55*s.hu*sin(t*30)+ (clip==='happy'?sm(.1,.9,ct/1.35)*T:0));
 hd.quaternion.setFromEuler(_e).premultiply(_q);
 s.ch.rotation.x=.55*cl(P.mouth)+.34*mu+.10*s.zz*(.5+.5*sin(t*1.7));
 const br=say*.020*sin(t*4.1)+.030*cl(P.up*5)-.016*cl(P.angry);s.bL.position.y+=br+say*.012*sin(t*2.3);s.bR.position.y+=br-say*.012*sin(t*2.3);s.bL.rotation.z=-.10-.45*cl(P.angry)+.22*say*sin(t*2.3);s.bR.rotation.z=.10+.45*cl(P.angry)+.22*say*sin(t*2.3);
 P.lid=Math.max(P.lid,.50-.50*cl(P.up*7-P.pupil*3)-.25*cl(P.angry)-.16*say*(.5+.5*sin(t*2.3)));
 /* the fire where the face should be: streams back at a gallop, sinks to an ember in its sleep */
 const fk=1+.07*sin(t*9)+.05*sin(t*14.3)+.15*cl(P.glow,0,1.6)+.10*cl(P.angry)-.62*s.zz-.45*out*down;s.fl.scale.set(1-.18*s.zz,fk,1-.18*s.zz);s.fl.rotation.x+=-.85*run*mg-.25*mg-X.pitch*.6;s.f2.scale.set(1,fk*(.9+.2*sin(t*5)),1);s.f2.rotation.x=.12*sin(t*2.7)+.5*run*mg}

/* a sculptor that puts everything U higher */
const raised=(S,U)=>{const u=p=>[p[0],p[1]+U,p[2]||0],Z={bone:(n,q,p)=>(S.bone(n,q,u(p)),Z),E:(b,c,p,...a)=>S.E(b,c,u(p),...a),B:(b,c,p,...a)=>S.B(b,c,u(p),...a),C:(b,c,p,e,...a)=>S.C(b,c,u(p),u(e),...a),skin:(...a)=>S.skin(...a),
 add:(b,g,c,o={})=>S.add(b,g,c,o.m?{...o,m:new THREE.Matrix4().makeTranslation(0,U,0).multiply(o.m)}:{...o,p:u(o.p||[0,0,0])}),on:(p,d)=>{const q=S.on(u(p),d);if(q)q.p[1]-=U;return q},ribbon:(b,P,w,c,o)=>S.ribbon(b,P.map(u),w,(x,y,z)=>c(x,y-U,z),o),eyes:o=>S.eyes({...o,p:u(o.p)}),mouth:o=>S.mouth({...o,p:u(o.p)}),sigil:o=>S.sigil({...o,p:u(o.p)})};return Z};
const stoneC='#d2b078',shadeC='#a8845a',sootC='#3a342e';
export const OHIO_ART_A={
/* the red bird that fights windows */
PECKLET(S){const rd='#c63644',dk='#8a1c2e',og='#ffa648',be='#f4785c',mk='#241820',bk='#f67e4a',lg='#7a4630';
 base(S,.25,{rig:'biped',iris:'#7a2c1c',step:.17,bouncy:1,smile:.8,habits:['tilt','hopspin','look','shakeoff'],move:own(peck)});
 S.bone('chest','body',[0,.36,0]).bone('head','chest',[0,.565,.04]).bone('crest','head',[0,.75,.0]).bone('bill','head',[0,.605,.15]).bone('armL','chest',[.160,.480,.03]).bone('foreL','armL',[.262,.375,.09]).bone('tail1','body',[0,.30,-.11]).bone('tail2','tail1',[0,.44,-.21]).leg('legL','body',[.065,.235,0],[.085,0,.012],[.045,.115,.030]);
 const fe=(x,y,z)=>mix(mix(rd,dk,cl((.40-y)*3.2)*.7),'#f07060',cl((y-.60)*5)*.6),cr=(x,y,z)=>mix(mix('#e85a50',rd,cl((.80-y)*8)*.4),og,cl((y-.77)*6));
 S.skin({tris:1620,cols:.012,shade:.36},[S.E('body',fe,[0,.295,-.01],[.105,.10,.108]),S.E('chest',fe,[0,.430,.045],[.190,.145,.165],{k:.09}),S.E('head',fe,[0,.660,.045],[.170,.145,.152],{k:.035}),S.E('head',fe,[.085,.612,.09],[.075,.060,.072],{k:.04,sym:1}),
   S.C('crest',cr,[0,.745,.040],[0,.91,.012],.066,.038,{k:.035}),S.C('crest',cr,[0,.91,.012],[0,1.06,-.090],.038,.004,{k:.02}),S.C('crest',cr,[0,.745,-.05],[0,.95,-.165],.054,.005,{k:.015}),S.C('crest',cr,[.056,.750,.018],[.126,.925,-.035],.040,.005,{k:.015,sym:1}),S.C('head',cr,[0,.70,-.09],[0,.790,-.215],.052,.007,{k:.02})],
  [S.mark([0,.640,.20],[.125,.076,.12],mk),S.mark([0,.585,.17],[.080,.060,.10],mk),S.mark([0,.395,.19],[.120,.115,.13],be),S.mark([-.112,.665,.17],[.052,.056,.07],'#8a2a62',{soft:.05,a:.85})]);
 /* wings held up like fists, with a thumb */
 const wg=(x,y,z)=>mix(rd,dk,cl((z-.10)*7));S.skin({tris:470,cols:.02,shade:.3},[S.C('armL',rd,[.158,.482,.03],[.262,.378,.085],.046,.050),S.C('foreL',wg,[.262,.375,.085],[.190,.455,.205],.052,.050,{k:.02}),S.E('foreL',dk,[.172,.488,.228],[.066,.062,.062],{k:.02}),S.C('foreL',dk,[.150,.515,.215],[.115,.548,.235],.028,.020,{k:.012})]);
 for(const[l,w,rx,rz,y]of[[.250,.095,-2.30,.95,.368],[.215,.090,-1.86,1.05,.390],[.165,.080,-1.42,1.15,.412]])S.add('foreL',blade(l,w,{n:3,curl:-.35,tip:.12,cup:.14,th:.20,base:.55}),(x,y)=>mix(rd,dk,cl(y/l*1.2)),{p:[.272,y,.080],r:[rx,rz,0]});
 /* beak in two halves; the lower one is hinged, and has a fat lip */
 S.skin({tris:240,shade:.2},[S.E('head',bk,[0,.656,.198],[.064,.046,.078]),S.C('head',bk,[0,.660,.225],[0,.628,.288],.036,.013,{k:.04})]);
 S.skin({tris:190,shade:.2},[S.E('bill','#e05a34',[0,.606,.188],[.053,.028,.068]),S.E('bill','#f07a5a',[-.028,.609,.232],[.033,.027,.028],{k:.015})]);
 S.add('head',tube([[.050,.628,.206],[.086,.634,.200],[.122,.672,.176]],[.014,.013,.004],5,5),bk);S.add('head',tube([[-.050,.628,.206],[-.078,.626,.204],[-.100,.636,.190]],[.014,.011,.004],5,4),bk);
 /* the shiner */
 {const q=S.on([-.090,.728,0],[0,0,-1]);if(q){S.add('head',orb(.068,1),(x,y)=>mix('#7a2458','#d0547a',cl(.5+y*9)),{p:[-.090,.741,q.p[2]-.008],s:[1.04,.50,.62],r:[0,0,.12]});S.add('head',orb(.045,1),'#a83a68',{p:[-.094,.632,q.p[2]+.004],s:[1.1,.36,.5]})}}
 S.eyes({p:[.090,.700,0],rx:.060,ry:.074,dir:[-.10,0,-1]});
 for(const r of[.55,-1.0])S.stick('crest',block(.092,.027,.010,.004),(x,y)=>abs(x)<.016?'#fff6ea':'#f2cfa2',{from:[.0,.838,0],dir:[0,0,-1],grow:[sin(r),cos(r),0],out:0,sink:-.004});
 /* tail cocked straight up */
 for(const s of[1,-1])S.add('tail1',blade(.40,.125,{n:4,curl:-.28,tip:.12,cup:.18,th:.22,base:.6}),(x,y)=>y>.34?og:mix(rd,dk,cl(.15+y*2)),{p:[s*.030,.285,-.095],r:[-.66,0,-s*.15]});
 /* two twigs */
 S.add('legL',tube([[.065,.245,0],[.045,.115,.030]],[.027,.018],6,1),lg);S.add('shinL',tube([[.045,.115,.030],[.085,.022,.012]],[.020,.017],6,1),lg);S.add('shinL',orb(.023,0),lg,{p:[.045,.115,.030]});
 for(const[a,l]of[[-.50,.078],[.12,.094],[.72,.078],[3.2,.052]])S.add('shinL',tube([[.085,.024,.012],[.085+sin(a)*l*.6,.022,.012+cos(a)*l*.6],[.085+sin(a)*l,.010,.012+cos(a)*l]],[.017,.016,.005],5,2),lg);
 S.sigil({b:'chest',p:[0,.44,0],dir:[0,0,-1],r:.10})},

/* the statue off the bridge */
HONKOLITH(S){const st=stoneC,sh=shadeC,ms='#7fa858',gr='#4f8a6a',cm='#f4e8c8';
 base(S,.10,{rig:'biped',lay:.115,iris:'#6a5a48',step:.14,heavy:1,visor:1,smile:-.05,mouthW:.85,lash:'#2e261e',habits:['raise','look','raise','dim'],move:own(honk)});
 /* everything above the shaft is drawn for a shorter statue and raised by U */
 const F=S,U=.10;S=raised(F,U);S.bone('chest','body',[0,.47,0]).bone('head','chest',[0,.700,-.005]).bone('armL','chest',[.205,.645,0]).bone('foreL','armL',[.240,.505,.030]).bone('haul','chest',[0,.645,0]).bone('truck','haul',[0,.505,.270]).bone('wheelF','truck',[0,.450,.345]).bone('wheelB','truck',[0,.450,.205]);F.leg('legL','body',[.082,.10,0],[.085,0,.015]);
 const w=(x,y,z)=>.5+.5*sin(x*31+y*17+z*23+sin(y*41+x*13)*1.3),tone=(c=st)=>(x,y,z)=>mix(mix(c,'#e6cc98',w(x,y,z)*.40),sh,cl(.35-y*.25)*.35),
  B=(b,x,y,z,W,H,D,c=st,o={})=>(y<.2?F:S).add(b,block(W,H,D,o.b||.012),(X,Y,Z)=>mix(mix(c,'#ecd4a4',w(X+x,Y+y,Z+z)*.35),Y<-H*.3?'#7a5c40':'#fff0cc',Y<-H*.3?.30:Y>H*.42?.30:0),{p:[x,y,z],...o});
 /* two square feet, a stepped plinth, a fluted shaft and no knees */
 B('legL',.083,.034,.030,.142,.068,.215,sh);B('legL',.083,.079,.012,.118,.030,.165,st);B('body',0,.108,0,.345,.036,.285,st);B('body',0,.138,0,.300,.028,.245,sh);
 {const n=14,m=4,rows=[[.150,.128],[.36,.119],[.562,.138]],P=[],C=[],pt=(i,y,r)=>{const a=(i/m)/n*T,f=((i%m)+m)%m===0?1:((i%m)+m)%m===2?.845:.885;return[sin(a)*r*f*1.04,y,cos(a)*r*f*.90]};for(let j=0;j<rows.length-1;j++)for(let i=0;i<n*m;i++){const A=pt(i,...rows[j]),Q=pt(i+1,...rows[j]),D=pt(i+1,...rows[j+1]),E=pt(i,...rows[j+1]);P.push(...A,...Q,...D,...A,...D,...E)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();F.add('body',g,(x,y,z)=>{const r=Math.hypot(x/1.04,z/.9)/(.128+.02*cl((y-.3)*6));return mix(mix(sh,'#dcbc86',cl((r-.80)*6)),'#5a4a3a',.28*cl((.24-y)*7))})}
 B('body',0,.470,0,.310,.030,.262,sh);B('chest',0,.494,0,.340,.024,.285,st);
 /* trunk: a soft core that slopes up to the neck, pleats, square shoulders */
 S.skin({tris:270,shade:.28},[S.B('chest',tone(),[0,.575,-.005],[.150,.088,.104],.03,{k:.001}),S.C('chest',tone(),[.135,.630,-.008],[.050,.690,-.008],.058,.050,{k:.05,sym:1}),S.C('chest',tone(),[0,.66,-.01],[0,.728,-.005],.072,.060,{k:.03})]);
 for(const x of[-.110,-.066,-.022,.022,.066,.110])S.add('chest',slab(.033,.120,.026),(X,Y)=>mix(abs(x)<.05?'#e2c692':sh,'#7a5c40',Y<0?.18:0),{p:[x,.556,.098]});
 for(const s2 of[1])S.add('chest',cutout([[.012,.618],[.150,.676],[.150,.648],[.012,.575]],.022,.005),'#ecd4a4',{p:[0,0,.092],sym:1});
 B('armL',.212,.640,0,.120,.092,.150,st,{b:.020});B('armL',.206,.694,-.002,.088,.026,.114,sh,{b:.008});B('armL',.202,.715,-.002,.056,.018,.080,st,{b:.006});
 S.skin({tris:330,shade:.3,cols:.02},[S.C('armL',tone(),[.216,.635,0],[.240,.505,.030],.045,.041),S.C('foreL',tone(),[.240,.505,.030],[.142,.478,.235],.042,.035,{k:.012}),S.B('foreL',tone('#dcbc86'),[.118,.480,.268],[.024,.034,.040],.016,{k:.02})]);
 S.add('foreL',new THREE.TorusGeometry(.040,.012,4,9),sh,{p:[.166,.484,.186],r:[0,-.44,0]});
 for(let i=0;i<4;i++)S.add('foreL',slab(.056,.016,.017),(x)=>x<0?'#e6cc98':'#c09a68',{p:[.092,.452+.003*(i%2),.240+i*.0195],r:[0,0,.28]});
 /* the head: straight brows, straight mouth, a long nose, and eyes that have seen drivers */
 S.skin({tris:740,shade:.42,cols:.012},[S.B('head',tone('#d8b880'),[0,.812,.005],[.098,.088,.088],.034,{k:.001}),S.B('head',tone('#d8b880'),[0,.752,.022],[.078,.050,.074],.026,{k:.04}),S.B('head',tone('#d8b880'),[0,.722,.055],[.040,.018,.040],.014,{k:.03}),S.B('head',tone('#dcbc86'),[0,.796,.105],[.0145,.048,.020],.010,{k:.014,rot:[-.16,0,0]}),S.B('head',tone('#dcbc86'),[.052,.850,.086],[.052,.0150,.032],.010,{k:.012,sym:1,rot:[0,0,-.10]})]);
 /* cap with a ridge, and the two wings */
 const cap=new THREE.SphereGeometry(1,12,4,0,T,0,PI*.5);S.add('head',cap,(x,y,z)=>mix(sh,'#d6b47c',cl(y*.9)),{p:[0,.868,-.004],s:[.113,.082,.105]});S.add('head',new THREE.CylinderGeometry(.118,.118,.026,14).scale(1,1,.94),(x,y)=>y>0?'#e6cc98':sh,{p:[0,.872,-.004]});
 S.add('head',tube([[0,.900,.104],[0,.957,.055],[0,.966,-.01],[0,.945,-.075],[0,.890,-.110]],[.012,.017,.018,.016,.010],5,6),'#e0c08a');S.add('head',new THREE.CylinderGeometry(.026,.030,.016,10).rotateX(PI/2),'#e6cc98',{p:[0,.878,.110]});
 const plank=(q,d)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(q.map(p=>new THREE.Vector2(...p))),{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);g.deleteAttribute('uv');return g},feather=(L,W,brk,i)=>(i?plank:cutout)(brk?[[0,-W*.42],[L*.62,-W*.52],[L*.70,-W*.16],[L*.60,.02*W],[L*.72,W*.30],[L*.64,W*.5],[0,W*.42]]:[[0,-W*.42],[L*.80,-W*.55],[L*.96,-W*.30],[L,W*.10],[L*.88,W*.48],[0,W*.42]],i?.026:.016,.007);
 for(const s of[1,-1])for(const[i,L,W,up,o]of[[0,.225,.060,.98,.0],[1,.190,.056,.62,.010],[2,.145,.050,.26,.018]]){const brk=s<0&&i===0,d=new THREE.Vector3(s*.40,sin(up)*1.0,-cos(up)).normalize(),n=new THREE.Vector3(s,-.10,.40);n.addScaledVector(d,-n.dot(d)).normalize();const Z=n.clone().multiplyScalar(s),Y=new THREE.Vector3().crossVectors(Z,d),m=new THREE.Matrix4().makeBasis(d,Y,Z);m.setPosition(s*(.104+o),.868+.014*(1-i),.012-.012*i);
  S.add('head',feather(L,W,brk,i),(x,y,z)=>brk&&x>L*.585?'#b08a5c':mix(i%2?'#c8a470':'#e2c692','#fff2d2',cl(x/L)*.45),{m})}
 S.add('head',new THREE.CylinderGeometry(.030,.034,.030,10).rotateZ(PI/2),'#c8a470',{p:[.114,.866,.010],sym:1});
 /* someone moved in behind the broken one */
 {const p=[-.082,.938,-.062];for(let i=0;i<2;i++)S.add('head',new THREE.TorusGeometry(.040-.004*(i===2?1:0),.0125,3,9),['#7a5632','#94703e','#6a4a2a'][i],{p:[p[0]+.003*(i%2),p[1]+i*.0115,p[2]],r:[PI/2+.12*(i-1),.10*(i-1),i]});for(const[x,z]of[[-.013,.008],[.014,-.004]])S.add('head',orb(.0195,0),'#a8dcec',{p:[p[0]+x,p[1]+.026,p[2]+z],s:[1,1.25,1]});S.add('head',tube([[p[0]-.03,p[1]+.015,p[2]],[p[0]-.075,p[1]+.035,p[2]-.02]],[.005,.003],4,1),'#6a4a2a')}
 S.eyes({p:[.048,.810,0],rx:.035,ry:.031});S.mouth({p:[0,.736,0],w:.050,h:.022});
 /* ninety years of exhaust */
 for(const s of[1,-1])for(const[x,y0,y1,q]of[[.044,.788,.700,.0105],[.066,.790,.742,.006]])S.ribbon('head',[[s*x,y0],[s*(x+.003),(y0+y1)/2],[s*(x-.004),y1]],q,(X,Y)=>mix('#8a6c4c',sootC,cl((Y-y1)/(y0-y1)*1.4)),{dir:[0,0,-1],n:7});
 S.add('head',tube([[.022,.781,.0],[.048,.777,.0],[.074,.783,.0]].map(p=>{const q=S.on([p[0],p[1],0],[0,0,-1]);return q?[p[0],p[1],q.p[2]+.001]:p}),[.002,.0055,.002],4,5),'#a07c54',{sym:1});
 for(const[b,x,y,z,r,sy]of[['chest',.165,.668,.055,.046,.42],['armL',.225,.708,-.02,.034,.4],['chest',-.13,.507,.125,.034,.5],['head',.055,.945,-.035,.040,.42]])S.add(b,orb(r,b==='chest'?1:0),(X,Y)=>mix('#5a8a40','#a4c878',cl(Y/r+.5)),{p:[x,y,z],s:[1.25,sy,.95],...(b==='armL'?{}:{})});
 for(const[x,z]of[[-.135,.085],[.12,-.07]])F.add('body',orb(.044,0),(X,Y)=>mix('#5a8a40','#a4c878',cl(Y/.044+.5)),{p:[x,.156,z],s:[1.25,.5,.95]});
 for(const[x,y,z,l]of[[.150,.660,.108,.090],[.178,.660,.100,.060],[-.150,.500,.140,.070]])S.add('chest',blade(l,.030,{n:2,tip:.5,th:.3}),(X,Y)=>mix('#5a8a40','#94bc68',Y/l),{p:[x,y,z],r:[PI-.06,0,.05],wave:(X,Y)=>-Y*.05});
 /* the truck. The only thing on it anybody ever painted */
 const K=(x,y,z,W,H,D,c,o={})=>S.add('truck',o.b>.012?block(W,H,D,o.b):slab(W,H,D),c,{p:[x,y,z],...o});
 K(0,.462,.272,.118,.022,.262,'#4a4038',{b:.006});K(0,.494,.360,.112,.058,.086,(x,y)=>mix(gr,'#7ab894',cl(y*18+.1)),{b:.016});K(0,.512,.288,.134,.088,.078,(x,y)=>mix(gr,'#6aa886',cl(y*12+.1)),{b:.014});K(0,.566,.284,.142,.024,.094,cm,{b:.010});
 K(0,.533,.322,.104,.036,.014,'#26404c',{b:.004});K(0,.533,.284,.139,.034,.040,'#26404c',{b:.004});K(-.024,.540,.3275,.030,.012,.006,'#a8dce8',{b:.002,r:[0,0,.5]});
 K(0,.482,.198,.136,.018,.108,'#8a6238');for(const s of[1])S.add('truck',slab(.014,.052,.112),(x,y)=>abs(y-.004)<.007?'#6a4628':'#b07e48',{p:[.066,.512,.196],sym:1});K(0,.512,.146,.134,.052,.013,'#b07e48',{b:.005});K(0,.512,.242,.134,.052,.010,'#a07040',{b:.004});
 K(0,.474,.408,.130,.020,.018,cm,{b:.007});for(let i=-1;i<2;i++)K(i*.018,.500,.4035,.010,.034,.008,cm,{b:.003});
 for(const s of[1]){S.add('truck',orb(.0205,1),'#fff2b8',{p:[.040,.504,.400],s:[1,1,.7],glow:.75,sym:1});S.add('truck',new THREE.TorusGeometry(.021,.005,3,8),cm,{p:[.040,.504,.402],sym:1});S.add('truck',tube([[.064,.452,.392],[.068,.486,.374],[.068,.492,.345],[.066,.478,.308]],[.010,.015,.015,.010],4,4),'#3f7358',{sym:1})}
 /* a dandelion in the back */
 S.add('truck',tube([[.02,.49,.19],[.026,.545,.186],[.018,.580,.190]],[.005,.004,.004],4,3),'#5a9a40');S.add('truck',orb(.020,0),'#ffd23a',{p:[.018,.586,.190],s:[1,.7,1]});
 for(const[b,z]of[['wheelF',.345],['wheelB',.205]]){S.add(b,new THREE.CylinderGeometry(.038,.038,.030,10).rotateZ(PI/2),'#2e2a2c',{p:[.066,.450,z],sym:1});S.add(b,new THREE.CylinderGeometry(.020,.020,.036,6).rotateZ(PI/2),cm,{p:[.066,.450,z],sym:1});S.add(b,slab(.040,.036,.009),'#c86a3a',{p:[.066,.450,z],sym:1})}
 S.sigil({b:'chest',p:[0,.58,0],dir:[0,0,1],r:.10})},

/* the horse, and the rest of the horse */
NEIGHSAYER(S){const bd='#66526c',lt='#9a8498',dk='#332839',hf='#221a22',mz='#a88a92',og='#ff8a2a',hz=-.82,hc='#665268';
 quad(S,{y:.47,zf:.17,zb:-.22,neck:[0,.54,.21],head:[0,.68,hz],tail:[[0,.55,-.37],[0,.55,-.47],[0,.47,-.54]],opt:{iris:'#c85a1c',step:.36,angry:.12,embers:'flame',lash:'#1a1018',habits:['paw','shakeoff','look'],move:own(neigh)}});
 S.bones.find(b=>b.n==='head').parent=S.bones.findIndex(b=>b.n==='base');
 S.bone('flame','neck',[0,.735,.300]).bone('flame2','head',[0,.575,hz-.055]).bone('chin','head',[0,.615,hz+.050]).bone('browL','head',[.066,.785,hz+.100]).bone('earL','head',[.070,.790,hz-.045]).leg('legFL','chest',[.105,.43,.17],[.118,0,.19],[.118,.235,.195]).leg('legBL','hip',[.105,.44,-.23],[.118,0,-.24],[.118,.245,-.300]);
 /* singed towards the fire, lighter along the back, sooty at the feet */
 const cg=(x,y,z)=>{const f=cl((y-.60)*7)*cl((z-.05)*8);return mix(mix(mix(bd,lt,cl((y-.50)*4)*.9),dk,cl((.42-y)*4)*.7),'#a84a3a',f*.75)};
 S.skin({tris:1120,cols:.012,shade:.38},[S.E('chest',cg,[0,.485,.145],[.178,.178,.170]),S.E('body',cg,[0,.465,-.03],[.158,.150,.20],{k:.08}),S.E('hip',cg,[0,.505,-.215],[.172,.165,.170],{k:.07}),S.C('neck',cg,[0,.54,.18],[0,.715,.288],.130,.090,{k:.06}),
   S.C('legFL',cg,[.105,.42,.17],[.118,.235,.195],.078,.044,{k:.035}),S.C('shinFL',dk,[.118,.235,.195],[.118,.075,.19],.043,.036,{k:.012}),S.C('legBL',cg,[.095,.44,-.22],[.118,.245,-.300],.110,.047,{k:.035}),S.C('shinBL',dk,[.118,.245,-.300],[.118,.075,-.245],.045,.036,{k:.012}),S.C('tail1',bd,[0,.55,-.36],[0,.575,-.43],.042,.034,{k:.02})]);
 /* sparks that landed on it and never quite went out */
 for(const[x,y,z,r]of[[.17,.60,-.25,.014],[.18,.53,-.18,.010],[.17,.62,-.17,.008],[.17,.46,-.28,.009],[.17,.58,.09,.010]])for(const s of[1,-1]){const q=S.on([0,y+(s<0?.02:0),z],[-s,0,0]);if(q)S.stick(z>0?'chest':'hip',orb(r,0),(X,Y,Z)=>'#ff8a30',{from:[0,y+(s<0?.02:0),z],dir:[-s,0,0],s:[1,.28,1],sink:0,glow:1})}
 /* feathered feet with a live coal in them */
 for(const[b,z]of[['shinFL',.190],['shinBL',-.242]]){for(let i=0;i<4;i++){const a=i/4*T+.8;S.add(b,blade(.112,.095,{n:2,curl:-.50,tip:.8,th:.25}),(x,y)=>mix('#7c6480',og,cl((y-.060)*18)),{m:new THREE.Matrix4().compose(new THREE.Vector3(.118+sin(a)*.026,.130,z+cos(a)*.026),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,a,0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI-.45,0,0))),new THREE.Vector3(1,1,1)),glow:(x,y)=>cl((y-.06)*12)*.5})}
  S.add(b,new THREE.CylinderGeometry(.040,.060,.062,8),(x,y)=>y<-.02?'#4a3640':hf,{p:[.118,.031,z+.004]})}
 /* the stump, a scarf that has seen things, the fire */
 const nq=new THREE.Quaternion().setFromEuler(new THREE.Euler(.48,0,0)),M=(y,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(0,y,0).applyQuaternion(nq).add(new THREE.Vector3(0,.735,.300)),nq,new THREE.Vector3(s,s,s));
 S.add('neck',new THREE.CylinderGeometry(.076,.092,.050,12),(x,y)=>y>.0?'#1a1016':dk,{m:M(.012)});S.add('flame',orb(.070,1),(x,y,z)=>mix('#ff7a1a','#ffe890',cl(1-Math.hypot(x,z)*15)),{m:M(.036).multiply(new THREE.Matrix4().makeScale(1,.28,1)),glow:.8});
 S.add('neck',new THREE.TorusGeometry(.100,.034,6,13).rotateX(PI/2),(x,y,z)=>sin(Math.atan2(x,z)*5+y*50)>.70?'#f0b060':mix('#a83a3a','#dc6250',cl(y*14+.4)),{m:M(-.026)});S.add('neck',new THREE.TorusGeometry(.110,.024,4,10).rotateX(PI/2+.12),'#8e2c32',{m:M(-.064)});
 S.add('neck',orb(.040,0),'#c04a42',{p:[.096,.690,.235]});for(const[l,rx,rz,z]of[[.27,-2.02,-.50,.215],[.20,-2.38,-.24,.225]])S.add('neck',blade(l,.105,{n:4,curl:.35,tip:.10,cup:.15,th:.10,base:.6}),(x,y)=>y>l*.80?'#2a1a20':y>l*.52&&y<l*.70?'#f0b060':mix('#c24a44','#8e2c32',y/l),{p:[.102,.690,z],r:[rx,0,rz],wave:(x,y)=>-y*.09});
 const FI=t=>FIRE(cl(t*1.05-.02)),fl=(b,h,r,p,rr,g=.75,n=5)=>S.add(b,flame(h,r,{lean:.5,n,s:5}),(x,y)=>FI(y/h),{p,r:rr,glow:g,wave:(x,y)=>Math.max(0,y/h-.12)*h*.20});
 fl('flame',.37,.082,[0,.735,.300],[-.04,0,0],.75,8);fl('flame',.235,.050,[.046,.735,.305],[-.04,-1.2,-.16],.75,6);fl('flame',.205,.048,[-.050,.735,.300],[-.04,1.5,.20],.75,6);fl('flame',.165,.044,[.006,.735,.256],[-.30,0,.05]);
 /* what is left of the mane */
 fl('neck',.150,.040,[0,.665,.175],[-.95,0,.10],.5);fl('neck',.125,.036,[0,.625,.105],[-1.05,1,-.12],.5);
 /* tail: smoke at the root, fire at the end */
 for(const[x,l,rx,rz,w]of[[0,.36,-1.95,0,.135],[.035,.28,-1.75,-.26,.11],[-.035,.29,-1.80,.28,.11],[0,.22,-1.35,0,.10]])leaf(S,'tail2',l,w,'#4a3a4c','#8a7088',{p:[x*.6,.575,-.42],r:[rx,0,rz],curl:.75,n:4,tip:.8,th:.26,wave:(x,y)=>-y*.07});
 for(const[x,y,z,l,rx,rz]of[[0,.385,-.690,.150,-2.35,0],[.075,.42,-.630,.110,-2.2,-.45],[-.078,.42,-.640,.110,-2.25,.48]])fl('tail2',l,.026,[x,y,z],[rx,0,rz],.6,5);
 /* ---- and, some way behind, the head ---- */
 const hg=(x,y,z)=>mix(hc,lt,cl((y-.70)*6)*.8);
 S.skin({tris:800,cols:.012,shade:.36},[S.E('head',hg,[0,.712,hz],[.118,.110,.120]),S.C('head',hg,[0,.690,hz+.05],[0,.618,hz+.215],.090,.064,{k:.05}),S.E('head',mz,[0,.606,hz+.240],[.084,.056,.060],{k:.035}),S.E('head',hg,[.066,.640,hz+.02],[.054,.072,.078],{k:.04,sym:1}),S.C('head',hg,[0,.655,hz-.045],[0,.600,hz-.055],.082,.072,{k:.04})],
  [S.mark([0,.735,hz+.15],[.026,.10,.12],'#b49aa8',{soft:.02,a:.9})]);
 S.skin({tris:240,cols:.012,shade:.3},[S.C('chin',hc,[0,.590,hz+.055],[0,.548,hz+.185],.048,.044),S.E('chin',mz,[0,.538,hz+.212],[.058,.032,.046],{k:.03})]);
 /* teeth like piano keys */
 for(const[x,w,hh]of[[-.0450,.027,.042],[-.0150,.030,.056],[.0170,.031,.051],[.0475,.026,.039]])S.add('head',slab(w,hh,.018),(X,Y)=>Y>0?'#d8a838':'#fbe690',{p:[x,.548+(.056-hh)*.5,hz+.274-abs(x)*.32],r:[-.05,x*3,x*.8]});for(const x of[-.030,-.002,.027])S.add('chin',slab(.025,.030,.016),(X,Y)=>Y<0?'#d8a838':'#f0d27a',{p:[x,.566,hz+.234-abs(x)*.3],r:[.05,x*4,x*2]});
 S.add('head',orb(.0145,0),'#3a2830',{p:[.037,.628,hz+.286],s:[.9,1.1,.6],sym:1});
 S.add('earL',blade(.150,.085,{n:4,curl:-.25,cup:.5,tip:.6,th:.16}),(x,y)=>mix(hc,dk,y*8),{p:[.066,.795,hz-.045],r:[-.50,.5,-.80]});
 /* eyebrows you could lose a hat in */
 S.add('browL',tube([[.018,.772,hz+.122],[.048,.800,hz+.122],[.085,.804,hz+.100],[.122,.780,hz+.066]],[.012,.024,.022,.006],6,6),(x,y)=>mix('#d05010','#ffa23a',cl((y-.775)*18)),{});
 for(const[x,y,z,l,rx,rz]of[[.046,.808,.128,.050,.75,-.30],[.076,.812,.112,.056,.60,-.75],[.106,.800,.088,.052,.45,-1.20]])S.add('browL',blade(l,.036,{n:2,tip:.7,th:.55,curl:-.4}),(X,Y)=>mix('#e87818','#ffb850',cl(Y*20)),{p:[x,y,hz+z],r:[rx,0,rz]});
 /* forelock, and one lazy flame where the neck was */
 for(const[x,l,rx,rz,y,z,r]of[[.004,.180,1.25,.16,.815,.020,.030],[.034,.150,.70,-.60,.812,.0,.028],[-.036,.155,.75,.62,.812,.0,.028],[0,.175,.05,-.10,.812,-.02,.034],[.012,.150,-.65,.12,.800,-.055,.032],[-.006,.120,-1.25,-.1,.765,-.09,.028]])fl('head',l,r,[x,y,hz+z],[rx,0,rz],.35,5);
 S.add('head',new THREE.CylinderGeometry(.070,.060,.030,11),'#1e1218',{p:[0,.556,hz-.058],r:[-.12,0,0]});S.add('flame2',orb(.052,0),'#ffb040',{p:[0,.543,hz-.058],s:[1,.3,1],glow:.8});
 fl('flame2',.190,.034,[0,.548,hz-.058],[PI-.45,0,0],.7);fl('flame2',.120,.026,[.026,.548,hz-.058],[PI-.35,0,.42],.7,5);fl('flame2',.110,.024,[-.028,.548,hz-.058],[PI-.30,0,-.45],.7,5);
 S.eyes({p:[.064,.724,hz-1.10],rx:.047,ry:.056,lean:[.22,0,0]});S.sigil({b:'chest',p:[0,.50,0],dir:[-1,0,0],r:.11})}};
