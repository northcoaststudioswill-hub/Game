/* =====================================================================
   FIVE HOLE — gloves off, the Cup, and how much of it you have done
   ===================================================================== */
const FST={fidle:1,fjab:1,fhay:1,fduck:1,fhurt:1,fblk:1,fgrab:1,fthr:1,fsp:1,fsup:1};
/* ---- the scrap: flatten the same skater twice and they come looking for you ---- */
function beefUp(p,t){const G=GM;if(G.so||G.cfg.mode==='hub'||G.cfg.mode==='fs'||(G.fights|0)>=2||G.fq||G.net==='guest')return;const B=G.beef||(G.beef={}),k=p.i+'>'+t.i;B[k]=(B[k]||0)+1;
 if(B[k]>=2){B[k]=0;if((G.fights|0)>=(G.ruckus?2:1)||Math.random()<(dayEv().scrap?.05:.35))return;G.fq={a:t.i,b:p.i,t:G.t+(t.dur||1)+.15}}}
/* =====================================================================
   NORTH COAST KNOCKOUT RULES, on skates. Same cast, same moves:
   SHOOT jabs (tap three times: jab, jab, uppercut), PASS is the big one,
   hold DEKE to cover up, TURBO grabs the sweater and pulls it over their head,
   SUPER throws your special (push the stick for the second one), and when the
   meter fills it is your super. Empty their bar and FINISH IT.
   ===================================================================== */
const KOX={will:{s1:['SELFIE FLASH','stun'],s2:['MAZEL TOV LASER','toss'],su:'BIKE LANE',fin:'SELFIE-ALITY'},
 erin:{s1:['TOWEL WHIP','rush'],s2:['LEASH LASSO','pull'],su:'SPROUT STAMPEDE',fin:'GARDEN-ALITY'},
 louie:{s1:['ZOOM ZOOM ZOOM','flurry'],s2:['TURBO ZOOM','rush'],su:'JUDGEMENT',fin:'BORK-ALITY'},
 bottie:{s1:['CLANKER GUNS','toss'],s2:['CHAIN STUN','pull'],su:'AIR SUPPORT',fin:'LATTE-ALITY'},
 gasguy:{s1:['THUMBS DOWN','stun'],s2:['TIRE PRESSURE','rush'],su:'FREE AIR',fin:'DISLIKE-ALITY',say:'THEY CUT ME FOR THIS?'},
 corbin:{s1:['CAN I GET A KISS','stun'],s2:['SNEAKY KISS','rush'],su:'007',fin:'SMOOCH-ALITY'},
 marcus:{s1:['DAB CLOUD','stun'],s2:['DOUBLE OR NOTHING','flurry'],su:'HYDRO JET',fin:'FLUSH-ALITY'},
 mama:{s1:['BOTTLE TOSS','toss'],s2:['MOM VOICE','stun'],su:'BEAN ON THE MOVE',fin:'NAPTIME-ALITY'}};
/* everyone else brings what they always bring: their own weapon, once */
function koOf(ch){if(KOX[ch.id])return KOX[ch.id];const w=WPN[ch.wpn],nm=ch.n.split(' ')[0];
 return KOX[ch.id]={s1:[w?w[1]:'THE GLOVES','weapon'],s2:['GLOVE FLURRY','flurry'],su:nm+' UNLEASHED',fin:nm+'-ALITY'}}
/* h: when it lands, e: when you can move again, d: damage, r: reach, kb: how far it knocks them back */
const FMV={j1:{h:.11,e:.26,d:5,r:15,kb:.6},j2:{h:.11,e:.28,d:6,r:15,kb:.8},j3:{h:.21,e:.52,d:11,r:15,kb:3.5,big:1},hay:{h:.44,e:.8,d:16,r:16,kb:4.5,big:1},grab:{h:.16,e:.4,r:13},
 stun:{h:.32,e:.72,d:4,r:28},rush:{h:.28,e:.62,d:13,r:14.5,kb:5,big:1},flurry:{h:.14,e:.74,d:3,r:15,n:5,gap:.11},toss:{h:.3,e:.58,d:11,r:99},pull:{h:.3,e:.68,d:5,r:28},weapon:{h:.36,e:.74,d:14,r:18,kb:5,big:1},
 sup:{h:.45,e:1.55,d:6,r:99,hits:[.45,.65,.85,1.2],last:16}};
