/* =====================================================================
   Faces and personality.  Eyes, brows and mouths are drawn live on top
   of the head, so everyone reacts: they wince, see stars, gloat, sweat,
   yell, blink.  PERS gives each fighter a temperament that changes how
   they stand around between exchanges and which face they pull when
   something happens.  The temperaments are this game's reading of the
   characters, not something the shows spell out (see README).
   ===================================================================== */
const PERS={will:'cheery',erin:'calm',marcus:'hype',louie:'hype',bottie:'stoic',bibi:'regal',mama:'tired',corbin:'cocky',gasguy:'grump',nexx:'cocky',ranger:'stoic',elder:'calm',oracle:'calm',kael:'stoic',
 bobbys:'cocky',byron:'regal',ruby:'kid',algo:'eerie',zeke:'cocky',june:'calm',brick:'hype',gary:'tired',beef:'hype',cache:'cocky',glenn:'cheery',trish:'grump',vern:'tired',desmond:'cocky',volt:'hype',
 hank:'grump',merv:'calm',todd:'nervous',pappy:'tired',mort:'regal',edric:'nervous',ratchet:'cocky',kyron:'cocky',saphhy:'eerie',feed:'nervous',vexa:'regal',kaelg:'regal'};
for(const id in CHX)CHX[id].per=PERS[id]||'calm';
/* named faces. ba: brow tilt (+ angry, - worried), by: brow lift, eo: how open the eyes are, es: eye shape, mo: mouth, asym: one brow up (+) or down (-) */
const FX={calm:{},mad:{ba:.34,by:-.15,mo:'grit'},fume:{ba:.4,by:-.2,mo:'grit',vein:1},yell:{ba:.38,by:-.1,eo:.9,mo:'open'},hurt:{es:'sq',ba:-.3,by:.25,mo:'open'},dizzy:{eo:.55,ba:-.16,mo:'wavy',dizzy:1},
 shock:{eo:1.3,ba:-.1,by:.5,mo:'o',bang:1},ko:{es:'x',ba:-.2,by:.2,mo:'tongue'},happy:{es:'hap',by:.25,mo:'grin'},sad:{ba:-.4,eo:.65,mo:'frown'},smug:{ba:.1,asym:.5,eo:.75,mo:'smirk'},
 worry:{ba:-.34,by:.15,mo:'wavy',sweat:1},annoy:{ba:.24,asym:-.35,eo:.7,mo:'flat'},grin:{ba:.16,mo:'grin'},sleepy:{eo:.5,ba:-.1},yawn:{eo:.1,by:.35,mo:'open'},focus:{ba:.2,eo:.85},stare:{eo:1.18},brow:{asym:.4}};
const FC={mc:hex('#6a2a28'),dk:hex('#3a1418'),wh:[1,1,1],tg:hex('#f06080'),k:hex(K),sw:hex('#8fd8ff'),vein:hex('#e83030'),ex:hex('#ffd94d')};
/* where the eyes are on everyone who is not built like a person: [x,y,z,w,h] per eye, lid colour, lid depth */
function faceDesc(L,k){
 if(L.eye)return{k:'eye',lc:shade(L.skin||SKIN,.9),top:13.5,sx:7};
 if(k==='h')return{k:'lid',e:[2,4.7,4.75,2.6,2.3],lc:hex('#3c8840'),d:.8,top:11.5,sx:5.6}; /* the scout's goggles */
 if(k==='dog')return L.ear==='up'?{k:'lid',e:[2.2,6,4.42,1.2,1.7],lc:hex(L.c),d:.7,top:11,sx:4.6}:{k:'lid',e:[2.6,6,4.36,1.3,1.5],lc:hex(L.c),d:.7,top:9.5,sx:5.3};
 if(k==='robot')return{k:'lid',e:[2,5,4.42,1.6,1.4],lc:hex('#101420'),d:.3,top:L.hat?11:12.5,sx:5.9,flat:1};
 if(k==='shell')return{k:'lid',e:[2,5,4.52,1.3,1.5],lc:hex(L.c),d:.8,top:L.spike?10.5:8.8,sx:4.8};
 if(k==='neck')return{k:'lid',e:[1.8,10.8,3.66,1.1,1.5],lc:hex(L.c),d:.7,top:14,sx:3.6,sy:10};
 if(k==='blob')return{k:'lid',e:[2,5,4.78,1.8,2.4],lc:hex(L.c),d:.8,top:12.5,sx:5.6};
 return null}
