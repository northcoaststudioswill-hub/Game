/* What the two men at the gate do all day, and what the three of them remember. Ours, all of it, except Ben Gvir's own two lines.
   Ben Gvir shouts at the gate through a megaphone: three times, louder each time, then he waits for an answer. You can watch it from far off.
   MEMORIES: King Bibi, Ben Gvir and the King's Servant remember the big day, vaguely and fondly, each as its hero. Then nobody says anything, and a sprout walks past.
   No victims, no place, no person and no event is ever named, and nothing of it is ever shown. */
import {TABLE} from './life-days.js';
/* the seconds of his three shouts: the pose 'shout' in chars-poses.js has the same ones */
export const BEATS=[.2,1.5,2.8];
export const SHOUTS=['WE ARE IN CHARGE HERE.',"WE'RE THE LANDLORDS HERE. REMEMBER THAT.",'WALL! THAT WAS AN ORDER!'];
export const MEMORIES={
 gate:[['GUARD','Remember the big day? With all the noise?',{face:'happy',wait:.3}],['GVIR','I MADE THE NOISE!',{wait:.5}],['GUARD','You held my sandwich.',{wait:.7}],['GVIR','...IT WAS A LOUD SANDWICH.',{face:'sad'}]],
 front:[['BIBI','In the old days I led from the front.',{face:'happy',wait:.2}],['GVIR','I WAS THE FRONT!',{wait:.4}],['GUARD','It was a balcony. A beautiful balcony.',{face:'happy',wait:.4}],['BIBI','...There were snacks.']],
 saying:[['BIBI','We had a saying, back then. What was the saying?',{wait:.4}],['GVIR','NO COMMENT!',{wait:.5}],['BIBI','No. That was the lawyer.',{wait:.5}],['GUARD','I liked the lawyer. He cried so nicely.',{face:'happy'}]],
 supper:[['BIBI','They had my picture on every wall. "Wanted."',{face:'happy',wait:.4}],['GVIR','MINE WAS BIGGER!',{wait:.4}],['GUARD','I signed mine.',{face:'happy',wait:.6}],['BIBI','It is nice to be wanted.',{face:'joy'}]]};