const FWORD=['POW!','BAP!','WHAM!','BONK!','THWACK!','OOF!','YIKES!'];
function startFight(){const G=GM,q=G.fq;G.fq=null;if(G.dr)return;const a=G.P[q.a],b=G.P[q.b];if(!a||!b||a.box>0||b.box>0||G.phase!=='live')return;
 G.fights=(G.fights|0)+1;G.phase='fight';G.pt=0;const pk=G.puck;pk.own=null;pk.gown=null;pk.vx=pk.vz=0;pk.hot=false;pk.sup=false;pk.to=null;
 const mx=clamp((a.x+b.x)/2,-RX+46,RX-46),mz=clamp((a.z+b.z)/2,-RZ+24,RZ-24),da=tdir(a.team);
 for(const p of G.P){p.vx=p.vz=0;p.chg=0;if(p.box>0||p===a||p===b)continue;p.st='skate';p.t=0;const dx=p.x-mx,dz=p.z-mz,l=hyp(dx,dz)||1;if(l<30){p.x=mx+dx/l*30;p.z=mz+dz/l*30;rinkClamp(p,5)}p.yaw=Math.atan2(mx-p.x,mz-p.z)}
 a.st=b.st='fidle';a.t=b.t=0;pk.x=mx;pk.z=mz+18;pk.y=0;
 G.fight={a:a.i,b:b.i,mx,mz,da,u:[-6.25,6.25],hp:[100,100],mt:[0,0],act:[null,null],at:[0,0],hitd:[0,0],cd:[.5,.5],stun:[0,0],bk:[0,0],cmb:[0,0],cmbT:[0,0],sc:[0,0],tp:[0,0],
  ai:[rnd(.2,.6),rnd(.2,.6)],seen:[0,0],n:[0,0],t:0,end:0,win:-2,pj:[],fin:null,sx:[]};
 fightPlace(G.fight);fxs('whistle');fxs('crowd');G.cheer=2;call('GLOVES OFF!',a.name+' VS '+b.name,'#e84a5f',1);callB('scrap',{n:a.name,m:b.name})}
