/* THE SHELL: Will's desk, the dive into the screen, the desktop with the boxes, a title screen, a game, and back out.
   ============================== THE ONE INTERFACE between the shell and a game ==============================
   A game is one folder: src/levels/games/<id>/index.js   (id = the folder's name, small letters and _, e.g. two_hills)
     export default G => game          called once, must be cheap: build nothing until play()
     game = {
       id:'two_hills', title:'TWO HILLS', box:'An open world. It has two hills.',      the line on the box
       kind:'work',                     'work' brings something home | 'hangout' brings little or nothing, and the two of you closer. Left out = work. It is on the box
       short:'TWO HILLS',               only if the title is too long for the back of a box. Left out = the title up to its colon
       colors:['#2585c8','#3cc6bc'],                                                   the cable's two colours, dark one first
       who(species) -> bool,                                                           may this buddy go in? left out = everybody
       menu() -> null,                  null (or no menu at all): the shell brings the title screen (shell-title-<id>.js, mine). A game that wants its own
                                        returns {enter(species),update(dt),draw(),press(i),dispose()}, see shell-title.js
       play(species,o) -> Promise<result>    build your scene, hands, tune and START. The buddy drops in. play() may take a moment (up to a second): the last picture of
                                    the title stands on the glass meanwhile, then it closes like an eye over your first pictures (.36 s)
       update(dt), draw(),              the shell calls both, every picture, from play() until the promise is settled. No requestAnimationFrame of your own.
                                        draw() renders straight to the screen with G.renderer (put back what you change: tone mapping, autoClear, clear colour)
       dispose() }                      called when it is settled. After it NOTHING of you is left: no mesh, listener, sound, DOM. play() may come again later
     result = {done:true|false, time:41.2, note:'Shipped it.', marks:[true,false,true], pays:{berry:10}}     all but done may be missing. done:false = he unplugged
   A game owns while it runs: the screen, all input (capture, stop the event), its own X button top right (48 px, resolves with done:false), its own end card
   (shorter than 2 s, or none: the shell's title screen shows time, note and marks). It reads G.creatures, G.audio, G.renderer, G.THREE, G.DATA, G.phone, G.mode==='level'.
   It never touches G.scene. `G.shell.still` true = less movement. For tests: ...?dev&run#two_hills,PECKLET starts a game without desk or dive.
   The shelf: createShell(G,makers,{owned:['untitled_1','two_hills']}) puts only those boxes on it (left out = all of them). G.shell.own([...]) changes it later, at the desk.
   tools/proto.mjs looks for the folders by itself and writes src/levels/shell-games.js. A half made game: leave its index.js away until it can be imported.
   ============================================================================================================ */
import {THREE} from '../core/kit.js';import {createRoom,SC} from './shell-room.js';import {createTunnel,createDive,carry,overlay} from './shell-dive.js';import {createDesktop,kindOf} from './shell-desktop.js';import {createHands} from './shell-hands.js';import {createSound} from './shell-sound.js';import {hitRect} from './shell-title.js';import {mood,sorted} from './likes.js';
import {makeTitle as twoHills} from './shell-title-two_hills.js';import {makeTitle as untitled} from './shell-title-untitled_1.js';import {makeTitle as plain} from './shell-title-plain.js';
/* the order on the shelf. Whatever is not in here stands at the end */
const ORDER=['untitled_1','two_hills','number_two','the_dishes','planning_permission','not_deep','not_my_lawn','flow_pros'],place=g=>{const i=ORDER.indexOf(g.id);return i<0?99:i};
const TITLES={two_hills:twoHills,untitled_1:untitled},SAYS={work:'WORK: brings something home',hangout:'HANGOUT: just you two'},SIZE=.50,sizeOf=B=>B.four?.40:SIZE;
/* createShell(G,makers,{buddies,store,owned}) -> G.shell {state,step(dt),draw(),go(id,species),still}. crew([species]) who may go in from now on. onLeave() is called when he gets up from the desk (B, ESC).
   At the desk the buddy says what it thinks of a box (likes.js): it jumps up and down, or it turns round and walks off, and a keener one hops up instead if there is one. States: desk | dive | title | shut (the hole closes) | game | back (the hole opens on the title) */
