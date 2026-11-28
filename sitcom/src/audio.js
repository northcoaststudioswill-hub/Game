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
 zeke:{g:'m',want:'Aaron|Alex|Tom|Guy|Mark'},june:{g:'f',want:'Samantha|Ava|Allison|Aria|Jenny|Zira'},brick:{g:'m',want:'Bruce|Reed|Eddy|David|Fred'},gary:{g:'m',want:'Ralph|Albert|Rocko|George'},
 beef:{g:'x',want:'Bad News|Bahh|Albert|Ralph'},cache:{g:'x',want:'Zarvox|Trinoids|Fred|Junior'},glenn:{g:'m',want:'Arthur|Daniel|Gordon|George|UK English Male|Oliver'},trish:{g:'f',want:'Kathy|Nicky|Michelle|Susan|Victoria'},
 vern:{g:'m',want:'Fred|Albert|Ralph|Mark'},desmond:{g:'m',want:'Rishi|Tom|Lee|Eric'},volt:{g:'m',want:'Junior|Eddy|Ryan|Guy'},linda:{g:'f',want:'Moira|Fiona|Tessa|Hazel|Serena|UK English Female|Karen'},
 hank:{g:'m',want:'Grandpa|Ralph|Bruce'},piper:{g:'f',want:'Flo|Sandy|Shelley|Karen'},merv:{g:'x',want:'Cellos|Bad News|Ralph'},soggy:{g:'x',want:'Bubbles|Bahh|Albert'},todd:{g:'m',want:'Reed|Tom|Ryan'},pappy:{g:'m',want:'Grandpa|Albert'},
 rhett:{g:'m',want:'Daniel|Lee|Oliver'},sum:{g:'f',want:'Serena|Martha|Catherine|Victoria|Hazel'},mort:{g:'m',want:'Jester|Rocko|Fred'},reggie:{g:'m',want:'Oliver|Arthur|Daniel|Gordon'},champ:{g:'f',want:'Tessa|Karen|Sonia'},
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
 GOOD=/Premium|Enhanced|Natural|Neural|Online|Siri/i,ACC={glenn:'GB',Nigel:'GB',reggie:'GB',brood:'GB',countess:'GB',sum:'GB',linda:'IE',hex:'IE',champ:'AU',rhett:'IE',mort:'AU',chyron:'US',Hal:'US',hustle:'US',coach:'US'};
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
function tone(f,d,type,vol,f2,t0){if(!live())return;const o=A.ctx.createOscillator(),g=A.ctx.createGain(),t=now()+(t0||0);o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.08,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(A.ctx.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,vol,freq,q,type,shape,t0){if(!live())return;const n=Math.floor(A.ctx.sampleRate*d),b=A.ctx.createBuffer(1,n,A.ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(shape?shape(i/n):1);
 const s=A.ctx.createBufferSource(),f=A.ctx.createBiquadFilter(),g=A.ctx.createGain();s.buffer=b;f.type=type||'bandpass';f.frequency.value=freq||1000;f.Q.value=q||1;g.gain.value=vol||.2;s.connect(f).connect(g).connect(A.ctx.destination);s.start(now()+(t0||0))}
A.laugh=function(big){const d=big?2.2:1.3;for(let v=0;v<(big?5:3);v++){const rate=4.5+Math.random()*3,ph=Math.random()*6;noise(d,big?.3:.2,700+v*260,1.4,'bandpass',x=>Math.pow(Math.max(0,Math.sin(x*d*rate*6.283+ph)),2)*Math.min(1,x*8)*(1-x)*1.6)}
 if(big)noise(1.6,.08,3200,.8,'highpass',x=>Math.random()<.02?1:.15*(1-x),.3)};
A.gasp=function(){noise(.7,.3,2400,.7,'bandpass',x=>Math.min(1,x*5)*(1-x))};
A.aww=function(){for(let i=0;i<4;i++)tone(300+i*55,1.1,'sine',.06,220+i*40)};
A.boo=function(){for(let i=0;i<4;i++)tone(150+i*17,1.2,'sawtooth',.05,95+i*9)};
A.bleep=function(d){tone(1000,d||.28,'sine',.16)};
A.door=function(){noise(.12,.4,240,1,'lowpass',x=>1-x);tone(90,.12,'sine',.16,50)};
A.sting=function(){[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.1,null,i*.09))};
A.stab=function(){[220,277,330].forEach(f=>tone(f,.5,'sawtooth',.06,f*.5))};
A.theme=function(){const s=[392,392,494,587,494,587,784,0,740,659,587,494,587];s.forEach((f,i)=>{if(f){tone(f,.2,'square',.07,null,i*.16);tone(f/2,.2,'triangle',.09,null,i*.16)}})};
A.tick=function(){tone(880,.04,'square',.05)};
A.pick=function(){tone(660,.08,'square',.08,990)};

/* ---------- cartoon voice: a buzz through two vowel filters, one syllable per vowel in the line ---------- */
const VOW={a:[800,1200],e:[500,1900],i:[320,2300],o:[500,900],u:[350,750],y:[320,2100]};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
A.toon=function(text,v,key,dur){if(!live())return;const h=hash(key||'x'),g=(LE.VP[key]||{}).g||'m';
 const base=(g==='f'?205:g==='x'?150:118)*Math.pow(v.pitch||1,.9)*(.9+(h%9)*.03),size=(g==='f'?1.16:g==='x'?.8+(h%5)*.15:.94)*(.94+(h>>3)%5*.03),wave=g==='x'?['square','sawtooth','triangle'][h%3]:'sawtooth';
 const vs=(text.replace(/\([^)]*\)/g,'').toLowerCase().match(/[aeiouy]+|[.,!?]/g)||['a']),step=Math.max(.11,Math.min(.22,.18/(v.rate||1))),n=Math.min(vs.length,Math.floor(dur/step));
 const out=A.ctx.createGain();out.gain.value=2;out.connect(A.ctx.destination);let t=now()+.03;const q=/\?\s*$/.test(text);
 for(let i=0;i<n;i++){const s=vs[i];if(/[.,!?]/.test(s)){t+=step*.9;continue}const fm=VOW[s[0]]||VOW.a,k=i/n,f0=base*(1+.13*Math.sin(i*1.7+h)+(q&&k>.75?.25*(k-.75)*4:-.1*k)),d=step*.82;
  const o=A.ctx.createOscillator(),eg=A.ctx.createGain();o.type=wave;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*.93,t+d);eg.gain.setValueAtTime(0,t);eg.gain.linearRampToValueAtTime(1,t+.015);eg.gain.setTargetAtTime(0,t+d*.6,.03);
  for(let j=0;j<2;j++){const bp=A.ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fm[j]*size;bp.Q.value=j?9:6;const fg=A.ctx.createGain();fg.gain.value=j?.5:.8;o.connect(bp).connect(fg).connect(eg)}
  eg.connect(out);o.start(t);o.stop(t+d+.15);t+=step}
 A.stopToon=()=>{try{out.gain.setTargetAtTime(0,now(),.02)}catch(e){}}};

