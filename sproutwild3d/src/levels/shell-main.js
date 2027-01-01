/* games/desk-proto.html: Will's desk, the dive, the title screens, his little games. Nothing of the valley. tools/proto.mjs packs it.
   ?dev                 no clock of its own (tests call G.step and G.draw)      ?dev&run   with a clock
   ?own=untitled_1,two_hills   only these boxes on the shelf (left out: all)
   #two_hills,PECKLET   straight into a game      #title:two_hills   straight to its title screen */
import {THREE} from '../core/kit.js';import * as DATA from '../core/data.js';import {createCreatures} from '../actors/creatures.js';import {createChars} from '../actors/chars.js';import {createAudio} from '../world/audio.js';import {createShell} from './shell.js';import GAMES from './shell-games.js';
const canvas=document.getElementById('game'),dev=/[?&]dev\b/.test(location.search),phone=matchMedia('(pointer:coarse)').matches,hooks={};
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.toneMapping=THREE.NoToneMapping;renderer.shadowMap.enabled=false;
const G=window.G={THREE,DATA,canvas,renderer,dev:true,phone,scene:new THREE.Scene(),mode:'level',time:0,dt:0,on(e,f){(hooks[e]=hooks[e]||[]).push(f)},emit(e,a){for(const f of hooks[e]||[])f(a)},setMode(m){G.mode=m},draw(){}};
const size=()=>{renderer.setPixelRatio(dev?1:Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight,false)};addEventListener('resize',size);size();
G.audio=createAudio(G);G.creatures=createCreatures(G);G.chars=createChars(G);
const KEY='desk-proto-best',store={get(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}},set(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}}};
const S=createShell(G,GAMES,{buddies:['PECKLET','CUYAPUP','FERNFANG','HONKOLITH','BESSLING','GRASSKIN','PYTHORN','CLOVERIMP'],store,owned:(/[?&]own=([\w,]+)/.exec(location.search)||[])[1]?.split(',')});
G.draw=S.draw;G.step=dt=>{dt=Math.min(dt,.05);G.dt=dt;G.time+=dt;S.step(dt);G.audio.update(dt)};
const h=decodeURIComponent(location.hash.slice(1));if(h.startsWith('title:')){S.pick(Math.max(0,S.games.findIndex(g=>g.id===h.slice(6))));S.enter();G.step(.05);G.step(.05);G.step(.05);G.step(.05);S.skip()}else if(h){const[a,b]=h.split(',');S.go(a,b||'PECKLET')}
let last=0;const frame=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;G.step(dt);S.draw();requestAnimationFrame(frame)};G.ready=true;if(!dev||/[?&]run\b/.test(location.search))requestAnimationFrame(frame);
