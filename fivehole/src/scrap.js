/* =====================================================================
   FIVE HOLE — gloves off, the Cup, and how much of it you have done
   ===================================================================== */
const FST={fidle:1,fjab:1,fhay:1,fduck:1,fhurt:1};
/* ---- the scrap: flatten the same skater twice and they come looking for you ---- */
function beefUp(p,t){const G=GM;if(G.so||G.cfg.mode==='hub'||G.cfg.mode==='fs'||(G.fights|0)>=2||G.fq||G.net==='guest')return;const B=G.beef||(G.beef={}),k=p.i+'>'+t.i;B[k]=(B[k]||0)+1;
 if(B[k]>=2){B[k]=0;if((G.fights|0)>=(G.ruckus?2:1)||Math.random()<(dayEv().scrap?.05:.35))return;G.fq={a:t.i,b:p.i,t:G.t+(t.dur||1)+.15}}}
function startFight(){const G=GM,q=G.fq;G.fq=null;if(G.dr)return;const a=G.P[q.a],b=G.P[q.b];if(!a||!b||a.box>0||b.box>0||G.phase!=='live')return;
 G.fights=(G.fights|0)+1;G.phase='fight';G.pt=0;const pk=G.puck;pk.own=null;pk.gown=null;pk.vx=pk.vz=0;pk.hot=false;pk.sup=false;pk.to=null;
 const mx=clamp((a.x+b.x)/2,-RX+46,RX-46),mz=clamp((a.z+b.z)/2,-RZ+24,RZ-24),da=tdir(a.team);
 for(const p of G.P){p.vx=p.vz=0;p.chg=0;if(p.box>0||p===a||p===b)continue;p.st='skate';p.t=0;const dx=p.x-mx,dz=p.z-mz,l=hyp(dx,dz)||1;if(l<26){p.x=mx+dx/l*26;p.z=mz+dz/l*26;rinkClamp(p,5)}p.yaw=Math.atan2(mx-p.x,mz-p.z)}
 a.x=mx-da*5;b.x=mx+da*5;a.z=b.z=mz;a.yaw=da*1.5708;b.yaw=-da*1.5708;a.st=b.st='fidle';a.t=b.t=0;pk.x=mx;pk.z=mz+16;pk.y=0;
 G.fight={a:a.i,b:b.i,hp:[4,4],act:[null,null],at:[0,0],hitd:[0,0],cd:[.5,.5],ai:[rnd(.2,.6),rnd(.2,.6)],seen:[0,0],n:[0,0],t:0,end:0,win:-2};
 fxs('whistle');fxs('crowd');G.cheer=2;call('GLOVES OFF!',a.name+' VS '+b.name,'#e84a5f',1);callB('scrap',{n:a.name,m:b.name})}
function fightAI(F,s,p,o){const I=p.in,oa=F.act[1-s],sk=clamp((p.team===0&&!GM.cfg.vs?.7:GM.ai)*(p.attr.chk/68),.25,1.15);
 if(F.act[s]||F.cd[s]>0)return;
 if(oa&&F.seen[s]!==F.n[1-s]){F.seen[s]=F.n[1-s];const r=Math.random();if(oa==='hay'){if(r<sk*.5){I.bDown=true;return}if(r<sk*.8){F.ai[s]=.28;F.plan=F.plan||[];F.plan[s]='duck';return}}else if(oa==='jab'&&r<sk*.22){I.sp=true;return}}
 F.ai[s]-=DT;if(F.ai[s]>0)return;const pl=F.plan&&F.plan[s];if(pl){F.plan[s]=null;if(pl==='duck'){I.sp=true;F.ai[s]=.3;return}}
 F.ai[s]=rnd(.4,1)/(.55+sk*.6);const r=Math.random();if(r<.6)I.bDown=true;else if(r<.84)I.a=true;else I.sp=true}
function fightLand(F,P,s,d){const G=GM,p=P[s],o=P[1-s];
 if(F.act[1-s]==='duck'&&F.at[1-s]<.42){fxs('tick');F.cd[s]+=.3;call('DUCKED IT','','#7de3ff');return}
 F.hp[1-s]-=d;o.st='fhurt';o.t=0;F.act[1-s]=null;F.cd[1-s]=.34;fxs('hit');if(d>1)fxs('boom');G.shake=Math.max(G.shake,.22*d);G.cheer=1;
 if(o.ch.hurt&&Math.random()<.4)sayP(o,pick(o.ch.hurt));
 if(F.hp[1-s]<=0)fightOver(F,P,s)}
function fightOver(F,P,s){const G=GM;F.win=s;F.end=2.1;F.act=[null,null];
 if(s<0){for(const p of P){p.st='sad';p.t=0}call('A DRAW','BOTH OF THEM SIT.','#a8a0c0');return}
 const w=P[s],l=P[1-s];w.st='celeb';w.t=0;l.st='down';l.t=0;l.dur=9;w.juice=100;w.stats.fw=(w.stats.fw|0)+1;G.cheer=2.5;G.slow=.5;
 fxs('crowd');call(w.name+' WINS THE SCRAP',l.name+' SITS TWENTY SECONDS','#ffd94d');callB('scrapw',{n:w.name,m:l.name});if(w.ch.q)sayP(w,pick(w.ch.q))}
