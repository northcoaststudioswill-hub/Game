/* The music of a level: two tunes that start on the same beat. The second one comes in on top as you get further. Nothing stops it, not even a crash.
   Written like audio-tunes.js, played by the valley's own band (audio-band.js), 120 beats a minute, so a run of 6 m/s is 3 m a beat. */
import {TUNES} from '../world/audio-tunes.js';import {makeBand} from '../world/audio-band.js';
const PEN=[0,2,4,5,7,9,11],T=o=>Object.assign({bpm:120,key:60,sc:PEN,n:8,pad:0,arpv:0,basv:0,g:1,leadv:.4,swing:0,drums:null},o);
TUNES.code_a=T({lead:['mar','mar'],arp:['mar','0 . 2 1 . 2 3 .'],arpv:.26,bass:'0 . . 0 . 1 0 .',basv:.34,pads:'cho',pad:.10,drums:'k . h k s . h h',dv:.34,form:'r',
 A:'1 - - - - - - - |'.repeat(8),ca:'1 1 6 6 4 4 5 5',B:'1 - - - - - - - |'.repeat(8),cb:'1 1 6 6 4 4 5 5'});
TUNES.code_b=T({lead:['kal','bel'],arp:['mar','. . . . . . . .'],bass:'. . . . . . . .',pads:'pad',leadv:.5,form:'AB',
 A:'5 . 5 6 . 5 3 . | 2 - 3 . 5 - . . | 6 . 6 8 . 6 5 . | 3 - - . . . . . | 6 . 6 5 . 4 6 . | 8 - 6 . 5 - . . | 5 . 4 3 . 2 5 . | 2 - - . 5 6 7 . ',ca:'1 1 6 6 4 4 5 5',
 B:'8 - . 8 10 - 9 8 | 6 - . 5 6 - - . | 8 - . 8 10 - 9 8 | 13 - 12 - 10 - - . | 11 - . 10 9 - 8 . | 6 - 8 - 9 - . . | 9 . 9 8 . 9 7 . | 8 - - - - . . . ',cb:'1 1 6 6 4 4 5 5'});
export function createTune(G){let a=null,b=null,g=null,at=0,band=null;const X={at:0,k:0,start(){const c=G.audio&&G.audio.ctx;if(!c||c.state!=='running'||a)return;try{g=c.createGain();g.gain.value=.42*Math.pow(((G.save&&G.save.d&&G.save.d.set.music)??7)/10*1.25,1.6);g.connect(c.destination);band=makeBand(c,g);at=c.currentTime+.12;a=band.player('code_a',at);b=band.player('code_b',at);a.fade(1,.05);b.g.gain.value=0;X.at=at}catch(e){a=null}},
 /* where in the beat we are, 0..1, by the clock you hear; or by the level's own if there is no sound */
 beat(t){const c=a&&G.audio.ctx;return((c?Math.max(0,c.currentTime-at):t)*2)},
 update(more){if(!a){X.start();return}try{const n=G.audio.ctx.currentTime+.3;a.run(n);b.run(n);if(more!==X.k){X.k=more;b.fade(more,1.5);b.dead=false}}catch(e){}},
 stop(){if(!a)return;try{const c=G.audio.ctx,q=g,p=[a,b];q.gain.setTargetAtTime(0,c.currentTime,.15);setTimeout(()=>{for(const m of p)m.kill();q.disconnect()},900)}catch(e){}a=b=g=null;band=null;X.k=0}};return X}
