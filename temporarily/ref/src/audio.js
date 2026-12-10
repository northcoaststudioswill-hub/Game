/* ================================================================
   MISTAKE BAY - sound and voices.
   VOICES: every character is given a different spoken voice from the
   ones this device has (LE.VP says what each one should sound like),
   plus their own pitch and speed. If the device has no spoken voices,
   or they will not start, each character falls back to a cartoon voice
   synthesized here: their own pitch, timbre and pace, shaped by the
   vowels of the line. Something is always heard.
   The audience, bleep and stings are synthesized too.
   ================================================================ */
(function(){
const LE=globalThis.LE,A=LE.Audio={on:true,voice:'speech',ctx:null,broken:false,map:{},ready:false};
/* g: m / f / x (creature or machine). want: voice names to try first, best first. */
const F='Samantha|Karen|Moira|Tessa|Victoria|Kathy|Fiona|Susan|Zira|Hazel|Allison|Ava|Serena|Nicky|Catherine|Martha|Aria|Jenny|Michelle|Sonia|Libby|Female|Flo|Sandy|Shelley|Google US English',
 M='Daniel|Alex|Fred|Rishi|Ralph|Albert|David|Mark|George|Aaron|Arthur|Gordon|Oliver|Tom|Lee|Bruce|Guy|Ryan|Eric|Male|Eddy|Reed|Rocko|Junior|Grandpa';
LE.VP={
 narr:{g:'m',want:'Daniel|Arthur|Oliver|Gordon|George|UK English Male'},
 triston:{g:'m',want:'Eddy|Rocko|Ryan|Guy'},bobby:{g:'m',want:'Tom|Alex|Evan|Reed'},kyron:{g:'m',want:'Rocko|Bruce|Ralph|Fred'},keith:{g:'m',want:'Eddy|Aaron|Daniel|Guy'},scap:{g:'m',want:'Junior|Ryan|Nathan|Eddy'},sav:{g:'m',want:'Evan|Nathan|Alex|Daniel|Tom'},zeke:{g:'m',want:'Aaron|Alex|Tom|Guy|Mark'},june:{g:'f',want:'Samantha|Ava|Allison|Aria|Jenny|Zira'},brick:{g:'m',want:'Bruce|Reed|Eddy|David|Fred'},gary:{g:'m',want:'Ralph|Albert|Rocko|George'},
 beef:{g:'x',want:'Bad News|Bahh|Albert|Ralph'},cache:{g:'x',want:'Zarvox|Trinoids|Fred|Junior'},glenn:{g:'m',want:'Arthur|Daniel|Gordon|George|UK English Male|Oliver'},trish:{g:'f',want:'Kathy|Nicky|Michelle|Susan|Victoria'},
 vern:{g:'m',want:'Fred|Albert|Ralph|Mark'},desmond:{g:'m',want:'Rishi|Tom|Lee|Eric'},volt:{g:'m',want:'Junior|Eddy|Ryan|Guy'},linda:{g:'f',want:'Moira|Fiona|Tessa|Hazel|Serena|UK English Female|Karen'},
 hank:{g:'m',want:'Grandpa|Ralph|Bruce'},piper:{g:'f',want:'Flo|Sandy|Shelley|Karen'},merv:{g:'x',want:'Cellos|Bad News|Ralph'},soggy:{g:'x',want:'Bubbles|Bahh|Albert'},todd:{g:'m',want:'Reed|Tom|Ryan'},pappy:{g:'m',want:'Grandpa|Albert'},
 rhett:{g:'m',want:'Daniel|Oliver|Arthur|Lee|Aaron'},sum:{g:'f',want:'Serena|Martha|Catherine|Victoria|Hazel'},mort:{g:'m',want:'Jester|Rocko|Fred'},reggie:{g:'m',want:'Oliver|Arthur|Daniel|Gordon'},champ:{g:'f',want:'Tessa|Karen|Sonia'},
 guy:{g:'x',want:'Whisper|Fred'},grunk:{g:'x',want:'Bad News|Ralph|Albert'},page:{g:'f',want:'Good News|Princess|Kathy|Samantha'},sparkl:{g:'x',want:'Bubbles|Princess|Junior|Bells'},feed:{g:'x',want:'Zarvox|Organ|Cellos|Trinoids'},
 ted:{g:'m',want:'Whisper|Eddy|Fred'},jan:{g:'f',want:'Sandy|Shelley|Susan|Allison'},chyron:{g:'m',want:'Alex|David|Mark|Guy|Google US'},hustle:{g:'m',want:'Rocko|Eddy|Ryan'},jawson:{g:'m',want:'Ralph|Bruce'},
 snake:{g:'x',want:'Trinoids|Whisper|Zarvox'},general:{g:'m',want:'Bruce|Ralph|George'},coach:{g:'m',want:'Rocko|Reed|Eric'},oldhead:{g:'m',want:'Grandpa|Albert|Lee'},tony:{g:'m',want:'Eddy|Fred|Tom'},goose:{g:'x',want:'Boing|Bahh|Jester'},
 cal:{g:'m',want:'Lee|Tom|Aaron'},hex:{g:'f',want:'Grandma|Moira|Martha'},digger:{g:'m',want:'Albert|Ralph|Gordon'},countess:{g:'f',want:'Fiona|Serena|Catherine|Libby'},brood:{g:'m',want:'Oliver|Daniel|Arthur'},nova:{g:'f',want:'Nicky|Ava|Aria|Jenny'},
 Hal:{g:'m',want:'Alex|David|Aaron|Mark|Google US'},Nigel:{g:'m',want:'Daniel|Arthur|Oliver|Gordon|UK English Male|George'},Tess:{g:'f',want:'Allison|Ava|Samantha|Jenny|Sonia'}};
/* unlock audio: resume the context, and on phones play a silent looping clip so the mute switch does not silence the show */
A.init=function(){try{if(!A.ctx)A.ctx=new (window.AudioContext||window.webkitAudioContext)();if(A.ctx.state!=='running')A.ctx.resume()}catch(e){}
 if(!A.unmute){try{const n=2205,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>{for(let i=0;i<s.length;i++)b[o+i]=s.charCodeAt(i)};w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,22050,true);v.setUint32(28,22050,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);
   let s='';for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);const el=new Audio('data:audio/wav;base64,'+btoa(s));el.loop=true;el.setAttribute('playsinline','');el.play().catch(()=>{});A.unmute=el}catch(e){}}
 A.assign();try{if(window.speechSynthesis&&!A.primed){A.primed=true;const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(e){}};
/* hand every character a different device voice. Only natural-sounding ones: the novelty and old robotic voices are never used. */
const BAD=/Zarvox|Trinoids|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Organ|Whisper|Jester|Good News|Wobble|Superstar|Albert|Fred|Ralph|Junior|Kathy|Princess|Deranged|Hysterical|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Bruce|Vicki|Agnes|eSpeak|Compact|Novelty/i,
 GOOD=/Premium|Enhanced|Natural|Neural|Online|Siri/i,ACC={narr:'GB',glenn:'GB',Nigel:'GB',reggie:'GB',brood:'GB',countess:'GB',sum:'GB',linda:'IE',hex:'IE',champ:'AU',rhett:'IE',mort:'AU',chyron:'US',Hal:'US',hustle:'US',coach:'US'};
A.assign=function(){let vs=[];try{vs=window.speechSynthesis?speechSynthesis.getVoices():[]}catch(e){}
 let en=vs.filter(v=>/^en/i.test(v.lang));const nat=en.filter(v=>!BAD.test(v.name));if(nat.length)en=nat;A.count=en.length;if(!en.length)return;const used=new Map(),ids=Object.keys(LE.VP);
 const isF=v=>new RegExp(F+'|Natasha|Clara|Emma|Ana|Heera|Kate|Stephanie|Isla|Molly','i').test(v.name)&&!/\bMale\b/i.test(v.name),isM=v=>new RegExp(M+'|James|William|Liam|Christopher|Brian|Andrew|Roger|Steffan|Thomas|Ravi|Evan|Nathan|Jamie|Matthew','i').test(v.name)&&!/Female/i.test(v.name);
 const q=v=>(GOOD.test(v.name)?3:/Google/i.test(v.name)?2:0);
 for(const id of ids){const p=LE.VP[id],f=p.g==='f'||id==='sparkl'||id==='page';let cand=en.filter(v=>f?isF(v):isM(v));if(!cand.length)cand=en.filter(v=>f?!isM(v):!isF(v));if(!cand.length)cand=en;
  const acc=ACC[id],sc=v=>(used.get(v.name)||0)*10-q(v)-(acc&&new RegExp(acc+'$','i').test(v.lang.replace('_','-'))?4:0)-(p.want.split('|').some(w=>v.name.indexOf(w)>=0)?1:0);
  cand=cand.slice().sort((a,b)=>sc(a)-sc(b));const v=cand[0],u=used.get(v.name)||0;used.set(v.name,u+1);A.map[id]={v,nudge:[1,.9,1.1,.84,1.16,.95,1.05,.8][u%8]}}
 A.ready=true};
try{if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>A.assign()}catch(e){}
A.status=function(){if(A.voice==='off')return'Voices are off.';if(A.voice==='toon'||A.broken||!A.count)return(A.voice==='speech'?'This browser has no spoken voices it will play here, so everyone has a cartoon voice instead. ':'')+(LE.CAST_IDS.length+LE.GUEST_IDS.length+3)+' cartoon voices, one each.';
 const n=new Set(Object.values(A.map).map(m=>m.v.name)).size;return'Using '+n+' spoken voices from this device, with a different pitch and speed for everyone who shares one.'};

const now=()=>A.ctx.currentTime,live=()=>A.on&&A.ctx;
/* ---------- the mix: four channels into one limiter. Music dips under dialogue. ---------- */
A.vol={voice:1,music:.7,fx:.85,crowd:.75};let ROUTE='fx';
function out(k){const c=A.ctx;if(!A.bus){try{const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=10;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.2;const m=c.createGain();m.gain.value=.95;comp.connect(m).connect(c.destination);
  const b={};for(const n of['voice','music','fx','crowd']){b[n]=c.createGain();b[n].gain.value=A.vol[n]}A.duckG=c.createGain();b.music.connect(A.duckG).connect(comp);b.voice.connect(comp);b.fx.connect(comp);b.crowd.connect(comp);A.bus=b}catch(e){return c.destination}}return A.bus[k||ROUTE]||A.bus.fx}
A.setVol=function(k,v){A.vol[k]=Math.max(0,Math.min(1.2,v));if(A.bus&&A.bus[k])A.bus[k].gain.setTargetAtTime(A.vol[k],A.ctx.currentTime,.05)};
A.duck=function(sec){if(!A.ctx||!A.duckG)return;const d=A.duckG.gain,t=A.ctx.currentTime;try{d.cancelScheduledValues(t);d.setTargetAtTime(.4,t,.05);d.setTargetAtTime(1,t+Math.max(.4,sec),.35)}catch(e){}};
const outBus=out;
const routed=(fn,k)=>function(){const was=ROUTE;ROUTE=k;try{return fn.apply(this,arguments)}finally{ROUTE=was}};
function tone(f,d,type,vol,f2,t0){if(!live())return;const o=A.ctx.createOscillator(),g=A.ctx.createGain(),t=now()+(t0||0);o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.08,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out());o.start(t);o.stop(t+d+.02)}
function noise(d,vol,freq,q,type,shape,t0){if(!live())return;const n=Math.floor(A.ctx.sampleRate*d),b=A.ctx.createBuffer(1,n,A.ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(shape?shape(i/n):1);
 const s=A.ctx.createBufferSource(),f=A.ctx.createBiquadFilter(),g=A.ctx.createGain();s.buffer=b;f.type=type||'bandpass';f.frequency.value=freq||1000;f.Q.value=q||1;g.gain.value=vol||.2;s.connect(f).connect(g).connect(out());s.start(now()+(t0||0))}
/* the audience. A.crowd: 'full', 'light' (default: only the big moments, quieter) or 'off' */
A.crowd='light';
function crowdLaugh(big,vol){const d=big?1.9:1.1;for(let v=0;v<(big?5:3);v++){const rate=4+Math.random()*2.5,ph=Math.random()*6;noise(d,vol*(big?1:.7),520+v*170,1.1,'bandpass',x=>Math.pow(Math.max(0,Math.sin(x*d*rate*6.283+ph)),2)*Math.min(1,x*6)*(1-x)*1.5)}}
A.laugh=function(big,force){if(A.crowd==='off'&&!force)return;if(A.crowd==='light'&&!big&&!force)return;crowdLaugh(big,A.crowd==='full'||force?.2:.12)};
A.gasp=function(){if(A.crowd==='off')return;noise(.5,.1,1500,.7,'bandpass',x=>Math.min(1,x*5)*(1-x))};
A.aww=function(){if(A.music)A.phrase('sad');else if(A.crowd!=='off')for(let i=0;i<3;i++)tone(300+i*55,.9,'sine',.03,230+i*40)};
A.boo=function(){for(let i=0;i<3;i++)tone(140+i*15,.8,'triangle',.05,100+i*9)};
A.bleep=function(d){tone(880,d||.22,'sine',.07)};
A.door=function(){};
A.tick=function(){tone(660,.03,'sine',.03)};
A.pick=function(){tone(520,.07,'triangle',.07,780)};
/* ---------- the sounds of people doing things ---------- */
A.fxs=function(k){if(!live())return;
 if(k==='glitch'){for(let i=0;i<11;i++)tone(110+Math.random()*1500,.05,'square',.045,0,i*.075+Math.random()*.03);noise(.5,.04,3200,.7,'highpass',x=>1-x,.1);return}
 if(k==='chord'||k==='chorddown'){[0,4,7,12].forEach((n,i)=>tone(262*Math.pow(2,n/12)*(k==='chord'?1:.5),1.6,'sine',.05,0,i*.08));return}
 if(k==='torch'){noise(1.1,.07,5200,.6,'highpass',x=>Math.min(1,x*8)*(1-x*.3))}
 else if(k==='bubble'){for(let i=0;i<14;i++)tone(140+Math.random()*120,.07,'sine',.07,90+Math.random()*60,.2+i*.085);noise(1.1,.05,900,.8,'lowpass',x=>x>.62?(1-x)*2.4:0,0)}
 else if(k==='cough'){for(let i=0;i<3;i++)noise(.11,.16,700,.9,'bandpass',x=>1-x,i*.17)}
 else if(k==='squelch'){for(let i=0;i<3;i++){tone(220,.16,'sine',.09,70,i*.5);noise(.12,.08,500,1,'lowpass',x=>1-x,i*.5)}}
 else if(k==='clank'){for(let i=0;i<3;i++){tone(1250,.09,'triangle',.07,900,i*.36);tone(2100,.05,'square',.03,1700,i*.36)}}
 else if(k==='spray'){noise(1.5,.1,2600,.7,'bandpass',x=>Math.min(1,x*6)*(1-x))}
 else if(k==='click'){tone(1800,.03,'square',.06);tone(1200,.04,'square',.05,null,.07)}
 else if(k==='slap'){noise(.07,.3,1800,.8,'bandpass',x=>1-x)}
 else if(k==='whoosh'){noise(.35,.1,900,.7,'bandpass',x=>Math.sin(x*3.14))}
 else if(k==='gulp'){tone(260,.09,'sine',.07,150);tone(240,.09,'sine',.07,140,.3)}};
/* ---------- the sound effects of things happening: cartoon foley, all synthesized ---------- */
const P2=n=>Math.pow(2,n/12),FX2={
 ring(){for(let i=0;i<2;i++)for(let j=0;j<8;j++)tone(j%2?1180:1480,.05,'square',.04,0,i*.55+j*.05)},
 honk(){[0,.22].forEach((t,i)=>{tone(311,i?.55:.14,'sawtooth',.07,0,t);tone(392,i?.55:.14,'sawtooth',.06,0,t)})},
 boom(){noise(1.2,.4,120,.7,'lowpass',x=>(1-x)*(1-x));tone(90,.9,'sine',.25,30)},
 crash(){noise(.5,.25,3000,.5,'highpass',x=>1-x);for(let i=0;i<7;i++)tone(1800+Math.random()*2600,.12,'triangle',.05,0,.03+i*.05+Math.random()*.03)},
 slam(){noise(.12,.4,300,.8,'lowpass',x=>1-x);tone(110,.15,'sine',.2,50)},
 knock(){for(let i=0;i<3;i++){tone(180,.06,'sine',.2,90,i*.16);noise(.04,.12,700,1,'bandpass',x=>1-x,i*.16)}},
 cricket(){for(let i=0;i<4;i++)for(let j=0;j<3;j++)tone(4200,.03,'sine',.025,0,i*.42+j*.05)},
 gavel(){[0,.28].forEach(t=>{noise(.05,.3,1200,1,'bandpass',x=>1-x,t);tone(240,.08,'square',.1,120,t)})},
 kaching(){tone(1320,.08,'square',.05);tone(1760,.5,'triangle',.07,0,.09);tone(2640,.6,'sine',.04,0,.09);noise(.15,.06,6000,1,'highpass',x=>1-x,.02)},
 shimmer(){[0,4,7,11,12,16,19,24].forEach((n,i)=>tone(1046*P2(n),.5,'sine',.03,0,i*.07))},
 powerdown(){tone(420,1.1,'sawtooth',.06,40)},
 bark(){for(let i=0;i<2;i++){tone(420,.11,'sawtooth',.12,170,i*.22);noise(.1,.12,900,1,'bandpass',x=>1-x,i*.22)}},
 scream(){tone(720,.9,'triangle',.05,1450);tone(735,.9,'sawtooth',.02,1480)},
 clink(){tone(2400,.35,'sine',.06);tone(3150,.3,'sine',.04,0,.03)},
 ratchet(){for(let i=0;i<14;i++)tone(900,.02,'square',.05,0,i*i*.012+i*.05);tone(1568,.5,'triangle',.06,0,3.1)},
 thunder(){noise(1.8,.35,160,.6,'lowpass',x=>Math.min(1,x*20)*(1-x)*(.6+.4*Math.sin(x*40)))},
 applause(){noise(1.8,.14,2400,.5,'bandpass',x=>Math.min(1,x*4)*(1-x)*(.5+Math.random()*.5))},
 tada(){[523,659,784].forEach((f,i)=>tone(f,.12,'sawtooth',.04,0,i*.1));[523,659,784,1046].forEach(f=>tone(f,.7,'sawtooth',.03,0,.32))},
 womp(){[233,220,208,196].forEach((f,i)=>tone(f,i===3?.95:.36,'sawtooth',.06,f*(i===3?.7:.95),i*.4))},
 siren(){for(let i=0;i<3;i++){tone(600,.35,'sine',.06,950,i*.7);tone(950,.35,'sine',.06,600,i*.7+.35)}},
 splash(){noise(.7,.2,1400,.6,'bandpass',x=>Math.min(1,x*10)*(1-x)*(1-x));for(let i=0;i<5;i++)tone(300+Math.random()*300,.06,'sine',.05,150,.25+i*.08)},
 typing(){for(let i=0;i<10;i++)tone(1600+Math.random()*600,.015,'square',.04,0,i*.07+Math.random()*.03)},
 scratch(){noise(.3,.2,1800,2,'bandpass',x=>Math.sin(x*3.14));tone(900,.28,'sawtooth',.06,180)},
 wind(){noise(1.6,.1,500,1.5,'bandpass',x=>Math.sin(x*3.14))},
 slide(){tone(400,.45,'sine',.07,1500)},slidedown(){tone(1500,.5,'sine',.07,350)},
 boing(){tone(180,.18,'sine',.09,520);tone(520,.3,'sine',.07,240,.16)},
 pop(){tone(500,.06,'sine',.1,1200)},
 rimshot(){noise(.06,.25,1800,1,'bandpass',x=>1-x);noise(.06,.25,1800,1,'bandpass',x=>1-x,.14);noise(.5,.1,7000,.7,'highpass',x=>1-x,.3);tone(140,.1,'sine',.2,50,.3)},
 drumroll(){for(let i=0;i<22;i++)noise(.035,.1+i*.006,1500,1,'bandpass',x=>1-x,i*.045);noise(.6,.12,7000,.7,'highpass',x=>1-x,1)},
 dundun(){tone(98,.5,'sawtooth',.09);tone(92.5,.5,'sawtooth',.09,0,.45);tone(78,1.2,'sawtooth',.1,0,.9);tone(39,1.2,'sine',.14,0,.9)},
 rec(){tone(1000,.12,'sine',.05);tone(1000,.12,'sine',.05,0,.2)},
 waah(){for(let i=0;i<3;i++)tone(520,.35,'sawtooth',.04,700,i*.45)},
 alarm(){for(let i=0;i<6;i++)tone(i%2?880:660,.14,'square',.05,0,i*.15)},
 zap(){tone(1800,.25,'sawtooth',.05,120)},
 whistle(){tone(2300,.16,'sine',.07,2700);tone(2300,.4,'sine',.07,2100,.22)}};
{const fx0=A.fxs;A.fxs=function(k){if(!live())return;if(FX2[k])return FX2[k]();fx0(k)};A.FXK=Object.keys(FX2)}
/* ---------- music: short synthesized cues. A.music turns all of it on or off ---------- */
A.music=true;
const NOTE=n=>220*Math.pow(2,n/12);
function inst(kind,f,t,d,vol){if(!live()||!A.music)return;const c=A.ctx,o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';
 if(kind==='bass'){o.type='triangle';lp.frequency.value=700;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*1.6,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d*.9)}
 else if(kind==='pluck'){o.type='square';lp.frequency.setValueAtTime(2600,t);lp.frequency.exponentialRampToValueAtTime(500,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*.6,t+.005);g.gain.exponentialRampToValueAtTime(.001,t+d)}
 else if(kind==='keys'){o.type='sine';lp.frequency.value=3000;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d*1.6);const o2=c.createOscillator();o2.type='sine';o2.frequency.value=f*2;const g2=c.createGain();g2.gain.value=.25;o2.connect(g2).connect(g);o2.start(t);o2.stop(t+d*1.7)}
 else if(kind==='brass'){o.type='sawtooth';lp.frequency.setValueAtTime(500,t);lp.frequency.linearRampToValueAtTime(1800,t+.06);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*.5,t+.03);g.gain.setValueAtTime(vol*.5,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d)}
 else{o.type='sine';lp.frequency.value=1200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+d*.3);g.gain.linearRampToValueAtTime(0,t+d)}
 o.frequency.setValueAtTime(f,t);o.connect(lp).connect(g).connect(out('music'));o.start(t);o.stop(t+d*1.8+.05)}
