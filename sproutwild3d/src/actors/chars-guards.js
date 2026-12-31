/* The two men at the gate of the Iron Dome. GVIR is Ben Gvir: square, angry, always in charge. GUARD (the id is older than he is) is the King's Servant: round, pleased, agrees with everybody.
   Bodies, manners and faces at rest, in the same form as chars-town.js; chars.js merges them. */
import {mix,sst,sph,toru,rbox,tube,loft,onLoft,patch,cut} from './chars-geo.js';import {lerp} from '../core/kit.js';import {AL,AR,SX,CX,CZ,NX,NY,NZ,BY,HZ,FR} from './chars-rig.js';
import {L,start,face,hands,sleeve,forearm,legs,boots,torsoRings,belt,lock,line3} from './chars-people.js';
const PI=Math.PI,{sin,max}=Math,no={o:0,shade:0};
export const GUARDS={
 /* a fridge in a white shirt */
 GVIR(){const P=start({hip:.68,torso:.6,sw:.268,hw:.118,arm:.5,W:.205,H:.19,D:.186,jaw:-.34,cheek:.02,scale:1,extra:[['baton','hips',[.262,.72,.0]]],sway:[['baton',.4,.35,.6]],st:{wide:.06,toes:.32,armOut:.34,swing:1.15,sway:1.5,cad:1.02,bounce:1.25,chest:-.02,chin:.05}}),{d,h,b,tw}=P,sk='#e8b080',wh='#f8f6f0',tr='#20202e',hair='#2a2220',blk='#191722';
  face(P,{skin:sk,iris:'#3a2a20',brow:hair,browW:.032,browL:.054,eye:.86,blush:.75,nose:1.75,noseC:'#d88460',mouthW:.068,mc:'#7a2c2c',stub:'#4e3c36'});hands(P,sk,1.26);
  b.add(rbox(.07,.014,.006,{p:h.at(0,-.0985,.0075)},.5,8,4),'#fffaf0','mopen',no);/* no neck to speak of */b.add(sph({p:[0,d.neck+.0,.0],s:[.135,.075,.115]},10,6),L(sk,-.08),'chest',{o:0});
  const R=torsoRings(d,{ch:.25,wa:.25,hem:.226,to:.05,depth:.72,bel:.05,neck:.11});legs(P,tr,{r:.105,w:.086,to:.0});boots(P,'#17151e',{h:.03,r:.07,big:1.16,len:1.08,sole:'#3a3440'});
  b.add(loft(cut(R,d.hip+.05),20),(x,y)=>y<d.hip+.05?tr:wh,tw,{shade:.16,hard:1});
  /* open at the neck, buttons hanging on, a pen in the pocket */b.add(patch(R,d.neck+.008,d.neck-.1,t=>{const a=lerp(.5,.05,t);return[-a,a]},.005,4,3),sk,tw,no);for(const s of[1,-1])b.add(patch(R,d.neck+.02,d.neck-.085,t=>{const a=s*lerp(.42,.12,t),q=s*lerp(1.2,.62,t);return s>0?[a,q]:[q,a]},t=>.018+.014*sin(PI*t),3,3),'#ffffff',tw,{o:.9});b.add(patch(R,d.neck-.1,d.hip+.07,()=>[-.055,.055],.006,2,5),'#dcdce8',tw,no);for(const y of[.4,.3,.2,.1])b.add(sph({p:onLoft(R,0,d.hip+y,.012),s:[.0125,.0125,.007]},6,4),'#8a8ca0',tw,no);b.add(patch(R,d.neck-.17,d.neck-.26,()=>[.42,.82],.011,3,2),'#ffffff',tw,{o:.8});b.add(tube([onLoft(R,.66,d.neck-.24,.024),onLoft(R,.66,d.neck-.14,.026)],[.009,.009],{n:5}),'#2a4a9a','chest',{o:.5});
  belt(P,R,d.hip+.05,blk,'#d8dce4',.056,'hips');
  /* holster on the right, baton on the left */{const p=onLoft(R,-1.32,d.hip-.06,.045);b.add(rbox(.062,.19,.1,{p,r:[.08,-1.32+PI/2,0]},.4,8,6),'#4a2e20','hips');b.add(rbox(.045,.08,.05,{p:[p[0],p[1]+.115,p[2]-.012],r:[-.35,0,0]},.4,8,5),'#2c2c38','hips',{o:.8});b.add(rbox(.07,.022,.108,{p:[p[0],p[1]+.045,p[2]]},.4,8,4),'#6a4430','hips',{o:.4})}
  {const x=.272,y=d.hip+.03;b.add(toru(.034,.011,{p:[x,y,.02],r:[PI/2,0,0]},10,5),'#d8dce4','baton',{o:.6});b.add(tube([[x,y+.13,.05],[x,y,.02],[x+.014,y-.08,-.13],[x+.024,y-.15,-.29]],[.022,.022,.025,.026],{n:8}),blk,'baton',{shade:.05});b.add(tube([[x,y+.07,.04],[x+.085,y+.085,.045]],[.0165,.017],{n:6}),blk,'baton',{o:.7})}
  sleeve(P,wh,{r:.1,w:.094,to:.225,cuff:'#e4e4ee',top:1.05});forearm(P,sk,1.62);
  /* buzz cut, the cap on the crown, square black glasses */const hl=line3(.92,1.6,2.18);b.add(h.shell(hl,.0085,22,6),(x,y,z,a,e,f,u,t)=>mix(hair,sk,t>.93?.22:.03),'head',{o:.5,shade:.04});
  {const g=h.shell(()=>.74,.024,18,5);g.translate(0,-d.hc,0);g.rotateX(-.2);g.translate(0,d.hc,0);b.add(g,(x,y,z,a,e,f,u,t)=>t>.74?'#b8bece':'#fbfaf6','head',{hard:1,shade:.05})}
  for(const s of[1,-1]){const X=s*d.ex*1.03,Y=d.ey-.003,w=.061,H=.045,q=[[-w,-H*.8],[-w,H*.8],[-w*.8,H],[w*.8,H],[w,H*.8],[w,-H*.8],[w*.8,-H],[-w*.8,-H],[-w,-H*.8]].map(([x,y])=>h.at(X+x,Y+y,.021));b.add(tube(q,q.map(()=>.0088),{n:5,cap:0}),blk,'head',no);b.add(tube([h.at(X+s*w,Y+.018,.02),[s*.2,d.hc+.005,.03]],[.0075,.007],{n:4}),blk,'head',no)}b.add(tube([h.at(.018,d.ey+.004,.024),h.at(0,d.ey+.01,.03),h.at(-.018,d.ey+.004,.024)],[.0075,.008,.0075],{n:4}),blk,'head',no);
  return P},
 /* most of him is in front, and it gets there first. The jacket gave up on closing years ago */
 GUARD(){const P=start({hip:.47,torso:.74,sw:.246,hw:.128,arm:.49,W:.212,H:.2,D:.194,jaw:-.34,cheek:.2,scale:1.05,reach:.4,extra:[['tie','spine',[0,.76,.47]],['mop','head',[.02,1.62,.08]],['gut','spine',[0,.72,.12]]],sway:[['gut',.1,.3,.35],['tie',.16,.3,.6],['mop',.1,.2,.4]],st:{chest:-.16,chin:-.02,wide:.045,toes:.5,armOut:.66,swing:.5,sway:3.2,bounce:1.5,cad:1.3,lift:1.05,slowEyes:1}}),{d,h,b,tw,skirt}=P,n=d.neck,sk='#f2a35c',su='#202850',sl='#334074',tr='#1a2142',red='#e02428',y0='#f6cc4e',y1='#d99a24',wh='#fffaf2';
  for(const s of[1,-1])b.add(h.disc(s*d.ex,d.ey-.006,.057,.056,.0024,14),'#ffdcb4','head',no);
  face(P,{skin:sk,iris:'#4a78b0',brow:'#f0cc70',browW:.026,browL:.046,lash:'#a8683a',eye:.78,blush:.7,nose:1.45,noseC:'#ec8a52',mouthW:.05,mc:'#a84a38',md:.0});hands(P,sk,1.1);
  /* chins, two of them, the second one resting on the collar */b.add(sph({p:[0,d.hc-.17,.075],s:[.15,.062,.118]},11,6),L(sk,-.03),'head',{o:.5});b.add(sph({p:[0,n+.0,.062],s:[.2,.075,.15]},12,6),L(sk,-.07),'chest',{o:.5});
  /* the shirt with everything in it. It hangs over the belt; the lower half has its own bone and follows a little late */
  const R=[[n+.012,.1,.09,-.004],[n-.03,.16,.13,.0],[n-.08,.225,.18,.012],[n-.18,.272,.24,.05],[n-.3,.328,.298,.092],[n-.42,.376,.345,.138],[n-.54,.392,.36,.152],[n-.64,.38,.345,.146],[n-.72,.335,.295,.118],[n-.762,.24,.2,.055],[n-.78,.14,.11,.03]];
  const gw=(x,y,z)=>{const k=sst(n-.34,n-.56,y)*sst(.16,.38,z);return k<.01?tw(x,max(y,d.hip)):[...tw(x,max(y,d.hip)).map(([q,w])=>[q,w*(1-k)+1e-5]),['gut',k]]};
  legs(P,tr,{r:.122,w:.09,to:.0});b.add(loft([[d.hip+.1,.3,.22,.0],[d.hip-.02,.292,.212,.0],[d.hip-.09,.25,.18,0]],16),tr,skirt(.5,.16),{shade:.1});boots(P,'#17131e',{h:.0,r:.07,big:1.14,len:1.02,sole:'#5a3a2c'});
  b.add(loft(R,22),wh,gw,{shade:.1});for(const y of[.3,.42,.54,.65])b.add(sph({p:onLoft(R,.24,n-y,.006),s:[.012,.012,.007]},6,4),'#cfc4b4',gw,no);
  /* the jacket: pushed open to the hips */
  const C=[[n+.016,.112,.1,-.006],[n-.03,.178,.142,-.002],[n-.08,.244,.194,.01],[n-.18,.292,.256,.044],[n-.3,.352,.322,.094],[n-.42,.402,.372,.138],[n-.54,.42,.388,.152],[n-.64,.414,.38,.146],[n-.74,.398,.352,.12],[n-.87,.388,.33,.085]],op=t=>{const a=lerp(.3,1.12,sst(0,.72,t));return[a,2*PI-a]},jw=(x,y,z)=>y>d.hip-.01?tw(x,y):skirt(.45,.2)(x,y,z),g=patch(C,n+.012,n-.87,op,0,20,9);
  b.add(g,su,jw,{o:1.1,shade:.16});{const q=patch(C,n+.012,n-.87,op,0,12,5);q.setIndex(Array.from(q.index.array).reverse());q.computeVertexNormals();b.add(q,'#11162e',jw,no)}
  for(const s of[1,-1]){b.add(patch(C,n+.01,n-.46,t=>{const a=s*lerp(.32,.9,t),q=s*lerp(1.15,1.0,t);return s>0?[a,q]:[q,a]},t=>.012+.016*sin(PI*t),3,6),sl,tw,{o:.8});b.add(patch(R,n+.02,n-.06,t=>{const a=s*lerp(.16,.1,t),q=s*lerp(1.1,.55,t);return s>0?[a,q]:[q,a]},t=>.03+.01*sin(PI*t),3,2),'#ffffff',tw,{o:.8})}
  b.add(sph({p:onLoft(C,1.06,n-.55,.012),s:[.02,.02,.011]},7,5),'#e8c050',tw,{o:.5});/* the button nothing will ever reach */
  /* the tie: over the top, down the slope, off the edge */{const Z=(y,o)=>onLoft(R,0,y,o)[2],ys=[.03,.09,.2,.32,.44,.54].map(v=>n-v),zb=Z(n-.54,.03),pts=[...ys.map(y=>[0,y,Z(y,.03)]),[0,n-.68,zb-.002],[0,n-.82,zb-.02],[0,n-.9,zb-.03]];b.add(tube(pts,[.032,.036,.05,.064,.076,.084,.09,.086,.006],{n:8,flat:.24}),red,(x,y)=>{const k=sst(n-.42,n-.58,y);return k<=0?tw(x,y):[['spine',1-k+1e-4],['tie',k]]},{shade:.05});b.add(rbox(.066,.054,.044,{p:[0,n-.045,Z(n-.045,.042)]},.55,8,5),'#c81820','chest',{o:.8})}
  sleeve(P,su,{r:.096,w:.074,cuff:wh,top:1.04});
  /* the hair: combed from the back to the front, over, and then back again. It has its own bone */
  const hc=(x,y,z)=>mix(y1,y0,sst(-.1,.17,y-d.hc+.045*sin(x*70+z*26)));b.add(h.shell(line3(.8,1.42,1.95),.022,20,6),hc,'head',{shade:.06});
  const k=d.hc;for(const[pts,r]of[
    [[[-.13,k+.13,-.13],[-.12,k+.215,-.02],[-.04,k+.268,.08],[.08,k+.245,.15],[.19,k+.18,.14],[.262,k+.17,.08]],[.05,.075,.085,.075,.05,.006]],
    [[[-.17,k+.1,.02],[-.165,k+.175,.11],[-.085,k+.215,.19],[.03,k+.185,.235],[.12,k+.125,.215],[.16,k+.075,.17]],[.03,.052,.062,.055,.036,.004]],
    [[[-.05,k+.16,-.14],[.0,k+.25,-.04],[.09,k+.245,.06],[.17,k+.17,.05]],[.07,.085,.07,.02]]])b.add(tube(pts,r,{n:9,flat:.62,out:[0,.7,.7],steps:pts.length+4}),hc,(x,y)=>{const q=sst(k+.1,k+.22,y);return[['head',1-q+1e-4],['mop',q]]},{shade:.1});
  for(const s of[1,-1])b.add(tube([[s*.175,k+.1,.075],[s*.204,k+.055,.0],[s*.2,k+.02,-.09],[s*.17,k-.0,-.17]],[.03,.046,.046,.006],{n:7,flat:.5,out:[s,0,-.2]}),hc,'head',{shade:.1,o:.7});lock(P,[[.0,k-.0,-.17],[.01,k-.08,-.195],[.03,k-.13,-.225]],[.11,.09,.01],y1,'head',.4,[0,0,-1]);
  return P}};
