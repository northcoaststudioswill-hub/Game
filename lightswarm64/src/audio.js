/* =====================================================================
   LIGHTSWARM 64 - sound
   The console's own two voices (a tone and a noise burst), as in
   Rootdeep 64. The cartridge calls snd() and noise() with the same
   arguments it always did. Volume is a setting (0-10) kept in the save.
   ===================================================================== */
'use strict';
let ac=null;
function audioWake(){try{if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(AC)ac=new AC()}if(ac&&ac.state==='suspended')ac.resume()}catch(e){}}
function sfxVol(){const v=SV&&SV.vol!==undefined?SV.vol:7;return Math.pow(v/10,1.5)*1.4}
function snd(f,d=.08,f2=0,type='square',vol=.045){if(!ac)return;const k=sfxVol();if(k<=0)return;vol*=k;try{const o=ac.createOscillator(),ga=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);ga.gain.setValueAtTime(vol,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(ga);ga.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function noise(d=.05,vol=.2,freq=2000,type='highpass'){if(!ac)return;const k=sfxVol();if(k<=0)return;try{const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
 const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),ga=ac.createGain();s.buffer=b;fl.type=type;fl.frequency.value=freq;ga.gain.value=vol*k*.36;s.connect(fl);fl.connect(ga);ga.connect(ac.destination);s.start()}catch(e){}}
