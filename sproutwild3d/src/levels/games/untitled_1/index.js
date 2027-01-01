/* `untitled_1` behind the one interface of the shell (shell.js). The title screen is the shell's: shell-title-untitled_1.js. Everything else: levels.js and level-*.js */
import {createLevels} from '../../levels.js';import {sp} from '../../../core/data.js';
export default G=>{let L=null;return{id:'untitled_1',title:'untitled_1',kind:'work',box:'It has no title because it is not finished.',colors:['#4b3f94','#ff9f5a'],
 who:s=>['GLIDE','DASH'].includes((sp(s)||{}).bond),menu:()=>null,get level(){return L},
 play(species,o={}){L=L||createLevels(G);L.guest=true;return new Promise(res=>{L.onExit=res;L.onQuit=()=>res({done:false});if(!L.play('untitled_1',species,{tune:o.tune}))res({done:false})})},
 update(dt){L&&L.now&&L.update(dt)},draw(){L&&L.now&&L.draw()},dispose(){if(L&&L.now)L.leave()}}};