export function createShell(G,makers,{buddies=['PECKLET'],store=null,owned=null}={}){const all=makers.map(m=>m(G)).filter((g,i,a)=>a.findIndex(q=>q.id===g.id)===i).sort((a,b)=>place(a)-place(b)),mine=l=>l?all.filter(g=>l.includes(g.id)):all.slice();let games=mine(owned),desk=createDesktop(G,games);const room=createRoom(G),tun=createTunnel(G),ov=overlay(G),snd=createSound(G),dive=createDive(G,room,tun,ov,snd);
 const thumbs=new THREE.WebGLRenderTarget(512,384,{samples:4,type:THREE.HalfFloatType}),titles={},best=store&&store.get()||{};let st='desk',t=0,A=null,T=null,game=null,B=null,who=0,iris=0,built=0,result=null,ran=null,snap=null,seen={},idle=0,press=null,act=null;
 room.U.tex.value=desk.tex;snd.music(null);try{G.audio.music&&G.audio.music('none')}catch(e){}
 const can=g=>buddies.filter(b=>!g||!g.who||g.who(b)),X={get state(){return st},get title(){return T},get buddy(){return B},get game(){return game},get games(){return games},get desk(){return desk},all,room,tun,dive,ov,snd,best,still:matchMedia('(prefers-reduced-motion:reduce)').matches};
 const setB=(sp,first)=>{if(B&&B.species===sp)return;const old=B;B=carry(G,sp);if(old)old.dispose();if(T&&(st==='title'))T.setBuddy(B,first);else{B.in(room.scene);B.stand(room.spot,Math.PI-.25,sizeOf(B))}};
 const used=[],title=g=>{const o=used.indexOf(g.id);if(o>=0)used.splice(o,1);used.push(g.id);/* four title screens stay built, the oldest goes: the shelf may get long */while(used.length>4){const id=used.shift(),q=titles[id];delete titles[id];if(q&&q!==T&&q.dispose)try{q.dispose()}catch(e){console.error(e)}}if(titles[g.id])return titles[g.id];const m=g.menu&&g.menu(B&&B.species);const q=titles[g.id]=m||(TITLES[g.id]||plain)(G,g,snd);q.setBest&&q.setBest(best[g.id]);return q};
 const words=()=>{const g=desk.item,v=new THREE.Vector3(0,SC.y+SC.h/2+.10,.05).project(dive.cam),tall=innerWidth<innerHeight;const k=kindOf(g);H.words(st==='desk'?(g?g.title:'not yet'):null,g?can(g).length?g.box:'Nobody here can play this one. Yet.':'He is still thinking about it.',tall?Math.max(54,(-v.y*.5+.5)*innerHeight-134):null,k,g?SAYS[k]:'')};
 const H=createHands({down(){idle=0;try{G.audio.unlock&&G.audio.unlock()}catch(e){}if(st==='dive'&&A){A.skip();press=1}else press=null},
  tap(x,y){if(press)return;if(st==='desk'){const p=glassUV(x,y);if(!p)return;const i=desk.hit(p.x,p.y);if(i<0)return;if(i===desk.sel)enter();else pick(i)}else if(st==='title'){let b=-1,bd=9e9;const r={};T.items.forEach((it,i)=>{hitRect(T,it,r);const d=Math.hypot((x-(r.x0+r.x1)/2)/(r.x1-r.x0),(y-(r.y0+r.y1)/2)/(r.y1-r.y0));if(x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1&&d<bd){bd=d;b=i}});if(b>=0)answer(b)}},
  swipe(d,n){if(st==='desk')pick(desk.sel-d);else if(st==='title'&&!n)swap(-d)},
  nav(dx,dy){if(st==='desk'){if(dx)pick(desk.sel+dx)}else if(st==='title'){T.pad=true;T.focus((T.sel+(dx||dy)+3)%3);snd.play('ui_move')}},
  ok(){try{G.audio.unlock&&G.audio.unlock()}catch(e){}if(st==='dive'){A&&A.skip()}else if(st==='desk')enter();else if(st==='title'){T.pad=true;answer(T.sel)}},
  back(){if(st==='title')leave();else if(st==='dive')A&&A.skip();else if(st==='desk')X.onLeave&&X.onLeave()}});
 const ray=new THREE.Raycaster(),m2=new THREE.Vector2();function glassUV(x,y){m2.set(x/innerWidth*2-1,1-y/innerHeight*2);dive.cam.updateMatrixWorld();ray.setFromCamera(m2,dive.cam);const h=ray.intersectObject(room.glass)[0];return h?h.uv:null}
 function pick(i){const was=desk.sel,g=desk.pick(i);if(desk.sel!==was){snd.play('ui_move');built=0;X.deskT=0;react(g);room.hit();room.S.nod=0;room.glow(g?g.colors[1]:'#8a90c0')}else if(!g){snd.play('thud',{vol:.5});}words()}
 /* what it thinks of the box you look at. off: it walks away and act.to comes up instead */
 function react(g){act=null;if(!g)return;const cs=sorted(can(g),g.id);if(!cs.length)return;const m=mood(B.species,g.id),k=cs.includes(B.species);if(!k||m<1&&mood(cs[0],g.id)>0)act={k:'off',t:0,to:cs[0],hum:k};else act={k:m>1?'love':m<1?'sulk':'',t:0};if(act.k==='off'&&k||act.k==='sulk')snd.play('ui_back',{vol:.5})}
 const settle=()=>{if(act&&act.k==='off'){const to=act.to;act=null;setB(to)}};
 const at3=new THREE.Vector3();let heart=null;const hearts=k=>{if(!heart){const s=new THREE.Shape();s.moveTo(0,-.5);s.bezierCurveTo(-1,.15,-.55,.75,0,.3);s.bezierCurveTo(.55,.75,1,.15,0,-.5);heart=new THREE.Mesh(new THREE.ShapeGeometry(s,8),new THREE.MeshBasicMaterial({color:'#ff5f8a',toneMapped:false,side:THREE.DoubleSide}));room.scene.add(heart)}heart.visible=k>0&&k<1;if(heart.visible){heart.position.set(at3.x+.03*Math.sin(k*9),at3.y+sizeOf(B)*1.02+.16*k,at3.z+.05);heart.scale.setScalar(.13*Math.min(1,k*7)*(k>.8?(1-k)*5:1))}};
 function perch(dt){const S=room.spot,h=sizeOf(B),a=act;let yaw=Math.PI-.25+.5*Math.sin(t*.35),sq=0,mv=0;at3.copy(S);if(a){a.t+=dt;const k=a.t;
   if(a.k==='love'){if(!a.s){a.s=1;B.c.play('happy');snd.play('jump',{vol:.7})}if(k<1.05){const q=(k%.35)/.35;at3.y+=Math.sin(q*Math.PI)*.16;sq=q<.12||q>.88?-.18:.08;yaw=Math.PI-.25+Math.sin(k*9)*.5}hearts(k/1.3)}
   else if(a.k==='sulk'){const q=Math.min(1,k/.5),e=q*q*(3-2*q);at3.x+=.13*e;yaw=Math.PI-.25-(Math.PI-.75)*e;mv=q<1?1.2:0;if(!a.s&&k>.6){a.s=1;B.c.play('sit')}}
   else if(a.k==='off'){const q=Math.min(1,k/.55);yaw=Math.PI/2;mv=3;at3.x+=q*q*.95;at3.y-=Math.max(0,q-.72)*2.2;if(q>=1){settle();act={k:'on',t:0};built=0;X.deskT=.2;return perch(0)}}
   else if(a.k==='on'){const q=Math.min(1,k/.32);at3.x-=.55*(1-q);at3.y+=-.5*(1-q)+Math.sin(q*Math.PI)*.34;yaw=Math.PI/2+(Math.PI/2-.25)*q;if(q>=1){snd.play('land',{vol:.5});const g=desk.item;act=g?{k:mood(B.species,g.id)>1?'love':'',t:0}:null}}
   if(a.k!=='love')hearts(0)}else hearts(0);
  B.kick=0;B.in(room.scene);B.stand(at3,yaw,h,sq);B.c.lookAt&&B.c.lookAt(null);B.update(dt,mv)}
 /* the game behind the box is made while you look at it, so that nothing has to be waited for */
 function ready(){const g=desk.item;if(!g)return null;settle();if(built!==g.id){const q=title(g);if(q.setBuddy)q.B=null;const cs=can(g);if(!cs.length)return null;if(!cs.includes(B.species))setB(sorted(cs,g.id)[0]);q.B=B;q.names&&q.names();q.B=null;if(q.thumb)q.thumb(thumbs);built=g.id}return titles[g.id]}
 function enter(){const g=desk.item;if(act){settle();act=null;hearts(0)}if(!g){desk.pick(desk.sel);snd.play('thud',{vol:.6});return}const q=ready();if(!q){snd.play('thud',{vol:.6});return}game=g;T=q;T.B=B;T.reset&&T.reset();T.focus(0);T.pad=H.pad;H.words(null);tun.colors(g.colors[0],g.colors[1]);desk.open(thumbs.texture);H.out(false);
  if(X.still){st='shut';iris=1;ov.U.col.value.set(g.colors[0]);ov.U.c.value.set(.5,.5);ran='still';return}
  A=dive.into({buddy:B,title:T,short:seen[g.id],onRoomEnd(){desk.shut()}});seen[g.id]=1;st='dive'}
 function arrived(){st='title';A=null;T.here||T.arrive(B);snd.muffle(0);T.music();H.out(true);room.U.on.value=1;ov.U.r.value=2;ov.U.rim.value=0}
 function answer(i){T.focus(i);if(i===0){T.press(0);st='shut';iris=1;ran=null;H.out(false)}else{T.press(i);if(i===1)swap(1)}}
 function swap(d){const c=can(game);if(c.length<2)return;who=(c.indexOf(B.species)+d+c.length)%c.length;snd.play('ui_move');setB(c[who]);T.setBuddy(B)}
 function leave(){if(st!=='title')return;H.out(false);snd.music(null);desk.full(thumbs.texture);tun.colors(game.colors[1],game.colors[0]);if(X.still){home();return}A=dive.out({buddy:B,title:T});A.back=1;st='dive'}
 function home(){A=null;st='desk';T&&T.leave&&(T.here=false);T=null;desk.shut();snd.muffle(0);snd.music(null);B.kick=0;B.in(room.scene);B.stand(room.spot,Math.PI-.25,sizeOf(B));words()}
 /* the game has the glass. We only hold the hole open */
 function start(sp){if(T)T.here=false;if(B)B.c.root.visible=false;H.on(false);snd.music(null);st='game';iris=0;result=null;const g=game;let p;try{p=g.play(sp||B.species,{})}catch(e){console.error(e);p=Promise.resolve({done:false})}p.then(r=>{if(game===g&&st==='game')result=r||{done:false}},e=>{console.error(e);result={done:false}})}
 function over(){const g=game,r=result;try{g.draw&&g.draw();snap=shot(snap)}catch(e){snap=null}try{g.dispose()}catch(e){console.error(e)}G.renderer.toneMapping=THREE.NoToneMapping;G.renderer.setRenderTarget(null);G.renderer.setScissorTest(false);
  if(r.done&&r.time){const o=best[g.id];const nw=!o||!o.time||r.time<o.time,mk=(r.marks||[]).map((m,i)=>!!(m||o&&o.marks&&o.marks[i]));best[g.id]={time:nw?r.time:o.time,by:nw?B.species:o.by,note:r.note||'',marks:mk.length?mk:undefined};store&&store.set(best)}
  st='back';iris=0;sm.material.uniforms.c.value.set(.5,.5);if(!snap)iris=1;T=T||title(g);T.reset&&T.reset();T.focus(0);T.setBest&&T.setBest(best[g.id])}
 const cam2=new THREE.OrthographicCamera(-1,1,1,-1,0,1),s2=new THREE.Scene(),sm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,uniforms:{map:{value:null},c:{value:new THREE.Vector2(.5,.5)},r:{value:1},a:{value:1},col:{value:new THREE.Color()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D map;uniform vec2 c;uniform float r,a;uniform vec3 col;varying vec2 v;void main(){vec2 k=a>1.?vec2(a,1.):vec2(1.,1./a);float d=length((v-c)*k),w=fwidth(d)*1.2,e=min(.045,r*.35);if(d>r+w)discard;vec3 rim=mix(col*12.92,1.055*pow(max(col,vec3(1e-4)),vec3(1./2.4))-.055,step(.0031308,col));gl_FragColor=vec4(mix(texture2D(map,v).rgb,rim,smoothstep(r-e-w,r-e+w,d)*step(r,.98)),1.-smoothstep(r-w,r+w,d));}`}));sm.frustumCulled=false;s2.add(sm);
 /* the picture before closes like an eye over whatever is live behind it. k 0 open, 1 gone. Used both ways: into a game and out of it */
 function eye(k){const u=sm.material.uniforms,R=G.renderer,a=innerWidth/innerHeight,q=u.c.value;u.map.value=snap;u.a.value=a;const w=Math.max(q.x,1-q.x)*Math.max(1,a),h=Math.max(q.y,1-q.y)*Math.max(1,1/a);u.r.value=(1-k*k*(3-2*k))*(Math.hypot(w,h)+.02);u.col.value.set(game.colors[0]);R.autoClear=false;R.render(s2,cam2);R.autoClear=true}
 function shot(old){old&&old.dispose();const R=G.renderer,p=R.getDrawingBufferSize(new THREE.Vector2()),q=new THREE.FramebufferTexture(p.x,p.y);q.colorSpace=THREE.NoColorSpace;R.copyFramebufferToTexture(q);q.colorSpace=THREE.NoColorSpace;return q}
 X.go=(id,sp)=>{const g=games.find(q=>q.id===id);if(!g)return false;desk.sel=games.indexOf(g);game=g;act=null;H.words(null);if(sp)setB(sp);T=null;start(sp);return true};
 /* a new box on the shelf (or one less). Only while he sits at the desk */
 X.own=l=>{if(st!=='desk')return false;const was=desk.item&&desk.item.id;desk.dispose();games=mine(l);desk=createDesktop(G,games);room.U.tex.value=desk.tex;built=0;desk.pick(Math.max(0,games.findIndex(g=>g.id===was)));desk.update(1);words();return true};
 X.pick=pick;X.enter=enter;X.answer=answer;X.leave=leave;X.skip=()=>A&&A.skip();X.crew=l=>{if(!l||!l.length)return;buddies=l.slice();if(!buddies.includes(B.species)&&st==='desk'){act=null;setB(buddies[0]);built=0}};Object.defineProperty(X,'act',{get:()=>act});
 X.step=dt=>{t+=dt;H.update();/* the pad has just got him up: not one more step in here, it would take the valley's specks of light along */if(X.away)return;snd.update();
  if(st==='desk'){idle+=dt;desk.update(dt);room.update(dt);perch(dt);dive.menuCam(t);if(!(act&&act.k==='off')&&(X.deskT=(X.deskT||0)+dt)>.35&&built!==(desk.item&&desk.item.id)&&desk.item&&!X.lazy)ready();if(room.S.type&&Math.random()<dt*3.2)snd.play('clack',{vol:.10,rate:1.5+Math.random()*.5});words()}
  else if(st==='dive'){if(!A.back)desk.update(dt);A.update(dt);if(A.done){if(A.back)home();else arrived()}}
  else if(st==='title')T.update(dt);
  else if(st==='shut'){if(ran==='still'){iris-=dt/.18;ov.U.r.value=Math.max(0,iris)*1.2;if(iris<=0){ran=null;desk.shut();arrived();st='open';iris=0}}
   else{T.update(dt);if(T.going?T.going():1){/* PLAY: the game is built while the last picture of the title stands on the glass, a moment that is still anyway. Then that picture closes, and the game is already behind it. Nobody ever sees a flat colour */
     ov.U.r.value=2;T.screen(B,sm.material.uniforms.c.value);try{T.draw();snap=shot(snap)}catch(e){snap=null}start()}}}
  else if(st==='game'){iris+=dt/.36;ov.U.c.value.set(.5,.5);ov.U.col.value.set(game.colors[0]);ov.U.r.value=iris<1&&!snap?iris*iris*1.4:2;if(iris>=1&&snap){snap.dispose();snap=null}if(result)over();else try{game.update(dt)}catch(e){console.error(e);result={done:false}}}
  else if(st==='back'){/* the last picture of the game closes like an eye, and the title is already behind it. Never a flat frame in between */if(!T.here){T.arrive(B);T.music();H.on(true)}iris+=dt/.36;T.update(dt);ov.U.r.value=2;if(iris>=1){snap&&snap.dispose();snap=null;st='title';H.out(true)}}
  else if(st==='open'){iris+=dt/.24;T.update(dt);ov.U.r.value=iris*iris*1.4;if(iris>=1){st='title';ov.U.r.value=2}}
  B&&0};
 X.draw=()=>{const R=G.renderer;R.toneMapping=THREE.NoToneMapping;
  if(st==='desk'){desk.draw();room.U.tex.value=desk.tex;dive.drawRoom()}else if(st==='dive'){if(A.stage==='room'||A.back){desk.draw()}A.draw()}
  else if(st==='game'){if(!result||1)try{game.draw()}catch(e){}R.toneMapping=THREE.NoToneMapping;R.setRenderTarget(null);if(snap)eye(Math.min(1,iris));else ov.draw()}
  else if(st==='back'&&snap){T.draw();eye(iris)}
  else if(st==='shut'&&ran==='still'){dive.drawRoom();ov.draw()}
  else if(T){T.draw();ov.draw()}};
 setB(buddies[0],true);dive.menuCam(0);room.update(1/60);desk.pick(0);games[0]&&room.glow(games[0].colors[1]);
 /* the cable and the lamps are compiled before anybody needs them */
 tun.place(1,80);const warm=new THREE.WebGLRenderTarget(8,8);G.renderer.setRenderTarget(warm);tun.update(0,1,1);G.renderer.render(tun.scene,tun.cam);G.renderer.setRenderTarget(null);warm.dispose();
 /* the valley's door (home/desk-games.js): show(false) takes finger layer and keys away while he is out, dispose() for good */
 X.show=k=>{X.away=!k;H.on(!!k);if(!k){H.words(null);snd.hush&&snd.hush()}};
 X.dispose=()=>{X.away=true;H.on(false);H.dispose();snd.hush&&snd.hush(1);const q=f=>{try{f()}catch(e){console.error('shell',e)}};q(()=>snap&&snap.dispose());q(()=>B&&B.dispose());for(const id in titles)q(()=>titles[id]&&titles[id].dispose&&titles[id].dispose());for(const x of[desk,tun,ov,room,thumbs])q(()=>x.dispose&&x.dispose());q(()=>{sm.geometry.dispose();sm.material.dispose()});if(heart)q(()=>{heart.geometry.dispose();heart.material.dispose()});if(G.shell===X)G.shell=null};
 return G.shell=X}