function stepFight(dt){const G=GM,F=G.fight;if(!F){G.phase='live';return}F.t+=dt;const P=[G.P[F.a],G.P[F.b]];
 for(const p of G.P){p.t+=dt;if(p.sayT>0)p.sayT-=dt}
 if(F.end>0){F.end-=dt;if(F.end<=0)endFight();return}
 const go=G.pt>1.2;
 for(let s=0;s<2;s++){const p=P[s],I=p.in;F.cd[s]-=dt;
  if(p.human==='local')localInput(p);else if(p.human==='net')netInput(p);else if(go)fightAI(F,s,p,P[1-s]);
  if(!F.act[s]){if(p.st!=='fidle'&&p.t>.3){p.st='fidle';p.t=0}
   {const w=I.bDown?'jab':I.a?'hay':I.sp?'duck':null;F.buf=F.buf||[null,null];F.bt=F.bt||[0,0];if(w&&go){F.buf[s]=w;F.bt[s]=.32}else if((F.bt[s]-=dt)<=0)F.buf[s]=null}
   if(go&&F.cd[s]<=0&&p.st==='fidle'){const k=F.buf[s];if(k){F.buf[s]=null;F.act[s]=k;F.at[s]=0;F.hitd[s]=0;F.n[s]++;p.st=k==='jab'?'fjab':k==='hay'?'fhay':'fduck';p.t=0;if(k!=='duck')fxs2('stop')}}}
  I.a=I.sp=I.sup=I.bDown=I.bUp=false}
 for(let s=0;s<2&&F.end<=0;s++){const act=F.act[s];if(!act)continue;F.at[s]+=dt;const T=F.at[s],fin=(cd)=>{F.act[s]=null;F.cd[s]=cd;P[s].st='fidle';P[s].t=0};
  if(act==='jab'){if(!F.hitd[s]&&T>=.15){F.hitd[s]=1;fightLand(F,P,s,1)}if(F.act[s]&&T>=.34)fin(.14)}
  else if(act==='hay'){if(!F.hitd[s]&&T>=.52){F.hitd[s]=1;fightLand(F,P,s,2)}if(F.act[s]&&T>=.82)fin(.3)}
  else if(T>=.5)fin(.26)}
 if(F.end<=0&&F.t>15)fightOver(F,P,F.hp[0]>F.hp[1]?0:F.hp[1]>F.hp[0]?1:-1)}
function endFight(){const G=GM,F=G.fight,P=[G.P[F.a],G.P[F.b]];const sit=(p,n)=>{p.box=n;p.st='box';p.t=0;p.vx=p.vz=0;p.x=tdir(p.team)*-24;p.z=RZ+9};
 if(F.win<0){sit(P[0],10);sit(P[1],10)}else sit(P[1-F.win],20);P.forEach(p=>{if(p.box<=0){p.st='skate';p.t=0}});
 G.fight=null;G.phase='faceoff';G.pt=0;faceoffSpots()}
function fightCam(){const G=GM,F=G.fight,a=G.P[F.a],b=G.P[F.b],d=myDir(),mx=(a.x+b.x)/2,mz=a.z,sh=G.shake>0&&S.set.shake?rnd(-1,1)*G.shake*3:0,k=portrait?1.25:1;
 setCam([mx+sh,22*k,mz+d*52*k],[mx,10,mz],.6)}
function drawFightHud(){const G=GM,F=G.fight,y=G.P[G.you],P=[G.P[F.a],G.P[F.b]],pa=project(P[0].x,0,P[0].z),pb=project(P[1].x,0,P[1].z),L=pa&&pb&&pa.x>pb.x?[1,0]:[0,1];
 const bw=Math.min(120,VW*.36),yy=portrait?52:34;
 L.forEach((s,i)=>{const p=P[s],x=i?VW-8-bw:8,c=sideCol(p.ch.side);panel(x,yy,bw,26,'rgba(29,21,48,.9)',c);mugAt(p,i?x+bw-24:x+2,yy+2,22);
  fitText(p.name,i?x+bw-28:x+28,yy+3,1,bw-34,'#fff',i?'right':'left');for(let h=0;h<4;h++){const px=i?x+bw-38-h*13:x+28+h*13;r(h<F.hp[s]?'#e84a5f':'#3a2a48',px,yy+14,10,7)}});
 if(y&&(y.i===F.a||y.i===F.b)&&F.end<=0){const s=IN.touch?'SHOOT: JAB   PASS: BIG ONE   DEKE: DUCK':'J: JAB   K: BIG ONE   L: DUCK';ctext(G.pt<1.2?'GET READY':s,VH-(portrait?64:46),G.pt<1.2?3:1,'#ffd94d')}}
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
