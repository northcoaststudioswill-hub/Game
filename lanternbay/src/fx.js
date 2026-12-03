/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — sound, music, settings
   Everything is synthesized; there are no audio files.
   ===================================================================== */
'use strict';
const SET={sfx:8,music:6,voice:1,rumble:1,rounds:2,timer:60,cpu:3,shake:1};
try{const s=JSON.parse(localStorage.getItem('lanternbay-v1')||'null');if(s)Object.assign(SET,s)}catch(e){}
function saveSet(){try{localStorage.setItem('lanternbay-v1',JSON.stringify(SET))}catch(e){}}
let ac=null;
function audioWake(){try{if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(AC)ac=new AC()}if(ac&&ac.state==='suspended')ac.resume()}catch(e){}}
function snd(f,d,f2,type,vol){if(!ac||!SET.sfx)return;vol=(vol||.05)*Math.pow(SET.sfx/10,1.5)*1.6;d=d||.08;try{const o=ac.createOscillator(),ga=ac.createGain(),t=ac.currentTime;o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);ga.gain.setValueAtTime(vol,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(ga);ga.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function noise(d,vol,freq,type){if(!ac||!SET.sfx)return;try{const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
 const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),ga=ac.createGain();s.buffer=b;fl.type=type||'lowpass';fl.frequency.value=freq||1200;ga.gain.value=(vol||.2)*Math.pow(SET.sfx/10,1.5);s.connect(fl);fl.connect(ga);ga.connect(ac.destination);s.start()}catch(e){}}
const SFX={
 swing:()=>noise(.09,.12,2600,'bandpass'),kick:()=>noise(.06,.1,1400,'bandpass'),
 hit:()=>{noise(.1,.5,900);snd(160,.09,60,'square',.06)},big:()=>{noise(.2,.75,600);snd(110,.2,38,'sawtooth',.09)},
 block:()=>{snd(900,.05,500,'triangle',.07);noise(.05,.22,3200,'highpass')},gi:()=>{snd(1300,.2,2600,'triangle',.09);snd(650,.14,1300,'square',.04)},
 brk:()=>{snd(300,.3,60,'sawtooth',.09);noise(.25,.5,2000)},thud:()=>noise(.14,.5,300),grab:()=>snd(220,.08,330,'square',.05),
 sp:()=>snd(500,.16,1100,'sawtooth',.05),shot:()=>snd(900,.12,300,'square',.04),sup:()=>{snd(120,.7,900,'sawtooth',.09);snd(240,.7,1800,'square',.04)},
 boom:()=>{noise(.6,.9,400);snd(90,.6,30,'sawtooth',.12)},ko:()=>{snd(400,.9,50,'sawtooth',.1);noise(.5,.7,700)},splash:()=>noise(.5,.6,1800,'bandpass'),
 move:()=>snd(520,.04,0,'square',.03),ok:()=>snd(700,.07,1050,'square',.04),back:()=>snd(400,.07,260,'square',.04),bell:()=>{snd(880,.5,0,'triangle',.08);snd(1320,.5,0,'triangle',.04)},
 wall:()=>{noise(.12,.6,500);snd(200,.1,90,'square',.05)},zap:()=>snd(1800,.15,200,'sawtooth',.05)};
function sfx(n){const f=SFX[n];if(f)f()}
/* the announcer: the device's own voice, if it has one */
function say(txt){if(!SET.voice||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(txt.toLowerCase());u.rate=1.05;u.pitch=.6;u.volume=Math.min(1,SET.sfx/8);speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
/* ---- music: a three-voice step sequencer. One theme per universe, one for the menus. ---- */
const N=n=>n<0?0:55*Math.pow(2,n/12);
const SONGS={
 menu:{bpm:104,bass:[0,-1,0,-1,3,-1,3,-1,5,-1,5,-1,7,-1,5,3],lead:[12,-1,15,17,-1,15,12,-1,10,-1,12,15,-1,12,10,7,12,-1,15,17,-1,19,17,-1,15,-1,12,10,-1,7,10,-1]},
 PL:{bpm:150,bass:[0,0,12,0,0,12,0,10,-2,-2,10,-2,3,3,15,5],lead:[12,-1,15,12,19,-1,17,15,-1,12,15,17,-1,15,12,10,12,-1,15,12,22,-1,19,17,-1,15,17,19,-1,24,22,19]},
 MB:{bpm:164,bass:[2,14,2,14,5,17,5,17,-3,9,-3,9,0,12,0,7],lead:[14,17,-1,14,21,-1,17,14,16,-1,12,16,19,-1,16,12,14,17,-1,21,26,-1,24,21,19,-1,16,19,24,21,19,16]}};
let musT=null,musKey='',musI=0;
function music(key){if(key===musKey)return;musKey=key;musI=0;if(musT){clearInterval(musT);musT=null}const S=SONGS[key];if(!S)return;
 const step=60/S.bpm/2;musT=setInterval(()=>{if(!ac||!SET.music||document.hidden)return;const v=Math.pow(SET.music/10,1.5)*.5,i=musI++,t=ac.currentTime;
  const tone=(f,d,type,vol)=>{if(!f)return;try{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol*v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}};
  tone(N(S.bass[i%S.bass.length]),step*.9,'triangle',.16);const l=S.lead[i%S.lead.length];if(l>=0)tone(N(l+12),step*1.4,'square',.045);
  if(i%2===0&&key!=='menu')try{const n=Math.ceil(ac.sampleRate*.03),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let j=0;j<n;j++)ch[j]=(Math.random()*2-1)*(1-j/n);const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=(i%4===2?.09:.035)*v;s.connect(g);g.connect(ac.destination);s.start()}catch(e){}},step*1000)}
