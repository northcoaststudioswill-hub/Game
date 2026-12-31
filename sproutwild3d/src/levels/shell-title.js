/* What every title screen has: letters that fall in, three answers (PLAY, WHO GOES IN, BEST RUN), a buddy who lives there, its own camera for both ways of holding a phone.
   How it LOOKS is the game's own business: shell-title-two_hills.js, shell-title-untitled_1.js. A game without a title of its own gets shell-title-plain.js.
   A title: {scene,cam,colors,tune,items:[{id,hit:{p,w,h}}],enter(),arrive(B),leave(B),update(dt),draw(),press(i),focus(i),setBuddy(B,first),setBest(b),music(),screen(B,out),thumb(target),dispose()} */
import {THREE,clamp,lerp,damp,MAT,GLOWMAT} from '../core/kit.js';import {word,label} from './shell-letters.js';
const V=new THREE.Vector3(),V2=new THREE.Vector3();
export function titleBase(G,o){const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.2,400),trash=[],keep=x=>{trash.push(x);return x},L=[];
 const T={scene,cam,trash,keep,letters:L,items:[],t:0,here:false,sel:0,B:null,colors:o.colors,best:null,
  add(geo,mat=MAT){const m=new THREE.Mesh(keep(geo),mat);scene.add(m);return m},
  /* a line of letters; each is its own mesh, its own spring. at(i) gives where it stands */
  line(text,opt,s,mat=MAT){const w=word(text,opt),out=[];w.forEach((q,i)=>{const m=new THREE.Mesh(keep(q.geo),mat);scene.add(m);const l={m,i:L.length,ch:q.ch,x:q.x*s,w:q.w*s,s,p:new THREE.Vector3(),y:0,v:0,sq:0,sv:0,on:true,wait:0,rz:0};L.push(l);out.push(l)});out.width=w.width*s;return out},
  /* letters come from the sky, one after the other, and land on jelly */
  hush(){T.drop();for(const l of L)l.wait+=.10;T.hushed=1},
  drop(h=4.4,gap=.030){L.forEach((l,i)=>{l.y=h+i*.25;l.v=-16;l.sq=.18;l.sv=0;l.on=false;l.wait=i*gap})},
  rest(){for(const l of L){l.y=l.v=l.sq=l.sv=0;l.on=true}},
  spring(dt,g=90){for(const l of L){if(!l.on){if((l.wait-=dt)>0)continue;l.v-=g*dt;l.y+=l.v*dt;if(l.y<=0){const v=-l.v;l.y=0;l.sv=-Math.min(9,v*.45);if(v>9){l.v=v*.30;T.onLand&&T.onLand(l,v)}else{l.v=0;l.on=true}}}l.sv+=(-340*l.sq-13*l.sv)*dt;l.sq=clamp(l.sq+l.sv*dt,-.42,.4)}},
  setBuddy(B,first){T.B=B;if(T.here){T.B.in(scene);if(!first)T.poof&&T.poof()}T.names&&T.names()},
  setBest(b){T.best=b;T.names&&T.names()},focus(i){T.sel=i},
  arrive(B){T.B=B;T.here=true;B.in(scene);T.at=0;T.enter&&T.enter();T.hushed=0;T.names&&T.names()},leave(B){T.here=false},
  screen(B,out){V.copy(T.eye||T.spot||V2.set(0,0,0)).project(cam);out.set(clamp(V.x*.5+.5,0,1),clamp(V.y*.5+.5,0,1));return out},
  layout(a){},size(a=innerWidth/innerHeight){if(T.asp===a&&!T.dirty)return;T.dirty=false;T.asp=a;cam.aspect=a;T.layout(a);cam.updateProjectionMatrix();cam.updateMatrixWorld()},
  render(){const r=G.renderer;r.autoClear=true;r.render(scene,cam)},draw(){T.size();T.render()},
  /* its own first picture, for the monitor: complete, whatever is going on */
  thumb(target){const r=G.renderer,old=T.asp;T.size(target.width/target.height);T.update(1/60);r.setRenderTarget(target);T.render();r.setRenderTarget(null);T.asp=0;return target},
  dispose(){for(const x of trash)(x.kill||x.dispose).call(x)}};
 return T}
/* where an answer is on the glass: never smaller than a thumb */
export function hitRect(T,it,out){const h=it.hit;T.scene.updateMatrixWorld();let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9;for(let i=0;i<4;i++){V.set(h.p.x+(i&1?1:-1)*h.w/2,h.p.y+(i&2?1:-1)*h.h/2,h.p.z).project(T.cam);const x=(V.x*.5+.5)*innerWidth,y=(-V.y*.5+.5)*innerHeight;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const gx=Math.max(0,60-(x1-x0))/2,gy=Math.max(0,60-(y1-y0))/2;out.x0=x0-gx;out.x1=x1+gx;out.y0=y0-gy;out.y1=y1+gy;return out}
export const sec=t=>t>=60?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):t.toFixed(1)+' s';