/* which face, right now */
function faceName(f,S,o){const st=f.st||'idle',p=f.ch.per,ago=x=>x===undefined?9:time-x,cold=p==='stoic'||p==='eerie',proud=p==='regal'||p==='grump';
 if(f.fx)return f.fx;
 if(st==='ko'||st==='out')return'ko';
 if(st==='hit'||st==='down')return'hurt';if(st==='stag')return'dizzy';if(st==='air'||st==='thrown')return f.hp<=0?'ko':'shock';
 if(st==='getup')return proud?'fume':'mad';
 if(st==='win')return cold||proud||p==='cocky'?'smug':'happy';
 if(st==='lose')return proud?'annoy':'sad';
 if(st==='taunt')return p==='cheery'||p==='hype'||p==='kid'?'happy':'smug';
 if(st==='super')return f.seat?'smug':'yell';
 if(st==='seat')return cold||p==='regal'?'annoy':'worry';
 if(st==='sp'||st==='throw')return'yell';
 if(st==='atk')return f.su+f.ac+f.rc>.75?'yell':'mad';
 if(st==='gi'||st==='block')return'focus';
 if(o){if(o.st==='super'&&!o.seat&&(o.t||0)<1.3)return cold||p==='regal'?'focus':'shock';
  if(o.st==='ko'||o.st==='out'||o.hp<=0)return cold?'calm':p==='cheery'||p==='hype'||p==='kid'?'happy':'smug'}
 if(ago(f.fxH)<1.2)return p==='nervous'||p==='tired'?'worry':p==='kid'||p==='cheery'?'sad':proud&&(f.fxC||0)>=2?'fume':'mad';
 if(ago(f.fxL)<.9)return cold?'focus':p==='cocky'||p==='regal'?'smug':p==='grump'?'grin':'happy';
 if(ago(f.fxB)<.6)return'annoy';
 if(o&&(o.st==='down'||o.st==='stag')&&(p==='cocky'||p==='regal'||p==='kid'))return'smug';
 if(f.guard)return'focus';
 if(f.max&&f.hp<f.max*.25&&st==='idle')return cold||p==='regal'?'mad':'worry';
 if(p==='tired')return(S.t+S.seed*3)%9<1.3?'yawn':'sleepy';
 if(p==='eerie')return'stare';
 if(p==='cocky')return'brow';
 return'calm'}
let _fdr=null;
function fdo(c){if(!_fdr)return{c};const d=_fdr.c;return{c:d?[c[0]*d[0],c[1]*d[1],c[2]*d[2]]:c,add:_fdr.add,gold:_fdr.gold}}
function fb(x,y,z,w,h,d,c,rz){mPush();mT(x,y,z);if(rz)mRZ(rz);mS(w,h,d);draw(MESH.cube,fdo(c));mPop()}
function fs(x,y,z,w,h,d,c){mPush();mT(x,y,z);mS(w,h,d);draw(MESH.sph,fdo(c));mPop()}
function drawMouth(mo,y,z){const C=FC;
 if(mo==='flat')fb(0,y,z,1.8,.4,.5,C.mc);
 else if(mo==='smile'){fb(0,y-.1,z,2,.4,.5,C.mc);fb(-1.2,y+.2,z-.1,.5,.5,.5,C.mc);fb(1.2,y+.2,z-.1,.5,.5,.5,C.mc)}
 else if(mo==='frown'){fb(0,y+.1,z,2,.4,.5,C.mc);fb(-1.2,y-.25,z-.1,.5,.5,.5,C.mc);fb(1.2,y-.25,z-.1,.5,.5,.5,C.mc)}
 else if(mo==='open'||mo==='tongue'){fb(0,y-.1,z-.05,1.7,1.3,.5,C.dk);fb(0,y+.35,z+.1,1.4,.35,.4,C.wh);if(mo==='tongue')fb(.35,y-.85,z+.18,.8,1.1,.4,C.tg);else fb(0,y-.5,z+.1,.9,.4,.4,C.tg)}
 else if(mo==='grin'){fb(0,y,z-.05,2.8,1,.5,C.dk);fb(0,y,z+.1,2.5,.7,.4,C.wh)}
 else if(mo==='grit'){fb(0,y,z-.05,2.3,.9,.5,C.dk);fb(0,y,z+.1,2,.6,.4,C.wh);fb(0,y,z+.16,2,.12,.4,C.dk);fb(0,y,z+.16,.12,.6,.4,C.dk)}
 else if(mo==='smirk'){fb(.2,y,z,1.8,.4,.5,C.mc);fb(1.3,y+.35,z-.1,.5,.5,.5,C.mc)}
 else if(mo==='o')fb(0,y-.1,z,1,1.15,.5,C.dk);
 else if(mo==='wavy'){fb(-.8,y+.15,z,.8,.4,.5,C.mc);fb(0,y-.15,z,.8,.4,.5,C.mc);fb(.8,y+.15,z,.8,.4,.5,C.mc)}}