function hat(t,vol){if(!live()||!A.music)return;const was=ROUTE;ROUTE='music';try{noise(.04,vol||.05,7000,1,'highpass',x=>1-x,t-now())}finally{ROUTE=was}}
function kick(t){if(!live()||!A.music)return;const o=A.ctx.createOscillator(),g=A.ctx.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(out('music'));o.start(t);o.stop(t+.2)}
/* a phrase: [instrument, tempo (seconds per step), [[semitone, steps, startStep], ...]] layers */
const PH={
 funk:[['bass',.13,[[-12,1,0],[-12,1,1.5],[-5,1,2.5],[-2,1,3],[0,2,4],[-12,1,6],[3,1,7],[5,3,8]]],['hat',.13,[0,2,4,6,8,10]]],
 lounge:[['keys',.2,[[3,2,0],[7,2,0],[10,2,0],[2,2,3],[5,2,3],[9,2,3],[0,4,6],[4,4,6],[7,4,6],[12,4,6]]],['bass',.2,[[-9,2,0],[-10,2,3],[-12,4,6]]]],
 twang:[['pluck',.12,[[0,1,0],[4,1,1],[7,1,2],[9,1,3],[7,1,4],[4,1,5],[2,1,6],[0,3,7]]],['bass',.12,[[-12,2,0],[-5,2,2],[-12,2,4],[-12,3,7]]]],
 spooky:[['pad',.3,[[0,6,0],[6,6,0],[-12,6,0]]],['keys',.3,[[12,1,1],[11,1,2],[6,1,3],[5,3,4]]]],
 pomp:[['brass',.15,[[0,1,0],[0,1,1],[0,1,2],[4,2,3],[7,1,5],[4,1,6],[7,4,7]]],['bass',.15,[[-12,2,0],[-12,1,3],[-5,2,5],[-12,4,7]]],['kick',.15,[0,3,5,7]]],
 doowop:[['keys',.17,[[0,1,0],[4,1,1],[7,1,2],[9,1,3],[7,1,4],[4,1,5],[0,3,6]]],['bass',.17,[[-12,2,0],[-3,2,2],[-7,2,4],[-5,3,6]]],['hat',.17,[1,3,5,7]]],
 block:[['bass',.14,[[-12,1,0],[-12,1,2],[-9,1,3],[-12,1,5],[-7,1,6],[-5,2,7]]],['kick',.14,[0,2.5,4,6.5]],['hat',.14,[1,2,3,5,6,7,8]],['pluck',.14,[[12,1,3],[10,1,7],[7,2,8]]]],
 sad:[['keys',.34,[[7,1,0],[5,1,1],[3,1,2],[-2,3,3],[0,3,3]]]],
 sting:[['brass',.1,[[0,1,0],[4,1,1],[7,1,2],[12,3,3]]],['bass',.1,[[-12,3,3]]]],
 dark:[['pad',.5,[[-12,3,0],[-9,3,0],[-6,3,0]]],['bass',.5,[[-24,3,0]]]],
 couch:[['brass',.09,[[7,1,0],[6,1,1],[7,2,2]]],['kick',.09,[0,2]]],
 conf:[['keys',.14,[[12,1,0],[16,2,1]]]],
 cut:[['pluck',.07,[[12,1,0],[7,1,1],[0,2,2]]],['kick',.07,[2]]],
 news:[['brass',.11,[[0,1,0],[0,1,1],[7,1,2],[5,1,3],[7,3,4]]],['kick',.11,[0,1,2,3,4]]],
 theme:[['pluck',.16,[[7,1,0],[7,1,1],[11,1,2],[14,1,3],[11,1,4],[14,1,5],[19,2,6],[18,1,8],[16,1,9],[14,1,10],[11,1,11],[14,3,12]]],['bass',.16,[[-5,2,0],[-5,2,2],[-1,2,4],[2,2,6],[0,2,8],[-3,2,10],[-5,3,12]]],['hat',.16,[0,1,2,3,4,5,6,7,8,9,10,11,12]],['kick',.16,[0,4,8,12]]],
 gameshow:[['brass',.1,[[0,1,0],[4,1,1],[7,1,2],[12,1,3],[9,1,4],[12,1,5],[16,3,6]]],['bass',.1,[[-12,1,0],[-12,1,2],[-7,1,4],[-8,1,5],[-12,3,6]]],['hat',.1,[0,1,2,3,4,5,6,7,8]],['kick',.1,[0,2,4,6]]],
 press:[['brass',.13,[[7,1,0],[7,.5,1],[7,.5,1.5],[12,2,2],[10,1,4],[7,1,5],[12,3,6]]],['bass',.13,[[-5,2,0],[-5,2,2],[-7,2,4],[-12,3,6]]],['kick',.13,[0,2,4,6]]],
 romance:[['keys',.26,[[4,1,0],[7,1,1],[11,1,2],[12,2,3],[9,1,5],[7,3,6]]],['pad',.26,[[-8,5,0],[-5,4,5]]]],
 chip:[['pluck',.08,[[12,1,0],[16,1,1],[19,1,2],[24,1,3],[19,1,4],[24,1,5],[28,2,6],[26,1,8],[28,3,9]]],['bass',.08,[[-12,2,0],[-12,2,2],[-5,2,4],[-12,3,6]]]],
 chipdown:[['pluck',.09,[[12,1,0],[11,1,1],[10,1,2],[9,1,3],[3,1,4],[2,1,5],[-4,4,6]]]],
 hustle:[['bass',.12,[[-12,1,0],[0,1,1],[-12,1,2],[-2,1,3],[0,1,4],[3,1,5],[5,1,6],[7,2,7]]],['pluck',.12,[[12,1,1],[12,1,3],[15,1,5],[19,2,7]]],['kick',.12,[0,2,4,6,7]],['hat',.12,[1,3,5]]],
 sports:[['brass',.11,[[0,1,0],[0,.5,1],[0,.5,1.5],[5,1,2],[7,1,3],[5,1,4],[7,1,5],[12,4,6]]],['brass',.11,[[-5,1,0],[0,1,2],[4,4,6]]],['kick',.11,[0,1,2,3,4,5,6]],['bass',.11,[[-12,2,0],[-7,2,2],[-5,2,4],[-12,4,6]]]],
 heaven:[['pad',.3,[[0,6,0],[4,6,0],[7,6,0],[12,6,1],[16,5,2]]],['keys',.15,[[12,1,2],[16,1,3],[19,1,4],[24,1,5],[28,4,6]]]],
 mystic:[['keys',.14,[[0,1,0],[2,1,1],[4,1,2],[6,1,3],[8,1,4],[10,1,5],[12,1,6],[14,4,7]]],['pad',.14,[[-12,10,0],[-6,10,0]]]],
 klez:[['pluck',.12,[[0,1,0],[1,1,1],[4,1,2],[5,1,3],[7,1,4],[5,1,5],[4,1,6],[1,1,7],[0,1,8],[4,1,9],[7,1,10],[12,3,11]]],['bass',.12,[[-12,1,0],[-5,1,1],[-12,1,2],[-5,1,3],[-12,1,4],[-5,1,5],[-12,1,6],[-5,1,7],[-12,1,8],[-5,1,9],[-12,1,10],[-12,3,11]]],['hat',.12,[1,3,5,7,9]]],
 work:[['bass',.16,[[-12,1,0],[-5,1,2],[-12,1,4],[-5,1,6],[-10,1,8],[-12,2,9]]],['brass',.16,[[4,1,1],[7,1,1],[4,1,3],[7,1,3],[4,1,5],[7,1,5],[2,1,7],[0,2,9]]]],
 rock:[['brass',.11,[[-12,1,0],[-12,1,1],[-9,1,2],[-12,1,3],[-7,1,4],[-12,1,5],[-6,1,6],[-7,3,7]]],['kick',.11,[0,2,4,6,7]],['hat',.11,[1,3,5]]],
 grump:[['brass',.2,[[-12,2,0],[-13,2,2],[-12,1,4],[-17,3,5]]],['bass',.2,[[-24,4,0],[-29,4,4]]]],
 synth:[['pluck',.11,[[0,1,0],[0,1,1],[3,1,2],[0,1,3],[7,1,4],[0,1,5],[8,1,6],[7,3,7]]],['pad',.11,[[-12,10,0],[-5,10,0]]],['kick',.11,[0,2,4,6,8]]],
 playful:[['pluck',.13,[[12,1,0],[7,1,1],[12,1,2],[16,1,3],[14,1,4],[11,1,5],[12,2,6]]],['bass',.13,[[-12,1,0],[-5,1,2],[-7,1,4],[-12,2,6]]]],
 night:[['keys',.22,[[10,2,0],[14,2,0],[17,2,0],[9,2,3],[12,2,3],[16,2,3],[7,4,6],[10,4,6],[14,4,6]]],['bass',.22,[[-2,1,0],[-5,1,2],[-3,1,3],[-7,1,5],[-5,4,6]]],['hat',.22,[1,2,4,5,7]]],
 lesson:[['keys',.22,[[0,1,0],[4,1,1],[7,1,2],[12,2,3],[11,1,5],[9,1,6],[12,4,7]]],['pad',.22,[[-12,5,0],[-7,3,5],[-12,4,7]]]],
 lullaby:[['keys',.24,[[16,1,0],[12,1,1],[16,1,2],[12,1,3],[14,1,4],[11,1,5],[12,3,6]]]],
 fanfare:[['brass',.1,[[0,1,0],[0,.5,1],[0,.5,1.5],[0,1,2],[5,1,3],[9,1,4],[12,4,5]]],['brass',.1,[[4,4,5],[7,4,5]]],['kick',.1,[0,1,2,5]],['bass',.1,[[-12,4,5]]]],
 gold:[['keys',.18,[[12,1,0],[19,1,1],[24,1,2],[19,1,3],[26,3,4]]],['pad',.18,[[0,7,0],[7,7,0]]]],
 trans1:[['pluck',.09,[[0,1,0],[7,1,1],[12,1,2],[16,2,3]]],['bass',.09,[[-12,2,3]]]],
 trans2:[['keys',.1,[[12,1,0],[9,1,1],[5,1,2],[7,3,3]]],['hat',.1,[0,1,2]]],
 trans3:[['brass',.12,[[7,1,0],[5,1,1],[0,3,2]]],['kick',.12,[0,1,2]]],
 trans4:[['bass',.1,[[-12,1,0],[-10,1,1],[-9,1,2],[-7,1,3],[-5,3,4]]],['hat',.1,[0,2,4]]],
 stab2:[['pluck',.06,[[0,1,0],[4,1,1],[7,1,2],[12,1,3],[16,1,4],[19,2,5]]]],
 stab3:[['keys',.08,[[19,1,0],[12,1,1],[19,2,2]]]],
 titlecard:[['brass',.12,[[7,1,0],[11,1,1],[14,1,2],[19,4,3]]],['pluck',.12,[[19,1,3],[23,1,4],[26,2,5]]],['bass',.12,[[-5,4,3]]],['kick',.12,[0,3]]],
 guest:[['brass',.1,[[0,1,0],[4,1,1],[7,1,2],[12,1,3],[7,1,4],[12,4,5]]],['kick',.1,[0,2,4,5]],['bass',.1,[[-12,4,5]]]],
 prev:[['keys',.13,[[0,1,0],[3,1,1],[7,1,2],[10,1,3],[7,1,4],[3,1,5],[0,3,6]]],['hat',.13,[0,2,4,6]]],
 credits:[['keys',.2,[[7,2,0],[11,2,2],[14,2,4],[12,2,6],[11,2,8],[7,2,10],[9,2,12],[7,4,14],[4,2,18],[7,2,20],[11,2,22],[9,2,24],[7,6,26]]],['bass',.2,[[-5,4,0],[-8,4,4],[-10,4,8],[-3,6,12],[-8,4,18],[-10,4,22],[-5,6,26]]],['hat',.2,[2,6,10,14,18,22,26,30]]]};