/* the body goes with the punch: a lunge in, then back to your spot */
const FLG={j1:1.8,j2:1.8,j3:2.4,hay:3.2,grab:2.2,thr:2.6,weapon:1.6,flurry:1.4,stun:.6,toss:.8,pull:.8,sup:2.4};
function fLunge(F,s){const k=F.act&&F.act[s];if(!k||!FLG[k])return 0;const m=FMV[k]||FMV.j1,T=F.at[s],e=k==='thr'?.7:m.e;return FLG[k]*Math.sin(clamp(T/e,0,1)*3.1416)}
function fightPlace(F){const G=GM,P=[G.P[F.a],G.P[F.b]];for(let s=0;s<2;s++){const p=P[s];p.x=F.mx+F.da*(F.u[s]+(s?-1:1)*fLunge(F,s));p.z=F.mz;p.vx=p.vz=0;if(p.st!=='down')p.yaw=(s?-1:1)*F.da*1.5708}}
const fGap=F=>F.u[1]-F.u[0];
/* push s toward (+) or away from (-) the other one */
function fMove(F,s,d){const sg=s?-1:1;F.u[s]+=sg*d;const g=fGap(F);if(g<10){F.u[s]-=sg*(10-g)}else if(g>22){F.u[s]-=sg*(g-22)}const lim=RX-30-Math.abs(F.mx);F.u[s]=clamp(F.u[s],-lim-40,lim+40)}
function fSpark(F,s,c,big){const G=GM,o=G.P[F[s?'a':'b']];F.sx.push({x:o.x,y:13+rnd(-2,2),z:o.z+rnd(-1.5,1.5),t:0,c:c||[1,.9,.5],s:big?20:12})}
function fMeter(F,s,v){F.mt[s]=Math.min(100,F.mt[s]+v)}
/* a blow arrives at 1-s from s */
function fLand(F,P,s,m,d,kind){const G=GM,p=P[s],o=P[1-s],o2=1-s;
 if(kind!=='sup'&&kind!=='grab'&&o.st==='fduck'&&F.at[o2]<.45&&kind!=='j1'&&kind!=='j2'){fxs('tick');F.cd[s]+=.25;pop('DUCKED IT',o.x,16,o.z,'#7de3ff');fMeter(F,o2,6);return 0}
 if(kind!=='sup'&&kind!=='grab'&&F.bk[o2]>0&&!F.stun[o2]){const c=Math.max(1,Math.round(d*.15));F.hp[o2]-=c;fMove(F,o2,-(m.kb||1)*.6-1);fxs2('tick');fxs2('stop');fMeter(F,o2,5);fMeter(F,s,2);pop('BLOCK',o.x,16,o.z,'#9ff5e8');F.cd[s]+=.12;if(F.hp[o2]<=0)fightKO(F,P,s);return 0}
 const dm=Math.round(d*(p.ch.pow||1)*(.88+p.attr.chk/420));F.hp[o2]-=dm;F.act[o2]=null;o.st='fhurt';o.t=0;o.hk=m.big?'big':'';F.ch=F.ch||[0,0];F.ch[o2]=GM.t-(F.chT||[0,0])[o2]<.9?F.ch[o2]+1:1;(F.chT=F.chT||[0,0])[o2]=GM.t;F.stun[o2]=Math.max(F.stun[o2],(m.big?.42:.26)*Math.max(.45,1-.14*(F.ch[o2]-1)));
 if(F.ch[o2]>=5&&kind!=='sup'){F.ch[o2]=0;F.stun[o2]=.12;F.bk[o2]=.5;fMove(F,o2,-3);pop('SHRUGS IT OFF',o.x,20,o.z,'#9ff5e8')}F.bk[o2]=0;F.cmb[o2]=0;
 fMove(F,o2,-(m.kb||.6));fMeter(F,s,dm*1.05);fMeter(F,o2,dm*.75);fSpark(F,s,null,m.big);fxs('hit');if(m.big||dm>9)fxs('boom');G.shake=Math.max(G.shake,.06*Math.min(5,dm/3));hitStop(m.big?.07:.035);G.cheer=1;
 pop(m.big?pick(FWORD):dm>5?'BAP!':'POP!',o.x,17,o.z,m.big?'#ffd94d':'#fff');if(o.ch.hurt&&Math.random()<.25)sayP(o,pick(o.ch.hurt));
 if(F.hp[o2]<=0)fightKO(F,P,s);return 1}
function fightKO(F,P,s){const G=GM;F.hp[1-s]=0;if(F.fin)return;const l=P[1-s];F.act=[null,null];l.st='fhurt';l.t=0;l.hk='dizzy';F.stun[1-s]=9;F.fin={s,t:1.9,done:0};G.slow=.45;P[s].st='fidle';P[s].t=0;
 call('FINISH IT!',P[s].human?(IN.touch?'PRESS SUPER':KP('PRESS I','PRESS Y')):'','#e84a5f',1);fxs('crowd')}
function fightAI(F,s,p,o){const I=p.in;I.mx=0;const oa=F.act[1-s],sk=clamp((p.team===0&&!GM.cfg.vs?.7:GM.ai)*(p.attr.chk/68),.25,1.15),g=fGap(F),ko=koOf(p.ch);
 if(F.fin){if(F.fin.s===s&&F.fin.t<1.5&&Math.random()<.05)I.sup=true;return}
 /* see it coming */
 if(oa&&F.seen[s]!==F.n[1-s]){F.seen[s]=F.n[1-s];const r=Math.random();
  if(oa==='grab'){if(r<sk*.3)F.plan[s]='jab'}
  else if(oa==='hay'||oa==='sup'||oa==='toss'||oa==='rush'||oa==='weapon'){if(r<sk*.45){I.duck=true;return}if(r<sk*.75){F.bk[s]=.55;return}}
  else if(r<sk*.3){F.bk[s]=.4;return}}
 if(F.act[s]||F.cd[s]>0||F.stun[s]>0)return;
 /* spacing: a little in, a little out */
 const want=F.mt[s]>=100?11:12;I.mx=(g>want+1.5?1:g<want-2.5&&Math.random()<.4?-1:0)*(s?-1:1)*F.da;
 F.ai[s]-=DT;if(F.ai[s]>0)return;const pl=F.plan[s];F.plan[s]=null;if(pl==='jab'||pl==='jab2'){I.bDown=true;F.ai[s]=.12;if(pl==='jab2')F.plan[s]='jab';return}
 F.ai[s]=rnd(.25,.75)/(.55+sk*.6);const r=Math.random();
 if(F.mt[s]>=100&&r<.6){I.sup=true;return}
 if(g>14.5){if(r<.3&&F.sc[s]<=0){I.sup=true;I.mz=Math.random()<.5?1:0}else F.ai[s]=.08;return}
 if(F.bk[1-s]>0&&r<.6){I.turbo=true;return}
 if(r<.48){I.bDown=true;if(Math.random()<sk*.8)F.plan[s]=Math.random()<sk*.7?'jab2':'jab'}else if(r<.68)I.a=true;else if(r<.78)I.turbo=true;else if(r<.88&&F.sc[s]<=0){I.sup=true;I.mz=Math.random()<.5?1:0}else F.bk[s]=.5}