function drawFace(M,S,f,dr){const F=M.face;if(!F)return;_fdr=dr;
 const o=typeof FT!=='undefined'&&FT.f?(FT.f[0]===f?FT.f[1]:FT.f[1]===f?FT.f[0]:null):null,nm=faceName(f,S,o),X=FX[nm]||FX.calm,t=S.t,p=f.ch.per;
 let eo=X.eo===undefined?1:X.eo;const es=X.es||'n';
 if(es==='n'&&eo>.4&&p!=='eerie'){const per=(p==='kid'?1.7:p==='nervous'?1.9:3)+S.seed*.25;if((t+S.seed*5)%per<.11)eo=.1}
 /* ease the brows and lids so faces change rather than snap */
 const A=S.fa||(S.fa={ba:X.ba||0,by:X.by||0,eo,as:X.asym||0}),k=ADT>0?clamp(ADT*20,0,1):0;A.ba=lerp(A.ba,X.ba||0,k);A.by=lerp(A.by,X.by||0,k);A.eo=lerp(A.eo,eo,clamp(k*1.8,0,1));A.as=lerp(A.as,X.asym||0,k);
 const wob=X.dizzy?Math.sin(t*9):0;
 if(F.k==='h'){const look=p==='nervous'&&nm==='calm'?.3*Math.sign(Math.sin(t*.9+S.seed)):0;
  for(const s of[-1,1]){const x=s*1.9+look;
   if(es==='x'){fb(x,4.5,4.5,2,.45,.7,F.ec,.785);fb(x,4.5,4.52,2,.45,.7,F.ec,-.785)}
   else if(es==='hap'){fb(x-.42,4.6,4.5,1.2,.45,.7,F.ec,.62);fb(x+.42,4.6,4.5,1.2,.45,.7,F.ec,-.62)}
   else if(es==='sq'){fb(x,4.9,4.5,1.35,.45,.7,F.ec,s*.5);fb(x,4.1,4.5,1.35,.45,.7,F.ec,-s*.5)}
   else{const e2=clamp(A.eo*(1+wob*s*.35),.1,1.4),h=Math.max(.3,1.8*e2);fb(x,4.5,4.5,1.2,h,.7,F.ec);if(e2>.5)fb(x-.3,4.5+h*.28,4.82,.45,.5,.2,FC.wh)}
   const up=s>0?A.as:0;fb(s*1.9,F.by+A.by+(up>0?up*.9:up*.5),4.85,1.9,.5,.6,F.bc,s*(F.br+A.ba)*(up>0?.3:1)-(up<0?up*.5:0))}
  const mo=X.mo||F.mo;if(mo)drawMouth(mo,F.my,F.mz)}
 else if(F.k==='lid'){const E=F.e,top=es==='x'?1:es==='sq'?.55:es==='hap'?0:clamp(1-A.eo,0,1),low=es==='sq'?.5:es==='hap'?.55:0,ba=F.flat?A.ba*.6:A.ba,tp=Math.max(top,Math.abs(ba)>.12?.3:0);
  for(const s of[-1,1]){const x=s*E[0],w=E[3]+.5,hh=E[4]+.3;
   if(tp>.02){const h=hh*tp;fb(x,E[1]+hh/2-h/2+.05,E[2],w,h,F.d,F.lc,s*ba*1.1)}
   if(low>.02){const h=hh*low;fb(x,E[1]-hh/2+h/2-.05,E[2],w,h,F.d,F.lc)}
   if(es==='x'){const c=F.flat?FC.vein:FC.k;fb(x,E[1],E[2]+.1,E[3]*1.25,.4,F.d,c,.785);fb(x,E[1],E[2]+.12,E[3]*1.25,.4,F.d,c,-.785)}}}
 else if(F.k==='eye'){const top=es==='x'?1:es==='sq'?.6:es==='hap'?0:clamp(1-A.eo,0,1)+(Math.abs(A.ba)>.12?.28:0),low=es==='sq'?.55:es==='hap'?.6:0;
  if(top>.02){const h=Math.min(4.5,top*4.5);fs(0,10-h,5.3,4.6,h,3.2,F.lc)}if(low>.02){const h=low*4.5;fs(0,1.2+h,5.3,4.6,h,3.2,F.lc)}}
 /* the cartoon marks: sweat, stars, a vein, a ! */
 const sy=F.sy||6.5;
 if(X.sweat)for(let i=0;i<2;i++){const ph=(t*.8+i*.5)%1;fs((i?-1:1)*F.sx,sy+1-ph*3.2,2.4,.5,.8,.5,FC.sw)}
 if(X.dizzy)for(let i=0;i<3;i++){const a=t*5+i*2.094;mPush();mT(Math.cos(a)*4.6,F.top+1.2+Math.sin(a*2)*.3,Math.sin(a)*4.6);mRY(-a*2);mRZ(.785);mS(1.3);draw(MESH.cube,fdo(FC.ex));mRX(.785);mRY(.785);draw(MESH.cube,fdo(FC.ex));mPop()}
 if(X.vein){const x=F.sx*.7,y=F.top-2.2,z=3.4;for(const[a,b]of[[-.55,0],[.55,0]]){fb(x+a,y,z,.4,1.5,.4,FC.vein);fb(x,y+a,z,1.5,.4,.4,FC.vein)}}
 if(X.bang&&o&&(o.t||0)<.7){fb(0,F.top+3.6,0,1,2.6,1,FC.ex);fb(0,F.top+1.4,0,1,.9,1,FC.ex)}
 _fdr=null}
