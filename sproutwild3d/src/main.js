import {THREE} from './core/kit.js';import * as DATA from './core/data.js';import * as HEIGHT from './core/height.js';
import {createSave} from './core/save.js';import {createInteract} from './core/interact.js';import {createParty} from './core/party.js';
import {createWorld} from './world/terrain.js';import {createFlora} from './world/flora.js';import {createSky} from './world/sky.js';import {createFx} from './world/fx.js';import {createAudio} from './world/audio.js';
import {createChars} from './actors/chars.js';import {createCreatures} from './actors/creatures.js';
import {createInput} from './play/input.js';import {createPlayer} from './play/player.js';import {createSprouts} from './play/sprouts.js';import {createWild} from './play/wild.js';import {createBattle} from './play/battle.js';import {createGuardians} from './play/guardian.js';
import {createHome} from './home/home.js';import {createTown} from './home/town.js';import {createVisits} from './home/bottie-visits.js';import {createUI} from './ui/ui.js';import {createStory} from './core/story.js';
import {createInside} from './home/inside.js';import {createCottage} from './home/cottage.js';
import {createBond} from './play/bond.js';import {createPatch} from './ui/ui-patch.js';
import {createTricks} from './play/tricks.js';import {createGather} from './play/gather.js';
import {createRelay} from './home/relay.js';
import {createPranks} from './home/pranks.js';
import {createDesk} from './home/desk.js';import {createScraps} from './home/scraps.js';
const canvas=document.getElementById('game'),dev=/[?&]dev\b/.test(location.search);
const renderer=new THREE.WebGLRenderer({canvas,antialias:!dev,powerPreference:'high-performance'});renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const phone=matchMedia('(pointer:coarse)').matches,hooks={};
const G=window.G={THREE,DATA,HEIGHT,canvas,renderer,dev,phone,scene:new THREE.Scene(),camera:new THREE.PerspectiveCamera(58,1,.1,900),mode:'title',time:0,dt:0,ready:false,
 q:{shadow:phone?1024:2048,grass:phone?.55:1,view:phone?240:340,pixel:phone?1.75:2},
 on(e,f){(hooks[e]=hooks[e]||[]).push(f)},emit(e,a){for(const f of hooks[e]||[])try{f(a)}catch(x){console.error(e,x)}},
 get playing(){return G.mode==='play'},setMode(m){if(m===G.mode)return;const from=G.mode;G.mode=m;G.emit('mode',{from,to:m})}};
/* creation order matters: later systems may read earlier ones while being created */
const make=[['save',createSave],['input',createInput],['audio',createAudio],['world',createWorld],['sky',createSky],['fx',createFx],['flora',createFlora],['chars',createChars],['creatures',createCreatures],['interact',createInteract],['party',createParty],['pranks',createPranks],['player',createPlayer],['sprouts',createSprouts],['wild',createWild],['battle',createBattle],['guardians',createGuardians],['gather',createGather],['tricks',createTricks],['home',createHome],['desk',createDesk],['scraps',createScraps],['town',createTown],['relay',createRelay],['visits',createVisits],['inside',createInside],['cottage',createCottage],['bond',createBond],['ui',createUI],['patch',createPatch],['story',createStory]];
for(const[k,f]of make)G[k]=f(G);
/* update order */
const order=['input','story','inside','cottage','player','sprouts','wild','battle','guardians','gather','tricks','party','bond','home','town','relay','visits','desk','scraps','interact','pranks','world','flora','fx','sky','audio','patch','ui'];
G.step=dt=>{G.dt=dt;G.time+=dt;for(const k of order){const s=G[k];if(s&&s.update)try{s.update(dt)}catch(e){if(!G['_err'+k]){G['_err'+k]=1;console.error('update '+k,e)}}}if(G.mode==='play'&&!G.player.dead)G.save.tick(dt);/* writes the save every 20 seconds */G.input.endFrame&&G.input.endFrame()};
/* sky.js decides how often the shadows redraw */
G.draw=()=>{ if(G.sky.render)G.sky.render();else renderer.render(G.scene,G.camera)};
function size(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(dev?1:Math.min(devicePixelRatio,G.q.pixel*(G.q.auto||1)));renderer.setSize(w,h,false);G.camera.aspect=w/h;G.camera.fov=w<h?68:56;G.camera.updateProjectionMatrix();G.emit('resize',{w,h})}
addEventListener('resize',size);size();
G.startNew=(o={})=>{G.save.reset();G.emit('newgame',o);G.setMode('play')};
G.continueGame=()=>{G.save.load();G.emit('loaded');G.setMode('play')};
/* sculpt buddies ahead of time, one at a time, while you are reading or on the title, so the first meeting never stutters */
let warmT=2;const toWarm=DATA.SPECIES.map(s=>s.id);G.warm=dt=>{if(!toWarm.length||(warmT-=dt)>0||G.mode==='play'||G.mode==='build')return;warmT=.5;const p=G.player.pos,W=DATA.WILDS[HEIGHT.regionAt(p.x,p.z).id]||DATA.WILDS.MEADOW;let i=toWarm.findIndex(id=>W.t.some(q=>q[0]===id));G.creatures.warm([toWarm.splice(Math.max(0,i),1)[0]])};
let last=0;function frame(t){if(G.q.fps===30&&t-last<28){requestAnimationFrame(frame);return} /* the cool, battery-friendly picture */
 const dt=Math.min(.05,(t-last)/1000||0);last=t;G.step(dt);G.warm(dt);G.draw();requestAnimationFrame(frame)}
G.ready=true;G.emit('ready');if(!dev||/[?&]run\b/.test(location.search))requestAnimationFrame(frame);