function fStart(F,s,p,k){F.act[s]=k;F.at[s]=0;F.hitd[s]=0;F.n[s]++;p.t=0;
 p.st=k==='j1'||k==='j2'||k==='j3'?'fjab':k==='hay'?'fhay':k==='grab'?'fgrab':k==='duck'?'fduck':k==='sup'?'fsup':'fsp';p.fc=k==='j1'?1:k==='j2'?2:k==='j3'?3:0;
 if(k!=='duck')fxs2('stop')}
function stepFight(dt){const G=GM,F=G.fight;if(!F){G.phase='live';return}F.t+=dt;const P=[G.P[F.a],G.P[F.b]];F.plan=F.plan||[null,null];
 for(const p of G.P){p.t+=dt;if(p.sayT>0)p.sayT-=dt}
 for(let i=F.sx.length-1;i>=0;i--){F.sx[i].t+=dt;if(F.sx[i].t>.25)F.sx.splice(i,1)}
 if(F.end>0){F.end-=dt;if(F.end<=0)endFight();return}
 const go=G.pt>1.2;
 /* FINISH IT: the winner has a moment */
 if(F.fin){const fz=F.fin,w=P[fz.s],l=P[1-fz.s],I=w.in;fz.t-=dt;
  if(w.human==='local')localInput(w);else if(w.human==='net')netInput(w);else fightAI(F,fz.s,w,l);
  if(!fz.done&&(I.sup||I.bDown||I.a)){fz.done=1;fz.at=0;w.st='fsup';w.t=0;const ko=koOf(w.ch);call(ko.fin,'','#ffd94d',1);G.slow=.9;fxs('boom');if(w.i===G.you)life('fins')}
  if(fz.done){fz.at+=dt;if(fz.at>.55&&fz.done===1){fz.done=2;l.st='down';l.t=0;l.dur=9;l.fall=-1;l.spin=9;fSpark(F,fz.s,[1,.8,.3],1);fSpark(F,fz.s,[1,1,1],1);G.shake=.6;hitStop(.12);fxs('hit');fxs('boom');pop('K.O.!',l.x,20,l.z,'#e84a5f');l.vx=F.da*(fz.s?-1:1)*80}
   if(fz.at>1.2){F.fin=null;fightOver(F,P,fz.s,1)}}
  else if(fz.t<=0){F.fin=null;fightOver(F,P,fz.s)}
  for(const p of P){p.in.a=p.in.sp=p.in.sup=p.in.bDown=p.in.bUp=false;p.in.duck=false;if(p.st==='down'){p.x+=p.vx*dt;p.vx*=1-2*dt;if(p.spin){p.yaw+=p.spin*dt;p.spin*=1-2*dt}}}return}
 for(let s=0;s<2;s++){const p=P[s],I=p.in;F.cd[s]-=dt;F.sc[s]-=dt;F.cmbT[s]-=dt;if(F.stun[s]>0){F.stun[s]-=dt;if(F.stun[s]<=0&&p.st==='fhurt'){p.st='fidle';p.t=0}}
  if(p.human==='local'){localInput(p);I.mx=IN.mx*myDir();if(IN.cur.sp)F.bk[s]=Math.max(F.bk[s],.08)}else if(p.human==='net'){netInput(p);if(I.sp)F.bk[s]=.45}else if(go)fightAI(F,s,p,P[1-s]);
  const tp=I.turbo&&!F.tp[s];F.tp[s]=!!I.turbo;
  if(F.bk[s]>0)F.bk[s]-=dt;
  const free=!F.act[s]&&F.stun[s]<=0;
  if(free){
   /* footwork along the line */
   if(go&&Math.abs(I.mx)>.3){const tw=I.mx*F.da*(s?-1:1);fMove(F,s,tw*(F.bk[s]>0?8:15)*dt)}else if(fGap(F)>13)fMove(F,s,5*dt)
   if(F.bk[s]>0){if(p.st!=='fblk'){p.st='fblk';p.t=0}}else if(p.st!=='fidle'&&p.st!=='fhurt'&&p.t>.2){p.st='fidle';p.t=0}
   let w=null;if(go){if(I.sup){w=F.mt[s]>=100?'sup':F.sc[s]<=0?'sp':null;if(!w)pop('NOT YET',p.x,18,p.z,'#a8a0c0')}else if(tp)w='grab';else if(I.duck)w='duck';else if(I.a)w='hay';else if(I.bDown)w='jab'}
   F.buf=F.buf||[null,null];F.bt=F.bt||[0,0];if(w){F.buf[s]=w;F.bt[s]=.3}else if((F.bt[s]-=dt)<=0)F.buf[s]=null;
   if(go&&F.cd[s]<=0&&F.buf[s]){let k=F.buf[s];F.buf[s]=null;F.bk[s]=0;
    if(k==='jab'){k=F.cmbT[s]>0&&F.cmb[s]===1?'j2':F.cmbT[s]>0&&F.cmb[s]===2?'j3':'j1';F.cmb[s]=k==='j3'?0:+k[1]}
    if(k==='sp'){const ko=koOf(p.ch),two=hyp(I.mx,I.mz)>.3||I.mz>0,sp=two?ko.s2:ko.s1;k=sp[1];F.sc[s]=(KOCD[p.ch.id]||3);p.spk=k;call(sp[0],'',p.team===(G.P[G.you]||p).team?'#7de3ff':'#ffc080');if(p.sayT<=0)sayP(p,ko.say||sp[0]+'!')}
    if(k==='sup'){F.mt[s]=0;const ko=koOf(p.ch);call(ko.su,p.name+' · SUPER','#ffd94d',1);G.slow=.4;fxs('boom');G.cheer=2}
    fStart(F,s,p,k)}}
  I.a=I.sp=I.sup=I.bDown=I.bUp=false;I.duck=false;I.mz=0}
 /* the moves play out */
 for(let s=0;s<2&&F.end<=0&&!F.fin;s++){const act=F.act[s];if(!act)continue;F.at[s]+=dt;const T=F.at[s],p=P[s],o=P[1-s],m=FMV[act]||FMV.j1,fin=cd=>{F.act[s]=null;F.cd[s]=cd;if(p.st!=='fhurt'){p.st='fidle';p.t=0}},g=fGap(F);
  if(act==='duck'){if(T>=.5)fin(.22);continue}
  if(act==='rush'&&T>.06&&T<m.h)fMove(F,s,90*dt);
  if(act==='sup'){if(T<.4)fMove(F,s,70*dt);const H=m.hits;for(let i=0;i<H.length;i++)if(F.hitd[s]===i&&T>=H[i]){F.hitd[s]=i+1;if(fGap(F)<19)fLand(F,P,s,i===H.length-1?{kb:6,big:1}:{kb:.3},i===H.length-1?m.last:m.d,'sup');if(F.fin)break}
   if(!F.fin&&F.act[s]&&T>=m.e)fin(.3);continue}
  if(act==='flurry'){const i=F.hitd[s];if(i<m.n&&T>=m.h+i*m.gap){F.hitd[s]++;if(g<=m.r)fLand(F,P,s,{kb:i===m.n-1?3:.2,big:i===m.n-1},m.d,'flurry')}if(F.act[s]&&T>=m.e)fin(.3);continue}
  if(!F.hitd[s]&&T>=m.h){F.hitd[s]=1;
   if(act==='toss'){F.pj.push({s,u:F.u[s]+(s?-1:1)*3,v:(s?-1:1)*95,y:11,c:hex(p.ch.col||'#ffd94d')});fxs('pass')}
   else if(act==='grab'){if(g<=m.r&&!(F.act[1-s]&&F.act[1-s]!=='duck'&&F.act[1-s]!=='grab')){F.act[s]='thr';F.at[s]=0;p.st='fthr';p.t=0;F.act[1-s]=null;F.bk[1-s]=0;o.st='fhurt';o.t=0;o.hk='over';F.stun[1-s]=1.05;fxs('board');pop('SWEATER!',o.x,18,o.z,'#ffc080');fMeter(F,s,8)}
    else{fxs2('tick')}}
   else if(act==='thr'){}
   else if(act==='stun'){if(g<=m.r){if(o.st==='fduck'||F.bk[1-s]>0&&Math.random()<.5){pop(o.st==='fduck'?'DUCKED IT':'BLOCK',o.x,16,o.z,'#7de3ff')}else{F.hp[1-s]-=m.d;F.act[1-s]=null;o.st='fhurt';o.t=0;o.hk='dizzy';F.stun[1-s]=1.05;F.bk[1-s]=0;fSpark(F,s,[1,1,1],1);pop('DIZZY',o.x,18,o.z,'#fff');fxs('boom');fMeter(F,s,10);if(F.hp[1-s]<=0)fightKO(F,P,s)}}}
   else if(act==='pull'){if(g<=m.r&&o.st!=='fduck'){const sg=s?1:-1;F.u[1-s]+=sg*Math.max(0,g-10.5);F.hp[1-s]-=m.d;F.act[1-s]=null;o.st='fhurt';o.t=0;o.hk='big';F.stun[1-s]=.7;F.bk[1-s]=0;pop('GET OVER HERE',o.x,18,o.z,'#ffc080');fxs('hit');fMeter(F,s,8);if(F.hp[1-s]<=0)fightKO(F,P,s)}}
   else if(g<=m.r)fLand(F,P,s,m,m.d,act);else{pop('WHIFF',p.x,17,p.z,'#a8a0c0');F.cd[s]+=.12}}
  if(act==='thr'){if(T>=.38&&F.hitd[s]===1){F.hitd[s]=2;const dm=8;F.hp[1-s]-=dm;fSpark(F,s,null,1);fxs('hit');fxs('boom');hitStop(.06);G.shake=.3;pop(pick(FWORD),o.x,17,o.z);fMeter(F,s,12);fMeter(F,1-s,6);if(F.hp[1-s]<=0)fightKO(F,P,s)}if(F.act[s]&&T>=.7)fin(.12);continue}
  if(F.act[s]&&T>=m.e){fin(act==='j1'||act==='j2'?.02:act==='j3'?.18:.28);if(act==='j1'||act==='j2')F.cmbT[s]=.32}}
 /* things in the air */
 for(let i=F.pj.length-1;i>=0;i--){const q=F.pj[i];q.u+=q.v*dt;const t=1-q.s,o=P[t];if((q.v>0?q.u>=F.u[t]-1:q.u<=F.u[t]+1)){F.pj.splice(i,1);if(o.st==='fduck'){pop('DUCKED IT',o.x,16,o.z,'#7de3ff');continue}fLand(F,P,q.s,{kb:3,big:1},FMV.toss.d,'toss');continue}if(Math.abs(q.u)>200)F.pj.splice(i,1)}
 fightPlace(F);
 if(F.end<=0&&!F.fin&&F.t>22)fightOver(F,P,F.hp[0]>F.hp[1]?0:F.hp[1]>F.hp[0]?1:-1)}