/* how they stand around when nothing is happening: added on top of the stance, faded out as they move */
function persIdle(P,f,S,W){const p=f.ch.per,t=S.t,sd=S.seed,s=Math.sin,A=(k,v)=>{P[k]+=v*W};
 switch(p){
 case'cheery':A('ry',.5*Math.abs(s(t*3+sd)));A('hz',.07*s(t*1.5+sd));A('hx',-.05);break;
 case'hype':{const b=Math.abs(s(t*4.6+sd));A('ry',.95*b);A('rk',.12*(1-b));A('lk',.12*(1-b));A('lsx',.12*s(t*9.2+sd));A('cy',.06*s(t*2.3))}break;
 case'calm':A('hx',-.03);A('cx',-.02);break;
 case'stoic':A('cx',-.07);A('hx',-.03);P.ry=lerp(P.ry,-.15,W);break;
 case'regal':ov(P,W,{lsx:-.45,le:.9,lsz:.12,lsy:0});A('cx',-.12);A('hx',-.18);A('rsx',-.1);break;
 case'cocky':{A('cx',-.1);A('hx',-.08);A('hz',.13);A('rsx',-.22);A('re',-.2);const c=(t+sd*2)%7;if(c<1.3){const g=ss(0,.2,c)*(1-ss(1.1,1.3,c));ov(P,g*W,{lsx:1.45,lsy:-.1,lsz:.1,le:1.2+.7*s(t*13)})}}break;
 case'tired':{const c=((t+sd*3)%5.5)/5.5,d=c<.85?c/.85:1-(c-.85)/.15,nod=(f.ch.look.acc||[]).includes('baby')?.1:.28;A('cx',.16+.06*d);A('hx',.12+nod*d*d);A('rsx',-.28);A('lsx',-.22)}break;
 case'grump':{A('cx',.1);A('hx',.06);A('lsz',.12);A('re',.15);const c=(t+sd*2)%6.5;if(c<.9)A('hy',.3*s(c*14)*(1-c/.9))}break;
 case'nervous':{const g=s(t*.9+sd);A('cx',.12);A('le',.25);A('re',.2);A('ry',.1*s(t*23));A('hy',.32*Math.sign(g)*ss(.2,.9,Math.abs(g)));A('lsz',-.08)}break;
 case'kid':{const b=Math.max(0,s(t*5+sd));A('ry',1.6*b*b);A('rr',.09*s(t*2.5+sd));A('hz',.12*s(t*2.5+sd+1));A('lsz',.25*b)}break;
 case'eerie':{P.ry=lerp(P.ry,-.15,W);A('hz',.26*s(t*.6+sd));if((t+sd*2)%4.3<.1)A('hz',.35);A('cx',-.04)}break}}