A.phrase=function(name,gain){const ph=PH[name];if(!ph||!live()||!A.music)return;const t0=now()+.03,v=(gain||1)*.09;
 for(const [k,sp,notes] of ph){if(k==='hat')for(const st of notes)hat(t0+st*sp);else if(k==='kick')for(const st of notes)kick(t0+st*sp);else for(const [n,len,st] of notes)inst(k,NOTE(n),t0+st*sp,len*sp,v)}};
const SETMUSIC={living:'lounge',kitchen:'lounge',stand:'twang',van:'twang',pier:'twang',gas:'funk',diner:'doowop',laundry:'doowop',gutter:'funk',hall:'pomp',hoa:'pomp',data:'spooky',basement:'spooky',lantern:'spooky',cage:'block',house:'spooky',church:'sad',cemetery:'spooky',lot:'funk',dispensary:'lounge',restroom:'funk',cellar:'mystic',garden:'gold',office:'pomp',dogpark:'playful',wall:'dark',gym:'rock',court:'grump',studio:'block',yukon:'rock',wheel:'gameshow',roof:'night',creek:'twang',yard:'work',mall:'lounge',casino:'gameshow',lanes:'rock'};
A.bumper=function(set){A.phrase(SETMUSIC[set]||'funk')};
A.sting=function(){A.phrase(['sting','trans1','trans2','trans3','trans4'][Math.floor(Math.random()*5)])};A.stab=function(){A.phrase(['couch','stab2','stab3'][Math.floor(Math.random()*3)]);A.fxs(['slide','boing','pop','slidedown'][Math.floor(Math.random()*4)])};A.PH=PH;A.theme=function(){A.phrase('theme')};
/* a quiet ticking bed while the couch decides */
A.bedStart=function(){A.bedStop();if(!live()||!A.music)return;let i=0;const seq=[-12,-12,-5,-12,-9,-12,-5,-7];A.bed=setInterval(()=>{if(!live()||!A.music)return;inst('bass',NOTE(seq[i%8]),now()+.02,.2,.05);if(i%2)hat(now()+.02,.025);i++},260)};
A.bedStop=function(){if(A.bed){clearInterval(A.bed);A.bed=null}};