const KOCD={will:4.2,erin:2.6,louie:2.6,bottie:2,gasguy:2.8,corbin:2.2,marcus:2.4,mama:2.2};
function fightOver(F,P,s,fin){const G=GM;F.win=s;F.end=fin?1.6:2.1;F.act=[null,null];
 if(s<0){for(const p of P){p.st='sad';p.t=0}call('A DRAW','BOTH OF THEM SIT.','#a8a0c0');return}
 const w=P[s],l=P[1-s];w.st='celeb';w.t=0;if(l.st!=='down'){l.st='down';l.t=0;l.dur=9;l.fall=-1}w.juice=100;w.stats.fw=(w.stats.fw|0)+1;G.cheer=2.5;if(!fin)G.slow=.5;
 fxs('crowd');call(w.name+' WINS THE SCRAP',l.name+' SITS TWENTY SECONDS','#ffd94d');callB('scrapw',{n:w.name,m:l.name});if(w.ch.q)sayP(w,pick(w.ch.q))}
function endFight(){const G=GM,F=G.fight,P=[G.P[F.a],G.P[F.b]];const sit=(p,n)=>{p.box=n;p.st='box';p.t=0;p.vx=p.vz=0;p.spin=0;p.x=tdir(p.team)*-24;p.z=RZ+9};
 if(F.win<0){sit(P[0],10);sit(P[1],10)}else sit(P[1-F.win],20);P.forEach(p=>{if(p.box<=0){p.st='skate';p.t=0}});
 G.fight=null;G.phase='faceoff';G.pt=0;faceoffSpots()}