/* winning, taunting, losing and walking in, by temperament. Returns false to fall through to the shared poses. */
function persPose(P,f,S,st,T){const p=f.ch.per,t=S.t,s=Math.sin,g=s(t*6),base={tw:0,hy:0,rhx:.08,lhx:.08,rk:.12,lk:.12,cx:0,wx:.6};let Q=null,W=1;
 if(st==='win'){
  if(p==='stoic')Q={tw:.5,hy:-.5,cx:-.05,hx:.12,rsx:.35,re:.3,lsx:.9,le:1.9,lsy:.9,lsz:.1,wx:1.2};                      /* weapon down, a small nod */
  else if(p==='regal')Q={cx:-.14,hx:-.25,lsx:-.45,le:.9,lsz:.12,rsx:.3,re:.2,rsz:.25,wx:1.3,hz:.05*s(t*1.5)};            /* does not even look at you */
  else if(p==='tired'){const y=.5+.5*s(t*1.6);Q={cx:-.25*y,hx:-.3*y,rsx:2.6*y+.2,lsx:2.6*y+.2,rsz:.5,lsz:.5,re:.6,le:.6,wx:.3}} /* a long stretch */
  else if(p==='nervous'){const k=Math.max(0,s(t*4));Q={cx:.05,hy:.5*s(t*1.8),rsx:.5+1.6*k,re:1.2,lsx:.5,le:1.6,lsy:.4,ry:.4*k}} /* looks round to check it counted */
  else if(p==='eerie')Q={hz:.45*s(t*.9),lsx:1.5,le:1.3+.3*s(t*2.2),lsz:.2,rsx:.2,re:.1,wx:1.3,cx:-.03};                 /* a slow wave */
  else if(p==='grump')Q={tw:.2,hy:-.2+.3*s(t*5)*(s(t*.8)>0?1:0),cx:-.1,hx:.1,rsx:1,lsx:1,rsy:-.9,lsy:.9,re:1.9,le:1.9,rsz:.1,lsz:.1,wx:-.6}; /* arms folded, shakes head */
  else if(p==='kid'){const b=Math.abs(s(t*7));Q={ry:3*b,rsx:2.8,lsx:2.8,rsz:.4+.3*g,lsz:.4-.3*g,re:.3,le:.3,rr:.15*g,rk:.5*b,lk:.5*b}}}
 else if(st==='taunt'){W=1-ss(.8,1,T);
  if(p==='regal')Q={cx:-.12,hx:-.2,hy:-.3,rsx:.3,re:.2,wx:1.2,lsx:1.3,lsz:.3,le:.9+.7*s(t*10),lsy:-.3};                 /* shoos you away */
  else if(p==='tired')Q={cx:.1,hx:.45,hy:-.35,lsx:1.25,le:1.9,lsy:.6,lsz:.1,rsx:.2,re:.2,wx:1.3};                       /* checks the time */
  else if(p==='nervous'){const fl=ss(.45,.55,T);Q={cx:.1+.3*fl,hx:.2*fl,lsx:lerp(1.6,1.2,fl),le:lerp(.6+.3*s(t*14),1.9,fl),lsz:.2,rsx:.6+.6*fl,re:1.5,rk:.3+.4*fl,lk:.3+.4*fl}} /* a small wave, then flinches */
  else if(p==='kid')Q={cx:.5,hx:-.4,rsx:1.6,lsx:1.6,re:2.2,le:2.2,rsz:.7+.3*g,lsz:.7-.3*g,rr:.1*g,ry:Math.abs(g)};      /* hands by the ears */
  else if(p==='eerie')Q={hz:1.1*ss(0,.35,T),hx:-.05,cx:-.03,rsx:.2,lsx:.2,re:.1,le:.1,wx:1.3};                         /* the head goes sideways */
  else if(p==='stoic')Q={rsx:1.5,re:.05,rsy:-.1,wx:.1,lsx:.2,le:.3,cx:.05}}                                            /* levels the weapon at you */
 else if(st==='lose'){
  if(p==='regal'||p==='grump'||p==='stoic')Q={tw:1.1,hy:.2,cx:-.05,hx:.15,rsx:1,lsx:1,rsy:-.9,lsy:.9,re:1.9,le:1.9,rsz:.1,lsz:.1,wx:-.6}; /* turns away, arms folded */
  else if(p==='kid'){const a=s(t*13);Q={cx:.2,hx:-.3,rsx:1.4+a,lsx:1.4-a,rsz:.6,lsz:.6,re:.6,le:.6,rhx:.5*Math.max(0,a),lhx:.5*Math.max(0,-a),rk:.9*Math.max(0,a),lk:.9*Math.max(0,-a),ry:.8*Math.abs(a)}} /* stamps */
  else if(p==='nervous')Q=squat({cx:.6,hx:.5,rsx:2.3,lsx:2.3,re:2.2,le:2.2,rsz:.3,lsz:.3,wx:1},1.2)}                    /* hands over the head */
 if(!Q)return false;ov(P,W,Object.assign(base,Q));return true}
