// Records the REAL game's mix sample-exact: the engine runs on an OfflineAudioContext that is advanced one picture at a time.
// node rec.mjs out.f32 "<scene>" [aud.js]
import { openGame } from './lib.mjs'; import fs from 'fs';
const [out,scene='charge',file,q='medium',music='0']=process.argv.slice(2);
const stub=file?{'audio/index.js':fs.readFileSync(file,'utf8'),}:{};
const g=await openGame({level:'store',floor:0,q,w:240,h:160,params:'audio=1'+(scene==='first'?'&entrance=1':''),stub}); const S={charge:3.2,far:2.5,cup:2,dresser:2.5,crowd:4,home:40,misc:7,first:8,centre:6}[scene];
const r=await g.eval(async([scene,S,music])=>{
 const O=new OfflineAudioContext(2,44100*(S+2),44100); Object.defineProperty(O,'state',{value:'running'}); window.AudioContext=function(){return O}; G.save.data.settings.music=+music;
 G.audio.unlock(); if(scene==='first'){await G.game.load('store',{floor:0});} for(let i=0;i<200&&Object.keys(G.audio.files).length<74;i++) await new Promise(r=>setTimeout(r,50));
 const ev=[]; for(const n of ['breath','centre:break','home:start','home:mend','home:end','entrance','smash','piece','player:clonk'])G.events.on(n,e=>ev.push([n,+O.currentTime.toFixed(4),e.type||e.mat||'',e.weight??+(e.r||0).toFixed(2),+(e.speed||0).toFixed(1)]));
 if(!['charge','crowd','home','misc','centre','first'].includes(scene)){const its=G.stock.items.filter(i=>i.alive&&i.type===({cup:'cup',dresser:'dresser',far:'dresser'})[scene]&&i.pos.y<5);const P=G.player;const it=its[3];window.IT=it;P.teleport(new G.THREE.Vector3(it.pos.x,.05,it.pos.z+(scene==='far'?30:6)),Math.PI);G.cam.snap?.();}
 if(scene==='home'){for(const i of G.stock.items)if(i.alive&&(i.i*.618)%1<.45){G.stock.smash(i,{quiet:true});G.game.ring(i.type,i.D.value);}G.game.setState('cutscene');G.stock.home.play();}
 let f=0;const N=Math.round(S*60);
 const step=()=>{ if(f===20&&!['charge','crowd','home','misc','centre','first'].includes(scene))G.stock.smash(IT,{dir:new G.THREE.Vector3(0,0,-1),speed:15,hit:null}); if(scene==='misc'){const p=G.player.pos.clone().add(new G.THREE.Vector3(0,1,-5));if(f===10)G.events.emit('fling',{type:'gnome',pos:p,speed:15,mat:'terracotta'});if(f===70)G.events.emit('rock',{type:'statue',pos:p,weight:16,speed:12});if(f>180&&f<340&&f%4===0)G.events.emit('topple',{type:'service',pos:p});if(f===380)G.events.emit('home:last',{pos:p});}
  if(scene==='centre'&&f===10){const c=G.stock.items.filter(i=>i.tag==='centre0'&&i.type==='plinth');for(const i of c)G.stock.smash(i,{dir:new G.THREE.Vector3(0,0,-1),speed:18});}
  if(scene==='crowd'&&f>10&&f%3===0){const a=G.stock.items.filter(i=>i.alive&&i.pos.y<5);for(let k=0;k<4;k++)G.stock.smash(a[(f*17+k*31)%a.length],{dir:new G.THREE.Vector3(0,0,-1),speed:15});} G.test.run(1/60,scene==='charge'?{move:{x:0,y:1},charge:true}:null); f++; };
 for(let i=1;i<=N;i++) O.suspend(i/60+.05).then(()=>{step();O.resume();});
 const b=await O.startRendering(); const a=b.getChannelData(0),c=b.getChannelData(1);const x=new Float32Array(a.length*2);for(let i=0;i<a.length;i++){x[2*i]=a[i];x[2*i+1]=c[i];}
 let s='';const u=new Uint8Array(x.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
 return {b:btoa(s),ev,log:G.audio.log.slice(-60),sc:G.time.scale,made:G.audio.foley?.made,err:G.errors.slice(0,4),files:Object.keys(G.audio.files).length};},[scene,S,music]);
fs.writeFileSync(out,Buffer.from(r.b,'base64')); fs.writeFileSync(out+'.json',JSON.stringify(r.ev)); console.log(scene,'events',r.ev.length,'made',r.made,'files',r.files,r.err.join('\n').slice(0,500)); if(['misc','centre','home','first'].includes(scene))console.log(r.log.map(x=>x.join(' ')).join(', ').slice(-900)); await g.close();