function fightCam(){const G=GM,F=G.fight,a=G.P[F.a],b=G.P[F.b],d=myDir(),mx=(a.x+b.x)/2,mz=a.z,sh=G.shake>0&&S.set.shake?rnd(-1,1)*G.shake*3:0,k=portrait?1.25:1,
  su=F.act&&(F.act[0]==='sup'||F.act[1]==='sup')||F.fin&&F.fin.done?.72:1;
 setCam([mx+sh,22*k*su,mz+d*52*k*su],[mx,10,mz],.6)}
/* sparks and thrown things */
function drawFightFx(){const F=GM.fight;if(!F||!F.sx)return;for(const q of F.sx){const k=1-q.t/.25;sprite(q.x,q.y,q.z,q.s*(1.3-k*.3),q.c,k,true)}
 for(const q of F.pj){const x=F.mx+F.da*q.u;sprite(x,q.y,F.mz,7,q.c||[1,.9,.4],.95,true);sprite(x,q.y,F.mz,3,[1,1,1],1,true)}
 const P=[GM.P[F.a],GM.P[F.b]];for(const p of P)if(p.st==='fhurt'&&p.hk==='dizzy')for(let i=0;i<3;i++){const a=time*6+i*2.1;sprite(p.x+Math.cos(a)*3.5,24+Math.sin(a*2)*.6,p.z+Math.sin(a)*3.5,2.6,[1,.9,.3],.9,true)}}
