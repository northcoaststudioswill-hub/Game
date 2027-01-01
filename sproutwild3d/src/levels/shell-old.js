/* untitled_1 as it was, a guest behind the one interface, until its own file is there (level-game.js or games/untitled_1/index.js) */
import {createLevels} from './levels.js';import {sp} from '../core/data.js';
export default G=>{let L=null,end=null;return{id:'untitled_1',title:'untitled_1',box:'It has no title because it is not finished.',colors:['#4b3f94','#ff9f5a'],who:s=>['GLIDE','DASH'].includes((sp(s)||{}).bond),menu:()=>null,
 play(species){L=L||createLevels(G);return new Promise(res=>{const fin=r=>{if(end){end=null;res(r)}};end=fin;L.onQuit=()=>fin({done:false});L.onEnd=n=>{const S=n.S;setTimeout(()=>fin({done:true,time:S.run,note:S.crashes?'Works on my machine.':'Shipped it.'}),1300)};L.play('untitled_1',species,{gates:true,stay:true})})},
 update(dt){L&&L.now&&L.update(dt)},draw(){L&&L.now&&L.draw()},dispose(){const d=G.shell&&G.shell.draw;if(L&&L.now)L.leave();if(d)G.draw=d;G.mode='level'}}};