function persIntro(P,f,S,T){const p=f.ch.per,t=S.t,s=Math.sin,W=1-ss(.9,1.5,T);if(W<=0)return;
 if(p==='hype'){const j=Math.max(0,s(t*12));ov(P,W,{ry:1.2*Math.abs(s(t*8)),lsx:1.2+.5*j,le:1.6-1.4*j,rsx:1.3,re:1.2})}
 else if(p==='tired')ov(P,W,{rsx:2.7,lsx:2.7,rsz:.5,lsz:.5,re:.5,le:.5,cx:-.25,hx:-.3});
 else if(p==='cocky')ov(P,W,{lsx:1.45,lsy:-.1,lsz:.1,le:1.2+.7*s(t*13),hz:.15,cx:-.1,rsx:.5,re:.6});
 else if(p==='regal')ov(P,W,{cx:-.12,hx:-.2+.2*ss(.3,.6,T)*(1-ss(.6,.9,T)),lsx:-.45,le:.9,rsx:.4,re:.2,wx:1.2});
 else if(p==='nervous')ov(P,W,{hy:.6*s(t*5),cx:.15,rsx:1.2,re:1.7,lsx:1.1,le:1.8});
 else if(p==='kid')ov(P,W,{ry:2.2*Math.abs(s(t*7)),rsx:2.6,lsx:2.6,rsz:.4,lsz:.4,re:.3,le:.3});
 else if(p==='eerie')ov(P,W,{hz:.5,rsx:.2,lsx:.2,re:.1,le:.1,wx:1.3,cx:-.03});
 else if(p==='grump')ov(P,W,{rsx:1,lsx:1,rsy:-.9,lsy:.9,re:1.9,le:1.9,rsz:.1,lsz:.1,cx:-.05,wx:-.6})}
