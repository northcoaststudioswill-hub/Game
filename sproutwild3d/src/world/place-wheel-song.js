/* What the wheel sounds like: rust, and the one song OOMPAPAW knows. The wheel's speed is the song's speed; when the wheel stops the song sags after it and goes out.
   createSong(G,K) -> {creak(at,k), run(dt,at,speed 0..1.4)}   Two old reeds and a filter, made on the spot, so nothing is added to audio-sfx.js. While it plays the valley's own music waits. Never throws. */
import {damp} from '../core/kit.js';
/* half steps over middle C, one bar a string of three: '.' holds. A slow waltz that never quite finds its ending */
const AIR=[[5,9,12],[12,-1,9],[10,9,7],[9,-1,-1],[5,9,12],[14,12,10],[9,10,7],[5,-1,-1],[10,10,14],[14,-1,10],[9,9,12],[12,-1,9],[7,9,10],[10,9,7],[4,7,4],[5,-1,-1]],BASS=[-7,0,0,-7,-7,-2,0,-7,-2,-2,-7,-7,0,0,0,-7],PAH={'-7':[-3,0],'0':[-2,4],'-2':[2,5]};
export function createSong(G,K){let beat=0,at0=0,sp=0,mine=false,rest=0,cT=0;const hz=n=>261.63*Math.pow(2,n/12);
 const ear=(at,soft=260)=>{const A=G.audio,c=A&&A.ctx;if(!c||c.state!=='running'||!G.player)return 0;const s=G.save.d.set,v=Math.pow(Math.max(0,Math.min(1,(s&&s.sfx!==undefined?s.sfx:7)/10)),1.6),p=G.player.pos,D=Math.hypot(at.x-p.x,at.y-p.y,at.z-p.z);return D>75?0:v/(1+D*D/soft)};
 function reed(at,f0,f1,t0,d,v,wave,cut){const c=G.audio.ctx,t=c.currentTime+t0,g=c.createGain(),l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v,t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);l.connect(g);g.connect(c.destination);
  for(const k of[-7,6]){const o=c.createOscillator();o.type=wave;o.detune.value=k;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+d);o.connect(l);o.start(t);o.stop(t+d+.02);o.onended=()=>{try{o.disconnect();if(k>0){g.disconnect();l.disconnect()}}catch(e){}}}}
 return{get beat(){return beat},
  /* a groan with a squeal on top of it. k .3 a breath of wind, 1 the whole wheel */
  creak(at,k=1){try{const now=G.time;if(now-cT<.12)return;cT=now;const v=ear(at,400);if(!v)return;const f=150+Math.random()*60,d=.35+.5*k;reed(at,f,f*(.72+Math.random()*.2),0,d,.05*k*v,'sawtooth',900);reed(at,f*5.1,f*(5.9+Math.random()*1.4),d*.3,d*.6,.012*k*v,'triangle',3200)}catch(e){}},
  run(dt,at,want){sp=damp(sp,want,want>sp?1.6:2.6,dt);const on=!!at&&sp>.06&&!K.busy();if(on&&!mine&&K.d<34){mine=true;try{G.audio.music('none')}catch(e){}}rest=on?0:rest+dt;if(mine&&(rest>2.5||K.d>40)){mine=false;try{G.audio.music(null)}catch(e){}}
   if(!on)return;beat+=dt*sp*3/1.45;const b=Math.floor(beat);if(b===at0)return;at0=b;const v=ear(at);if(!v)return;const bar=Math.floor(b/3)%16,q=b%3,len=1.45/3/Math.max(.35,sp),sag=.62+.38*Math.min(1,sp*1.25),lo=BASS[bar],end=want<.05?.8:1;
   try{const n=AIR[bar][q];if(!q)reed(at,hz(lo-12)*sag,hz(lo-12)*sag*end,0,len*.7,.10*v,'triangle',700);else for(const p of PAH[lo])reed(at,hz(p)*sag,hz(p)*sag*end,0,len*.36,.022*v,'sawtooth',1500);
    if(n>=0){const hold=AIR[bar][q+1]===-1?AIR[bar][q+2]===-1?2.8:1.8:.88;reed(at,hz(n)*sag,hz(n)*sag*end,0,len*hold,.036*v,'sawtooth',2300)}}catch(e){}},
  hush(){sp=0;if(mine){mine=false;try{G.audio.music(null)}catch(e){}}}}}
