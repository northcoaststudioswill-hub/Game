/* `untitled_1` alone on a page, no desk and no title: node tools/proto.mjs out.html --side. The cross changes the buddy. For tests, and for trying the feel quickly.
   #FERNFANG  who runs    #PECKLET,floaty  the other jump    #PECKLET,snappy,4  from the fifth floppy on */
import {THREE} from '../core/kit.js';import * as DATA from '../core/data.js';import {createCreatures} from '../actors/creatures.js';import {createAudio} from '../world/audio.js';import {createLevels} from './levels.js';
const canvas=document.getElementById('game'),dev=/[?&]dev\b/.test(location.search),phone=matchMedia('(pointer:coarse)').matches,hooks={};
const renderer=new THREE.WebGLRenderer({canvas,antialias:!dev,powerPreference:'high-performance'});
const G=window.G={THREE,DATA,canvas,renderer,dev:true,phone,scene:new THREE.Scene(),mode:'level',time:0,dt:0,on(e,f){(hooks[e]=hooks[e]||[]).push(f)},emit(e,a){for(const f of hooks[e]||[])f(a)},setMode(m){G.mode=m},draw(){}};
G.audio=createAudio(G);G.creatures=createCreatures(G);const L=G.levels=createLevels(G),PAIR=['PECKLET','FERNFANG'];
const size=()=>{renderer.setPixelRatio(dev?1:Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight,false)};addEventListener('resize',size);size();
const h=location.hash.slice(1).split(','),o={stay:true,tune:h[1]||undefined,at:+h[2]||0};let who=h[0]||PAIR[0];const go=()=>L.play('untitled_1',who,o);
L.onExit=go;L.onQuit=()=>{who=PAIR[(PAIR.indexOf(who)+1)%2];go()};
G.step=dt=>{G.dt=dt;G.time+=dt;L.update(dt);G.audio.update(dt)};
go();let last=0;const frame=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;G.step(dt);G.draw();requestAnimationFrame(frame)};G.ready=true;if(!dev||/[?&]run\b/.test(location.search))requestAnimationFrame(frame);