/* ---------- spoken voice. Resolves true when the line was spoken, false if speech is not available ---------- */
A.say=function(text,v,key){return new Promise(res=>{if(!A.on||A.voice!=='speech'||A.broken||!window.speechSynthesis)return res(false);if(!A.ready)A.assign();const m=A.map[key];if(!m)return res(false);
  const clean=text.replace(/\([^)]*\)/g,' ').replace(/\[BLEEP\]/g,'bleep').replace(/bzzt/gi,'bzz').replace(/\s+/g,' ').trim();if(!/[a-z]/i.test(clean))return res(false);
  try{const u=new SpeechSynthesisUtterance(clean);u.voice=m.v;u.lang=m.v.lang;u.pitch=Math.max(.7,Math.min(1.4,(1+((v.pitch||1)-1)*.4)*m.nudge));u.rate=Math.max(.6,Math.min(1.3,.86*(1+((v.rate||1)-1)*.3)*(A.rate||1)));u.volume=1;
   let done=false,started=false;const fin=ok=>{if(!done){done=true;A.stopSay=null;res(ok)}};u.onstart=()=>{started=true};u.onend=()=>fin(true);u.onerror=()=>fin(started);
   A.stopSay=()=>{try{speechSynthesis.cancel()}catch(e){}fin(true)};try{speechSynthesis.cancel()}catch(e){}speechSynthesis.speak(u);
   setTimeout(()=>{if(!started&&!done){A.fails=(A.fails||0)+1;if(A.fails>=2)A.broken=true;try{speechSynthesis.cancel()}catch(e){}fin(false)}},1600);
   setTimeout(()=>fin(true),Math.max(4000,clean.length*130))}catch(e){res(false)}})};
A.hush=function(){if(A.stopSay)A.stopSay();if(A.stopToon)A.stopToon()};
})();
