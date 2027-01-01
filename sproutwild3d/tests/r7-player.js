/* A slow, honest thumb for tests/r7-road.mjs: walks with the stick, reads what is said before he taps it away, throws from where he stands. Loaded into the page after r7-relay-bot.js.
   Nobody is teleported and nothing is given to him. READ: seconds for a line = .7 + .045 a letter. */
window.ROAD=(o={})=>{const G=window.G,P=G.player,I=G.input,T0=G.time,log=[],A={log,said:[],press:null,hold:0,talkT:0,n:0,think:0,stuck:0,last:P.pos.clone(),lastT:0,side:0,sideT:0,shots:[],talkSecs:0};
 const S={x:0,y:0};I.sim=S;const D=()=>G.save.d;
 const clear=()=>{for(const k in S)delete S[k];S.x=S.y=0};
 A.mark=n=>{log.push([n,+(G.time-T0).toFixed(1),+((G.bond&&G.bond.clock)||0).toFixed(1)])};
 const words=()=>{const e=document.querySelector('.stage:not(.off)');const t=e?e.textContent.replace(/TAP|NEXT/g,''):'';const l=t.trim();if(l.length>3){const L=A.said;if(!L.length||!(l.startsWith(A.lastW||'~')))L.push('» '+l);else L[L.length-1]='» '+l;A.lastW=l.slice(0,12)}return l.length};
 A.stick=(tx,tz,run=true)=>{const p=P.pos;let dx=tx-p.x,dz=tz-p.z;const d=Math.hypot(dx,dz)||1;if(G.time-A.lastT>1.2){if(Math.hypot(p.x-A.last.x,p.z-A.last.z)<1.3&&d>1.6){A.stuck++;A.side=(A.stuck%2?1:-1)*(1+Math.random()*.7);A.sideT=G.time+.7+Math.min(3,A.stuck*.3);S.jump=true}else if(Math.hypot(p.x-A.last.x,p.z-A.last.z)>3)A.stuck=0;A.last.copy(p);A.lastT=G.time}else S.jump=false;
  let a=Math.atan2(dx,dz);if(G.time<A.sideT)a+=A.side;const c=P.camYaw,wx=Math.sin(a),wz=Math.cos(a);S.x=wx*Math.cos(c)-wz*Math.sin(c);S.y=-wx*Math.sin(c)-wz*Math.cos(c);S.run=run;
  /* a thumb turns the picture the way he goes */const want=Math.atan2(dx,dz)+Math.PI;let q=want-c;q=Math.atan2(Math.sin(q),Math.cos(q));if(!(G.inside&&G.inside.in))P.camYaw+=q*.06;return d};
 const f=async(n=1)=>{for(let i=0;i<n;i++){
   if(G.mode==='talk'||G.mode==='menu'&&o.menu!==0){const w=words();A.talkT+=1/30;A.talkSecs+=1/30;const need=.7+Math.min(110,w||20)*.045;S.act=false;if(A.talkT>need){A.talkT=0;const e=document.querySelector('.stage:not(.off)'),b=e&&e.querySelector('button');if(b)b.click();else if(e&&e.onclick)e.onclick()}}
   else{A.talkT=0;if(A.tap>0){S.act=true;A.tap--}else S.act=false}
   if(A.thr>0){S.throw=true;A.thr--}else S.throw=false;
   G.step(1/30);A.n++;const V=G.voice&&G.voice.now&&(G.voice.now+': '+G.voice.text);if(V&&A.said[A.said.length-1]!==V)A.said.push(V);await 0;await 0;if(A.n%30===0)await new Promise(r=>setTimeout(r,0))}};A.f=f;
 const free=()=>G.mode==='play'&&!P.frozen&&!P.dead;A.free=free;
 A.until=async(c,s=30,each)=>{const t=G.time;while(G.time-t<s){if(c())return true;if(each&&free())each();else{S.x=S.y=0;S.run=S.m1=S.m2=S.jump=S.sneak=false}await f()}return!!c()};
 A.go=async(to,near=1.4,s=90,stop)=>{const t=G.time;while(G.time-t<s){const q=typeof to==='function'?to():to;if(!q){await f();continue}const x=q.x===undefined?q[0]:q.x,z=q.z===undefined?q[1]:q.z;if(Math.hypot(x-P.pos.x,z-P.pos.z)<near||stop&&stop()){S.x=S.y=0;S.run=S.jump=false;return true}if(free())A.stick(x,z,A.run!==false);else S.x=S.y=0;await f()}S.x=S.y=0;return false};
 A.act=async()=>{A.tap=2;await f(6)};A.throw=async()=>{A.thr=2;await f(16)};A.S=S;A.clear=clear;A.face=(x,z)=>{P.camYaw=Math.atan2(x-P.pos.x,z-P.pos.z)+Math.PI;P.yaw=P.camYaw-Math.PI};
 A.label=()=>{const n=G.interact.now;return n?typeof n.label==='function'?n.label():n.label:''};
 return A};