/* ---------- cartoon voice: a buzz through two vowel filters, one syllable per vowel in the line ---------- */
const VOW={a:[800,1200],e:[500,1900],i:[320,2300],o:[500,900],u:[350,750],y:[320,2100]};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
A.toon=function(text,v,key,dur){if(!live())return;const h=hash(key||'x'),g=(LE.VP[key]||{}).g||'m';
 const base=(g==='f'?205:g==='x'?150:118)*Math.pow(v.pitch||1,.9)*(.9+(h%9)*.03),size=(g==='f'?1.16:g==='x'?.8+(h%5)*.15:.94)*(.94+(h>>3)%5*.03),wave=g==='x'?['square','sawtooth','triangle'][h%3]:'sawtooth';
 const vs=(text.replace(/\([^)]*\)/g,'').toLowerCase().match(/[aeiouy]+|[.,!?]/g)||['a']),step=Math.max(.095,Math.min(.2,.155/(v.rate||1))),n=Math.min(vs.length,Math.floor(dur/step));
 const out=A.ctx.createGain();out.gain.value=2;out.connect(outBus('voice'));A.duck(n*step+.2);let t=now()+.03;const q=/\?\s*$/.test(text);
 for(let i=0;i<n;i++){const s=vs[i];if(/[.,!?]/.test(s)){t+=step*.9;continue}const fm=VOW[s[0]]||VOW.a,k=i/n,f0=base*(1+.13*Math.sin(i*1.7+h)+(q&&k>.75?.25*(k-.75)*4:-.1*k)),d=step*.82;
  const o=A.ctx.createOscillator(),eg=A.ctx.createGain();o.type=wave;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*.93,t+d);eg.gain.setValueAtTime(0,t);eg.gain.linearRampToValueAtTime(1,t+.015);eg.gain.setTargetAtTime(0,t+d*.6,.03);
  for(let j=0;j<2;j++){const bp=A.ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fm[j]*size;bp.Q.value=j?9:6;const fg=A.ctx.createGain();fg.gain.value=j?.5:.8;o.connect(bp).connect(fg).connect(eg)}
  eg.connect(out);o.start(t);o.stop(t+d+.15);t+=step}
 A.stopToon=()=>{try{out.gain.setTargetAtTime(0,now(),.02)}catch(e){}}};