/* how they hold themselves */
const pt=(P,A,a,b,c,d,e=0)=>{P[A]=a;P[A+1]=b;P[A+2]=c;P[A+3]=d;P[A+4]=e};
export const MANNERS3={
 /* elbows out, fists shut, one foot tapping. Talking: this ground. Here. HERE. */
 GVIR:{idle(P,c,t,b){const f=max(0,sin(t*8))*(sin(t*.9+c.seed)>-.3?1:0);pt(P,AL,-.12+b*.03,-.55,.52,.95);pt(P,AR,-.12-b*.03,-.55,.52,.95);P[SX]+=.07;P[NX]-=.05;P[FR+3]-=.26*f;P[NY]+=.16*sin(t*.7+c.seed)},
  talk(P,c,t){const q=(t*1.55)%1,j=sst(0,.16,q)*(1-sst(.42,.8,q)),up=sin(t*.97+c.seed)>.35?1:0;pt(P,AL,-.1,-.9,.72,1.5);if(up)pt(P,AR,-2.2-.35*j,-.1,.42,.7-.4*j);else pt(P,AR,-1.0+.42*j,-.12,.2,1.0-.75*j);P[SX]+=.1+.12*j;P[CX]+=.05*j;P[NX]+=-.12+.16*j;P[NZ]+=.05*sin(t*3);P[BY]-=.02*j*c.k}},
 /* the arms rest on his sides, because down is taken. He rocks from foot to foot, and walking is more of that */
 GUARD:{idle(P,c,t,b){const k=sin(t*.9+c.seed);pt(P,AL,-.12+b*.03,-.2,.68,.42);pt(P,AR,-.12-b*.03,-.2,.68,.42);P[HZ]+=.06*k;P[NZ]+=.15*sin(t*.9+c.seed-.7);P[CX]-=.03;P[NX]+=.04+.05*sin(t*.5);P[NY]+=.24*sst(.4,.9,sin(t*.43+c.seed))},
  walk(P,c,t,a,w){pt(P,AL,-.1+.14*w,-.2,.74+.1*a,.4);pt(P,AR,-.1-.14*w,-.2,.74-.1*a,.4);P[HZ]+=a*.13;P[CZ]-=a*.2;P[NZ]+=a*.1;P[CX]-=.05;P[NX]+=.06},
  talk(P,c,t){const k=sin(t*2.2+c.seed),n=sin(t*4.4);pt(P,AL,-.12,-.2,.68,.42);pt(P,AR,-.75-.15*k,-.05,.5,1.0+.2*k,0);P[NX]+=.07*n;P[NZ]+=.14*k;P[HZ]+=.05*k;P[CX]-=.03}}};
/* faces at rest */
export const REST3={GVIR:{ti:-.3,eye:.04,up:-.004,ow:1.3,oh:1.0},GUARD:{up:.018,ti:.36,eye:-.46,cu:.4,ow:.62,oh:.55,one:.014}};
