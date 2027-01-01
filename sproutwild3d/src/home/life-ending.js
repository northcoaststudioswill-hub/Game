/* The last scene: everybody who came, round Will, under the Great Lantern (LIVING.md B5). The words are in core/story.js; here is where people stand, where they look, and the pictures.
   slots(ids,up) -> {ID:[x,z]}   who stands where: two rows close together, so all of them fit a phone held upright (up) or sideways. life.js puts them there while the quest is 'end'
   finale(who) -> an object the story plays:  begin() the black, everybody in place, evening light · light() the Lantern bursts, they cheer · turn() from the Lantern to Will · near(id) a close picture of who speaks
        dap() · drop() Bottie falls in · bow() · photo() Will in the middle, all of them and the Lantern · end() everything given back. All but end() are promises.
   Nothing here is saved. A game loaded in the middle: reset(). */
import {THREE,angDiff} from '../core/kit.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),LAN=[0,-52],BACK=[0,-36.6],MID=[0,-40.1],BOT=[-2.3,-39],ROW=[-1.25,-43.8],FRONT=['ERIN','MARCUS','PIP','RUBY','ELDER','MAMA'];
/* front row and back row, from the middle outwards */
const F=[[-1.2,-41.2],[1.2,-41.2],[2.25,-40.7],[-2.25,-40.7]],B=[[.62,-42.5],[-.62,-42.5],[1.8,-42.4],[-1.8,-42.4],[2.65,-42],[-2.65,-42],[.4,-43.7]];
export function slots(ids,up=true){const o={},k=up?1:1.32,f=FRONT.filter(i=>ids.includes(i)).slice(0,4),b=ids.filter(i=>!f.includes(i));f.forEach((id,i)=>{o[id]=[F[i][0]*k,F[i][1]]});b.forEach((id,i)=>{if(B[i])o[id]=[B[i][0]*k,B[i][1]]});return o}
export function createFinale(G,T,L){const N=T.npcs,P=()=>G.player,H=(x,z)=>G.world.groundAt(x,z,G.world.heightAt(x,z)+.4),snd=(n,o)=>{try{G.audio.play(n,o)}catch(e){}},fx=(k,...a)=>G.fx[k]&&G.fx[k](...a),up=()=>innerWidth<innerHeight;
 let on=null;const jobs=[];/* small things at their time: [seconds from now, what] */
 const later=(s,f)=>jobs.push([s,f]),eye=V(),cam=V();
 const all=()=>on?on.ids.map(id=>N[id]).filter(n=>n&&n._m&&!n.hidden):[];
 const cheer=(name='cheer',spread=.5)=>{for(const n of all())later(Math.random()*spread,()=>n._m.play(name));for(const s of G.sprouts&&G.sprouts.list||[])if(s.state==='follow')later(Math.random()*spread,()=>s.model.play('cheer'));const l=G.town.louie;if(l&&l.model&&name==='cheer')later(.2,()=>l.model.play('cheer'))};
 /* the picture on show, made again if the phone is turned round */
 let view=null;const shot=(f,t=1)=>{view=f;const q=f(up());P().shot({pos:V(...q[0]),look:V(...q[1]),fov:q[2],t})};G.on('resize',()=>{if(on&&view)shot(view,0)});
 const y0=()=>H(...BACK);
 /* everybody, and the Lantern over them */
 const WIDE=u=>u?[[1.5,y0()+3.1,-29.6],[.1,y0()+5.7,-45],64]:[[.9,y0()+2.5,-32.7],[.1,y0()+3.5,-45],48],IN=u=>u?[[.4,y0()+2.7,-31.2],[0,y0()+3.6,-43],58]:[[.9,y0()+2.1,-33.8],[0,y0()+2.1,-43],44],
  PHOTO=u=>u?[[0,y0()+1.75,-31.6],[0,y0()+5.2,-43],66]:[[0,y0()+1.6,-34.1],[0,y0()+2.75,-43],50];
 /* one of them, from beside Will's shoulder. The words are at the bottom, so the face sits high */
 const close=(p,h,side,d,rise=-.12)=>u=>{const a=Math.atan2(p.x-LAN[0],p.z-LAN[1])*.4+side,r=u?d*1.12:d,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;return[[x,p.y+h+rise,z],[p.x,p.y+h-(u?r*.2:r*.17),p.z],u?46:36]};
 const face=(n,x,z)=>{n.turn={x,z}},look=(x,y,z)=>{eye.set(x,y,z);for(const n of all())n.eye=eye};
 const will=(x,z,yaw)=>{const p=P();p.teleport(x,z,yaw);p.camYaw=yaw+Math.PI;for(const s of G.sprouts&&G.sprouts.list||[])if(s.state==='play')s.state='follow'};
 /* your buddy: beside you, never between the picture and the people. side -1 or 1; 0: in the group photo, a small one in front beside Louie, a tall one behind everybody */
 const bud=side=>{const b=G.battle&&G.battle.buddy;if(!b)return;const r=b.radius,big=b.height>1.2;if(!b.out||!b.model)return;const x=side?side*(2.5+r):big?1.75:-.98,z=side?-37.4:big?-44.1:-38.95,yaw=side?Math.PI-side*.35:big?-.1:.1;/* nobody moves it during a scene (battle.js), so it stays where it is put */b.pos.set(x,H(x,z)+(side||!big?0:Math.max(0,Math.min(.75,2.8-b.height))/* on its toes, so its face is over their heads */),z);b.yaw=yaw;b.model.root.position.copy(b.pos);b.model.root.rotation.y=yaw;if(b.model.lookAt)b.model.lookAt(side?null:cam);if(!side&&b.model.play)b.model.play('happy')};
 const R={get on(){return!!on},
  finale({wait}){return{
   async begin(){const p=P();await G.ui.fade(1,.35);if(p.bonded)p.unbond();on={ids:L.arc(),bot:null,dog:1,at:BACK};L.gather();p.frozen=true;will(...BACK,Math.PI);bud(-1);p.model.play&&p.model.play(null);for(const n of all()){n.turn={x:0,z:-52};n.lift=0}
    look(0,y0()+7,-52);p.model.lookAt&&p.model.lookAt(eye);G.sky.mood&&G.sky.mood('dusk');shot(WIDE,0);await wait(1.5);G.ui.fade(0,.8);await wait(1.1)},
   async light(){const S=G.home.lantern;if(S&&S.shine)S.shine(true);fx('flash','#fff0b0',.7);fx('shake',.25);P().model.play('cheer');cheer();const y=y0();shot(u=>{const q=WIDE(u);q[0][1]+=.35;q[0][2]+=1;return q},4.5);
    for(let i=0;i<9;i++)later(.1+i*.27,()=>{const a=i*2.4;fx('burst',i%3?'light':'star',V(Math.sin(a)*(3+i*.55),y+9.5+(i%4)*1.7,-50+Math.cos(a)*3),{n:26,size:1.5,color:['#ffe070','#ff9a4a','#8fd8ff','#ffe070','#a8f08c','#ff9ad0'][i%6]});if(i%3===0)snd('twinkle',{vol:.7})});
    for(let i=0;i<4;i++)later(.5+i*.55,()=>fx('burst','petal',V((i%2?2.6:-2.6),y+4.4,-41),{n:16,size:.9}));later(1.5,()=>cheer('cheer',.7));later(1.7,()=>{P().model.play('cheer');snd('dogs',{vol:.35})});await wait(3.6)},
   async turn(){for(const n of all())face(n,...BACK);look(BACK[0],y0()+1.5,BACK[1]);const p=P();p.model.lookAt&&p.model.lookAt(V(0,y0()+1.4,-41.5));shot(IN,1.3);later(.5,()=>cheer('wave',.6));await wait(2)},
   async near(id){const p=P();if(id==='BOTTIE'){if(on.bot){shot(close(on.bot.root.position,1.95,.12,4.2,-.3),.01);await wait(.15)}return}
    if(id==='LOUIE'){const l=T.louie;if(l&&l.model){shot(close(l.pos,.62,-.3,2.1,.1),0);await wait(.1)}return}
    const n=N[id];if(!n||!n._m)return;face(n,p.pos.x,p.pos.z);shot(close(n.pos,n._m.height*.86,n.pos.x<0?.12:-.12,2.6),0);await wait(.1)},
   /* his hand, at last */
   async dap(){const n=N.MARCUS,p=P();if(!n||!n._m||n.hidden)return;const x=n.pos.x,z=n.pos.z+1.02;will(x,z,Math.PI);on.at=[x,z];face(n,x,z);n.yaw=0;p.model.lookAt&&p.model.lookAt(V(x,n.pos.y+1.5,n.pos.z));const y=n.pos.y;/* from the left: on the right somebody of the front row stands in the picture */shot(u=>u?[[x-4.3,y+1.75,z+1.1],[x,y+1.25,z-.5],46]:[[x-3.9,y+1.55,z+1.5],[x,y+1.02,z-.5],38],0);await wait(.45);n._m.play('dap');p.model.play('dap');await wait(.36);const h=V(x,y+1.2,z-.5);fx('burst','star',h,{n:12,size:.45});fx('shake',.3);snd('hit_soft',{pos:h});snd('stamp',{pos:h});G.input.rumble&&G.input.rumble(.5,.12);await wait(.9);cheer();n._m.play('cheer');p.model.play('cheer');await wait(.8)},
   /* out of the sky, as ever */
   async drop(){will(...BACK,Math.PI);on.at=BACK;bud(1);look(BOT[0],y0()+3,BOT[1]);for(const n of all())face(n,...BOT);const y=H(...BOT);shot(u=>u?[[1.6,y+2,-31.5],[-1.6,y+2.9,-41],62]:[[2,y+1.8,-33.2],[-.7,y+2,-41],50],0);snd('glide',{vol:.8});const m=G.chars.make('BOTTIE');on.bot=m;on.botT=0;on.botY=13;m.root.position.set(BOT[0],y+13,BOT[1]);m.root.rotation.y=.3;await wait(.62);on.botY=0;const p=V(BOT[0],y+.1,BOT[1]);snd('bottie_clank',{pos:p});snd('land',{pos:p});fx('burst','dust',p,{n:20,size:1.1});fx('ring',p,{color:'#e8d8b4',r:4,t:.6});fx('shake',.7);for(const n of all())later(Math.random()*.15,()=>n._m.play('hurt'));P().model.play('hurt');P().yaw=Math.atan2(BOT[0]-BACK[0],BOT[1]-BACK[1]);await wait(.9);on.eyes=1},
   async bow(){const m=on.bot;if(!m)return;m.play('faint');await wait(1.1)},
   async photo(){const p=P();will(...MID,0);on.at=MID;on.shoot=1;p.model.lookAt&&p.model.lookAt(null);const c=PHOTO(up())[0];cam.set(c[0],c[1],c[2]);bud(0);for(const n of all()){n.turn={x:n.pos.x*.55,z:c[2]};n.eye=cam;n.yaw=n.pos.x*-.03}if(on.bot){on.bot.play(null);on.bot.root.position.set(ROW[0],H(...ROW),ROW[1]);on.bot.root.rotation.y=.1;on.bot.lookAt&&on.bot.lookAt(cam)}
    const l=T.louie;if(l&&l.pos){l.pos.set(.95,H(.95,-39.1),-39.1);l.sit(30)}shot(PHOTO,0);await wait(.35);const S=G.home.lantern,y=y0();if(S&&S.shine)S.shine(true);fx('flash','#fff6d0',.55);snd('levelup');cheer('cheer',.35);p.model.play('cheer');later(1.1,()=>{cheer('cheer',.7);p.model.play('cheer')});
    for(let i=0;i<8;i++)later(.1+i*.24,()=>{const a=i*2.4;fx('burst',i%2?'star':'light',V(Math.sin(a)*(3+i*.4),y+8+(i%4)*1.8,-47),{n:24,size:1.4,color:['#ffe070','#ff9ad0','#8fd8ff','#a8f08c'][i%4]})});for(let i=0;i<4;i++)later(.2+i*.5,()=>fx('burst','petal',V(i%2?2.8:-2.8,y+4,-39.6),{n:16,size:.8}));await wait(2.9)},
   async bye(){await G.ui.fade(1,.3);G.sky.mood&&G.sky.mood(null);R.end();will(...BACK,Math.PI);P().shot(null,0);await wait(.9);G.ui.fade(0,.7)}}},
  /* everything given back, also in the middle */
  end(){jobs.length=0;view=null;if(!on)return;const o=on;on=null;if(o.bot){fx('burst','puff',o.bot.root.position,{n:20});o.bot.dispose()}for(const id of o.ids){const n=N[id];if(n){n.turn=n.eye=null}}if(G.sky.mood)G.sky.mood(null);const p=P();p.frozen=false;p.model.lookAt&&p.model.lookAt(null);const l=T.louie;l&&l.stop&&l.stop()},
  update(dt){if(!on)return;for(let i=jobs.length-1;i>=0;i--)if((jobs[i][0]-=dt)<=0){const f=jobs.splice(i,1)[0][1];try{f()}catch(e){console.error('ending',e)}}
   const m=on.bot;if(m){const q=m.root.position,y=H(q.x,q.z),v=on.botY>0?Math.max(0,q.y-24*dt):y;q.y=on.botY>0?Math.max(y,q.y-22*dt):y;if(on.eyes&&!on.shoot&&m.lookAt)m.lookAt(V(P().pos.x,P().pos.y+1.5,P().pos.z));m.update(dt)}
   if(!on.shoot){const l=T.louie;if(l&&l.pos&&l.model){const x=on.at[0]+1,z=on.at[1]+.35;if(l.state!=='sit'||Math.hypot(l.pos.x-x,l.pos.z-z)>.6){l.pos.set(x,H(x,z),z);l.sit(30)}}}}};
 G.on('newgame',()=>R.end());G.on('loaded',()=>R.end());
 return R}