function drawFightHud(){const G=GM,F=G.fight,y=G.P[G.you],P=[G.P[F.a],G.P[F.b]],pa=project(P[0].x,0,P[0].z),pb=project(P[1].x,0,P[1].z),L=pa&&pb&&pa.x>pb.x?[1,0]:[0,1];
 const bw=Math.min(150,VW*.38),yy=portrait?52:34,mt=F.mt||[0,0];
 L.forEach((s,i)=>{const p=P[s],x=i?VW-8-bw:8,c=sideCol(p.ch.side),hp=Math.max(0,F.hp[s])/100;panel(x,yy,bw,34,'rgba(29,21,48,.9)',c);mugAt(p,i?x+bw-26:x+2,yy+2,24);
  fitText(p.name,i?x+bw-30:x+30,yy+3,1,bw-36,'#fff',i?'right':'left');const bx=i?x+4:x+30,bl=bw-34;
  r('#3a2a48',bx,yy+14,bl,7);r(hp>.3?'#58d078':'#e84a5f',i?bx+bl*(1-hp):bx,yy+14,bl*hp,7);
  const m=mt[s]/100,full=m>=1;r('#2a2238',bx,yy+24,bl,4);r(full?(Math.sin(time*14)>0?'#fff':'#ffd94d'):'#e88020',i?bx+bl*(1-m):bx,yy+24,bl*m,4)});
 if(F.t!==undefined&&!F.fin)ctext(String(Math.max(0,Math.ceil(22-F.t))),yy+4,3,F.t>17?'#e84a5f':'#fff');
 const me=y&&(y.i===F.a||y.i===F.b);
 if(F.fin&&!F.fin.done){if(me&&P[F.fin.s]===y)ctext(IN.touch?'FINISH IT! PRESS SUPER':KP('FINISH IT! PRESS I','FINISH IT! PRESS Y'),VH*.3,3,Math.sin(time*16)>0?'#e84a5f':'#ffd94d')}
 else if(me&&F.end<=0){const s=twoStick()&&PAD()?'RS: ▲ OVERHAND ▼ UPPERCUT · RT HOLD BLOCK · RT TAP DODGE · LT GRAB · Y SPECIAL':twoStick()?(IN.touch?'STICK: ▼ JAB ▲ BIG ONE ◀▶ DUCK · HOLD DEKE BLOCK · TURBO GRAB · SUPER SPECIAL':'ARROWS: ▼ JAB ▲ BIG ONE ◀▶ DUCK · HOLD L BLOCK · SHIFT GRAB · I SPECIAL'):IN.touch?'SHOOT JAB · PASS BIG ONE · HOLD DEKE BLOCK · TURBO GRAB · SUPER SPECIAL':'J JAB ×3 · K BIG ONE · HOLD L BLOCK · SHIFT GRAB · I SPECIAL';
  if(G.pt<1.2)ctext('GET READY',VH-(portrait?64:46),3,'#ffd94d');else fitText(s,VW/2,VH-(portrait?64:46),1,VW-16,'#ffd94d','center')}}
