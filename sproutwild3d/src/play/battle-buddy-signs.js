/* What you can see of a buddy that is about to grow. Used by the lead (battle-buddy.js) and by the friends at home (home-crew.js).
   growing(b) -> 0 no, 1 level 14 (a few motes at night), 2 level 15 (a soft glow, looks at its own feet), 3 ready to grow now.
   The four Guardians are one of a kind: they never grow, so they never show any of this. */
import {THREE} from '../core/kit.js';import {TYPES,EVO,GUARDIANS,sp} from '../core/data.js';import {GROW_AT} from '../core/species-grown.js';
const ONE=new Set(GUARDIANS.map(g=>g.sp)),TAU=Math.PI*2,HALO=TYPES.map(t=>[.1,.17].map(k=>'#'+new THREE.Color(t.c).lerp(new THREE.Color('#ffd27a'),.35).multiplyScalar(k).getHexString()));
export const growing=b=>!b||!EVO[b.sp]||ONE.has(b.sp)?0:b.lv>=GROW_AT?3:b.lv===GROW_AT-1?2:b.lv===GROW_AT-2?1:0;
/* s: a small object the owner keeps, call it just before model.update. Returns true while it looks down at its own feet (s.look is where). quiet: motes only */
export function signs(G,s,b,m,pos,yaw,dt,quiet){const k=growing(b);if(!k||!(dt>0)||!m||!m.root.visible)return false;const h=m.height||1,r=m.radius||.45,T=TYPES[(sp(b.sp)||{t:[5]}).t[0]]||TYPES[5],night=G.sky&&G.sky.isNight,q=G.creatures.motes;
 s.t=(s.t||0)-dt;if(s.t<=0&&(k>1||night)&&q&&q.emit){s.t=(k===1?.26:k===2?.24:.13)*(.7+Math.random()*.6);const a=Math.random()*TAU,d=r*(.75+Math.random()*.6);
  q.emit(pos.x+Math.sin(a)*d,pos.y+h*(.08+Math.random()*.45),pos.z+Math.cos(a)*d,-Math.sin(a)*.04,(.28+Math.random()*.25)*h,-Math.cos(a)*.04,1.3+Math.random()*.8,(.075+.012*k)*h,.015*h,.05*h,Math.random()<.6?2:1,Math.random()<.55?T.l:'#ffe9a0',1)}
 /* a soft light round it: one big faint puff after another, in the same pool as the motes */
 s.a=(s.a||0)-dt;if(k>1&&s.a<=0&&q&&q.emit){s.a=.5;const z=(k===2?.62:.85)*h;q.emit(pos.x,pos.y+h*.45,pos.z,0,.05,0,1.5,z*.8,z*1.15,0,0,HALO[TYPES.indexOf(T)][k-2],1)}
 if(k<2||quiet)return false;
 /* flash() fades by itself at 5.5 a second and is squared in the shader, so this holds it at a steady soft breath */
 s.g=(s.g||0)+dt;const w=((k===2?.07:.13)+(k===2?.05:.1)*Math.sin(s.g*(k===2?1.7:2.4)))*(night?1.25:1);m.flash(T.l,Math.sqrt(Math.max(.004,w)/.85)+dt*5.5);
 s.f=(s.f===undefined?3:s.f)-dt;if(s.f<=0){s.f=6.5+Math.random()*4;s.d=1.7}
 if(s.d>0){s.d-=dt;if(!s.look)s.look=pos.clone();s.look.set(pos.x+Math.sin(yaw)*h*.55,pos.y,pos.z+Math.cos(yaw)*h*.55);return true}return false}
