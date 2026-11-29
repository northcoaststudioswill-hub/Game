/* ================================================================
   MISTAKE BAY - the theme song.
   An original strummy folk sitcom theme: plucked acoustic guitar,
   a walking bass, hand claps and a kazoo singing the tune.
   The lyrics show on the intro card, karaoke-style.
   A.themeSong(mode) plays it and returns {dur, lines:[{t,text}]}.
   mode 'full' is the whole TV intro (about 17 s), 'short' is the tag.
   ================================================================ */
(function(){
const LE=globalThis.LE,A=LE.Audio;if(!A||!A._h)return;const H=A._h;

/* the TV-cut lyrics. Each line is two bars. */
/* the TV cut, about 35 seconds: verse, chorus, a stop-time break, the shout */
LE.THEME_LYRICS=[
 "Way out past the county line, there's a lid where they hid the sky,",
 "Brick's hittin' dabs in a hazmat suit, and Zeke's game's a fuckin' lie,",
 "Trish'll run you down in the Yukon, June'll write you up 'til you die,",
 "Mort'll buy your soul for a coupon and the Mayor won't tell you why!",
 "Mistake Bay! (Mistake Bay!) Nobody learns a goddamn thing!",
 "Mistake Bay! (Bro!) Same old shit every spring!",
 "Crack a cold one, roll a fat one, watch the whole damn town swing,",
 "Mistake Bay! (Mistake Bay!) Nobody learns a goddamn thing!",
 "(Bro! It's TIME, bro!) (STOP FUCKING WITH THE GAME!)",
 "MIIIS-TAAAKE BAAAY!"];
LE.THEME_SHORT=["Mistake Bay! (Mistake Bay!) Nobody learns a goddamn thing!"];

/* Karplus-Strong plucked strings, cached per pitch */
const KS={};
function string(f){const c=A.ctx,k=Math.round(f*4);if(KS[k])return KS[k];const sr=c.sampleRate,len=Math.floor(sr*1.4),b=c.createBuffer(1,len,sr),d=b.getChannelData(0),N=Math.max(2,Math.round(sr/f)),ring=new Float32Array(N);
 for(let i=0;i<N;i++)ring[i]=Math.random()*2-1;let p=0;for(let i=0;i<len;i++){const nx=(p+1)%N,v=ring[p];d[i]=v;ring[p]=(v+ring[nx])*.4985;p=nx}
 for(let i=0;i<200;i++)d[i]*=i/200;return KS[k]=b}
function pluck(bus,f,t,vol,bright){const c=A.ctx,s=c.createBufferSource(),g=c.createGain(),lp=c.createBiquadFilter();s.buffer=string(f);lp.type='lowpass';lp.frequency.value=bright||3600;g.gain.value=vol;s.connect(lp).connect(g).connect(bus);s.start(t);s.stop(t+1.4)}
const NOTE=H.NOTE;/* semitones from A3 (220 Hz) */
const CH={G:[-14,-10,-7,-2,2,5],C:[-9,-5,-2,3,7],D:[-7,-2,2,5,9],Em:[-12,-5,-2,2,7],A:[-12,-5,0,4,7]};
const ROOT={G:-14,C:-9,D:-19,Em:-17,A:-12};
function strum(bus,ch,t,dir,vol){const ns=CH[ch].slice();if(dir<0)ns.reverse();ns.forEach((n,i)=>pluck(bus,NOTE(n),t+i*.011,vol*(i===0?1.1:.85),dir<0?2600:4200))}
function clap(t,vol){H.noise(.09,vol,1400,.9,'bandpass',x=>Math.pow(1-x,6),t-H.now());H.noise(.05,vol*.6,2400,.9,'bandpass',x=>Math.pow(1-x,4),t-H.now()+.012)}
/* a kazoo: sawtooth through a nasal formant, with a wobble */
function kazoo(bus,f,t,d,vol){const c=A.ctx,o=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),bp=c.createBiquadFilter(),bp2=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.97,t);o.frequency.linearRampToValueAtTime(f,t+.04);
 lfo.frequency.value=5.5;lg.gain.value=f*.012;lfo.connect(lg).connect(o.frequency);bp.type='bandpass';bp.frequency.value=1100;bp.Q.value=2.2;bp2.type='peaking';bp2.frequency.value=2600;bp2.gain.value=8;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);g.gain.setValueAtTime(vol*.9,t+Math.max(.04,d-.05));g.gain.linearRampToValueAtTime(0,t+d);o.connect(bp).connect(bp2).connect(g).connect(bus);o.start(t);o.stop(t+d+.05);lfo.start(t);lfo.stop(t+d+.05)}

