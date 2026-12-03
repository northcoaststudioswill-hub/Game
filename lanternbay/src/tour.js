/* =====================================================================
   TOURNAMENT - eight fighters, one bracket, for a full couch.
   One to eight people; the CPU fills the empty seats. Everyone picks in
   turn on the first pad. When two people meet, the one on the left takes
   the first pad and the one on the right takes the second. CPU against
   CPU is settled off screen. All of this is new for this game.
   ===================================================================== */
const TRN=['QUARTER FINAL','SEMI FINAL','THE FINAL'];
const tourName=e=>(e.h?'P'+e.h:'CPU')+' '+e.ch.n;
function tourLobby(dev){G.mode='tour';G.p[0]={dev,ch:null,cur:0};G.p[1]={dev:seatDev(1,'tour'),ch:null,cur:10};kb2On=seatKb2();G.tr={n:G.tr?G.tr.n:2,ent:[],pick:0};go('tlobby')}
function tourPicked(){const T=G.tr,a=G.p[0];T.ent.push({ch:a.ch,h:T.pick+1});T.pick++;a.ch=null;G.t=0;if(T.pick>=T.n)tourBuild()}
function tourBuild(){const T=G.tr;while(T.ent.length<8){let c;do{c=rndCh()}while(T.ent.some(e=>e.ch===c));T.ent.push({ch:c,h:0})}
 T.ent.sort(()=>Math.random()-.5);T.br=[[0,1,2,3,4,5,6,7],[],[],[]];T.r=0;T.m=0;T.champ=null;T.dev2=G.p[1].dev;go('tbr')}
function tourPair(){const T=G.tr;return[T.br[T.r][T.m*2],T.br[T.r][T.m*2+1]]}
function tourAdvance(w){const T=G.tr,[i,j]=tourPair();T.ent[w===i?j:i].out=true;T.br[T.r+1].push(w);T.m++;if(T.m*2>=T.br[T.r].length){T.r++;T.m=0;if(T.r===3){T.champ=w;if(T.ent[w].h){SET.tourWins=(SET.tourWins||0)+1;saveSet()}}}}
function tourAfter(){const T=G.tr;if(G.win<0){startMatch();return}tourAdvance(T.slot[G.win]);go('tbr');if(T.champ!==null)sfx('sup')}
function tourUpdate(any){const S=G.scr,T=G.tr,a=G.p[0],b=G.p[1];
 if(S==='tlobby'){if(!b.dev){for(const id in DEV){const d=DEV[id];if(d!==a.dev&&d.live&&(d.pr.a||d.pr.start)){b.dev=d;if(d===DEV.kb2)kb2On=true;sfx('ok');d.pr.a=false;return}}}else if(mIn(b.dev).back){b.dev=null;sfx('back');return}
  const I=mIn(a.dev);if(I.left||I.right){T.n=(T.n-1+(I.right?1:7))%8+1;sfx('move')}
  if(I.back){sfx('back');go('menu');G.sel=MENU.findIndex(m=>m[2]==='tour');return}
  if(I.ok||I.start){if(T.n>1&&!b.dev){sfx('back');T.warn=G.t;return}sfx('ok');T.ent=[];T.pick=0;a.ch=null;const d2=b.dev;go('select');G.p[1].dev=d2}}
 else if(S==='tbr'){if(G.t<.5)return;if(T.champ!==null){if(any.ok||any.start){sfx('ok');go('menu');G.sel=MENU.findIndex(m=>m[2]==='tour')}return}
  if(any.back){sfx('back');go('menu');G.sel=MENU.findIndex(m=>m[2]==='tour');return}
  if(any.ok||any.start){const[i,j]=tourPair(),A=T.ent[i],B=T.ent[j];
   if(!A.h&&!B.h){const wa=A.ch.pow*A.ch.hp,wb=B.ch.pow*B.ch.hp;tourAdvance(Math.random()<wa/(wa+wb)?i:j);sfx('boom');G.t=0;return}
   /* a person always stands on the left; against another person, the right side takes the second pad */
   const sw=!A.h;T.slot=sw?[j,i]:[i,j];const L=T.ent[T.slot[0]],R=T.ent[T.slot[1]];G.p[0].ch=L.ch;G.p[1].ch=R.ch;G.p[1].dev=R.h?T.dev2:null;G.stage=(Math.random()<.5?L:R).ch.home;sfx('ok');toVs()}}}
function tourBox(e,x,y,w,st){const dim=e&&e.out&&st!==2;panel(x,y,w,20,st===1?'#5a3a10':e&&e.h?'#1d2a48':'#1d1530',st===1?'#ffd94d':st===2?'#7ff0d8':'#3a3058');if(!e)return;
 hx.globalAlpha=dim?.35:1;hx.drawImage(PORT[e.ch.id],x+1,y+1,18,18);text(e.h?'P'+e.h:'CPU',x+22,y+2,1,e.h?'#ffd94d':'#a8a0c0');fitText(e.ch.n,x+22,y+10,1,w-25,'#ffffff');hx.globalAlpha=1}