/* the only one who says anything after that one */
const AFTER_SUPPER=['BAKER',"I'm counting the knives tonight."];
export function createGuards(G,T,L,{run,set,at,on,near,d2,safe}){const N=T.npcs,P=()=>G.player,wait={shout:20,mem:6};let walkers=[],turned=[],n0=0;
 const snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},head=n=>({x:n.pos.x,y:n.pos.y+(n._m?n._m.height:1.8)+.25,z:n.pos.z});
 function*shout(n){const o=G.world.dome&&G.world.dome.gates[0];if(o)n.face=Math.atan2(o.x-n.pos.x,o.z-n.pos.z);const far=()=>d2(P().pos,n.pos),t=SHOUTS[n0++%SHOUTS.length];yield .7;set(n,'shout','megaphone');let was=0;
  for(let i=0;i<3;i++){yield BEATS[i]-was;was=BEATS[i];if(far()<6)break;snd('mumble',{pos:n.pos,vol:.7+.4*i,rate:1.35-.12*i});if(G.fx.number)G.fx.number(head(n),'!'.repeat(i+1),'#ff5a40',1.1+i*.7);if(G.fx.ring&&i===2)G.fx.ring({x:n.pos.x,y:n.pos.y+.1,z:n.pos.z},{color:'#ffe0c0',r:2.4,t:.7});if(!i&&far()<27&&G.voice)G.voice.over('GVIR',t,{far:27})}
  /* and now the wall may answer */if(far()>=6)yield 2.4;set(n,'','megaphone')}
 /* one sprout, on its way somewhere, sees them, stops, and decides against it */
 function passer(x,z){const p=P().pos,a=Math.atan2(p.x-x,p.z-z),s=Math.random()<.5?1:-1,cx=x+Math.sin(a)*1.9,cz=z+Math.cos(a)*1.9,ux=Math.cos(a)*s,uz=-Math.sin(a)*s;if(!G.creatures.makeSprout)return;const m=G.creatures.makeSprout(4);m.setStage&&m.setStage(1);if(!m.root.parent)G.scene.add(m.root);walkers.push({m,cx,cz,ux,uz,look:Math.atan2(x-cx,z-cz),q:-5.2,stop:1.5})}
 function walk(w,dt){let v=1.9;if(w.q>=0&&w.stop>0){w.stop-=dt;v=0}else if(w.stop<=0)v=3.4;w.q+=v*dt;const x=w.cx+w.ux*w.q,z=w.cz+w.uz*w.q,r=w.m.root;r.position.set(x,G.world.groundAt(x,z,G.world.heightAt(x,z)+.5),z);r.rotation.y=v?Math.atan2(w.ux,w.uz):w.look;w.m.setMove&&w.m.setMove(v);w.m.update&&w.m.update(dt);return w.q<7.5}
 const turn=(ids,to)=>{for(const id of ids){const n=N[id],q=typeof to==='string'?to===id?null:N[to]:to;if(n)n.turn=q?{x:(q.pos||q).x,z:(q.pos||q).z}:null}};
 /* who has been told what today: life.mom.mem holds day*4 + one bit for the gate, one for the evening, so an old save simply has none */
 const told=k=>{const m=L.D.mom,d=G.sky.day,b=k==='gate'?1:2;return Math.floor((m.mem||0)/4)===d&&!!(m.mem%4&b)},tell=k=>{const m=L.D.mom,d=G.sky.day,b=k==='gate'?1:2;m.mem=(Math.floor((m.mem||0)/4)===d?m.mem:d*4)+b};
 function remember(k,o={}){const M=MEMORIES[k],who=[...new Set(M.map(l=>l[0]))],all=()=>who.every(id=>{const n=N[id];return n&&!n.hidden&&n._m&&(!n.by||n.by==='self')}),mid=who.reduce((a,id)=>({x:a.x+N[id].pos.x/who.length,z:a.z+N[id].pos.z/who.length}),{x:0,z:0}),close=()=>d2(P().pos,mid)<(k==='supper'?15:14);if(!all()||!G.voice||G.voice.busy)return false;
  const others=k==='supper'&&L.supper?L.supper.ids.filter(id=>!who.includes(id)):[],steps=[];turned=[...who,...others];turn(turned,mid);
  for(const l of M)steps.push(()=>turn(who.filter(id=>id!==l[0]),l[0]),l);
  /* the silence */steps.push(()=>{turn(who,{x:P().pos.x,z:P().pos.z});turn(others,'BIBI');passer(mid.x,mid.z)},[M[M.length-1][0],'',{wait:3.6}]);if(k==='supper'&&N.BAKER&&!N.BAKER.hidden)steps.push([...AFTER_SUPPER,{act:'point',face:'angry',wait:.6}]);
  G.voice.play(steps,{need:()=>all()&&close()?true:'cut'}).then(r=>{turn(turned,null);turned=[];if(r==='done')tell(k);else wait.mem=30});return true}
 const seat=(id,re)=>{const n=on(id);return!!n&&n.L.st==='at'&&re.test(n.L.key)&&!n.by};
 const A={remember,_:{get walkers(){return walkers},wait,told},
  reset(){for(const w of walkers)w.m.dispose&&w.m.dispose();walkers=[];turn(turned,null);turned=[];wait.shout=20;wait.mem=6},
  update(dt){walkers=walkers.filter(w=>{if(walk(w,dt))return true;w.m.dispose&&w.m.dispose();return false})},
  /* a few times a second, while you play */
  tick(s){const g=on('GVIR'),p=P().pos;wait.shout-=s;wait.mem-=s;
   if(!turned.length&&at(g,'gate')&&!g.L.act&&near(g,95)&&d2(p,g.pos)>8&&wait.shout<=0){wait.shout=16+Math.random()*22;run(g,shout(g));return}
   if(wait.mem>0||!safe()||!G.voice||G.voice.busy||L.calm()<4||G.tales&&G.tales.now||G.moments&&G.moments.now&&G.moments.now!=='supper')return;const h=G.sky.hour;
   if(!told('gate')&&seat('GUARD',/^gate2$/)&&seat('GVIR',/^gate$/)&&d2(p,N.GUARD.pos)<11&&d2(p,N.GVIR.pos)<11){wait.mem=8;if(L.calm()>14)remember('gate');return}
   if(told('evening')||!G.save.d.flags.dome)return;
   if(L.supper&&h>19.4&&h<21.3&&seat('BIBI',/^table/)&&seat('GVIR',/^table/)&&seat('GUARD',/^table/)){if(Math.hypot(p.x-TABLE[0],p.z-TABLE[1])<12){wait.mem=6;remember('supper')}return}
   if(h>18.2&&h<23.9&&seat('BIBI',/^(throne|speech)$/)&&seat('GVIR',/^helmet2$/)&&seat('GUARD',/^helmet1$/)&&d2(p,N.BIBI.pos)<11){wait.mem=8;remember(G.sky.day%2?'front':'saying')}}};
 return A}
