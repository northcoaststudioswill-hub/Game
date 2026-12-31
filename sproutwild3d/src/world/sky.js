import {THREE} from '../core/kit.js';
export function createSky(G){G.scene.background=new THREE.Color('#9fd4f4');G.scene.fog=new THREE.Fog('#bfe0f0',60,320);const h=new THREE.HemisphereLight('#dff0ff','#7a8a58',1.5),s=new THREE.DirectionalLight('#fff0d0',2.4);G.scene.add(h,s,s.target);
 const S={hour:10,sun:s,get isNight(){return S.hour<5.5||S.hour>20},setHour(v){S.hour=v},weather:'clear',setWeather(w){S.weather=w},domeDown(){},update(dt){S.hour=(S.hour+dt/40)%24;const p=G.player.pos;s.target.position.copy(p);s.position.set(p.x+40,p.y+70,p.z+30)}};return S}
