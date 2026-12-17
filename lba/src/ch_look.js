/* LBA characters, swarm two: look. Ours. Loaded after models.js, before arenas.js and view.js, so it can add to and override the tables and functions in models.js. */
/* =====================================================================
   THE LOOK PASS (character swarm, thirty-eighth pass). Everything in this file is ours; nothing here is in the fighter's look data, and roster.js is not touched.
   Will: "solely focused on the characters, their models". The aim: each of the 42 reads as themselves from their outline at the game's distance (high and behind the batter,
   so heads, hats and backs matter most), like a well-made toy of themselves. Every addition comes from their own lines and endings in the roster bible; the reason is next to each.
   How it plugs in: buildChar calls lookPre (colours and kit, before the body is built) and lookAfter (the pieces, after), hairHat and faceTex are wrapped, and a few
   models.js tables (BODY, SHOE) get entries. Plain coloured pieces are folded into the joint's one mesh by bake(), so most of this costs no draws.
   ===================================================================== */

/* LOOKX: what they wear to play, on top of the fighter's look. Same keys as the look data; acc+ adds to the accessories. Ours. */
const LOOKX={
 erin:{glove:'#5a9a48'},                         /* gardening gloves: she replants everything that got stepped on */
 brick:{glove:'#f0d020'},                        /* long yellow drain gloves: "I'VE HAD MY WHOLE ARM IN PLACES YOU CAN'T LEGALLY WRITE ON A WORK ORDER, BRO." (the forearm is done below) */
 elder:{browc:'#f4f4f4'},pappy:{browc:'#f4f4f4'},hank:{browc:'#dcdcdc'},mort:{browc:'#f4f4f4'}, /* white brows on the white-bearded; they had dark skin-coloured ones */
 edric:{'acc+':['glasses']}                      /* the clerk reads the small print. Kael wears goggles; Edric wears reading glasses */
};
function lookOf(c,L){const X=LOOKX[c.id];L=L||c.look;if(!X)return L;const o=Object.assign({},L);for(const k in X){if(k==='acc+')o.acc=(L.acc||[]).concat(X[k]);else o[k]=X[k]}return o}
function lookPre(c,L){return lookOf(c,L)}
const _cLook=c=>{if(!LOOKX[c.id])return c;const o=Object.create(c);o.look=lookOf(c);return o}; /* the same character with the league look; Object.create keeps what it inherits (some views hand over a copy made that way) */

/* builds: Byron is forty feet tall, so he gets the legs for it. Ours. */
BODY.byron=Object.assign({},BODY.byron,{leg:1.1});
/* Byron: "I STEP ON A LOT OF THINGS. IDIOTS, MOSTLY." Big white sneakers (his look already gives him white boots); Kyron keeps the black shoes, being the other one. Ours. */
SHOE.byron=['sneaker','#f4f4f4','#c8c8d0'];

/* ---- hats and hair: after the usual hair and hat are on, a few get turned round or pulled down ---- */
const HATX={
 /* Derek wears it backwards: Gary, the other van driver, wears his the right way round, and that is the whole difference between them (ours) */
 derek(head,HR,kids){kids.forEach(o=>{if(o.geometry===GEO['c1_1_3']&&o.position.z>HR){o.position.z=-o.position.z;o.rotation.x=-o.rotation.x;o.position.y-=HR*.06}})},
 /* Officer Todd's helmet is a size too big and sits on his eyebrows: NOT SURE ABOUT ANY OF IT (ours) */
 todd(head,HR,kids){kids.forEach(o=>{if(o.geometry===GEO['h1.62']||o.geometry===GEO['c1_1_14']){o.scale.multiplyScalar(1.08);o.position.y-=HR*.08;o.position.z+=HR*.03}})}
};
const _hairHat0=hairHat;
hairHat=function(c,head,HR,has){const n0=head.children.length;_hairHat0(_cLook(c),head,HR,has);const f=HATX[c.id];if(f)f(head,HR,head.children.slice(n0),c)};

