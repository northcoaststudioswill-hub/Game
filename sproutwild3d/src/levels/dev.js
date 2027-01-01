/* The whole game with G.levels on top, for tests only: tools/lab.mjs open(name,{levels:true}). The game that ships (src/main.js) knows nothing of it.
   In dev mode there is one hidden link: ...?dev&run#untitled_1,PECKLET or the small `;` in the lower left corner. */
import '../main.js';import {createLevels} from './levels.js';
const G=window.G,L=G.levels=createLevels(G),step=G.step;
/* while a level runs the valley stands still. Its day, its sprouts and its saves wait */
G.step=dt=>{if(!L.now)return step(dt);G.dt=dt;G.time+=dt;L.update(dt);G.audio.update(dt);G.input.endFrame&&G.input.endFrame()};
const go=()=>{const[w,s]=location.hash.slice(1).split(',');if(L.worlds.includes(w)){L.back=G.mode;L.play(w,s||'PECKLET')}};addEventListener('hashchange',go);
if(G.dev){const a=document.createElement('a');a.textContent=';';a.href='#untitled_1,FERNFANG';a.style.cssText='position:fixed;left:2px;bottom:0;z-index:30;color:#fff;opacity:.18;font:900 18px monospace;padding:10px;text-decoration:none';document.body.append(a);go()}
