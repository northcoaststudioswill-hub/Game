/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — sound, music, settings
   Everything is synthesized; there are no audio files.
   ===================================================================== */
'use strict';
const SET={sfx:8,music:6,voice:1,rumble:1,rounds:2,timer:60,cpu:3,shake:1,hc1:100,hc2:100,hazard:1,replay:1,prompts:0,blood:2,limbs:0,cb:0};
try{const s=JSON.parse(localStorage.getItem('lanternbay-v1')||'null');if(s)Object.assign(SET,s)}catch(e){}
function saveSet(){try{let o=SET;if(typeof pfStore==='function'){pfStore();o=Object.assign({},SET);for(const k of PKEYS)delete o[k]}localStorage.setItem('lanternbay-v1',JSON.stringify(o))}catch(e){}}
let ac=null;
function audioWake(){try{if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(AC)ac=new AC()}if(ac&&ac.state==='suspended')ac.resume()}catch(e){}}
function snd(f,d,f2,type,vol){if(!ac||!SET.sfx)return;vol=(vol||.05)*Math.pow(SET.sfx/10,1.5)*1.6;d=d||.08;try{const o=ac.createOscillator(),ga=ac.createGain(),t=ac.currentTime;o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);ga.gain.setValueAtTime(vol,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(ga);ga.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function noise(d,vol,freq,type){if(!ac||!SET.sfx)return;try{const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
 const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),ga=ac.createGain();s.buffer=b;fl.type=type||'lowpass';fl.frequency.value=freq||1200;ga.gain.value=(vol||.2)*Math.pow(SET.sfx/10,1.5);s.connect(fl);fl.connect(ga);ga.connect(ac.destination);s.start()}catch(e){}}
const SFX={
 swing:()=>noise(.09,.12,2600,'bandpass'),kick:()=>noise(.06,.1,1400,'bandpass'),
 hit:()=>{noise(.1,.6,900);noise(.05,.3,3000,'highpass');snd(170,.1,50,'square',.08)},big:()=>{noise(.22,.9,600);noise(.07,.4,2600,'highpass');snd(120,.24,30,'sawtooth',.12);snd(60,.3,28,'sine',.16)},crk:()=>{snd(1400,.05,300,'square',.06);noise(.04,.4,4000,'highpass')},
 block:()=>{snd(900,.05,500,'triangle',.07);noise(.05,.22,3200,'highpass')},gi:()=>{snd(1300,.2,2600,'triangle',.09);snd(650,.14,1300,'square',.04)},
 brk:()=>{snd(300,.3,60,'sawtooth',.09);noise(.25,.5,2000)},thud:()=>noise(.14,.5,300),grab:()=>snd(220,.08,330,'square',.05),
 sp:()=>snd(500,.16,1100,'sawtooth',.05),shot:()=>snd(900,.12,300,'square',.04),sup:()=>{snd(120,.7,900,'sawtooth',.09);snd(240,.7,1800,'square',.04)},
 boom:()=>{noise(.6,.9,400);snd(90,.6,30,'sawtooth',.12)},ko:()=>{snd(400,.9,50,'sawtooth',.1);noise(.5,.7,700)},splash:()=>noise(.5,.6,1800,'bandpass'),
 move:()=>snd(520,.04,0,'square',.03),ok:()=>snd(700,.07,1050,'square',.04),back:()=>snd(400,.07,260,'square',.04),bell:()=>{snd(880,.5,0,'triangle',.08);snd(1320,.5,0,'triangle',.04)},
 wall:()=>{noise(.12,.6,500);snd(200,.1,90,'square',.05)},zap:()=>snd(1800,.15,200,'sawtooth',.05)};
function sfx(n){const f=SFX[n];if(f)f()}
/* the announcer: the device's own voice, if it has one */
function say(txt){if(!SET.voice||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(txt.toLowerCase());u.rate=1.05;u.pitch=.6;u.volume=Math.min(1,SET.sfx/8);speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
/* ---- music: Knockout's chiptune, note for note. Its menu song plays on the menus and its fight song in every fight,
   through Knockout's own little sequencer (triangle bass, square lead, kick, snare and hat). ---- */
const N=n=>440*Math.pow(2,(n-69)/12);
const SONGS={
 fight:{bpm:148,bass:[45,45,57,45,45,57,45,55,41,41,53,41,41,53,41,52,43,43,55,43,43,55,43,50,40,40,52,40,40,52,44,47],
  lead:[76,0,76,74,76,0,81,0,79,0,76,0,74,76,0,0,77,0,77,76,77,0,81,0,84,0,81,0,77,0,0,0,79,0,79,77,79,0,83,0,86,0,83,0,79,0,0,0,76,0,80,0,83,0,88,0,86,0,83,0,80,0,76,0],drum:'k.h.s.h.k.k.s.hh'},
 menu:{bpm:104,bass:[45,0,52,0,45,0,52,0,41,0,48,0,41,0,48,0,36,0,43,0,36,0,43,0,43,0,50,0,43,0,47,0],
  lead:[69,72,76,81,76,72,69,72,76,81,84,81,76,72,76,0,65,69,72,77,72,69,65,69,72,77,81,77,72,69,72,0,64,67,72,76,72,67,64,67,72,76,79,76,72,67,72,0,67,71,74,79,74,71,67,71,74,79,83,79,74,71,74,0],drum:'k...h...k.h.h...'}};
const MU={next:0,step:0,song:'',mg:null,nb:null};let musT=null,musKey='';
function mnote(type,f,t,d,v,f2){const o=ac.createOscillator(),ga=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);ga.gain.setValueAtTime(v,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(ga);ga.connect(MU.mg);o.start(t);o.stop(t+d+.02)}
function mnoise(t,d,v,hp){if(!MU.nb){const n=ac.sampleRate*.2|0;MU.nb=ac.createBuffer(1,n,ac.sampleRate);const ch=MU.nb.getChannelData(0);for(let i=0;i<n;i++)ch[i]=Math.random()*2-1}
 const q=ac.createBufferSource(),f=ac.createBiquadFilter(),ga=ac.createGain();q.buffer=MU.nb;f.type='highpass';f.frequency.value=hp;ga.gain.setValueAtTime(v,t);ga.gain.exponentialRampToValueAtTime(.001,t+d);q.connect(f);f.connect(ga);ga.connect(MU.mg);q.start(t);q.stop(t+d+.02)}
function musTick(){try{if(!ac||ac.state!=='running'||document.hidden)return;const vol=SET.music;
 if(!MU.mg){MU.mg=ac.createGain();MU.mg.connect(ac.destination)}MU.mg.gain.value=Math.pow(vol/10,2)*.5*(typeof G!=='undefined'&&G.pause?.4:1);if(!vol)return;
 const nm=musKey==='menu'?'menu':'fight';if(nm!==MU.song){MU.song=nm;MU.step=0;MU.next=ac.currentTime+.08}if(MU.next<ac.currentTime-.2)MU.next=ac.currentTime+.05;
 const S=SONGS[nm],sd=60/S.bpm/4;
 while(MU.next<ac.currentTime+.14){const i=MU.step,t=MU.next,b=(i&1)?0:S.bass[(i>>1)%S.bass.length],l=S.lead[i%S.lead.length],dr=S.drum[i%S.drum.length];
  if(b)mnote('triangle',N(b),t,sd*1.8,.22);if(l)mnote('square',N(l),t,sd*(nm==='menu'?1.6:1.1),.05);
  if(dr==='k')mnote('sine',130,t,.11,.3,40);else if(dr==='s')mnoise(t,.09,.12,1500);else if(dr==='h')mnoise(t,.03,.05,6000);
  MU.next+=sd;MU.step++}}catch(e){}}
/* key is 'menu', or a stage's side for a fight; every fight gets Knockout's fight song */
function music(key){if(!key)return;musKey=key;if(!musT)musT=setInterval(musTick,25)}