/* ---- faces: painted on after the usual face ---- */
const FACEX={
 /* Corbin has been asking all day, and somebody said yes: two lipstick prints on the cheek (ours) */
 corbin(g){const lip=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);g.fillStyle='rgba(214,30,70,.85)';g.beginPath();g.ellipse(-4,-2,5,3.4,-.3,0,6.3);g.ellipse(4,-2,5,3.4,.3,0,6.3);g.fill();g.beginPath();g.ellipse(0,3,7.5,3.6,0,0,6.3);g.fill();g.strokeStyle='rgba(120,10,30,.6)';g.lineWidth=1.4;g.beginPath();g.moveTo(-7,1);g.quadraticCurveTo(0,3,7,1);g.stroke();g.restore()};lip(128+46,142,-.35);lip(128-50,128,.3)},
 /* Todd: one bead of sweat at the temple, always (ours) */
 todd(g,xp){if(xp==='h')return;g.fillStyle='rgba(150,210,255,.95)';g.beginPath();g.moveTo(128+50,82);g.quadraticCurveTo(128+58,98,128+50,102);g.quadraticCurveTo(128+42,98,128+50,82);g.fill();g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(128+48,95,1.6,0,6.3);g.fill()},
 /* Gas Guy and Vern: a smear of grease on the cheek and forehead (ours) */
 gasguy(g){g.fillStyle='rgba(30,26,26,.32)';g.beginPath();g.ellipse(128-40,150,12,5,.4,0,6.3);g.fill();g.beginPath();g.ellipse(128+22,70,9,4,-.2,0,6.3);g.fill()},
 /* Kael comes up a lift shaft: more soot (ours) */
 kael(g){g.fillStyle='rgba(24,20,20,.3)';[[128+34,176,14,6,.3],[128-12,72,16,5,-.1],[128-52,120,6,10,0]].forEach(q=>{g.beginPath();g.ellipse(q[0],q[1],q[2],q[3],q[4],0,6.3);g.fill()})},
 /* the old ones: bushy brows, painted over the thin ones (ours) */
 elder(g,xp){bushy(g,xp,'#f4f4f4')},pappy(g,xp){bushy(g,xp,'#f4f4f4')},hank(g,xp){bushy(g,xp,'#d8d8d8')}
};
function bushy(g,xp,col){const ey=118,ex=25,cx=128;g.fillStyle=col;g.strokeStyle='rgba(120,110,100,.5)';g.lineWidth=1;const sad=xp==='s',mad=xp==='g',up=xp==='h';
 [-1,1].forEach(s=>{const x=cx+s*ex,yi=ey-(mad?12:sad?22:up?24:18),yo=ey-(mad?22:sad?13:up?25:19);for(let i=0;i<7;i++){const u=i/6,xx=x-s*12+s*24*u,yy=yi+(yo-yi)*u-3;g.beginPath();g.ellipse(xx,yy,5.4,4.2,s*(.3-u*.5),0,6.3);g.fill();g.stroke()}})}
const _faceTex0=faceTex;
faceTex=function(c,kind,xp){const t=_faceTex0(_cLook(c),kind,xp),f=FACEX[c.id];if(f&&kind==='human'){f(t.image.getContext('2d'),xp,c);t.needsUpdate=true}return t};

/* ---- noses: everybody had the same button. Now the old and the loud get bigger ones, the babies smaller (ours) ---- */
const NOSE={pappy:1.65,elder:1.5,hank:1.45,vern:1.35,gasguy:1.3,marcus:1.25,brick:1.4,gary:1.3,derek:1.2,glenn:1.45,bibi:1.3,kyron:1.25,byron:1.2,mort:1.4,oracle:1.3,ratchet:1.15,bobbys:1.1,
 todd:.9,zeke:.9,will:.95,ruby:.72,saphhy:.72,june:.88,erin:.85,mama:.9,trish:.95,nexx:.95,volt:.95};

/* ---- the pieces ---- */
function lookAfter(ch,c,kind,L,x){
 const J=ch.J,sp=J.spine,hd=J.head,HR=x.HR,TL=ch.TL,sx=x.sx;
 /* the nose (humans): find it and scale it */
 if(kind==='human'&&NOSE[c.id])for(const o of hd.children)if(o.isMesh&&Math.abs(o.position.x)<1e-6&&o.position.z>HR*.95&&o.position.z<HR*1.05&&o.scale.x<.03){o.scale.multiplyScalar(NOSE[c.id]);o.position.z+=(NOSE[c.id]-1)*.012;break}
 const f=LOOKP[c.id];if(f)f(ch,J,sp,hd,HR,TL,sx,x,L,c)}

/* small kit, shared */
const CH=(x,y,xx,e)=>x.FZ(y,xx||0,e||0);           /* the front of the chest at a height */
const BK=(x,y)=>-(x.rAt(y)*x.TZ0);                   /* the back of it */
function lanyard(x,sp,col,card,band,y){y=y||.25;x.ribbon(-.06,.47,-.004,y+.04,.014,col,.008,8);x.ribbon(.06,.47,.004,y+.04,.014,col,.008,8);
 mk(gBox(),card,sp,0,y,CH(x,y,0,.014),.06,.08,.008,x.lie(y-.04,y+.04));mk(gBox(),band,sp,0,y+.026,CH(x,y+.026,0,.019),.06,.02,.006,x.lie(y-.04,y+.04));mk(gBox(),shade(band,.6),sp,-.012,y-.012,CH(x,y-.012,0,.019),.022,.026,.006,x.lie(y-.04,y+.04))}
function rosette(x,sp,X,y,col,mid){const z=CH(x,y,X,.022),r=x.lie(y-.04,y+.04);mk(gCyl(1,1,12),col,sp,X,y,z,.034,.012,.034,Math.PI/2+r);mk(gCyl(1,1,12),mid,sp,X,y,z+.007,.018,.012,.018,Math.PI/2+r);
 [-1,1].forEach(q=>mk(gBox(),col,sp,X+q*.012,y-.05,CH(x,y-.05,X,.016),.016,.06,.006,r,0,q*.18))}
