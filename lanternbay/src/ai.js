/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — the CPU opponent, five levels
   ===================================================================== */
'use strict';
/* ---------- the CPU ---------- */
const AIP=[null,{block:.2,read:.5,gi:0,step:0,brk:.1,punish:.15,think:.7,aggr:.38,sup:.3},{block:.4,read:.6,gi:0,step:.05,brk:.25,punish:.3,think:.5,aggr:.5,sup:.6},
 {block:.58,read:.72,gi:.03,step:.1,brk:.4,punish:.5,think:.36,aggr:.6,sup:1},{block:.76,read:.85,gi:.07,step:.14,brk:.55,punish:.75,think:.26,aggr:.7,sup:1.6},{block:.9,read:.95,gi:.12,step:.18,brk:.7,punish:.95,think:.18,aggr:.8,sup:2.4}];
/* the whole ladder was too good: every level now blocks, punishes, breaks throws and supers about 35% less often, and thinks about half again slower */
for(const P of AIP)if(P){for(const k of['block','gi','step','brk','punish','sup'])P[k]*=.65;P.aggr*=.86;P.think/=.65}
function aiThink(f,o,dt){const A=f.ai,P=AIP[f.ctl.lvl||3],I=NOIN(),S=FT.stage;
 const dx=o.x-f.x,dz=o.z-f.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,px=-uz,pz=ux,reach=reachOf(f,f.ch.MV.x1);
 A.t=(A.t||0)-dt;const go=(x,z)=>{I.wx=x;I.wz=z};
 if(f.st==='thrown'){if(A.brkId!==o.mvId){A.brkId=o.mvId;A.brk=Math.random()<P.brk}if(A.brk)I.th=true;return I}
 if(f.st==='atk'){if(f.mv.nx&&A.string>0&&f.t>f.su+f.ac){I[f.mv.btn||BTN_OF[f.mv.t]]=true;A.string--}return I}
 if(f.st==='down'){if(Math.random()<.5)go(px*(A.sd||1),pz*(A.sd||1));return I}
 if(f.st!=='idle')return I;
 /* something is coming */
 let threat=o.st==='atk'&&o.t<o.su+o.ac&&d<reachOf(o,o.mv)+12,tm=threat?o.mv:null,tid=o.mvId;
 for(const h of FT.haz){if(h.own===f.ix||!h.m)continue;if(h.delay>0){if(Math.hypot(h.x-f.x,h.z-f.z)<h.r+10&&f.ctl.lvl>=2&&h.delay<.5){const ax=f.x-h.x,az=f.z-h.z,l=Math.hypot(ax,az)||1;go(l<2?px:ax/l,l<2?pz:az/l);if(Math.hypot(f.x+I.wx*20,f.z+I.wz*20)>(S.r||Math.min(S.hx,S.hz))-8)go(px,pz);return I}}
  else if(h.sh==='b'||Math.hypot(h.x-f.x,h.z-f.z)<50){threat=true;tm=h.m;tid='h'+h.kind+h.own}}
 if(threat){if(A.seen!==tid){A.seen=tid;A.gi=0;const r=Math.random();A.sd=Math.random()<.5?1:-1;
   A.resp=tm.lv==='T'?(r<P.block*.4?'cg':'none'):r<P.block?(Math.random()<P.read?(tm.lv==='L'?'cg':'g'):(Math.random()<.5?'g':'cg')):r<P.block+P.gi?'gi':r<P.block+P.gi+P.step&&tm.t==='v'?'step':'none'}
  if(A.resp==='g')I.g=true;else if(A.resp==='cg'){I.g=true;I.dn=true}else if(A.resp==='gi'){if(o.st==='atk'&&o.t>o.su-.09&&!A.gi){A.gi=1;I.gp=true;go(ux,uz)}}else if(A.resp==='step')go(px*A.sd,pz*A.sd);
  if(A.resp!=='none')return I}
 /* they are stuck: hit them */
 const stuck=o.st==='stag'||o.st==='hit'||(o.st==='atk'&&o.t>o.su+o.ac)||o.st==='sp'||o.st==='gi';
 const press=(k)=>{if(k[0]==='c'&&k.length===2&&k[1]<='3'){I.cmb=k;return}if(k==='tnt'){I.g=true;I.y=true;return}const b=k[k.length-1]==='1'?k[0]:k[1],dir=k.length===2&&k[1]!=='1'?k[0]:'';if(k==='thr'){I.th=true;return}I[b]=true;if(dir==='f')go(ux,uz);else if(dir==='b')go(-ux,-uz);else if(dir==='d')I.dn=true;A.string=Math.random()<P.aggr?2:Math.random()<.5?1:0};
 if(vuln(o)&&stuck&&d<reach+4&&Math.random()<P.punish*dt*18){press(o.st==='stag'&&o.stun>.5?(Math.random()<.5?'by':'dy'):pick(['fx','y1','x1','dy','fb']));return I}
 if(f.meter>=100&&d<90&&vuln(o)&&Math.random()<P.sup*dt*(stuck?4:1)){I.su=true;return I}
 /* near an open edge with my back to it: get off it */
 const eD=S.r?S.r-Math.hypot(f.x,f.z):Math.min(S.edge[2]?99:S.hx+f.x,S.edge[3]?99:S.hx-f.x,S.edge[0]?99:S.hz+f.z,S.edge[1]?99:S.hz-f.z);
 if(A.t<=0){A.t=P.think*(.6+Math.random()*.8);const r=Math.random(),sp=f.ch.sp;A.sd=Math.random()<.5?1:-1;
  const ranged=i=>f.cd[i]<=0&&(['shot','shot3','low'].includes(sp[i].k)||(sp[i].k==='pull'&&d<60)||(sp[i].k==='rush'&&d<70)||(sp[i].k==='blink'&&d<90));
  const close=i=>f.cd[i]<=0&&(['burst','cloud'].includes(sp[i].k)&&d<26);
  if(eD<14&&f.ctl.lvl>=2)A.plan='center';
  else if(d>reach+26)A.plan=r<.22&&ranged(0)?'s1':r<.44&&ranged(1)?'s2':r<.9?'approach':'strafe';
  else if(d>reach+1)A.plan=r<.12&&ranged(0)?'s1':r<.22&&ranged(1)?'s2':r<.22+P.aggr*.45?pick(['fy','fx','fx','fb','c1','c3']):r<.8?'approach':'strafe';
  /* a long weapon is weak up close (the shaft): step back out to the tip, or kick and throw instead of swinging */
  else if(f.ch.W===WCLS.long&&d<reach*.5&&f.ctl.lvl>=2&&r<.75){A.plan=r<.3?'back':r<.3+P.aggr*.4?pick(['b1','b2','fb','db','thr','fb']):'guard'}
  else{const og=o.guard?1:0;A.plan=r<.08&&close(0)?'s1':r<.14&&close(1)?'s2':r<.14+P.aggr*.7?(Math.random()<.14+og*.3?'thr':og&&Math.random()<.4?pick(['dx','db','by']):pick(['x1','x1','y1','b1','b1','db','dx','fb','dy','bx','fy','bb','c1','c2','c3'])):r<.8?'guard':r<.9?'strafe':'back'}
  A.fresh=true}
 const p=A.plan;
 if(p==='approach'){go(ux,uz);if(f.run&&d<reach+20&&Math.random()<.5)I.x=true}
 else if(p==='strafe'&&d>70&&A.fresh&&Math.random()<.06*P.aggr){press('tnt')}
 if(p==='approach'){}else if(p==='strafe')go(px*A.sd+ux*.2,pz*A.sd+uz*.2);else if(p==='back')go(-ux,-uz);else if(p==='guard')I.g=true;
 else if(p==='center'){const l=Math.hypot(f.x,f.z)||1;go(-f.x/l+px*A.sd*.4,-f.z/l+pz*A.sd*.4);if(A.fresh&&d<reach&&Math.random()<.5)press(pick(['fb','bx','thr']))}
 else if(p==='s1'||p==='s2'){if(A.fresh)I[p]=true}
 else if(p&&A.fresh)press(p);
 A.fresh=false;return I}