/* the tune: [semitone from A3, beats] per line; a beat is one quarter note */
const MEL=[
 [[-2,1],[-2,.5],[0,.5],[2,1],[2,1],[0,.5],[-2,.5],[-5,1],[-2,2]],
 [[-2,.5],[0,.5],[2,1],[2,.5],[3,.5],[5,1],[3,.5],[2,.5],[0,1],[-3,2]],
 [[-2,1],[-2,.5],[0,.5],[2,1],[2,1],[0,.5],[-2,.5],[-5,1],[-2,2]],
 [[5,.5],[5,.5],[3,1],[2,.5],[0,.5],[-2,1],[0,1],[-3,1],[-2,2]],
 [[7,1.5],[5,.5],[2,1],[null,1],[7,.5],[5,.5],[2,1],[0,1],[2,1]],
 [[7,1.5],[5,.5],[2,1],[null,1],[5,.5],[3,.5],[2,1],[0,1],[-2,2]]];
const PROG=[['G','G','C','D'],['G','C','D','D'],['G','G','C','D'],['C','D','G','G'],['G','C','G','D'],['C','D','G','G'],['Em','C','D','D'],['G','G','G','G']];
MEL.push([[null,1],[10,.5],[10,.5],[null,1],[7,1],[null,1],[5,.5],[5,.5],[3,1],[2,1]],[[14,1.5],[12,.5],[7,4],[null,2]]);
/* [melody, chords, style] per line: 'n' normal, 'c' chorus with shouts, 's' stop-time, 'x' the big finish */
const SEQ=[[0,0,'n'],[1,1,'n'],[2,2,'n'],[3,3,'n'],[4,4,'c'],[4,4,'c'],[3,3,'n'],[5,5,'c'],[6,6,'s'],[7,7,'x']],SEQ_SHORT=[[5,5,'c']];

let live=null;
A.themeStop=function(){if(live){try{live.gain.setTargetAtTime(0,A.ctx.currentTime,.08)}catch(e){}live=null}};
A.themeSong=function(mode){const lyr=mode==='short'?LE.THEME_SHORT:LE.THEME_LYRICS,bpm=152,q=60/bpm,bar=q*4,intro=bar,lines=lyr.map((t,i)=>({t:intro+i*bar*2,text:t})),dur=intro+lyr.length*bar*2+bar;
 if(!H.live()||!A.music)return{dur,lines};A.themeStop();
 const c=A.ctx,bus=c.createGain();bus.gain.value=1;bus.connect(H.out('music'));live=bus;const t0=H.now()+.06;
 const seq=mode==='short'?SEQ_SHORT:SEQ;
 /* count-in: two big strums and a bass pickup */
 strum(bus,'G',t0,1,.22);strum(bus,'G',t0+q*1.5,-1,.16);strum(bus,'G',t0+q*2,1,.2);[[-19,0],[-17,.5],[-15,1],[-14,1.5]].forEach(([n,b])=>H.inst('bass',NOTE(n),t0+q*2+b*q,q*.45,.16));
 seq.forEach(([m,pi,sty],li)=>{const L0=t0+intro+li*bar*2,prog=PROG[pi];
  /* boom-chicka strum: down on 1, up-down on the &s, claps on 2 and 4 */
  for(let b=0;b<8;b++){const ch=prog[Math.floor(b/2)],tb=L0+b*q;if(sty==='s'){if(b%2===0){strum(bus,ch,tb,1,.24);H.inst('bass',NOTE(ROOT[ch]-(ROOT[ch]>-12?12:0)),tb,q*.4,.2);clap(tb,.2)}continue}if(sty==='x'&&b>=4){if(b===4){strum(bus,'G',tb,1,.28);H.inst('bass',NOTE(-26),tb,q*3,.22)}continue}H.inst('bass',NOTE(ROOT[ch]+(b%2?7:0)-(ROOT[ch]>-12?12:0)),tb,q*.6,.17);strum(bus,ch,tb+q*.02,1,.15);strum(bus,ch,tb+q*.5,-1,.1);if(b%2)clap(tb,.16)}
  /* the singing line */
  let tb=L0;for(const [n,bt] of MEL[m]){if(n!==null)kazoo(bus,NOTE(n+12),tb,bt*q*.92,.07);tb+=bt*q}
  /* the shouts */
  if(sty==='c'){const sh=L0+q*2.5;kazoo(bus,NOTE(14),sh,q*.4,.05);kazoo(bus,NOTE(10),sh+q*.5,q*.6,.05)}});
 /* the button: a final strum, a bass slide and one hit */
 const end=t0+intro+seq.length*bar*2;strum(bus,'G',end,1,.26);H.inst('bass',NOTE(-26),end,q*1.5,.22);clap(end,.25);H.noise(.5,.06,6000,1,'highpass',x=>Math.pow(1-x,3),end-H.now());
 return{dur,lines}};
A.theme=function(){return A.themeSong('short')};
/* TV-14: the swears get bleeped on the card */
LE.themeClean=t=>t.replace(/\b(fuckin'|fucking|fuckin|fuck|goddamn|damn|shit|pissed|pissin'|piss)(?=[^\w']|$)/gi,'[BLEEP]');
})();
