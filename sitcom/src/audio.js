/* MISTAKE BAY - sound. Everything is synthesized: the studio audience, the bleep, the stings, the voices. */
(function(){
const LE=globalThis.LE,A=LE.Audio={on:true,voice:'blip',ctx:null};
A.init=function(){if(A.ctx)return;try{A.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}};
const now=()=>A.ctx.currentTime;
function tone(f,d,type,vol,f2,t0){if(!A.on||!A.ctx)return;const o=A.ctx.createOscillator(),g=A.ctx.createGain(),t=now()+(t0||0);o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.08,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(A.ctx.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,vol,freq,q,type,shape,t0){if(!A.on||!A.ctx)return;const n=Math.floor(A.ctx.sampleRate*d),b=A.ctx.createBuffer(1,n,A.ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(shape?shape(i/n):1);
 const s=A.ctx.createBufferSource(),f=A.ctx.createBiquadFilter(),g=A.ctx.createGain();s.buffer=b;f.type=type||'bandpass';f.frequency.value=freq||1000;f.Q.value=q||1;g.gain.value=vol||.2;s.connect(f).connect(g).connect(A.ctx.destination);s.start(now()+(t0||0))}
A.blip=function(p){tone(180*(p||1)+Math.random()*60*(p||1),.05,'square',.035)};
A.laugh=function(big){const d=big?2.2:1.3;for(let v=0;v<(big?5:3);v++){const rate=4.5+Math.random()*3,ph=Math.random()*6;noise(d,big?.16:.11,700+v*260,1.4,'bandpass',x=>Math.pow(Math.max(0,Math.sin(x*d*rate*6.283+ph)),2)*Math.min(1,x*8)*(1-x)*1.6)}
 if(big)noise(1.6,.05,3200,.8,'highpass',x=>Math.random()<.02?1:.15*(1-x),.3)};
A.gasp=function(){noise(.7,.2,2400,.7,'bandpass',x=>Math.min(1,x*5)*(1-x))};
A.aww=function(){for(let i=0;i<4;i++)tone(300+i*55,1.1,'sine',.035,220+i*40)};
A.boo=function(){for(let i=0;i<4;i++)tone(150+i*17,1.2,'sawtooth',.03,95+i*9)};
A.bleep=function(d){tone(1000,d||.28,'sine',.12)};
A.door=function(){noise(.12,.3,240,1,'lowpass',x=>1-x);tone(90,.12,'sine',.12,50)};
A.sting=function(){[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.07,null,i*.09))};
A.theme=function(){const s=[392,392,494,587,494,587,784,0,740,659,587,494,587];s.forEach((f,i)=>{if(f){tone(f,.2,'square',.05,null,i*.16);tone(f/2,.2,'triangle',.06,null,i*.16)}})};
A.tick=function(){tone(880,.04,'square',.04)};
A.pick=function(){tone(660,.08,'square',.06,990)};
/* spoken voices, where the browser has them */
A.say=function(text,v,key){return new Promise(res=>{if(!A.on||A.voice!=='speech'||!window.speechSynthesis)return res(false);try{const u=new SpeechSynthesisUtterance(text.replace(/\([^)]*\)/g,'').replace(/\[BLEEP\]/g,'bleep'));
   const vs=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));if(vs.length){let h=0;for(const c of key||'')h=(h*31+c.charCodeAt(0))>>>0;u.voice=vs[h%vs.length]}
   u.pitch=Math.max(.1,Math.min(2,v.pitch||1));u.rate=Math.max(.7,Math.min(1.6,(v.rate||1)*1.05));let done=false;const fin=()=>{if(!done){done=true;res(true)}};u.onend=fin;u.onerror=fin;A.stopSay=()=>{try{speechSynthesis.cancel()}catch(e){}fin()};
   speechSynthesis.speak(u);setTimeout(fin,Math.max(2500,text.length*120))}catch(e){res(false)}})};
})();