/* ---------- spoken voice. Resolves true when the line was spoken, false if speech is not available ---------- */
A.say=function(text,v,key){return new Promise(res=>{if(!A.on||A.voice!=='speech'||A.broken||!window.speechSynthesis)return res(false);if(!A.ready)A.assign();const m=A.map[key];if(!m)return res(false);
  const clean=text.replace(/\([^)]*\)/g,' ').replace(/\[BLEEP\]/g,'bleep').replace(/bzzt/gi,'bzz').replace(/\s+/g,' ').trim();if(!/[a-z]/i.test(clean))return res(false);
  try{const u=new SpeechSynthesisUtterance(clean);u.voice=m.v;u.lang=m.v.lang;u.pitch=Math.max(.7,Math.min(1.4,(1+((v.pitch||1)-1)*.4)*m.nudge));u.rate=Math.max(.6,Math.min(1.3,.98*(1+((v.rate||1)-1)*.3)*(A.rate||1)));u.volume=Math.min(1,A.vol.voice);A.duck(clean.length*.065+.3);
   let done=false,started=false;const fin=ok=>{if(!done){done=true;A.stopSay=null;res(ok)}};u.onstart=()=>{started=true};u.onend=()=>fin(true);u.onerror=()=>fin(started);
   A.stopSay=()=>{try{speechSynthesis.cancel()}catch(e){}fin(true)};try{speechSynthesis.cancel()}catch(e){}speechSynthesis.speak(u);
   setTimeout(()=>{if(!started&&!done){A.fails=(A.fails||0)+1;if(A.fails>=2)A.broken=true;try{speechSynthesis.cancel()}catch(e){}fin(false)}},1600);
   setTimeout(()=>fin(true),Math.max(4000,clean.length*130))}catch(e){res(false)}})};
A.hush=function(){if(A.stopSay)A.stopSay();if(A.stopToon)A.stopToon()};
A._h={out,noise,inst,NOTE,now,live,routed};
/* send each family of sounds to its channel */
for(const k of['laugh','gasp','aww','boo'])if(A[k])A[k]=routed(A[k],'crowd');
for(const k of['phrase','bumper','sting','stab','theme','bedStart'])if(A[k])A[k]=routed(A[k],'music');
{const f0=A.fxs;A.fxs=function(k){return(k==='applause'?routed(f0,'crowd'):routed(f0,'fx'))(k)}}
})();