/* MARKS: anything that can be thrown at and is no wild buddy, no tree and no rock. A mouth, a lamp, a chair, a building.
   const off=G.sprouts.mark({pos,r,h,when,pri,hit,range,quiet})      off() takes it away; whoever hangs on it drops off
     pos    {x,y,z} or ()=>{x,y,z}. With h it is where the thing stands; without h it is the exact point (a mouth, a lamp)      r .5  h 0  how wide, how tall
     when   ()=>bool, it is there now      quiet ()=>bool, can be hit but the aim does not pick it      range 30, how near Will has to be for the aim to see it
     pri    0 like a tree, 1 as good as a wild buddy. A wild buddy still wins at the same distance and angle
     hit(s) s.type 0..5, s.stage, s.pos, or for a thing (see item) s.item its name and s.type -1. Answers:
              'stay'  taken: S.leave(s) was called and somebody else has its body now
              'stick' hangs on, one second. hit may set s.stay to another number of seconds (Infinity: until off())
              'work'  stands beside it and hops at it until when() is false. hit may set s.job {pos,r,gone,at(s,out),swing(s)} to be sent to something else
              'back'  (or nothing) bounces off, cheers, comes home
   G.sprouts.leave(s)               -> its body, out of the squad and out of the save. leave(s,{lend:1}): still yours: a save and load in the middle brings it home by itself
   G.sprouts.back(body,pos)         a lent one is in the squad again, with the same body
   G.sprouts.item(name,{geo,air})   THROW throws this thing instead ('pie', 'berry', or any name with a geo), at marks only, as many as you like. air: also while gliding.
                                    item(null) ends it, item() says what it is now. Where one lands without hitting a mark: event itemLanded{name,pos} */
import {THREE,dist2} from '../core/kit.js';
export function createMarks(G,S,T){const list=[],R=Math.random;
 function mark(o){let off=false;const m={mark:1,src:o,r:o.r||.5,h:o.h||0,radius:o.r||.5,height:o.h||.3,pri:o.pri||0,range:o.range||30,yaw:0,
   get pos(){return typeof o.pos==='function'?o.pos():o.pos},get gone(){return off},get on(){return!off&&!!m.pos&&(!o.when||!!o.when())},get aim(){return m.on&&!(o.quiet&&o.quiet())}};list.push(m);m.off=()=>{if(off)return;off=true;const i=list.indexOf(m);if(i>=0)list.splice(i,1)};return m.off}
 const touch=(m,p,k=.2)=>{const q=m.pos,x=p.x-q.x,y=p.y-q.y,z=p.z-q.z,r=m.r+k;return x*x+z*z<r*r&&(m.h?y>-.5&&y<m.h+.4:y*y<r*r)};
 /* the mark a flying one has reached. Aimed at: it. Aimed at the open ground or stopped by a wall: any it touches. On its way to somebody else: none */
 const at=(p,want,wall)=>{if(want&&want.mark)return want.on&&touch(want,p,wall?.7:.2)?want:null;if(want&&!wall)return null;for(const m of list)if(m.on&&touch(m,p,wall?.7:.1))return m;return null};
 function hit(s,m){s.stay=1.05;s.job=null;let a='back';try{a=m.src.hit?m.src.hit(s):'back'}catch(e){console.error('mark',e)}if(s.item===undefined||!S.list.includes(s))return a;
  const q=m.pos||s.pos,b=Math.atan2(s.from.x-q.x,s.from.z-q.z);
  if(a==='stick'){s.state='stick';s.t=0;s.glow=0;s.target=m;s.hug=m;s.off.set(b+(R()-.5)*.5,m.h?Math.min(.8,Math.max(.1,(s.pos.y-q.y)/m.height)):-.5,m.h?.85:.6);s.model.play('cheer')}
  else if(a==='work'){T.startWork(s,s.job||m);if(!(s.job&&s.job.solo))T.helpers(s.job||m)}
  else{s.target=null;s.recall=1;T.toss(s,4.6,Math.sin(b)*2.4,Math.cos(b)*2.4);s.model.play('cheer');G.audio.play('bounce',{pos:s.pos})}return a}
 return{list,mark,at,hit,touch}}