function gold(sh){return sh?mat('#f0c030',{sh:80,spec:0xffeeaa}):'#e8b830'}
/* beads along a curve on the chest: a chain, a necklace */
function chain(x,sp,pts,n,col,r){for(let i=0;i<=n;i++){const u=i/n,k=u*(pts.length-1),j=Math.min(pts.length-2,Math.floor(k)),t=k-j,X=pts[j][0]+(pts[j+1][0]-pts[j][0])*t,Y=pts[j][1]+(pts[j+1][1]-pts[j][1])*t;mk(gSph(),col,sp,X,Y,CH(x,Y,X,r*.8),r,r*.8,r*.6)}}

const LOOKP={
 /* WILL. "LET ME JUST PUSH THIS FIRST." The laptop goes everywhere: a backpack with stickers on it, the straps over the shirt, and a lock of hair that is not a cap.
    Zeke, his opposite, is "me with a buzz cut", so Will's hair has to look like hair from behind. */
 will(ch,J,sp,hd,HR,TL,sx,x){const bz=BK(x,.2)-.06,bp='#1d4f4a';/* low on the back, so the name on the shirt still shows above it */
  mk(gBox(),bp,sp,0,.19,bz,.23,.24,.11).geometry=GEO.rb||(GEO.rb=roundBox(1,1,1,.12));mk(gBox(),shade(bp,1.2),sp,0,.13,bz-.055,.17,.1,.04).geometry=GEO.rb;
  [['#f0c030',-.07,.26,.4],['#e84a5a',.06,.24,-.3],['#f4f4f4',-.02,.21,.1],['#8a6ad8',.075,.18,.6]].forEach(s=>mk(gBox(),s[0],sp,s[1],s[2],bz-.056,.04,.035,.006,0,0,s[3]));
  [-1,1].forEach(q=>{x.strip(q*.085*sx,.17,.47,.03,shade(bp,.8),.01);mk(gBox(),shade(bp,.8),sp,q*.085*sx,.46,-.02,.03,.03,x.rAt(.46)*x.TZ0*1.7)})},
 /* ERIN: a trowel and seed packets in the apron pocket. "Then she replanted everything that got stepped on." */
 erin(ch,J,sp,hd,HR,TL,sx,x){const b=ch.skirt||J.body,sk=!!ch.skirt,z=sk?.25:x.hipZ+.06,y=sk?-.2:-.11;
  mk(gCyl(1,1,8),'#8a5a30',b,.045,y+.06,z,.012,.08,.012,.2,0,-.15);mk(gCone(6),'#b8bcc4',b,.04,y+.01,z-.004,.02,.05,.008,Math.PI);
  [['#e86a5a',-.05],['#f0c030',-.025]].forEach(s=>mk(gBox(),s[0],b,s[1],y+.03,z+.002,.03,.05,.004,0,0,s[1]*2))},
 /* MARCUS: a gold chain, the dab pen behind his ear ("BRO, I HAVE HAD ONE DAB"), and the plumber's view from behind when he bends. */
 marcus(ch,J,sp,hd,HR,TL,sx,x){mk(gTor(.12),gold(),sp,0,TL*.84,.04,.1,.12,.1,1.2);mk(gCyl(1,1,8),'#2a2a32',hd,-HR*1.02,HR*.32,-HR*.1,.009,.09,.009,.3,0,.2);mk(gCyl(1,1,8),'#58d8e8',hd,-HR*1.06,HR*.32+.04,-HR*.08,.01,.012,.01,.3,0,.2);crack(ch,x)},
 /* BRICK: the other drain daddy. The long yellow gloves go up to the elbow, the same crack, and knee pads for the floor of every bathroom in town. */
 brick(ch,J,sp,hd,HR,TL,sx,x){const fr=.056*((BODY.brick||{}).lean||1);['L','R'].forEach(sd=>{mk(gLimb(fr*1.26,fr*.92,SK.fore*.86,.13),'#f0d020',J['e'+sd],0,-.012,0);mk(gCyl(1,1,12),'#d8b818',J['e'+sd],0,-.03,0,fr*1.42,.04,fr*1.42);
   mk(gSph(),'#2a2a30',J['k'+sd],0,-.03,.05,.07,.08,.045)});crack(ch,x)},
 /* LOUIE: fluff. Cheek tufts, a ruff, and a puff at the end of the tail: a toy dog, not a fox. */
 louie(ch,J,sp,hd,HR,TL,sx,x,L){[-1,1].forEach(q=>{mk(gCone(5),L.c2,hd,q*HR*1.02,-HR*.42,HR*.3,HR*.26,HR*.5,HR*.26,0,0,q*1.9);mk(gCone(5),L.c2,hd,q*HR*.9,-HR*.66,HR*.36,HR*.2,HR*.4,HR*.2,0,0,q*2.3)});
  for(let i=0;i<5;i++){const a=(i-2)*.32;mk(gCone(5),L.c2,sp,Math.sin(a)*.09,TL*.86,Math.cos(a)*.085,.03,.08,.03,2.6,a,0)}},/* (fortieth pass: a white ball used to hang in the air behind him here; the tail has its own white tip) */
 /* BEEF: a spiked collar. Good boy. Bad news. */
 beef(ch,J,sp,hd,HR,TL,sx,x,L){const y=TL+.01;/* he has no neck to speak of: the collar sits right under the jowls */mk(gTor(.3),'#1c1c20',sp,0,y,0,.115,.115,.1,1.5708);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;mk(gCone(5),'#d8dce4',sp,Math.cos(a)*.15,y,Math.sin(a)*.13,.017,.06,.017,0,-a,-Math.PI/2)}
  /* and the brown patches on his back that a bulldog has, so he is not a white blob from behind */[[.06,.3,.11,.1],[-.08,.14,.08,.08]].forEach(q=>mk(gSph(),L.c2,sp,q[0],q[1],BK(x,q[1])+.012,q[2],q[3],.03));mk(gSph(),L.c2,hd,-HR*.3,HR*.4,-HR*.8,HR*.6,HR*.5,HR*.4)},
 /* LIL BOTTIE: CLANKER GUNS on the shoulders and the CHAIN STUN chain across the chest. */
 bottie(ch,J,sp,hd,HR,TL,sx,x){[-1,1].forEach(q=>{const g=grp(sp,q*.2,TL*.98,0);mk(gBox(),'#3a4050',g,0,-.01,0,.07,.05,.09);mk(gCyl(1,1,10),'#3a4050',g,0,.03,.03,.04,.16,.04,Math.PI/2);
   for(let k=0;k<3;k++){const a=k*2.09;mk(gCyl(1,1,6),'#1a1c22',g,Math.cos(a)*.018,.03+Math.sin(a)*.018,.12,.009,.05,.009,Math.PI/2)}});
  for(let i=0;i<8;i++){const u=i/7,X=.16-.3*u,Y=TL*.86-TL*.6*u;mk(gTor(.28),'#9aa2ae',sp,X,Y,.137,.024,.03,.024,0,i%2?Math.PI/2:0,.85)}},
 /* LIL CACHE: NUMBA ONE CLANKA. A rapper's chain and a #1 on it. */
 cache(ch,J,sp,hd,HR,TL,sx,x){const pts=[[.11,TL*.97],[.09,TL*.7],[.04,TL*.52],[0,TL*.48],[-.04,TL*.52],[-.09,TL*.7],[-.11,TL*.97]];
  for(let i=0;i<=14;i++){const k=i/14*(pts.length-1),j=Math.min(pts.length-2,Math.floor(k)),t=k-j,X=pts[j][0]+(pts[j+1][0]-pts[j][0])*t,Y=pts[j][1]+(pts[j+1][1]-pts[j][1])*t;mk(gTor(.3),'#e8b830',sp,X,Y,.14,.016,.02,.016,0,i%2?Math.PI/2:0,.6)}
  mk(gCyl(1,1,14),gold(1),sp,0,TL*.42,.145,.06,.016,.06,Math.PI/2);mk(gBox(),'#3a2a10',sp,0,TL*.42,.156,.014,.062,.006);mk(gBox(),'#3a2a10',sp,-.012,TL*.42+.022,.156,.018,.012,.006,0,0,.6);mk(gBox(),'#3a2a10',sp,0,TL*.42-.03,.156,.034,.01,.006)},
 /* MAMA: a burp cloth over the shoulder, with a mark on it, and the bun has given up: a pencil through it and bits coming out. "Mama has been awake since Tuesday." */
 mama(ch,J,sp,hd,HR,TL,sx,x){const X=.13*sx,Y=TL*.95;mk(gBox(),'#f4f0e8',sp,X,Y,-.005,.1,.022,.27);mk(gBox(),'#f4f0e8',sp,X,Y-.1,BK(x,Y-.1)-.012,.1,.2,.012,-.08);mk(gBox(),'#f4f0e8',sp,X,Y-.045,CH(x,Y-.045,X,.012),.1,.09,.012,x.lie(Y-.09,Y));mk(gSph(),'#e8d8a0',sp,X+.01,Y-.12,BK(x,Y-.12)-.02,.026,.02,.005);
  mk(gCyl(1,1,6),'#f0c030',hd,0,HR*1.14,-HR*.62,.008,.2,.008,0,0,1.25);mk(gCone(5),'#e86a7a',hd,HR*.68,HR*1.4,-HR*.48,.009,.02,.009,0,0,-1.25);
  [[.5,.3,-.4],[-.6,.1,.5],[.2,-.5,-.9],[-.3,.6,1.2]].forEach(q=>mk(gCyl(1,.3,5),'#2e1e1a',hd,q[0]*HR*.4,HR*1.1+q[1]*HR*.3,-HR*.62+q[2]*HR*.15,.006,.12,.006,q[1]*1.5,0,q[0]*2.2))},
 /* TRISH: the claw clip and the sunglasses she forgot are on her head. "I have pickup at three." */
 trish(ch,J,sp,hd,HR,TL,sx,x){mk(gBox(),'#1c1c22',hd,0,HR*.56,-HR*1.14,HR*.9,HR*.2,HR*.16,.3);for(let i=0;i<6;i++)mk(gBox(),'#1c1c22',hd,-HR*.36+i*HR*.144,HR*.36,-HR*1.06,HR*.07,HR*.32,HR*.07,.6);
  mk(gBox(),'#101014',hd,0,HR*1.18,HR*.42,HR*1.3,.026,.05,-.5);[-1,1].forEach(q=>mk(gBox(),mat('#3a2a3a',{sh:90}),hd,q*HR*.34,HR*1.16,HR*.5,HR*.56,.03,.035,-.5))},
 /* CORBIN: a little heart on the tracksuit and a chain. CAN I GET A KISS MAN. (The lipstick is painted on the face.) */
 corbin(ch,J,sp,hd,HR,TL,sx,x){const X=-.085*sx,Y=.37,z=CH(x,Y,X,.01);[-1,1].forEach(q=>mk(gSph(),'#ffffff',sp,X+q*.013,Y+.008,z,.018,.018,.008));mk(gCone(4),'#ffffff',sp,X,Y-.012,z,.025,.03,.008,Math.PI,0,Math.PI/4);
  [-1,1].forEach(q=>mk(gSph(),'#e8203c',sp,X+q*.011,Y+.007,z+.004,.013,.013,.007));mk(gCone(4),'#e8203c',sp,X,Y-.009,z+.004,.019,.022,.007,Math.PI,0,Math.PI/4);mk(gTor(.1),gold(),sp,0,TL*.84,.045,.09,.11,.09,1.2)},
 /* DESMOND: the mirror of Corbin's rose behind the ear is a fork in the headband. YOU GONNA FINISH THAT? */
 desmond(ch,J,sp,hd,HR,TL,sx,x){const g=grp(hd,HR*.78,HR*.72,HR*.3);g.rotation.set(-.2,0,-.5);mk(gBox(),'#c8ccd4',g,0,0,0,.008,.14,.006);mk(gBox(),'#c8ccd4',g,0,.08,0,.03,.02,.006);for(let i=0;i<4;i++)mk(gBox(),'#c8ccd4',g,-.012+i*.008,.11,0,.004,.04,.005)},
 /* DEREK: the van keys on a clip at the belt. "I DRIVE THE VAN." (His cap is turned round in HATX.) */
 derek(ch,J,sp,hd,HR,TL,sx,x){vankeys(J.body,-(x.hipX+.012),-.02,.04,'#e88020')},
 /* GARY: a toothpick, the bowling wrist brace (three hundred, did not mention it) and the same keys. */
 gary(ch,J,sp,hd,HR,TL,sx,x){mk(gCyl(1,1,5),'#e8d8a0',hd,HR*.32,-HR*.5,HR*.96,.004,.09,.004,0,.3,1.25);mk(gCyl(1,1,12),'#1c1c22',J.eR,0,-SK.fore+.07,0,.052,.08,.052);mk(gBox(),'#c83838',J.eR,0,-SK.fore+.07,.045,.03,.05,.012);vankeys(J.body,x.hipX+.012,-.02,.04,'#c83838')},
 /* GAS GUY: a red shop rag out of the back pocket. TWO STARS. */
 gasguy(ch,J,sp,hd,HR,TL,sx,x){rag(J.lL,'#d84040','gasguy')},
 /* VERN: EMPLOYEE OF THE MONTH. NINETEEN NINETY-EIGHT. The button is still on. And a rag, the same as Gas Guy's, but blue: the squeegee's. */
 vern(ch,J,sp,hd,HR,TL,sx,x){const X=.09*sx,Y=.36,z=CH(x,Y,X,.026),r=x.lie(Y-.04,Y+.04);mk(gCyl(1,1,14),'#e8b830',sp,X,Y,z,.04,.012,.04,Math.PI/2+r);mk(gCyl(1,1,14),'#f4ecd0',sp,X,Y,z+.006,.032,.012,.032,Math.PI/2+r);mk(gBox(),'#c83030',sp,X,Y+.008,z+.012,.04,.01,.004,r);mk(gBox(),'#c83030',sp,X,Y-.01,z+.012,.026,.008,.004,r);
  rag(J.lR,'#3a6ab8','vern')},
 /* NEXX: the phone on a chest harness, always recording. THIS IS CONTENT. */
 nexx(ch,J,sp,hd,HR,TL,sx,x){[-1,1].forEach(q=>x.ribbon(q*.14*sx,.46,-q*.03,.29,.024,'#3a3a44',.012,10));const z=CH(x,.29,0,.02);mk(gBox(),'#28c8d8',sp,0,.29,z,.075,.12,.016,x.lie(.24,.34));mk(gBox(),'#101014',sp,0,.29,z+.009,.06,.1,.004,x.lie(.24,.34));mk(gCyl(1,1,10),'#101014',sp,-.018,.33,z+.012,.012,.008,.012,Math.PI/2)},
 /* VOLT: "MADE THIS HOODIE MYSELF. CUT IT, PRINTED IT, POSTED IT." A bolt on the front. */
 volt(ch,J,sp,hd,HR,TL,sx,x){const c='#28e0e0';x.ribbon(.04,.42,-.02,.33,.034,c,.012,4);x.ribbon(-.03,.335,.035,.325,.03,c,.012,2);x.ribbon(.025,.33,-.03,.22,.034,c,.012,4)},
 /* RANGER: binoculars on a strap. WATCHES THE ROADS. */
 ranger(ch,J,sp,hd,HR,TL,sx,x){x.ribbon(-.08,.47,-.03,.31,.014,'#3a2a1a',.008,8);x.ribbon(.08,.47,.03,.31,.014,'#3a2a1a',.008,8);const z=CH(x,.29,0,.04);[-1,1].forEach(q=>{mk(gCyl(1,1,10),'#2a2a2e',sp,q*.028,.28,z,.024,.09,.024,-.15);mk(gCyl(1,1,10),'#4a6a8a',sp,q*.028,.235,z-.006,.018,.01,.018,-.15)});mk(gBox(),'#2a2a2e',sp,0,.3,z,.03,.03,.02)},
 /* HANK: a bandana, and a rock in the shirt pocket. OPINIONS ABOUT BOULDERS. */
 hank(ch,J,sp,hd,HR,TL,sx,x){mk(gTor(.3),'#c83030',sp,0,TL*.93,0,.088,.088,.074,1.5708);mk(gCone(3),'#c83030',sp,0,TL*.8,CH(x,TL*.8,0,.012),.07,.11,.02,Math.PI,0,0);
  const X=-.085*sx;mk(gBox(),shade('#b06038',.8),sp,X,.33,CH(x,.33,X,.004),.06,.06,.01,x.lie(.29,.37));mk(gSph(),'#8a8a86',sp,X,.37,CH(x,.37,X,.0),.026,.022,.02,.3,.4)},
 /* OLD THORNBACK: "Moss started on him. Things nested." Moss on the shell and a mushroom or two. */
 thorn(ch,J,sp,hd,HR,TL,sx,x){const z=(a,b)=>-.35+Math.abs(a)*.3-(b-.27)*(b-.27)*.9;[[-.12,.17],[.1,.14],[0,.36],[-.18,.4],[.17,.33],[.06,.47]].forEach((q,i)=>mk(gSph(),i%2?'#5a8a30':'#6aa03a',sp,q[0],q[1],z(q[0],q[1])-.05,.1,.07,.05,-.2,0,q[0]));
  [[.15,.44],[-.06,.12]].forEach(q=>{const zz=z(q[0],q[1])-.08;mk(gCyl(1,1,6),'#f4ecd8',sp,q[0],q[1],zz,.008,.05,.008,-1.2);mk(gCapS(1.4),'#d83a2a',sp,q[0],q[1]+.006,zz-.026,.028,.022,.028,-1.2);mk(gSph(),'#f4f4f4',sp,q[0]+.008,q[1]+.01,zz-.04,.006)})},
 /* BIG MERV: JUST WANTS TO BE WARM. A bobble hat to go with the scarf. */
 merv(ch,J,sp,hd,HR,TL,sx,x){mk(gCapS(1.5),'#3a9ad8',hd,0,HR*.3,-HR*.06,HR*1.2,HR*1.05,HR*1.14,-.15);mk(gCyl(1,1,16),'#f4f0e0',hd,0,HR*.36,-HR*.04,HR*1.24,HR*.22,HR*1.17,-.15);for(let i=0;i<3;i++)mk(gTor(.18),'#f4f0e0',hd,0,HR*(.7+i*.22),-HR*(.1+i*.04),HR*(.97-i*.165),HR*(.92-i*.157),HR*.05,Math.PI/2-.15)/* fortieth pass: the bands are cut to the hat; they stood out past it like wire hoops */;mk(gSph(),'#f4f0e0',hd,0,HR*1.42,-HR*.26,HR*.36)},
 /* OFFICER TODD: the helmet strap undone, hanging. (The helmet itself is pulled down in HATX.) */
 todd(ch,J,sp,hd,HR,TL,sx,x){[-1,1].forEach(q=>{mk(gBox(),'#2a3a1c',hd,q*HR*1.06,-HR*.2,HR*.08,.012,HR*1.0,.02,0,0,q*.12);mk(gBox(),'#c8ccd4',hd,q*HR*1.0,-HR*.72,HR*.12,.022,.016,.022)})},
 /* PAPPY: a flat cap. He remembers when this was three tents; the cap remembers the tents. */
 pappy(ch,J,sp,hd,HR,TL,sx,x){const c='#7a6a52';mk(gCapS(1.45),c,hd,0,HR*.42,HR*.06,HR*1.14,HR*.66,HR*1.26,-.22);mk(gCyl(1,1,3),shade(c,.8),hd,0,HR*.6,HR*1.18,HR*.86,.02,HR*.5,.25,Math.PI/6);mk(gSph(),shade(c,.7),hd,0,HR*1.06,HR*.1,HR*.12,HR*.06,HR*.12);
  [-1,1].forEach(q=>mk(gSph(),x.skin,hd,q*HR*1.0,0,0,.028,.044,.03))},
 /* THE ELDER: REMEMBERS THE FIRST LIGHT. A small lantern on the cord, still lit. And the big ears of a man who says SPEAK UP. */
 elder(ch,J,sp,hd,HR,TL,sx,x){const g=grp(J.body,x.hipX+.03,-.04,.05);g.rotation.z=.12;g.scale.setScalar(1.6);mk(gTor(.25),'#3a3040',g,0,.02,0,.018,.018,.018);mk(gCyl(1,1,6),'#3a3040',g,0,-.012,0,.032,.016,.032);mk(gCyl(1,1,6),mat('#ffe08a',{e:'#ffb040',ei:.9}),g,0,-.05,0,.026,.06,.026);mk(gCyl(1,1,6),'#3a3040',g,0,-.085,0,.034,.012,.034);
  [-1,1].forEach(q=>mk(gSph(),x.skin,hd,q*HR*1.0,0,0,.028,.046,.03))},
 /* MORT: the watch chain across the front. NEVER ONCE LATE. */
 mort(ch,J,sp,hd,HR,TL,sx,x){chain(x,sp,[[0,.2],[.05,.155],[.1,.15],[.14,.17]],10,'#d8b040',.009);mk(gCyl(1,1,10),gold(1),sp,.145,.15,CH(x,.15,.145,.016),.026,.012,.026,Math.PI/2)},
 /* KAEL: a red valve wheel on the belt. "SOMEBODY HAS TO FIX THE VALVES." */
 kael(ch,J,sp,hd,HR,TL,sx,x){{const t=sway(sp,'cape',-.05,TL*.92,BK(x,TL*.92)-.01);mk(gBox(),'#7a3ab0',t,0,-.17,-.01,.08,.34,.016,0,0,.06);mk(gBox(),'#5a2a88',t,.006,-.35,-.012,.08,.03,.017,0,0,.06)}const g=grp(J.body,-(x.hipX+.025),-.02,.02);g.rotation.y=Math.PI/2;mk(gTor(.16),'#b83020',g,0,0,0,.055,.055,.055);mk(gBox(),'#b83020',g,0,0,0,.1,.012,.012);mk(gBox(),'#b83020',g,0,0,0,.012,.1,.012);mk(gCyl(1,1,8),'#3a3440',g,0,0,0,.016,.02,.016,Math.PI/2)},
 /* EDRIC: the cardigan has gold thread in it (gold buttons), a pencil behind the ear and sleeve garters. Kael in a cardigan. */
 edric(ch,J,sp,hd,HR,TL,sx,x){for(let i=0;i<4;i++){const y=.12+i*.085;mk(gSph(),'#e8b830',sp,-.066*sx,y,CH(x,y,.066*sx,.02),.011)}mk(gCyl(1,1,6),'#f0c030',hd,HR*1.02,HR*.3,-HR*.06,.008,.13,.008,1.3,0,.25);mk(gCone(6),'#f4d8b0',hd,HR*1.02,HR*.32,HR*.04+.07,.008,.02,.008,1.3+Math.PI,0,.25);
  ['L','R'].forEach(sd=>mk(gCyl(1,1,12),'#7a3ab0',J['a'+sd],0,-.14,0,.07,.022,.07))},
 /* BOBBY RATCHET: READS YOUR BANK STATEMENT OUT LOUD. It is coming out of the top pocket and it is long. */
 ratchet(ch,J,sp,hd,HR,TL,sx,x){const X=.085*sx;x.ribbon(X,.39,X+.03,.06,.05,'#f8f8f0',.016,14);for(let i=0;i<6;i++){const y=.33-i*.045;mk(gBox(),'#9a9aa8',sp,X+.004+.03*(.39-y)/.33,y,CH(x,y,X,.019),.034,.004,.003,x.lie(y-.03,y+.03))}},
 /* BOBBY SCREWDRIVER: an ON AIR light on the cap and a chain. WELCOME BACK TO THE SCREWDRIVER PODCAST. */
 bobbys(ch,J,sp,hd,HR,TL,sx,x){mk(gCyl(1,1,12),'#ff2e88',hd,0,HR*.78,HR*1.05,HR*.24,.012,HR*.24,1.25);mk(gTor(.1),gold(),sp,0,TL*.84,.045,.09,.11,.09,1.2)},
 /* KYRON STRAINS: the studio headphones round his neck. THREE HOURS. NO EDITS. */
 kyron(ch,J,sp,hd,HR,TL,sx,x){const y=TL*.99;mk(gTor(.08,Math.PI),'#d8d8e0',sp,0,y,.0,.15,.13,.13,Math.PI/2);[-1,1].forEach(q=>{mk(gCyl(1,1,14),'#d8d8e0',sp,q*.15,y+.01,.0,.07,.05,.07,0,0,q*.6);mk(gCyl(1,1,14),'#e8402a',sp,q*.172,y+.022,.0,.04,.012,.04,0,0,q*.6)})},
 /* BYRON PAINS: the hoodie's front pocket, hands never in it. (His legs and sneakers are in BODY and SHOE above.) */
 byron(ch,J,sp,hd,HR,TL,sx,x){x.patch(.07,.2,u=>(.11-.03*u)*sx,shade('#16161c',1.25),.012)},
 /* GLENN: the mayoral chain of office, over the sash. MAYOR. AGAIN. AND AGAIN. */
 glenn(ch,J,sp,hd,HR,TL,sx,x){chain(x,sp,[[.13*sx,.47],[.1*sx,.38],[.05,.31],[0,.29],[-.05,.31],[-.1*sx,.38],[-.13*sx,.47]],16,'#e8b830',.011);const z=CH(x,.26,0,.02);mk(gCyl(1,1,14),gold(1),sp,0,.255,z,.04,.012,.04,Math.PI/2+x.lie(.22,.3));mk(gCyl(1,1,14),'#3a6ad8',sp,0,.255,z+.007,.022,.012,.022,Math.PI/2+x.lie(.22,.3))},
 /* JUNE: MY ZUCCHINI WON COUNTY. TWICE. IT HAS AN AGENT. The rosette is on the bib and the zucchini is in the pocket. */
 june(ch,J,sp,hd,HR,TL,sx,x){rosette(x,sp,-.07*sx,.33,'#2a5ad8','#f0c030');mk(gCap(.022,.12),'#3a7a2a',sp,.025,.27,CH(x,.27,.025,.04),1,1,1,-.2,0,-.35);mk(gSph(),'#f0c030',sp,.05,.335,CH(x,.335,.05,.03),.012)},
 /* ZEKE: a lanyard from a conference he left early and an earbud he never takes out. "I HAVE TO GO. PRODUCTION IS DOWN. EMOTIONALLY." */
 zeke(ch,J,sp,hd,HR,TL,sx,x){lanyard(x,sp,'#6a4aa8','#f4f4f4','#e0a820',.23);mk(gSph(),'#f4f4f4',hd,-HR*1.04,-HR*.06,HR*.08,.018,.022,.018);mk(gCyl(1,1,6),'#f4f4f4',hd,-HR*1.02,-HR*.3,HR*.1,.006,.05,.006)},
 /* RUBY: THE BEAN. NO NAP. A dummy on a clip. */
 ruby(ch,J,sp,hd,HR,TL,sx,x){x.ribbon(-.06,.46,-.01,.3,.016,'#f8c4dc',.01,6);const z=CH(x,.28,0,.03);mk(gSph(),'#f8f0f8',sp,0,.28,z,.04,.03,.012);mk(gTor(.25),'#e85a9a',sp,0,.28,z+.016,.022,.022,.022);mk(gSph(),'#f0c030',sp,0,.3,z-.004,.016,.012,.016)},
 /* SAPHHY: TWO MOODS. A bib, with the juice she poured on the floor down the front of it. */
 saphhy(ch,J,sp,hd,HR,TL,sx,x){x.patch(.16,.47,u=>(.07+.07*Math.sin(Math.min(1,u)*2.4))*sx,'#fbfbf6',.02);x.patch(.44,.475,u=>.075*sx,'#3a7af0',.024);mk(gSph(),'#9a4ab8',sp,.03,.27,CH(x,.27,.03,.026),.04,.03,.005);mk(gSph(),'#9a4ab8',sp,.045,.21,CH(x,.21,.045,.026),.018,.022,.005)},
 /* THE ALGORITHM: a red notification badge. There is always one more. */
 algo(ch,J,sp,hd,HR,TL,sx,x){badge(hd,HR,'99+')},
 /* THE FEED: the loading wheel over its head, turning (the Oracle's rings code turns it). WANTS YOUR WATCH TIME. */
 feed(ch,J,sp,hd,HR,TL,sx,x){const g=grp(hd,0,HR*2.2,0);for(let i=0;i<8;i++){const a=i/8*6.283;mk(gSph(),shade('#f8f0f8',1-(i/8)*.55),g,Math.cos(a)*HR*.7,0,Math.sin(a)*HR*.7,HR*.16)}g.rotation.x=.5;J.rings=g}
};
function crack(ch,x){/* the plumbers bend over: a sliver of the seat above the waistband, at the back. Drain daddies. (ours) */const b=ch.J.body,z=-(x.hipZ+.004);mk(gSph(),x.skin,b,0,.03,z,.085,.036,.014);mk(gBox(),shade(x.skin,.45),b,0,.02,z-.012,.007,.045,.004)}
function vankeys(p,X,Y,Z,fob){mk(gTor(.2),'#c8ccd4',p,X,Y,Z,.022,.022,.022,0,Math.PI/2,0);const k=grp(p,X,Y-.03,Z);k.rotation.z=X>0?-.2:.2;mk(gBox(),'#d8c070',k,0,-.01,0,.006,.04,.016);mk(gBox(),'#c8ccd4',k,0,-.012,.012,.006,.036,.014,.3);mk(gBox(),fob,k,0,-.05,-.005,.012,.035,.024)}
function rag(p,col,id){/* hangs out of the back pocket, on the leg so it swings with it */const z=-(.098*((BODY[id]||{}).lean||1)*1.12+.014);mk(gBox(),col,p,0,-.07,z,.07,.15,.012,.12,0,.08);mk(gBox(),shade(col,.75),p,.006,-.15,z-.008,.055,.03,.012,.14,0,-.1)}
function badge(hd,HR,txt){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.fillStyle='#ff2a3a';g.beginPath();g.arc(32,32,31,0,6.3);g.fill();g.fillStyle='#fff';g.font='900 26px Arial Black,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,32,34);
 const m=new T3.MeshBasicMaterial({map:tex(cv),transparent:true}),p=new T3.Mesh(BADGEG||(BADGEG=new T3.PlaneGeometry(1,1)),m);p.scale.setScalar(HR*.9);p.position.set(HR*1.15,HR*1.2,HR*.95);p.rotation.y=.5;hd.add(p)}
let BADGEG=null;

/* ---- the bats: the weakest few are rebuilt in models.js buildWeapon (tire iron, pump nozzle, mic stand, ratchet, the thumb); see the README ---- */
