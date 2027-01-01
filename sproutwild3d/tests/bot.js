/* scripted player. skill: dodge chance, react (s before the hit), sidestep walking, thr = seconds between throws, cmd = seconds between commands, wait = only throw when foe is soft,
   tag = seconds between two looks at the faces (0 or none: never tags). It calls whoever hits this foe hardest, and at once when the lead is down */
window.BOT=function(o){window.nmode=0;const G=window.G,P=G.player,B=G.battle;let gT=o.tag||0,tT=0,cT=0,dec=new Set(),t=0,used=0;const I=G.input;I.sim=I.sim||{};
 const go=(wx,wz)=>{const c=Math.cos(P.camYaw),s=Math.sin(P.camYaw);I.sim.x=wx*c-wz*s;I.sim.y=-wx*s-wz*c};
 return{stats:{dodges:0,hits:0,throws:0,tags:0},step(dt){t+=dt;const m=B.main||B.guardian||o.w,S=this.stats;I.sim.dodge=false;let dx=0,dz=0;
  /* keep a middle distance */
  if(m&&m.pos){const x=m.pos.x-P.pos.x,z=m.pos.z-P.pos.z,d=Math.hypot(x,z)||1,w=o.range||7;const f=d>w+1.5?1:d<w-1.5?-1:0;dx=x/d*f*.7+z/d*.45*(Math.sin(t*.4)>0?1:-1);dz=z/d*f*.7-x/d*.45*(Math.sin(t*.4)>0?1:-1);
   if(B.guardian){const g=B.guardian.arena,q=Math.hypot(P.pos.x-g.x,P.pos.z-g.z);if(q>g.r-3){dx=(g.x-P.pos.x)/q;dz=(g.z-P.pos.z)/q}}}
  if(o.still&&(Math.sin(t*.9+1)*.5+.5)<o.still){dx=dz=0}let worst=null;for(const s of B.threats){if(s.done||s.side!=='them'||s.safe)continue;if(!B.inside(s,P.pos.x,P.pos.z,.5))continue;if(!worst||s.t<worst.t)worst=s}
  if(worst){let x,z;const s=worst;if(s.kind==='line'){const sn=Math.sin(s.yaw),cs=Math.cos(s.yaw),l=(P.pos.x-s.x)*cs-(P.pos.z-s.z)*sn,q=l>=0?1:-1;x=cs*q;z=-sn*q}else{x=P.pos.x-s.x;z=P.pos.z-s.z;const d=Math.hypot(x,z)||1;x/=d;z/=d;if(s.r0&&d<(s.r+s.r0)/2){x=-x;z=-z}}
   if(s.dec===undefined)s.dec=Math.random()<o.dodge;if(s.dec){if(s.hold||s.T-s.t>o.react){dx=x;dz=z;I.sim.run=false}if(s.hold&&s.low?true:s.t<.2&&!s.hold){I.sim.dodge=true;dx=x;dz=z;S.dodges++}}}
  go(dx,dz);
  cT-=dt;tT-=dt;if(cT<=0&&B.active&&o.cmd<50){const L=B.slots();let b=-1,bp=-1;for(let i=0;i<L.length;i++)if(!L[i].cd&&L[i].p>bp){b=i;bp=L[i].p}const soft=m&&!B.guardian&&m.hp<m.maxHp*.5;if((b>=0||B.free)&&!(o.careful&&soft)){if(B.useMove(Math.max(0,b),Math.random()<.25))cT=o.cmd;}}
  if(o.tag&&(gT-=dt)<=0&&B.active&&!P.frozen){const L=G.party.list,dn=!G.party.lead||G.party.lead.hp<=0;let b=-1,bv=-1;for(let i=0;i<L.length;i++)if(L[i]!==G.party.lead&&L[i].hp>0&&!(B.tagRest(i)>0)){let v=1;if(m&&m.types)for(const id of G.party.moves(L[i]))v=Math.max(v,G.DATA.MOVES[id].p*G.DATA.effect(G.DATA.MOVES[id].t,m.types));if(v>bv){bv=v;b=i}}
   /* a person tags when it does something: not into a shield, unless the lead is nearly out */if(b>=0&&(dn||m&&!B.shielded(m)&&!(B.guardian&&B.guardian.phase===3)||G.party.lead.hp<G.party.stats(G.party.lead).hp*.25)&&B.tag(b))S.tags++;gT=o.tag*(.8+Math.random()*.4)}
  if(tT<=0&&m&&(!o.wait||m.hp<m.maxHp*.5||B.guardian&&m.phase!==2)&&!(B.guardian&&m.phase===2&&!B.foes.some(f=>f.drone)&&Math.random()<.7)){let q=m;if(B.guardian){const d=B.foes.find(f=>f.minion);if(d)q=d}const s=G.sprouts.throwAt(q);if(s){S.throws++}tT=o.thr*(.8+Math.random()*.4)}
 }}};
window.GOOD={dodge:.85,react:.2,thr:.7,cmd:.8,careful:true,range:7};window.FAIR={dodge:.6,react:.3,thr:1,cmd:1.5,careful:true,range:7};window.POOR={dodge:.22,react:.45,thr:1.9,cmd:2.6,careful:false,range:5};
window.runFight=(...a)=>{/* let go of the stick afterwards */try{return fight1(...a)}finally{G.input.sim=null}};
window.fight1=(o,fin,max=200)=>{const b=window.BOT(o);let t=0;const p0=G.player.hp;while(t<max){if(G.mode!=='play'){window.nmode++;G.setMode('play')}b.step(1/30);G.step(1/30);t+=1/30;const r=fin();if(r)return Object.assign({r,t:+t.toFixed(1)},b.stats)}return Object.assign({r:'TIME',t:max},b.stats)};

window.POOR0=Object.assign({},POOR);window.FAIR0=Object.assign({},FAIR);window.IDLE=Object.assign({},POOR,{still:.6});window.POOR=Object.assign({},POOR,{still:.35});window.FAIR=Object.assign({},FAIR,{still:.2});