function mugAt(p,x,y,s){portraitAt(p.ch.id,x,y,s)}

/* ---- the Cup: three rounds, the last one under the Dome, lose once and you are out ---- */
const CUPR=['QUARTER-FINAL','SEMI-FINAL','THE FINAL'],CUPFEE=150,CUPPRIZE=2000;
function cupMenu(){openMenu({title:'THE NORTH COAST CUP',sub:'Three rounds of 3 on 3. Lose once and you are out.',rows:()=>{const c=S.cup,r=c?c.r:0,R=[];
  const fee=dayEv().cup?0:CUPFEE;if(!c)R.push({t:'ENTER THE CUP',r:fee?fee+' HC':'FREE TODAY',dis:S.hc<fee,why:'NOT ENOUGH HC',col:'#58d078',d:'Quarter-final at the Gas-N-Go Lot, semi in the Cage, the final under the Dome. Draft a new line every round.',on:()=>{S.hc-=fee;S.cup={r:0};sfx('buy');save();cupDraft()}});
  else R.push({t:'PLAY '+CUPR[r],r:TIERS[r+1].n,col:'#58d078',d:'Walk out of a Cup game and you are out of the Cup.',on:cupDraft});
  R.push({sep:1});CUPR.forEach((n,i)=>R.push({t:n,r:c&&i<r?'WON':i===r&&c?'NEXT':TIERS[i+1].n,rc:c&&i<r?'#58d078':'#8d84a8',col:c&&i===r?'#fff':'#a8a0c0',on:()=>{}}));
  R.push({sep:1},{t:'WIN IT ALL',r:CUPPRIZE+' HC',on:()=>{}},{t:'CUPS WON',r:String(S.life.cups||0),on:()=>{}});return R}})}
function cupDraft(){const r=S.cup?S.cup.r:0,me=myCh(),T=TIERS[r+1],cand=shuffle(pool(S.side,[me.id])).slice(0,8).map(c=>c.id);
 pickMenu({title:CUPR[r]+' · DRAFT',sub:'Two linemates for '+T.n+'.',list:cand,count:2,go:'DROP THE PUCK',attr:c=>tAttr(c,T.ovr*.5),on:ids=>{closeAll();S.cup.live=1;startGame({mode:'s3',tier:r+1,cup:r,mates:ids,bet:0,boost:-1})}})}
function cupResult(cfg,win,L){let hc=0;if(win){if(cfg.cup>=2){hc=CUPPRIZE;life('cups');S.cup=null;L.push(['NORTH COAST CUP CHAMPION','+'+CUPPRIZE,'#ffd94d']);sfx('rank')}
  else{S.cup={r:cfg.cup+1};hc=150*(cfg.cup+1);L.push([CUPR[cfg.cup]+' WON','+'+hc,'#58d078'])}}else{S.cup=null;L.push(['OUT OF THE CUP','','#e84a5f'])}return hc}

/* ---- 100 percent ---- */
function pctParts(){const items=STICKS.length+CELLYS.length;return[['TROPHIES',ACH.filter(a=>S.ach[a.id]).length,ACH.length,40],['THE LADDER',Math.min(6,S.ladder),6,15],['RANK',rankOf(S.rep),RANKS.length-1,15],
 ['STICKS AND CELLYS',Math.min(items,S.owned.length),items,20],['THE CUP',(S.life.cups||0)>0?1:0,1,10]]}
function pct(){let v=0;for(const p of pctParts())v+=p[1]/p[2]*p[3];return Math.floor(v+1e-6)}
