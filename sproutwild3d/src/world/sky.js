/* G.sky: the time of day, the light, the weather, the haze of each region, and the final picture. Colours are in sky-look.js. */
import {THREE,clamp,damp,lerp} from '../core/kit.js';import {REGIONS} from '../core/height.js';
import {FOG} from './sky-fog.js';import {atHour,blank,LOOK,MOODS,FALL,WEATHER} from './sky-look.js';import {makeDome,makeClouds,makeAir} from './sky-dome.js';import {makePost} from './sky-post.js';import {makeGlows} from './sky-glow.js';import {makeSteady,PIX} from './sky-steady.js';import {createLit} from './sky-lit.js';
const DAY=14.5/570,NIGHT=9.5/270; /* hours in a second: 9.5 minutes of day, 4.5 of night */
const HOURMOOD={dawn:6.2,noon:12,dusk:18.7,night:23};
const ss=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
export function createSky(G){const {scene,renderer}=G,low=()=>G.q.low===true;
 renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1;renderer.info.autoReset=false;
 scene.background=null;scene.fog=new THREE.Fog('#bfe0f0',40,G.q.view);renderer.setClearColor('#bfe0f0',1);
 const hemi=new THREE.HemisphereLight('#dff0ff','#7a8a58',1.3),sun=new THREE.DirectionalLight('#fff0d0',2.4);const HALF=G.phone?38:52,FARL=190;
 sun.castShadow=true;sun.shadow.mapSize.set(G.q.shadow,G.q.shadow);Object.assign(sun.shadow.camera,{left:-HALF,right:HALF,top:HALF,bottom:-HALF,near:1,far:FARL});sun.shadow.bias=-.00025;sun.shadow.normalBias=G.phone?.14:.12;scene.add(hemi,sun,sun.target);
 const P=blank(),dome=makeDome(P),clouds=makeClouds(P),fall=makeAir(G.phone?640:900),mote=makeAir(G.phone?180:320);scene.add(dome,clouds,fall.mesh,mote.mesh);
 const glows=makeGlows(G,scene,G.phone?3:4),lit=createLit(G,scene),steady=makeSteady();
 let post=null;try{post=makePost(renderer,{samples:G.dev&&!/[?&]aa\b/.test(location.search)?0:4})}catch(e){post=null}
 /* the running mix of the regions, and of the mood over them */
 const cur={fog:new THREE.Color('#fff'),hn:new THREE.Color('#fff'),hm:new THREE.Color('#fff'),hk:.5,sun:new THREE.Color('#fff'),top:new THREE.Color('#fff'),sky:new THREE.Color('#fff'),fk:.3,near:40,far:1,mist:.1,si:1,hi:1,sk:0,cover:.4,clear:.2,sat:1},tgt={fog:new THREE.Color(),hn:new THREE.Color(),hm:new THREE.Color(),hk:0,sun:new THREE.Color(),top:new THREE.Color(),sky:new THREE.Color(),fk:0,near:0,far:0,mist:0,si:0,hi:0,sk:0,cover:0,clear:0,sat:0};
 const CK=['fog','sun','top','sky','hn','hm'],NK=['hk','fk','near','far','mist','si','hi','sk','cover','clear','sat'];
 const w=REGIONS.map(()=>0),tmpC=new THREE.Color(),tmpD=new THREE.Color(),GREY=new THREE.Color('#8fa4bc'),RAINFOG=new THREE.Color('#9fb2c4'),dir=new THREE.Vector3(0,1,0),sunV=new THREE.Vector3(),moonV=new THREE.Vector3(),ldir=new THREE.Vector3(.4,.8,.4),rgt=new THREE.Vector3(),upv=new THREE.Vector3(),ctr=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),airT=new THREE.Color(1,1,1),hazeN=new THREE.Color('#dff'),hazeM=new THREE.Color('#bdf'),NIGHTH=new THREE.Color('#3c5cae'),WARM=new THREE.Color('#ffe2a0'),ROSE=new THREE.Color('#f08888');
 let snap=true,vh=8,mood=null,moodK=0,moodL=null,roll=.1,rollT=240,held=0,wet=0,misty=0,gust=0,t=0,mistY=10,lastN=false,lastR='',lx=0,lz=0,frame=0,acc=0,nf=0,lastT=0,sunQ=-9,ty=0;
 const regionId=()=>{const p=G.player&&G.player.pos;return p&&G.world?G.world.regionAt(p.x,p.z).id:'BASE'};
 const pick=()=>{let id=regionId();if(id==='GLOOM'&&!S.dome)id='GLOOM2';const L=WEATHER[id]||WEATHER.BASE;let s=0;for(const e of L)s+=e[1];let r=roll*s,o='clear';for(const e of L){r-=e[1];if(r<=0){o=e[0];break}}return o};
 function set(h,o={}){h=((h%24)+24)%24;if(!o.keepDay&&h<S.hour-.01)S.day++;S.hour=h;snap=true;turn()}
 function turn(quiet){const n=S.isNight;if(n!==lastN){lastN=n;if(!quiet)G.emit(n?'night':'day',S.day)}}
 const S={hour:8,day:1,sun,hemi,weather:'clear',dome:true,palette:P,light:ldir,glows,lit,steady,litK:id=>lit.k(id),get step(){return steady.step},post,postOn:true,fallback:false,calls:0,tris:0,wet:0,night:0,wind:{x:1,z:.4,k:.3},
  get isNight(){return S.hour<5.5||S.hour>20},setHour:set,
  setWeather(v){S.weather=FALL[v]||v==='clear'?v:'clear';held=150},
  domeDown(){if(!S.dome)return;S.dome=false;gust=1},
  mood(id){if(id&&!MOODS[id]&&HOURMOOD[id]===undefined)id=null;mood=id||null},
  addGlow:(pos,o)=>glows.add(pos,o),
  /* ---- every frame ---- */
  update(dt){t+=dt;frame++;const me=G.player&&G.player.pos;if(!me)return;
   if(G.mode==='play'||G.mode==='build'){const h=S.hour+dt*(S.isNight?NIGHT:DAY);if(h>=24){S.hour=h-24;S.day++}else S.hour=h;turn();
    rollT-=dt;held-=dt;if(rollT<0){rollT=110+Math.random()*120;roll=Math.random()}const rid=regionId();if(rid!==lastR){lastR=rid;held=0}if(held<=0)S.weather=pick()}
   /* hour shown (a mood may hold it) */
   const hm=mood&&HOURMOOD[mood];let dh=((hm===undefined||!mood?S.hour:hm)-vh)%24;if(dh>12)dh-=24;if(dh<-12)dh+=24;vh=(vh+(snap?dh:Math.abs(dh)<.05?dh:dh*(1-Math.exp(-2.4*dt)))+24)%24;atHour(vh,P);
   /* regions */
   if(Math.hypot(me.x-lx,me.z-lz)>50)snap=true;if(snap)fresh=true;lx=me.x;lz=me.z;let sum=0,litA=0;for(let i=0;i<REGIONS.length;i++){const r=REGIONS[i],d=Math.hypot(me.x-r.x,me.z-r.z)/r.r,d2=d*d;w[i]=1/(.01+d2*d2*d2);sum+=w[i]}
   for(const k of CK)tgt[k].setRGB(0,0,0);for(const k of NK)tgt[k]=0;
   for(let i=0;i<w.length;i++){const f=w[i]/sum,L=LOOK[REGIONS[i].id==='GLOOM'&&!S.dome?'GLOOM2':REGIONS[i].id];for(const k of CK){tgt[k].r+=L[k].r*f;tgt[k].g+=L[k].g*f;tgt[k].b+=L[k].b*f}for(const k of NK)tgt[k]+=L[k]*f;
    /* a lit land: the haze stands further off and turns a little gold */
    const lk=lit.k(REGIONS[i].id)*f;if(lk>.001){litA+=lk}}
   if(litA>.001){tgt.near+=12*litA;tgt.far*=1+.12*litA;tgt.mist*=1-.35*litA;tgt.clear+=.1*litA;tgt.sat+=.05*litA;tgt.si*=1+.05*litA;tgt.fog.lerp(WARM,.16*litA);tgt.hm.lerp(WARM,.2*litA);tgt.hn.lerp(WARM,.12*litA)}
   const ml=mood&&MOODS[mood];if(ml)moodL=ml;moodK=snap&&!ml?0:damp(moodK,ml?1:0,1.6,dt);if(moodL&&moodK>.004){for(const k of CK)tgt[k].lerp(moodL[k],moodK);for(const k of NK)tgt[k]=lerp(tgt[k],moodL[k],moodK)}
   const a=snap?1:1-Math.exp(-(gust>0?.5:1.1)*dt);for(const k of CK)cur[k].lerp(tgt[k],a);for(const k of NK)cur[k]=lerp(cur[k],tgt[k],a);gust=Math.max(0,gust-dt*.15);
   /* weather */
   const W=S.weather,wr=W==='rain'?1:W==='snow'?.55:0,wm=W==='mist'?1:wr*.35;wet=snap?wr:damp(wet,wr,.5,dt);misty=snap?wm:damp(misty,wm,.4,dt);S.wet=wet;
   const sunUp=ss(5,6.2,vh)*(1-ss(19,20.1,vh)),night=1-ss(4.9,6.1,vh)*(1-ss(19.4,20.8,vh));S.night=night;
   if(wet>.003){const lum=.18+.82*(1-night);tmpC.copy(GREY).multiplyScalar(lum*.8);P.zen.lerp(tmpC,wet*.8);P.mid.lerp(tmpC,wet*.82);tmpC.copy(RAINFOG).multiplyScalar(lum*.92);P.hor.lerp(tmpC,wet*.74);P.cl.lerp(tmpC,wet*.55);P.cs.lerp(tmpC.multiplyScalar(.6),wet*.5);P.si*=1-wet*.5;P.gi*=1-wet*.8;P.hi*=1-wet*.02}
   /* region over sky */
   const lv=.2+.8*(1-night);tmpC.copy(cur.sky).multiplyScalar(lv);P.zen.lerp(tmpD.copy(tmpC).multiplyScalar(.62),cur.sk*.8);P.mid.lerp(tmpD.copy(tmpC).multiplyScalar(.86),cur.sk);
   /* haze: the horizon colour, bent to the region, dimmed with the hour */
   const lh=P.hor.r*.3+P.hor.g*.55+P.hor.b*.15,gold=ss(17,18.6,vh)*(1-ss(19.6,20.6,vh))+ss(5,6,vh)*(1-ss(7,8.4,vh));tmpC.copy(cur.fog).multiplyScalar(clamp(lh*1.18,.1,1));if(night>0)tmpC.lerp(tmpD.set('#3c5cae'),night*.35);P.hor.lerp(tmpC,cur.fk);
   const ln=clamp(lh*1.18,.1,1),hk=cur.hk*(1-wet*.6)*(1-misty*.4);tmpC.copy(cur.hn).multiplyScalar(ln*.94);if(night>0)tmpC.lerp(NIGHTH,night*.3);hazeN.copy(P.hor).lerp(tmpC,hk);
   tmpC.copy(cur.hm).multiplyScalar(ln*.96);if(gold>0)tmpC.lerp(tmpD.copy(ROSE).multiplyScalar(ln*1.05),gold*.55);if(night>0)tmpC.lerp(NIGHTH,night*.35);hazeM.copy(P.hor).lerp(tmpC,hk);
   P.cs.lerp(P.hor,cur.fk*.35);
   P.cl.lerp(tmpD.copy(cur.sky).multiplyScalar(lv*1.25),cur.sk*.9);P.cs.lerp(tmpD.multiplyScalar(.45),cur.sk*.8);
   const f=scene.fog;f.color.copy(P.hor);f.near=lerp(cur.near,Math.min(cur.near,8),misty);f.far=G.q.view*cur.far*lerp(1,.5,misty);renderer.setClearColor(P.hor,1);
   mistY=damp(mistY,me.y,.8,dt);if(snap)mistY=me.y;const dawnM=ss(4.6,6,vh)*(1-ss(6.6,8.6,vh));
   FOG.d[0]=clamp(cur.mist+misty*.45+dawnM*.2+night*.06,0,.85);FOG.d[1]=.075;FOG.c[3]=mistY-1;FOG.c[2]=lerp(cur.clear,.02,misty);
   /* sun and moon */
   const sa=(vh-5.1)/(19.7-5.1)*Math.PI;sunV.set(Math.cos(sa),Math.sin(sa)*.86,.42).normalize();const mh=(vh-19.2+24)%24,ma=mh/10.4*Math.PI;moonV.set(Math.cos(ma)*.9,Math.sin(ma)*.72,-.5).normalize();if(mh>10.8)moonV.y=-.6;
   const useMoon=vh>19.95||vh<5.15,lvh=useMoon?mh:vh;dir.copy(useMoon?moonV:sunV);dir.y=Math.max(dir.y,.34);dir.normalize();
   if(snap||Math.abs(lvh-sunQ)>.012||useMoon!==S._m){sunQ=lvh;S._m=useMoon;ldir.copy(dir)} /* the light moves in tiny steps, so shadow edges rest */
   sun.color.copy(P.sun).multiply(tmpC.copy(cur.sun).lerp(tmpD.set('#fff'),night*.5));sun.intensity=P.si*lerp(cur.si,Math.max(cur.si,.7),night)*(1-misty*.22);
   hemi.color.copy(P.top).multiply(cur.top);hemi.groundColor.copy(P.bot).lerp(tmpC.copy(cur.fog).multiplyScalar(lh),.18);hemi.intensity=P.hi*cur.hi*(1+misty*.08);
   /* shadow box in front of the camera, stepped by whole texels */
   const cam=G.camera;cam.getWorldDirection(ctr);ctr.y=0;ctr.normalize().multiplyScalar(HALF*.42).add(me);const tx=2*HALF/sun.shadow.mapSize.x;rgt.crossVectors(UP,ldir).normalize();upv.crossVectors(ldir,rgt).normalize();
   const cx=ctr.dot(rgt),cy=ctr.dot(upv);ctr.addScaledVector(rgt,Math.round(cx/tx)*tx-cx).addScaledVector(upv,Math.round(cy/tx)*tx-cy);sun.target.position.copy(ctr);sun.position.copy(ctr).addScaledVector(ldir,FARL*.55);
   /* shared fog numbers */
   const gl=P.gi*(useMoon?.5:1)*.62;FOG.a[0]=useMoon?moonV.x:sunV.x;FOG.a[1]=useMoon?moonV.y:sunV.y;FOG.a[2]=useMoon?moonV.z:sunV.z;FOG.a[3]=gl;FOG.b[0]=P.glow.r;FOG.b[1]=P.glow.g;FOG.b[2]=P.glow.b;FOG.b[3]=.2*sunUp*(1-wet)*(1-misty*.7);
   S.wind.k=damp(S.wind.k,W==='breeze'?1:W==='rain'?.8:W==='snow'||W==='embers'?.9:.32,.6,dt);FOG.c[0]=(FOG.c[0]+dt*3.2*(.5+S.wind.k))%4e4;FOG.c[1]=(FOG.c[1]+dt*1.4*(.5+S.wind.k))%4e4;
   const cover=clamp(cur.cover+wet*.6+misty*.2+(W==='breeze'?.12:0),0,1);
   {const u=dome.material.uniforms;u.gi.value=P.gi;u.sunD.value.copy(useMoon&&night>.98?moonV:sunV);u.moonD.value.copy(moonV);u.night.value=night;u.t.value=t%3600;u.cover.value=ty=damp(ty,cover,.4,dt);u.veil.value=clamp(wet*.9+misty*.45+cur.sk*.35,0,1);
    const v=clouds.material.uniforms;v.gi.value=P.gi*(1-wet);v.sunD.value.copy(useMoon?moonV:sunV);v.t.value=t*(1+S.wind.k);v.cover.value=ty}
   /* in the air */
   airT.copy(P.sun).multiplyScalar(P.si*.16).add(tmpC.copy(P.top).multiplyScalar(P.hi*.5));const swimming=0,id=regionId();
   const kind=W==='clear'?null:W;fall.update(dt,kind,1,t%3600,airT,low()?.5:1,.6+S.wind.k*.6,FALL);
   let mk,am=1;if(id==='WASTES')mk='sparks';else if(id==='GLOOM'&&S.dome)mk='spores';else if(id==='PEAK')mk='ice';else if(night>.4){mk='fire';am=wet>.2?0:1}else{mk='pollen';am=wet>.2?0:.9}
   mote.update(dt,mk,am,t%3600,airT,low()?.5:1,.6+S.wind.k,FALL);
   glows.update(dt,t,Math.max(night,id==='GLOOM'&&S.dome?.7:0,moodK*(mood==='dark'?.7:0),wet*.35,G.inside?G.inside.dark:0));
   /* picture */
   lit.update(dt,t,night);
   if(post){const u=post.U;u.k.value=.5+.35*night+gold*.12;u.sat.value=(1-wet*.12)*cur.sat+night*.03;u.con.value=.1+gold*.04;u.vig.value=.17+night*.07+moodK*.08;
    u.sh.value.setRGB(.004+gold*.012,.004+night*.004,.012+night*.022);u.hi.value.setRGB(1+gold*.03-night*.02,1,1-gold*.045+night*.015)}
   if(G.inside)G.inside.sky({sun,hemi,dome,clouds,fall:fall.mesh,mote:mote.mesh,fog:f,FOG,post,night,hour:vh,haze(c){hazeN.copy(c);hazeM.copy(c)}});/* inside: no rain, no sky, its own light */
   snap=false},
  /* ---- the picture ---- */
  render(){const i=renderer.info;i.reset();const now=performance.now();if(!G.dev&&lastT){const d=now-lastT;if(document.hidden||d>400)steady.rest(1500);else if(steady.feed(d,G.q.fps,calmNow()))apply()}lastT=now;
   const direct=!(S.post&&S.postOn&&!low());put(FOG.n,hazeN,direct);put(FOG.m,hazeM,direct);
   const fx=G.fx;fx&&fx.preRender&&fx.preRender();
   /* the shadow map: every frame on a computer, every other frame on a phone, rarer still when the phone is struggling */
   const slow=steady.step>4,every=G.phone?(G.q.fps===30?1:2)+(slow?1:0):slow?2:1;S.shadowEvery=every;renderer.shadowMap.autoUpdate=every===1;if(every>1&&(++drawn%every===0||fresh)){renderer.shadowMap.needsUpdate=true;S.shadows++}else if(every===1)S.shadows++;fresh=false;S.frames++;
   if(!(!direct&&S.post.render(scene,G.camera))){if(S.post&&S.post.bad){S.post.dispose();S.post=null}S.fallback=true;renderer.setRenderTarget(null);renderer.render(scene,G.camera)}else S.fallback=false;
   fx&&fx.postRender&&fx.postRender();S.calls=i.render.calls;S.tris=i.render.triangles}};
 let drawn=0,fresh=true;S.shadows=S.frames=0;
 const put=(a,c,direct)=>{if(direct){tmpD.copy(c).convertLinearToSRGB();c=tmpD}a[0]=c.r;a[1]=c.g;a[2]=c.b};
 /* a moment when the picture may change size unseen: never in a fight, a scene, or while you aim */
 const calmNow=()=>{const m=G.mode,p=G.player,b=G.battle;if(m==='menu'||m==='title')return true;return m==='play'&&!(b&&(b.active||b.guardian))&&!(p&&(p.aim&&p.aim.active||p.gliding||p.frozen))};
 /* carry out the step the governor chose. The sharpness is a share of what this screen really shows */
 function apply(){const k=steady.step,q=G.q,real=Math.min(window.devicePixelRatio||1,q.pixel),was=q.auto||1,to=k?real*Math.max(PIX[Math.min(k,3)],Math.min(1,.8/real))/q.pixel:1;q.reach=k>3?.76:1;q.low=k>5;q.auto=to;if(Math.abs(to-was)>.001)dispatchEvent(new Event('resize'))}
 S.apply=apply;G.on('quality',()=>{steady.reset();steady.rest(2000);apply()});G.on('mode',()=>steady.rest(900));G.on('ready',()=>steady.rest(5000));
 /* get every shader ready before play, so the first burst or flash does not hitch */
 G.on('ready',()=>{if(G.dev&&!/[?&]warm\b/.test(location.search))return;try{if(S.post)renderer.setRenderTarget(S.post.main);renderer.compile(scene,G.camera)}catch(e){}renderer.setRenderTarget(null)});
 const read=()=>{lit.read();steady.rest(3000);const d=G.save.d;S.hour=d.hour??8;S.day=d.day??1;const k=d.sky||{};S.dome=k.dome!==false&&!(d.flags&&d.flags.dome);S.weather=k.w||'clear';held=k.w?60:0;roll=.05;rollT=240;mood=null;snap=true;turn(true)};
 G.on('newgame',read);G.on('loaded',read);G.on('saving',d=>{d.hour=S.hour;d.day=S.day;d.sky={dome:S.dome,w:S.weather}});G.on('domeDown',()=>S.domeDown());
 G.on('guardianStart',o=>S.mood(o&&(o.g===undefined||o.g===4||o.g==='BOTTIE'||o.g&&(o.g.bottie||o.g.sp==='BOTTIE'))?'bottie':'guardian'));const calm=()=>{if(mood==='guardian'||mood==='bottie')S.mood(null)};G.on('guardianLit',calm);G.on('guardianLit',o=>{if(o&&o.g)lit.start(typeof o.g==='object'?o.g:null)});G.on('battleEnd',calm);G.on('faint',calm);
 return S}
