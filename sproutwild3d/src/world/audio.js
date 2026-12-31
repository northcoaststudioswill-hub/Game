/* G.audio: all sound is made here from numbers. Sounds in audio-sfx.js, music in audio-tunes.js and audio-band.js,
   the call of each buddy in audio-voices.js: voice(sp,mood,{pos,vol,dark}), mood idle | ask | angry | join | happy | sleep. Never throws.
   canSilent / setSilent(on): on an iPhone, may the game be heard with the ring switch off. Off unless the player asks: it can stop their own music. */
import {SR,bed} from './audio-dsp.js';import {SFX,ALIAS,WHO,voices,voice,count} from './audio-sfx.js';import {TUNES} from './audio-tunes.js';import {makeBand} from './audio-band.js';import {createVoices,MOODS} from './audio-voices.js';
import {clamp,damp} from '../core/kit.js';import {roadDist} from '../core/height.js';
const TUNE={BASE:'sunkeep',MEADOW:'meadow',TOWN:'town',SQUIRE:'squire',HOLLOW:'hollow',WASTES:'wastes',SHORE:'shore',GLOOM:'gloom',PEAK:'peak'},MNAME=Object.assign({},TUNE,{none:null,stop:null,boss:'guardian',calm:'night',ending:'hope',home:'sunkeep'});
const BEDS=['wind','wave','rain','stream','cricket','ember','gloom'];
/* sounds that must not double up when two systems ask for the same one */
const GAP={step_grass:.09,talk:.045,hit_light:.05,lantern:1.2,join:1,levelup:.8,grow:1.5,calm:.8,sigil:1.5,dome:2,faint:1,build:.4,craft:.4,spotted:.35,notice:.3,bond:.5,unbond:.5,breath:.1,burst:.12,behind:.2,slip:.2,stamp:.2};
/* these are music: always in tune */
const TUNED=/^(ui|join|level|lantern|sigil|grow|calm|heal|breath|burst|behind|trail|stone|gather|stamp|slip)/;
export function createAudio(G){let ctx=null,master,sfxB,musB,bedB,duck,dipT=-1,sess0=null,band,dead=false,cur=null,old=[],asked=undefined,auto='',autoT=0,warm=0,wv=0,live=0,birdT=3,ended=0,fight=null,lastReal=0,vm=-1,vs=-1;const last={},bufs={},bed_={},names=Object.keys(SFX),want={},calls=createVoices(G);for(const b of BEDS)want[b]=0;
 const vol=v=>Math.pow(clamp((v??7)/10,0,1),1.6);
 function start(){if(ctx||dead)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C){dead=true;return}ctx=new C({latencyHint:'interactive'});wire(ctx)}catch(e){dead=true;ctx=null}}
 function wire(c){master=c.createGain();master.gain.value=.9;const lim=c.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=8;lim.ratio.value=9;lim.attack.value=.004;lim.release.value=.18;master.connect(lim);lim.connect(c.destination);sfxB=c.createGain();musB=c.createGain();bedB=c.createGain();duck=c.createGain();sfxB.connect(master);bedB.connect(sfxB);musB.connect(duck);duck.connect(master);musB.gain.value=.6;band=makeBand(c,musB);calls.wire(c,o=>hear(o,320));A.ctx=c}
 /* how loud and from which side something at pos is heard. soft: the bigger, the further it carries */
 const spot={v:1,pan:0,out:null};function hear(pos,soft=150){spot.v=1;spot.pan=0;spot.out=sfxB;if(!pos||!G.player||!G.camera)return spot;const q=G.player.pos,dx=pos.x-q.x,dz=pos.z-q.z,D=Math.hypot(dx,dz);if(D>70)return null;spot.v=1/(1+D*D/soft);const e=G.camera.matrixWorld.elements;spot.pan=D>.5?clamp((dx*e[0]+dz*e[2])/Math.max(D,6),-1,1)*.75:0;return spot}
 const buffer=n=>{if(!bufs[n])bufs[n]=voices(n).map(s=>{const b=ctx.createBuffer(1,s.length,SR);b.getChannelData(0).set(s);return b});return bufs[n]};
 /* what is underfoot */
 const ground=()=>{const p=G.player&&G.player.pos;if(!p||!G.world)return'step_grass';if(G.world.groundAt&&p.y>G.world.heightAt(p.x,p.z)+.35)return'step_wood';const id=G.world.regionAt(p.x,p.z).id;return id==='PEAK'&&p.y>48?'step_snow':id==='SHORE'&&p.x<-330||id==='WASTES'?'step_sand':roadDist(p.x,p.z)<2.6?'step_stone':'step_grass'};
 function play(name,o){if(!ctx||dead||ctx.state!=='running')return;try{o=o||{};let rate=1,v=1;name=String(name);const raw=name;
   if(name.startsWith('talk')){const who=o.who||name.split('_')[1]||'WILL';if(who==='LOUIE'){name='bark';v=.5}else{name=who==='BOTTIE'||who==='bot'?'talk_bot':'talk';rate=clamp(o.pitch||WHO[who]||1,.4,2.4)*(.94+Math.random()*.14)}}
   if(name==='step'||name==='walk')name=ground();
   if(!Object.hasOwn(SFX,name))name=(Object.hasOwn(ALIAS,name)?ALIAS[name]:null)||(name.startsWith('step')?'step_grass':name.startsWith('attack')||name.startsWith('shoot')?'attack_lucky':name.startsWith('ui')?'ui_move':null);if(!name){A.unknown[raw]=1;return}
   const now=ctx.currentTime,g=GAP[name]??.035;if(last[name]!==undefined&&now-last[name]<g)return;if(live>26&&(SFX[name].vol<.4))return;
   const d=SFX[name],b=buffer(name),s=ctx.createBufferSource(),a=ctx.createGain();const at=hear(o.pos);if(!at)return;const pan=at.pan;v*=d.vol*(o.vol??1)*at.v;if(o.pos&&v<.004)return;if(name==='breath'){dipT=now+.42;duck.gain.setTargetAtTime(.22,now,.05);bedB.gain.setTargetAtTime(.2,now,.05)}
   last[name]=now;s.buffer=b[Math.random()*b.length|0];s.playbackRate.value=rate*(o.rate||1)*(TUNED.test(name)?1:.95+Math.random()*.1);a.gain.value=v;s.connect(a);if(pan&&ctx.createStereoPanner){const P=ctx.createStereoPanner();P.pan.value=pan;a.connect(P);P.connect(sfxB)}else a.connect(sfxB);live++;s.onended=()=>{live--};s.start()}catch(e){}}
 function tune(name){if(!band||(cur&&cur.name===name)||(!cur&&!name))return;const now=ctx.currentTime,quick=name==='battle'||name==='guardian'||name==='bottie';if(cur){cur.fade(0,quick?.7:2.6);old.push(cur);cur=null}if(name&&TUNES[name]){const back=old.find(p=>p.name===name);if(back&&back.end>now+.2){back.dead=false;old.splice(old.indexOf(back),1);cur=back}else cur=band.player(name,now+(quick?.12:.7));cur.fade(1,quick?.3:3)}A.playing=name}
 function choose(){if(asked!==undefined)return asked;if(G.mode==='title')return'title';if(fight)return fight;if(G.battle&&G.battle.guardian)return G.battle.guardian.bottie||G.battle.guardian.sp==='BOTTIE'?'bottie':'guardian';if(G.battle&&G.battle.active)return'battle';if(ended>0)return A.playing;const p=G.player&&G.player.pos;if(!p||!G.world)return'title';const id=G.world.regionAt(p.x,p.z).id,sky=G.sky;if(id==='GLOOM'&&sky&&sky.dome===false)return sky.isNight?'night':'hope';if(sky&&sky.isNight&&id!=='GLOOM'&&id!=='BASE')return'night';return TUNE[id]||'meadow'}
 function beds(dt){const p=G.player&&G.player.pos,sky=G.sky;if(!p||!G.world)return;const id=G.world.regionAt(p.x,p.z).id,n=sky?sky.night||0:0,wet=sky?sky.wet||0:0,wk=sky&&sky.wind?sky.wind.k:.3,on=G.mode==='title'?.5:1;for(const b of BEDS)want[b]=0;
  want.wind=.05+.1*wk+(id==='PEAK'?.3:0)+(id==='WASTES'?.13:0)+clamp((p.y-45)/60,0,.2);want.wave=id==='SHORE'?.42*clamp(1-(p.x+430)/230,.12,1):0;want.rain=wet*(sky&&sky.weather==='snow'?0:.34);want.cricket=n>.5&&wet<.3&&id!=='PEAK'&&id!=='GLOOM'?.075*n:0;want.ember=id==='WASTES'?.1:0;want.gloom=id==='GLOOM'&&sky&&sky.dome!==false?.3:0;
  rivT-=dt;if(rivT<=0){rivT=.5;riv=0;const W=G.world.waterAt;if(W)for(let i=0;i<8;i++){const a=i*.785;for(const r of[5,13])if(W(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r)!==null)riv=Math.max(riv,r<8?1:.5)}}want.stream=id==='SHORE'?0:riv*.2;
  for(const b of BEDS){let k=bed_[b];if(!k){if(want[b]<.01)continue;const s=bed(b),B=ctx.createBuffer(1,s.length,SR);B.getChannelData(0).set(s);k=bed_[b]={g:ctx.createGain(),v:0,b:B,s:null};k.g.gain.value=0;k.g.connect(bedB);break}/* one new bed a frame */
   k.v=damp(k.v,want[b]*on,.9,dt);if(k.v>.004&&!k.s){k.s=ctx.createBufferSource();k.s.buffer=k.b;k.s.loop=true;k.s.connect(k.g);k.s.start(0,Math.random()*2)}else if(k.v<=.003&&k.s){k.s.stop();k.s.disconnect();k.s=null}k.g.gain.setTargetAtTime(k.v,ctx.currentTime,.12)}
  birdT-=dt;if(birdT<=0){birdT=2.5+Math.random()*6;const far={x:p.x+(Math.random()-.5)*30,y:p.y,z:p.z+(Math.random()-.5)*30},o={pos:far,vol:.7+Math.random()*.5,rate:.85+Math.random()*.35};if(wet>.4)birdT+=6;else if(n>.6){if(Math.random()<.3&&id!=='PEAK'&&id!=='WASTES')play('owl',o)}else if(id==='SHORE')play(Math.random()<.6?'gull':'bird2',o);else if(id==='GLOOM'){if(sky&&sky.dome===false)play('bird1',o)}else if(id==='WASTES'||id==='PEAK'){if(Math.random()<.25)play('bird2',Object.assign(o,{rate:.6}))}else play(Math.random()<.5?'bird1':'bird2',o)}}
 let rivT=0,riv=0,spare=0,asked1=false;
 /* the page's own say in how the phone treats its sound */
 const session=()=>{try{return navigator.audioSession||null}catch(e){return null}};
 function silent(on){const s=session();if(!s)return false;try{if(sess0===null)sess0=s.type||'auto';const t=on?'playback':sess0==='playback'?'auto':sess0;if(s.type!==t)s.type=t;return true}catch(e){return false}}
 const A={ctx:null,playing:null,unknown:{},names,moods:MOODS,calls,get canSilent(){const s=session();return!!s&&'type'in s},setSilent(on){silent(!!on);if(ctx)A.unlock()},
  voice(sp,mood='idle',o){if(!ctx||dead||ctx.state!=='running')return 0;try{return calls.say(sp,mood,o)}catch(e){return 0}},get ready(){return!!ctx&&ctx.state==='running'},play,
  music(n){asked=n===null||n===undefined?undefined:(n==='none'||n==='stop'||n===''?null:TUNES[n]?n:MNAME[n]!==undefined?MNAME[n]:undefined)},
  unlock(){if(dead)return;try{start();if(ctx&&ctx.state!=='running'){const p=ctx.resume();p&&p.catch&&p.catch(()=>{});const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,64,ctx.sampleRate);s.connect(ctx.destination);s.start()}}catch(e){}},
  setVolume(){vm=vs=-1},
  update(dt){if(!ctx||dead||ctx.state!=='running')return;try{const now=ctx.currentTime,set=G.save?G.save.d.set:{};
    if(set.music!==vm){vm=set.music;musB.gain.setTargetAtTime(1.2*vol(vm),now,.1)}if(set.sfx!==vs){vs=set.sfx;sfxB.gain.setTargetAtTime(1.15*vol(vs),now,.1)}
    if(calls.urgent()){}else if(warm<names.length){voice(names[warm],wv++);if(wv>=count(names[warm])){buffer(names[warm]);warm++;wv=0}}else if(warm===names.length){if(!band.warm())warm++}else if(((spare^=1)))calls.spare(); /* one small job a frame until everything is ready */
    calls.update(dt);keep(dt);
    autoT-=dt;ended-=dt;if(autoT<=0){autoT=.4;const c=choose();if(c!==auto){auto=c;autoT=c==='battle'?.4:1}tune(c)}
    if(now>dipT){const t=dipT>0&&now<dipT+.5?.09:.25;duck.gain.setTargetAtTime(G.mode==='talk'||G.mode==='menu'?.55:1,now,t);if(dipT>0&&now>dipT+1.2)dipT=-1;if(dipT>0)bedB.gain.setTargetAtTime(1,now,t)}
    if(cur)cur.run(now+.32);for(let i=old.length-1;i>=0;i--){const o=old[i];if(now>o.end+.1){o.kill();old.splice(i,1)}else if(o.end>now+.3)o.run(now+.32)}
    beds(dt)}catch(e){if(!A.err){A.err=String(e.stack||e);if(G.dev)console.error('audio',e)}}}};
 /* the first tap also carries the saved wish about the ring switch; it has to be inside a tap */
 const touch=()=>{if(!asked1){asked1=true;const s=G.save&&G.save.d&&G.save.d.set;if(s&&s.silent)silent(true)}A.unlock()};for(const e of['pointerdown','pointerup','touchend','keydown','click'])addEventListener(e,touch,{passive:true,capture:true});
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;try{if(document.hidden)ctx.suspend();else ctx.resume().catch(()=>{})}catch(e){}});
 const boss=o=>{const g=o&&o.g!==undefined?o.g:o;return g===4||g==='BOTTIE'||g&&(g.bottie||g.sp==='BOTTIE')?'bottie':'guardian'},over=()=>{if(fight){fight=null;ended=2.2}};
 G.on('battleStart',()=>{if(!fight)fight='battle';autoT=0});G.on('battleEnd',o=>{if(fight==='battle'||!o||o.won===false)over();else if(fight)over()});G.on('guardianStart',o=>{fight=boss(o);autoT=0});G.on('guardianLit',()=>{over();play('sigil')});G.on('faint',()=>{over();play('faint')});G.on('newgame',()=>{fight=null;asked=undefined});G.on('loaded',()=>{fight=null;asked=undefined});
 for(const[e,s]of[['joined','join'],['grown','grow'],['bond','bond'],['unbond','unbond'],['post','lantern'],['built','build'],['crafted','craft'],['spotted','spotted'],['calmed','calm'],['healed','heal'],['domeDown','dome'],['pluck','pluck'],['throw','throw'],['hurt','hurt']])G.on(e,()=>play(s));
 /* levels and pickups are not told during a fight, so they are not heard either: both wait for the quiet after it, once each */
 const fighting=()=>!!(fight||G.battle&&(G.battle.active||G.battle.guardian)),kept={pick:0,levelup:0};let keptT=0;const tell=n=>{if(fighting()){kept[n]=1;keptT=1.1}else play(n)};
 function keep(dt){if(!kept.pick&&!kept.levelup)return;const P=G.player;if(fighting()||!G.playing||P&&(P.frozen||P.dead)||G.story&&G.story.busy){keptT=Math.max(keptT,1.1);return}if((keptT-=dt)>0)return;const n=kept.pick?'pick':'levelup';kept[n]=0;keptT=n==='pick'?1.6:.5;play(n)}
 G.on('levelup',o=>{if(!(o&&o.quiet))tell('levelup')});G.on('gain',o=>{if(o&&!o.quiet)tell('pick')});for(const e of['newgame','loaded'])G.on(e,()=>{kept.pick=kept.levelup=0});
 return A}
