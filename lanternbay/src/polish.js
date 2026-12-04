/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — polish for the newer modes (all ours)
   Time Attack splits against your best, Survival's run summary, the
   Pay-Per-Limb desk calling the limbs and the limbs-taken tally, limbs
   flying again in the KO replay, and Game Night / Cleaver Belt records.
   ===================================================================== */
'use strict';
/* ---------- TIME ATTACK: splits ---------- */
const modeEndP=modeEnd;modeEnd=function(w){const T=G.ta;if(G.mode==='ta'&&T&&w===0){T.cum=T.cum||[];T.cum.push(T.t);T.vs=CHX[G.arc.list[G.arc.i]].n}
 modeEndP(w);if(G.mode==='ta'&&T&&T.done&&T.best){SET.taSplit=SET.taSplit||{};SET.taSplit[G.p[0].ch.id]=T.cum.slice();saveSet()}
 if(G.mode==='surv'&&G.sv&&w===0){G.sv.beat=G.sv.beat||[];G.sv.beat.push(FT.f[1].ch.id)}};
const taStartP=taStart;taStart=function(){const B=SET.taSplit&&G.p[0].ch&&SET.taSplit[G.p[0].ch.id];taStartP();G.ta.cum=[];G.ta.prevSplit=B?B.slice():null};
const dts=d=>(d<0?'-':'+')+Math.abs(d).toFixed(2);
/* ---------- the result screens get their extra panels ---------- */
const drawResultP=drawResult;drawResult=function(){drawResultP();const cx=VW/2;
 if(G.mode==='ta'&&G.ta&&G.ta.cum&&G.ta.cum.length){const T=G.ta,B=T.prevSplit,n=T.cum.length,w=200,x=VW-w-10,y=64,h=14+n*11;r('rgba(8,4,16,.78)',x,y,w,h);text('SPLITS',x+6,y+3,1,'#a8a0c0');if(B)rtext('VS BEST',x+w-6,y+3,1,'#a8a0c0');
  for(let i=0;i<n;i++){const yy=y+14+i*11,sp=T.cum[i]-(i?T.cum[i-1]:0);text((i+1)+'  '+CHX[G.arc.list[i]].n,x+6,yy,1,'#e8e4f5');rtext(fmtT(sp),x+w-(B?48:6),yy,1,'#a8f0ff');if(B&&B[i]!==undefined){const d=T.cum[i]-B[i];rtext(dts(d),x+w-6,yy,1,d<=0?'#60e080':'#ff7a6b')}}}
 if(G.mode==='surv'&&G.sv&&G.sv.lost&&G.sv.beat&&G.sv.beat.length){const L=G.sv.beat.slice(-16),s=24,g=3,cols=Math.min(4,L.length),rows=Math.ceil(L.length/4),x0=12,y=78;r('rgba(8,4,16,.78)',x0-6,y-14,cols*(s+g)+9,rows*(s+g)+17);text('BEATEN',x0,y-11,1,'#a8a0c0');
  L.forEach((id,i)=>{const x=x0+(i%4)*(s+g),yy=y+((i/4)|0)*(s+g);r('#0c0814',x-1,yy-1,s+2,s+2);if(PORT[id])hx.drawImage(PORT[id],x,yy,s,s)})}};
/* ---------- PAY-PER-LIMB: the desk, and the tally ---------- */
const DESK=[['KYRON','THAT IS GOING IN THE CLIP.'],['KYRON','WE ARE NOT EDITING THAT OUT.'],['KYRON','SOMEBODY GET THAT. NOBODY GET THAT.'],['KYRON','HOUR TWO. STILL ATTACHED? NO.'],
 ['BOBBY RATCHET','THAT IS A LINE ITEM.'],['BOBBY RATCHET','ARM. NOT COVERED.'],['BOBBY RATCHET','THAT COMES OUT OF THE DEPOSIT.'],['BOBBY RATCHET','I AM READING THE BILL OUT LOUD. IT IS LONG.']];
const severP=sever;sever=function(v,att,ko){const n=v.lost;severP(v,att,ko);if(v.lost===n)return;
 const P=G.mode==='party'&&G.pty;if(P&&P.skin===SKIN_PPL){P.limbs=P.limbs||[0,0];const by=1-v.ix;P.limbs[by]++}
 if(FT.stage.id==='chop'&&(!FT.comm||FT.clk-FT.comm.t>1.6)){let d;do{d=pick(DESK)}while(FT.comm&&d[1]===FT.comm.d[1]);FT.comm={d,t:FT.clk}}};
const drawFightHudP=drawFightHud;drawFightHud=function(){drawFightHudP();const C=FT.comm;if(!C||FT.phase==='replay'||FT.cine)return;const e=FT.clk-C.t;if(e>2.4||e<0)return;
 const a=Math.min(1,e*6,(2.4-e)*3),w=Math.min(VW-40,tw(C.d[0]+': '+C.d[1],1)+24),x=VW/2-w/2,y=VH-80;hx.globalAlpha=a;r('rgba(10,4,8,.85)',x,y,w,15);r('#c83020',x,y,3,15);
 text(C.d[0]+': ',x+10,y+3,1,'#ff7a5a');text(C.d[1],x+10+tw(C.d[0]+': ',1),y+3,1,'#ffffff');hx.globalAlpha=1};
const partyStartP=partyStart;partyStart=function(){partyStartP();G.pty.limbs=[0,0];G.pty.counted=0};
const drawPartyP=drawParty;drawParty=function(){drawPartyP();const P=G.pty;if(G.scr!=='pscore'||G.t<1||!P||P.skin!==SKIN_PPL||!P.limbs)return;const cx=VW/2;
 r('rgba(8,4,16,.82)',cx-90,222,180,16);ctext('LIMBS TAKEN   '+P.limbs[0]+'  -  '+P.limbs[1],225,1,'#ff7a6b')};
/* ---------- records: who won a whole Game Night or the belt ---------- */
const partyEndP=partyEnd;partyEnd=function(w){partyEndP(w);const P=G.pty;if(P&&P.done&&!P.counted&&P.skin&&P.lastWin===0){P.counted=1;const k=P.skin.m==='night'?'gnWins':'pplBelts';SET[k]=(SET[k]||0)+1;saveSet()}};
/* ---------- the KO replay: limbs fly again ---------- */
const rpRecordP=rpRecord;rpRecord=function(){rpRecordP();const R0=FT.rec;if(FT.limbs&&R0&&R0.length)R0[R0.length-1].lim=FT.lim.map(l=>[l.x,l.y,l.z,l.rx,l.ry])};
const limbDrawP=limbDraw;limbDraw=function(){if(FT.phase!=='replay'||!FT.lim){limbDrawP();return}const F=rpFrame(),S=F&&F.lim;if(!S)return;const keep=FT.lim;
 FT.lim=keep.slice(0,S.length).map((l,i)=>Object.assign({},l,{x:S[i][0],y:S[i][1],z:S[i][2],rx:S[i][3],ry:S[i][4]}));limbDrawP();FT.lim=keep};