function drawTour(){const S=G.scr,T=G.tr,cx=VW/2,t=G.t,b=G.p[1];
 if(S==='tlobby'){r('rgba(8,4,16,.62)',0,0,VW,VH);logoText('TOURNAMENT',cx,14,34,'#ffd94d','#e05a10');ctext('EIGHT FIGHTERS. ONE BRACKET. THE CPU FILLS THE EMPTY SEATS.',56,2,'#e8e4f5');
  panel(cx-120,84,240,26,'#3a2a68','#ffd94d');ctext('‹  '+T.n+(T.n>1?' PEOPLE':' PERSON')+'  ›',89,3,'#ffffff');
  for(let i=0;i<8;i++){const x=cx-8*15+i*30;panel(x+2,122,26,26,i<T.n?'#1d2a48':'#1d1530',i<T.n?'#ffd94d':'#3a3058');ctext(i<T.n?'P'+(i+1):'CPU',131,1,i<T.n?'#ffd94d':'#6a6488',undefined,x+15)}
  const warn=T.warn!==undefined&&t-T.warn<1.5&&T.n>1&&!b.dev;ctext('EVERYONE PICKS IN TURN ON THE FIRST PAD.',166,1,'#a8a0c0');ctext('WHEN TWO PEOPLE MEET, LEFT TAKES THE FIRST PAD AND RIGHT TAKES THE SECOND.',178,1,'#a8a0c0');
  if(T.n>1)ctext(b.dev?'SECOND PAD: '+b.dev.label:'SECOND PAD: PRESS {a} TO JOIN (NUMPAD 5 ON A KEYBOARD)',200,2,b.dev?PCOL[1]:warn||(t*2|0)%2?'#ff7a6b':'#ffffff');
  ctext('{a} START · LEFT / RIGHT PEOPLE · {b} BACK',VH-13,1,'#a8a0c0')}
 else if(S==='tbr'){r('rgba(8,4,16,.68)',0,0,VW,VH);const done=T.champ!==null;logoText(done?'CHAMPION':TRN[T.r],cx,4,22,'#ffd94d','#e05a10');
  const cw=(VW-16)/4,w=Math.min(104,cw-10),nx=done?[]:tourPair(),Y=(rd,k)=>{const n=8>>rd,span=216/n;return 36+span*k+span/2-10};
  for(let rd=0;rd<4;rd++){const n=8>>rd,x=8+rd*cw+(cw-w)/2;for(let k=0;k<n;k++){const id=T.br[rd][k],e=id===undefined?null:T.ent[id],y=Y(rd,k);
    if(rd<3){r('#3a3058',x+w,y+10,(cw-w)/2,1);if(k%2===0){const y2=Y(rd,k+1);r('#3a3058',x+w+(cw-w)/2,y+10,1,y2-y+1);r('#3a3058',x+w+(cw-w)/2,(y+y2)/2+10,(cw-w)/2,1)}}
    const st=rd===3&&e?2:rd===T.r&&!done&&(k===T.m*2||k===T.m*2+1)&&(t*3|0)%2?1:0;tourBox(e&&rd<3&&T.br[rd+1].includes(id)?Object.assign({},e,{out:false}):e,x,y,w,st)}}
  if(done){const e=T.ent[T.champ];ctext(tourName(e)+' TAKES IT',VH-38,3,'#7ff0d8');ctext('"'+e.ch.q[1]+'"',VH-22,1,'#e8e4f5');ctext('{a} MAIN MENU',VH-11,1,'#a8a0c0')}
  else{const A=T.ent[nx[0]],B=T.ent[nx[1]];ctext(tourName(A)+'   v   '+tourName(B),VH-36,2,'#ffffff');ctext(!A.h&&!B.h?'{a}: THEY SETTLE IT OFF SCREEN':A.h&&B.h?'{a} FIGHT · P'+A.h+' FIRST PAD, P'+B.h+' SECOND PAD':'{a} FIGHT · P'+(A.h||B.h)+' ON THE FIRST PAD',VH-22,1,'#ffd94d');ctext('{b} QUIT THE TOURNAMENT',VH-11,1,'#a8a0c0')}}}
function tourHud(){const T=G.tr;if(!T||!T.slot||FT.phase==='intro')return;ctext(TRN[T.r]+'  ·  '+T.slot.map(i=>T.ent[i].h?'P'+T.ent[i].h:'CPU').join(' v '),46,1,'#ffd94d')}
