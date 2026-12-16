'use strict';
/* LBA sound: everything is synthesized here, no files. Starts on the first tap. */
const SND={ctx:null,on:true,mus:null,
 init(){if(this.ctx||!this.on)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.ctx=new C();this.out=this.ctx.createGain();this.out.gain.value=.55;
   /* thirty-seventh pass (ours): everything goes through a squeezer, so the toy sounds hit hard and a home run on top of a crowd on top of a jingle never clips */
   const k=this.ctx.createDynamicsCompressor();k.threshold.value=-16;k.knee.value=10;k.ratio.value=5;k.attack.value=.003;k.release.value=.18;this.out.connect(k);k.connect(this.ctx.destination);
   const n=this.ctx.sampleRate,b=this.ctx.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.nb=b}catch(e){this.ctx=null}},
 tone(f,d,o){if(!this.ctx||!this.on)return;o=o||{};const c=this.ctx,t=c.currentTime+(o.at||0),os=c.createOscillator(),g=c.createGain();os.type=o.type||'square';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.2,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(g);g.connect(this.out);os.start(t);os.stop(t+d+.02)},
 noise(d,o){if(!this.ctx||!this.on)return;o=o||{};const c=this.ctx,t=c.currentTime+(o.at||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1200,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);f.Q.value=o.q||1;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.25,t+(o.a||.01));g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(this.out);s.start(t);s.stop(t+d+.05)},
 /* a toy-piano note: a sine with a quick bright overtone that dies first (ours) */
 mar(f,d,o){o=o||{};const v=o.v||.16,at=o.at||0;this.tone(f,d,{type:'sine',v,at});this.tone(f*4,d*.28,{type:'sine',v:v*.35,at});this.tone(f*2,d*.5,{type:'triangle',v:v*.25,at})},
 /* a slide whistle, up or down (ours) */
 sw(f0,f1,d,o){o=o||{};this.tone(f0,d,{type:'sine',v:o.v||.14,to:f1,at:o.at||0});this.tone(f0*1.005,d,{type:'triangle',v:(o.v||.14)*.4,to:f1*1.005,at:o.at||0})},
 /* thirty-seventh pass (ours): the sounds are toys now. Wood blocks and a toy piano for the menus, a glove pop and a slide whistle for the calls, fireworks on a home run. The same names as before, so nothing that calls them changed.
    Every sound is guarded: blocked or broken audio is silence, never an error. The same sound twice inside 30 ms plays once (a burst of clicks was a buzz). */
 play(n){if(!this.ctx||!this.on)return;const now=this.ctx.currentTime,L=this.last||(this.last={});if(L[n]!==undefined&&now-L[n]<.03)return;L[n]=now;
  try{this.play1(n)}catch(e){}},
 play1(n){const T=(f,d,o)=>this.tone(f,d,o),N=(d,o)=>this.noise(d,o),M=(f,d,o)=>this.mar(f,d,o);
  switch(n){
   case 'click':N(.02,{f:2400,q:3,v:.32});T(620,.06,{type:'triangle',v:.2,to:940});break;
   case 'pick':M(523,.12,{v:.13});M(784,.16,{v:.13,at:.06});break;
   case 'draft':M(392,.1);M(523,.1,{at:.08});M(659,.1,{at:.16});M(1047,.35,{at:.24,v:.18});this.sw(500,1400,.28,{at:.05,v:.06});N(.25,{f:7000,q:.7,v:.06,at:.24,type:'highpass'});break;
   case 'sting':[523,659,784,1047].forEach((f,i)=>M(f,.14,{at:i*.07,v:.15}));[262,330,392,523].forEach(f=>T(f,.7,{type:'square',v:.035,at:.3}));T(131,.6,{type:'triangle',v:.2,at:.3});N(.6,{f:8000,q:.5,v:.12,at:.3,type:'highpass'});N(.06,{f:200,type:'lowpass',v:.4,at:.3});break;
   case 'wind':T(110,1.0,{to:520,type:'sawtooth',v:.05});this.sw(300,900,1,{v:.05});break;
   case 'throw':N(.2,{f:700,to:3400,q:1.2,v:.28});T(900,.12,{type:'sine',v:.05,to:1600});break;
   case 'tink':T(1250,.07,{type:'triangle',v:.3});N(.05,{f:3000,v:.2});break;
   case 'push':T(700,.08,{type:'triangle',v:.3});N(.08,{f:1800,v:.25});break;
   case 'crack':N(.1,{f:1600,q:.6,v:.6});T(200,.16,{type:'triangle',v:.45,to:90});T(1000,.08,{type:'square',v:.12,to:600});break;
   case 'boom':N(.5,{f:300,to:80,q:.5,v:.7,type:'lowpass'});T(80,.5,{type:'sine',v:.55,to:38});N(.08,{f:3000,q:.6,v:.3});break;
   case 'pop':N(.05,{f:1100,q:.8,v:.7});T(180,.08,{type:'sine',v:.5,to:110});break;
   case 'whiff':N(.22,{f:400,to:2400,q:2.5,v:.22});break;
   case 'strike':N(.05,{f:900,q:.8,v:.6});T(160,.08,{type:'sine',v:.4,to:90});T(587,.09,{type:'square',v:.13,at:.06});T(440,.18,{type:'square',v:.13,at:.15});break;
   case 'ball':T(262,.12,{type:'triangle',v:.16,to:220});T(196,.14,{type:'triangle',v:.12,at:.08});break;
   case 'out':N(.05,{f:900,q:.8,v:.4});[784,587,392].forEach((f,i)=>M(f,.16,{at:.04+i*.1,v:.15}));T(196,.28,{type:'sawtooth',v:.07,at:.3,to:150});this.crowd(.6,.3);break;
   case 'safe':[392,523,659].forEach((f,i)=>M(f,.14,{at:i*.08,v:.15}));M(784,.3,{at:.24,v:.17});this.crowd(.9,.32,1);break;
   case 'hold':T(300,.1,{type:'triangle',v:.22});T(300,.16,{type:'triangle',v:.22,at:.13});break;
   case 'score':[523,659,784,1047].forEach((f,i)=>M(f,.18,{at:i*.07,v:.16}));N(.3,{f:7000,q:.7,v:.08,at:.28,type:'highpass'});this.crowd(1.4,.45,1);break;
   case 'grd':[392,494,587].forEach((f,i)=>M(f,.14,{at:i*.08}));M(784,.4,{at:.24,v:.18});this.crowd(1.1,.38,1);break;
   case 'hr':[392,523,659,784,659,784,1047].forEach((f,i)=>T(f,i===6?.7:.13,{at:i*.11,v:.16,type:i===6?'square':'triangle'}));this.sw(300,1800,.6,{v:.1});[196,262,330,392].forEach(f=>T(f,1.5,{type:'sawtooth',v:.045,at:.66}));
    for(let i=0;i<5;i++){const at=.75+i*.17+Math.random()*.08;N(.03,{f:2500+Math.random()*2500,q:.6,v:.25,at});N(.35,{f:5000,q:.4,v:.06,at:at+.03,type:'highpass'})}this.crowd(3.4,.6,1);N(.4,{f:200,type:'lowpass',v:.5});break;
   case 'k':N(.05,{f:900,q:.8,v:.45});this.sw(1300,260,.55,{v:.13,at:.04});T(98,.4,{type:'sawtooth',v:.12,at:.5,to:70});this.crowd(1,.34,1);break;
   case 'walk':M(330,.12);M(392,.12,{at:.09});M(494,.22,{at:.18});break;
   case 'perfect':M(1047,.08,{v:.13});M(1568,.2,{v:.13,at:.05});break;
   case 'super':this.sw(200,1600,.5,{v:.1});[262,330,392,523,659,784,1047].forEach((f,i)=>T(f,.12,{at:i*.045,type:'square',v:.07}));[523,659,784].forEach(f=>T(f,.8,{type:'sawtooth',v:.045,at:.34}));N(.7,{f:400,to:6000,v:.25});for(let i=0;i<6;i++)T(2093*Math.pow(1.122,i),.1,{type:'sine',v:.05,at:.4+i*.05});break;
   case 'slam':N(.16,{f:160,type:'lowpass',v:.6});T(70,.2,{type:'sine',v:.3,to:45});break;
   case 'side':[659,587,523,392].forEach((f,i)=>M(f,.16,{at:i*.11,v:.14}));break;
   case 'charge':[392,523,659,784,659,784].forEach((f,i)=>T(f,i===5?.4:.1,{at:[0,.13,.26,.39,.58,.71][i],type:'square',v:.09}));[0,.39,.71].forEach(at=>N(.05,{f:180,type:'lowpass',v:.35,at}));this.crowd(1.2,.3,1);break;
   case 'win':[523,523,523,659,784,1047].forEach((f,i)=>T(f,i===5?.9:.14,{at:[0,.15,.3,.45,.6,.8][i],v:.15,type:'square'}));[523,659,784,1047].forEach(f=>M(f,.9,{at:.8,v:.08}));for(let i=0;i<4;i++)N(.03,{f:3000,q:.6,v:.22,at:1+i*.2+Math.random()*.1});this.crowd(3,.5,1);break;
   case 'thud':N(.05,{f:300,q:.6,v:.3,type:'lowpass'});T(110,.06,{type:'sine',v:.2,to:70});break;
   case 'slide':N(.35,{f:2200,to:900,q:.7,v:.22,a:.03});break;
   case 'step':N(.025,{f:700,q:1,v:.07});break;
   case 'rewind':T(900,.35,{type:'sawtooth',v:.07,to:220});N(.3,{f:3000,to:600,q:2,v:.12});break;
   case 'zone':T(140,.3,{type:'sine',v:.35,to:70});N(.08,{f:500,v:.2});break;
   case 'lose':this.sw(700,180,.9,{v:.12});[392,370,349,330].forEach((f,i)=>T(f,i===3?.8:.22,{at:.2+i*.22,type:'triangle',v:.16}));T(82,.7,{type:'sawtooth',v:.07,at:.86,to:62});break}},
 /* everybody gets a walk-up tune. It is made from their name, so it is always the same tune for the same person */
 jingle(c){if(!this.ctx||!this.on)return;try{this.jingle1(c)}catch(e){}},
 jingle1(c){let h=7;for(let i=0;i<c.id.length;i++)h=(h*31+c.id.charCodeAt(i))>>>0;const L=c.look,sc=[[0,2,4,7,9],[0,3,5,7,10],[0,2,3,7,8],[0,4,5,7,11]][h%4];
  const base=[196,220,247,262,294,330][(h>>>3)%6]*((L.s||1)<.7?2:(L.s||1)>1.2?.5:1),type=L.k==='robot'?'square':L.k==='dog'?'triangle':L.eye?'sawtooth':['sawtooth','square','triangle'][(h>>>6)%3],n=5+(h>>>8)%3,step=.085+((h>>>11)%4)*.02;let r=h;
  for(let i=0;i<n;i++){r=(Math.imul(r,1103515245)+12345)>>>0;const f=base*Math.pow(2,(sc[(r>>>16)%5]+12*((r>>>20)%2))/12);this.tone(f,step*1.7,{type,v:.06,at:i*step});this.mar(f,step*2,{v:.07,at:i*step})}
  this.tone(base*2,.32,{type,v:.1,at:n*step});this.tone(base,.32,{type:'triangle',v:.12,at:n*step})},
 /* ---- twenty-sixth pass: what each thing sounds like, how each of them sounds, and the room (all synthesized, all ours) ----
    WMAT: what the thing they bunt with is made of. wood knocks, metal rings, plastic clacks, soft thumps, glass chimes, rubber squeaks, a fist thuds. */
 WMAT:{stick:'plastic',keyboard:'plastic',rake:'wood',skillet:'metal',wrench:'metal',plunger:'rubber',fangs:'soft',pate:'soft',mic:'plastic',scepter:'metal',bag:'soft',rose:'soft',tireiron:'metal',nozzle:'metal',tripod:'metal',axe:'wood',club:'wood',cane:'wood',hourglass:'glass',ram:'metal',screwdriver:'metal',boom:'metal',toycar:'plastic',bell:'bell',
  cooler:'plastic',sock:'soft',micstand:'metal',scissors:'metal',carseat:'plastic',squeegee:'rubber',fork:'metal',ringlight:'plastic',stopsign:'metal',baton:'wood',walker:'metal',watch:'metal',stamp:'rubber',ratchet:'metal',table:'wood',visor:'plastic',thumb:'plastic',gram:'plastic'},
 /* the sound of contact: the material, how hard (soft, aimed, power) and how square (q 0 to 1; a square one is brighter and louder) */
 bat(wk,type,q,perfect){if(!this.ctx||!this.on)return;try{this.bat1(wk,type,q,perfect)}catch(e){}},
 bat1(wk,type,q,perfect){const m=this.WMAT[wk]||(wk?'wood':'fist'),T=(f,d,o)=>this.tone(f,d,o),N=(d,o)=>this.noise(d,o),p=type==='power'?1:type==='aim'?.6:.3,v=.25+.35*p+.2*(q||0),br=1+.35*(q||0);
  if(m==='wood'){N(.05+.05*p,{f:1500*br,q:.7,v});T(260*br,.09+.08*p,{type:'triangle',v:v*.8,to:140});T(820*br,.05,{type:'triangle',v:v*.4})}
  else if(m==='metal'){N(.03,{f:4200,q:.6,v:v*.7});[1,2.76,5.4].forEach((h,i)=>T(520*br*h,.25+.35*p-i*.07,{type:'sine',v:v*(.5-i*.13)}))}
  else if(m==='bell'){[1,2,3.01,4.2].forEach((h,i)=>T(660*h,.9-i*.15,{type:'sine',v:v*(.45-i*.09)}))}
  else if(m==='plastic'){N(.035,{f:2600*br,q:1.2,v});T(980*br,.045,{type:'square',v:v*.35});T(430,.06,{type:'triangle',v:v*.4})}
  else if(m==='soft'){N(.11+.06*p,{f:420,q:.5,v:v*1.1,type:'lowpass'});T(120,.12,{type:'sine',v:v*.6,to:70})}
  else if(m==='glass'){[1,1.5,2.4,3.6].forEach((h,i)=>T(1400*h,.3-i*.05,{type:'sine',v:v*(.3-i*.05),at:i*.012}));N(.02,{f:6000,v:v*.4})}
  else if(m==='rubber'){T(300*br,.16,{type:'sine',v:v*.8,to:620*br});N(.06,{f:900,q:2,v:v*.5})}
  else{N(.09,{f:260,q:.5,v:v*1.2,type:'lowpass'});T(95,.16,{type:'sine',v:v*.8,to:60})}
  if(type==='power'&&perfect){this.noise(.5,{f:300,to:80,q:.5,v:.6,type:'lowpass'});this.tone(80,.5,{type:'sine',v:.45,to:40})}},
 /* a voice for the speech cards: a few short notes, the same voice every time for the same person. Small ones are high, big ones low, robots square, dogs bark. */
 voice(c,len){if(!this.ctx||!this.on)return;try{this.voice1(c,len)}catch(e){}},
 voice1(c,len){let h=11;for(let i=0;i<c.id.length;i++)h=(h*33+c.id.charCodeAt(i))>>>0;const L=c.look,sc=c.sc||L.s||1,dog=L.k==='dog',n=clamp(Math.round((len||20)/9),2,7);
  if(dog){for(let i=0;i<Math.min(2,n);i++){this.noise(.09,{f:c.id==='louie'?900:520,q:1.4,v:.3,at:i*.16});this.tone(c.id==='louie'?420:240,.09,{type:'sawtooth',v:.14,to:c.id==='louie'?300:170,at:i*.16})}return}
  const base=(150+(h%9)*14)*(sc<.7?2.1:sc>1.2?.55:sc>1.05?.8:1)*(typeof FEM!=='undefined'&&FEM[c.id]?1.5:1),type=L.k==='robot'?'square':L.eye?'sawtooth':'triangle';let r=h;
  for(let i=0;i<n;i++){r=(Math.imul(r,1103515245)+12345)>>>0;const f=base*(1+((r>>>16)%7-3)*.045)*(L.k==='robot'?[1,1.5,1,2][i%4]:1);this.tone(f,.055,{type,v:.085,at:i*.07,to:f*(i===n-1?.8:1.06)})}},
 /* the room. A murmur from the six on the wall that swells with the moment, and something of each place's own: the basement hums and drips, the side lot has birds and then crickets, the living room has the clock. */
 amb(id,tension,dusk,dt){if(!this.ctx||!this.on){return}try{this.amb1(id,tension,dusk,dt)}catch(e){}},
 amb1(id,tension,dusk,dt){const c=this.ctx;if(!this.am){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;f.type='bandpass';f.frequency.value=520;f.Q.value=.5;g.gain.value=0;s.connect(f);f.connect(g);g.connect(this.out);s.start();
   const o=c.createOscillator(),og=c.createGain();o.type='sine';o.frequency.value=58;og.gain.value=0;o.connect(og);og.connect(this.out);o.start();this.am={g,f,og,t:1,id:''}}
  const A=this.am,now=c.currentTime;A.g.gain.setTargetAtTime(id?.035+.07*clamp(tension,0,1):0,now,.3);A.f.frequency.setTargetAtTime(480+500*clamp(tension,0,1),now,.4);A.og.gain.setTargetAtTime(id==='basement'?.05:0,now,.5);
  if(!id)return;A.t-=dt;if(A.t<=0){if(id==='basement'){A.t=2.6+Math.random()*3;this.tone(1500,.05,{type:'sine',v:.05,to:700})}
   else if(id==='sidelot'){if(dusk>.55){A.t=.5+Math.random()*.9;for(let i=0;i<3;i++)this.tone(4300,.03,{type:'sine',v:.025,at:i*.05})}else{A.t=2+Math.random()*4;const f=2200+Math.random()*900;this.tone(f,.08,{type:'sine',v:.04,to:f*1.3});this.tone(f*1.2,.1,{type:'sine',v:.04,to:f*.9,at:.11})}}
   else{A.t=1;this.tone(this.am.tk?900:1150,.018,{type:'square',v:.03});this.am.tk=!this.am.tk}}},
 ambOff(){if(this.am&&this.ctx){this.am.g.gain.setTargetAtTime(0,this.ctx.currentTime,.2);this.am.og.gain.setTargetAtTime(0,this.ctx.currentTime,.2)}},
 crowd(d,v,woo){this.noise(d,{f:900,q:.4,v:v*.5,a:.14});this.noise(d*.9,{f:2200,q:.8,v:v*.28,a:.22});this.noise(d*.7,{f:420,q:.6,v:v*.3,a:.1,type:'lowpass'});
  /* (ours) a big moment gets somebody in the six whistling */if(woo&&d>.8){const f=1700+Math.random()*500;this.tone(f,.22,{type:'sine',v:.05*v/.5,to:f*1.35,at:.12});this.tone(f*1.3,.3,{type:'sine',v:.045*v/.5,to:f*.95,at:.36})}},
 /* a small loop for the menus: bass and a bright stab, like an organ warming up */
 music(on){if(!this.ctx)return;try{if(!on||!this.on){clearTimeout(this.musT);this.musWait=0;if(this.mus){clearInterval(this.mus);this.mus=null}return}if(this.mus||this.musT&&this.musWait)return;
  /* thirty-seventh pass (ours): a short sting, then the loop: a bass that hops, a wood block on the off beat and a toy piano on top */
  this.play('sting');this.musWait=1;this.musT=setTimeout(()=>{this.musWait=0;if(!this.on||this.mus)return;let st=0;const bass=[98,98,131,131,147,147,131,117],lead=[392,0,494,392,587,0,494,440,392,0,494,587,784,0,587,494];
  this.mus=setInterval(()=>{if(!this.on)return;try{const b=bass[(st>>1)%8];if(st%2===0){this.tone(b,.16,{type:'triangle',v:.15});this.noise(.04,{f:150,type:'lowpass',v:.18})}const l=lead[st%16];if(l)this.mar(l,.16,{v:.05});if(st%4===2)this.noise(.02,{f:2600,q:3,v:.06});st++}catch(e){}},150)},1100)}catch(e){}}
};
