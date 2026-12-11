'use strict';
/* LBA sound: everything is synthesized here, no files. Starts on the first tap. */
const SND={ctx:null,on:true,mus:null,
 init(){if(this.ctx||!this.on)return;try{const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C();this.out=this.ctx.createGain();this.out.gain.value=.5;this.out.connect(this.ctx.destination);
   const n=this.ctx.sampleRate,b=this.ctx.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.nb=b}catch(e){this.ctx=null}},
 tone(f,d,o){if(!this.ctx||!this.on)return;o=o||{};const c=this.ctx,t=c.currentTime+(o.at||0),os=c.createOscillator(),g=c.createGain();os.type=o.type||'square';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.2,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(g);g.connect(this.out);os.start(t);os.stop(t+d+.02)},
 noise(d,o){if(!this.ctx||!this.on)return;o=o||{};const c=this.ctx,t=c.currentTime+(o.at||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1200,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);f.Q.value=o.q||1;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.25,t+(o.a||.01));g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(this.out);s.start(t);s.stop(t+d+.05)},
 play(n){if(!this.ctx||!this.on)return;const T=(f,d,o)=>this.tone(f,d,o),N=(d,o)=>this.noise(d,o);
  switch(n){
   case 'click':T(660,.06,{v:.12});break;
   case 'pick':T(440,.08,{v:.15});T(660,.1,{v:.15,at:.07});break;
   case 'draft':T(330,.1);T(440,.1,{at:.09});T(660,.2,{at:.18});break;
   case 'wind':T(110,1.0,{to:520,type:'sawtooth',v:.07});break;
   case 'throw':N(.22,{f:600,to:3000,q:.8,v:.3});break;
   case 'tink':T(1250,.07,{type:'triangle',v:.3});N(.05,{f:3000,v:.2});break;
   case 'push':T(700,.08,{type:'triangle',v:.3});N(.08,{f:1800,v:.25});break;
   case 'crack':N(.12,{f:1400,q:.6,v:.6});T(190,.18,{type:'triangle',v:.4,to:90});T(900,.1,{type:'triangle',v:.25});break;
   case 'boom':N(.5,{f:300,to:80,q:.5,v:.7,type:'lowpass'});T(80,.5,{type:'sine',v:.5,to:40});break;
   case 'pop':N(.07,{f:900,q:.7,v:.45});T(170,.07,{type:'sine',v:.3});break;
   case 'whiff':N(.2,{f:500,to:1800,q:2,v:.2});break;
   case 'strike':T(520,.09,{v:.2});T(390,.2,{v:.2,at:.09});break;
   case 'ball':T(240,.14,{type:'triangle',v:.2});break;
   case 'out':T(392,.12);T(330,.12,{at:.11});T(262,.3,{at:.22});this.crowd(.5,.25);break;
   case 'safe':T(392,.1);T(523,.1,{at:.09});T(659,.26,{at:.18});this.crowd(.8,.3);break;
   case 'hold':T(300,.1,{type:'triangle',v:.25});T(300,.16,{type:'triangle',v:.25,at:.13});break;
   case 'score':[523,659,784,1047].forEach((f,i)=>T(f,.16,{at:i*.08,v:.18}));this.crowd(1.2,.4);break;
   case 'grd':[392,494,587].forEach((f,i)=>T(f,.14,{at:i*.09}));T(784,.4,{at:.27});this.crowd(1.0,.35);break;
   case 'hr':[392,523,659,784,659,784,1047].forEach((f,i)=>T(f,i===6?.7:.13,{at:i*.12,v:.2}));[196,262,330].forEach(f=>T(f,1.5,{type:'sawtooth',v:.07,at:.72}));this.crowd(3.2,.55);N(.4,{f:200,type:'lowpass',v:.5});break;
   case 'k':T(196,.1,{type:'sawtooth',v:.16});T(147,.1,{type:'sawtooth',v:.16,at:.1});T(98,.4,{type:'sawtooth',v:.18,at:.2});this.crowd(.9,.3);break;
   case 'walk':T(330,.1,{type:'triangle'});T(392,.2,{type:'triangle',at:.1});break;
   case 'perfect':T(880,.06,{v:.15});T(1320,.16,{v:.15,at:.05});break;
   case 'super':[262,330,392,523,659,784].forEach((f,i)=>T(f,.1,{at:i*.05,type:'sawtooth',v:.12}));N(.6,{f:400,to:4000,v:.3});break;
   case 'slam':N(.16,{f:160,type:'lowpass',v:.6});break;
   case 'side':[330,294,262,196].forEach((f,i)=>T(f,.16,{at:i*.14,type:'triangle'}));break;
   case 'charge':[392,523,659,784,659,784].forEach((f,i)=>T(f,i===5?.4:.1,{at:[0,.13,.26,.39,.58,.71][i],type:'square',v:.12}));break;
   case 'win':[523,523,523,659,784,1047].forEach((f,i)=>T(f,i===5?.9:.14,{at:[0,.15,.3,.45,.6,.8][i],v:.2}));this.crowd(3,.5);break;
   case 'lose':[392,370,349,330].forEach((f,i)=>T(f,i===3?.8:.22,{at:i*.24,type:'triangle',v:.22}));break}},
 /* everybody gets a walk-up tune. It is made from their name, so it is always the same tune for the same person */
 jingle(c){if(!this.ctx||!this.on)return;let h=7;for(let i=0;i<c.id.length;i++)h=(h*31+c.id.charCodeAt(i))>>>0;const L=c.look,sc=[[0,2,4,7,9],[0,3,5,7,10],[0,2,3,7,8],[0,4,5,7,11]][h%4];
  const base=[196,220,247,262,294,330][(h>>>3)%6]*((L.s||1)<.7?2:(L.s||1)>1.2?.5:1),type=L.k==='robot'?'square':L.k==='dog'?'triangle':L.eye?'sawtooth':['sawtooth','square','triangle'][(h>>>6)%3],n=5+(h>>>8)%3,step=.085+((h>>>11)%4)*.02;let r=h;
  for(let i=0;i<n;i++){r=(Math.imul(r,1103515245)+12345)>>>0;const f=base*Math.pow(2,(sc[(r>>>16)%5]+12*((r>>>20)%2))/12);this.tone(f,step*1.7,{type,v:.09,at:i*step})}
  this.tone(base*2,.32,{type,v:.1,at:n*step});this.tone(base,.32,{type:'triangle',v:.12,at:n*step})},
 crowd(d,v){this.noise(d,{f:1100,q:.4,v:v*.5,a:.12});this.noise(d*.9,{f:2400,q:.8,v:v*.25,a:.2})},
 /* a small loop for the menus: bass and a bright stab, like an organ warming up */
 music(on){if(!this.ctx)return;if(!on||!this.on){if(this.mus){clearInterval(this.mus);this.mus=null}return}if(this.mus)return;let st=0;const bass=[98,98,131,131,147,147,131,117],lead=[392,0,494,392,587,0,494,440,392,0,494,587,784,0,587,494];
  this.mus=setInterval(()=>{if(!this.on)return;const b=bass[(st>>1)%8];if(st%2===0)this.tone(b,.2,{type:'triangle',v:.16});const l=lead[st%16];if(l)this.tone(l,.11,{type:'square',v:.045});if(st%4===2)this.noise(.04,{f:5000,v:.06});st++},150)}
};
