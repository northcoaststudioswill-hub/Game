/* ================================================================
   MISTAKE BAY - the theme song.
   An original rap / dance-pop theme: moody melodic rap verses over
   808s, hi-hat rolls and a dark pad, then a big four-on-the-floor
   diva hook with bright synth stabs and a sung lead.
   The lyrics show on the intro card, karaoke-style.
   A.themeSong(mode) plays it and returns {dur, lines:[{t,text}]}.
   'full' is the 35-second TV cut, 'short' is the hook tag.
   ================================================================ */
(function(){
const LE=globalThis.LE,A=LE.Audio;if(!A||!A._h)return;const H=A._h;

/* the TV cut: one line per bar at 110 bpm, a bar of intro and a bar of ring-out: 35 seconds */
LE.THEME_LYRICS=[
 "Yeah. Under the Dome where the sky got a lid on it,",
 "Brick hit the rig in the van, said 'bro', then he slid off it,",
 "Zeke pushed a patch at 3 a.m., now the whole fuckin' game broke,",
 "Mayor called him Zack on TV and he still thinks it's a joke,",
 "June's sweet as pie 'til you cut that bitch in line,",
 "Then she peel your fuckin' truck like an orange, every time,",
 "Trish in the Yukon, parked on three spaces and a flower bed,",
 "Mort slid a contract for your soul, you ain't read it, signed it instead.",
 "Mistake Bay! Shake it, baby, nobody learns a thing,",
 "Mistake Bay! Same old shit, it's always spring,",
 "Dance on the bar at the Gutter, get your ass on the floor,",
 "Mistake Bay! Fuck it up, then do it once more!",
 "(Bro! It's TIME, bro! See one, send one!)",
 "(STOP FUCKING WITH THE GAME!)"];
LE.THEME_SHORT=["Mistake Bay! Shake it, baby, nobody learns a thing,","Mistake Bay! Same old shit, it's always spring!"];

const NOTE=H.NOTE;/* semitones from A3 (220 Hz) */
let live=null;
/* ---------- the kit, all into the song's own bus so it can be faded out ---------- */
let NZ=null;function nbuf(){if(NZ)return NZ;const c=A.ctx,n=c.sampleRate*1,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NZ=b}
function nz(bus,t,d,vol,freq,type,q){const c=A.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nbuf();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q||1;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(bus);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
function hat(bus,t,open,vol){nz(bus,t,open?.18:.035,vol||(open?.09:.06),8000,'highpass',.7)}
function clap(bus,t,vol){for(let i=0;i<3;i++)nz(bus,t+i*.011,.12,(vol||.22)*(i===2?1:.6),1500,'bandpass',1.1)}
function tone(bus,type,f,t,d,vol,f2){const c=A.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.02)}
/* an 808: a sine with a pitch drop and a long tail, a little drive on top */
let CURVE=null;function curve(){if(CURVE)return CURVE;CURVE=new Float32Array(256);for(let i=0;i<256;i++)CURVE[i]=Math.tanh((i/128-1)*2.2);return CURVE}
function k808(bus,f,t,d,vol){const c=A.ctx,o=c.createOscillator(),g=c.createGain(),ws=c.createWaveShaper();ws.curve=curve();
 o.type='sine';o.frequency.setValueAtTime(f*2.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005);g.gain.setTargetAtTime(0,t+d*.55,d*.25);o.connect(ws).connect(g).connect(bus);o.start(t);o.stop(t+d+.3)}
function kick(bus,t,vol){tone(bus,'sine',150,t,.22,vol||.35,42);nz(bus,t,.02,.08,3000,'highpass')}
/* a dark pad: detuned saws through a low-pass */
function pad(bus,notes,t,d,vol,cut){const c=A.ctx,lp=c.createBiquadFilter(),g=c.createGain();lp.type='lowpass';lp.frequency.setValueAtTime(cut||900,t);lp.Q.value=.7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.08);g.gain.setValueAtTime(vol,t+d-.12);g.gain.linearRampToValueAtTime(0,t+d);lp.connect(g).connect(bus);
 for(const n of notes)for(const det of[-8,7]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=NOTE(n);o.detune.value=det;o.connect(lp);o.start(t);o.stop(t+d+.05)}}
/* a bright stab for the pop hook */
function stab(bus,notes,t,vol){const c=A.ctx,lp=c.createBiquadFilter(),g=c.createGain();lp.type='lowpass';lp.frequency.setValueAtTime(5200,t);lp.frequency.exponentialRampToValueAtTime(900,t+.22);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);lp.connect(g).connect(bus);
 for(const n of notes){const o=c.createOscillator();o.type='square';o.frequency.value=NOTE(n);o.detune.value=(Math.random()-.5)*12;o.connect(lp);o.start(t);o.stop(t+.3)}}
/* the sung lead: a breathy square with vibrato, standing in for the diva */
function lead(bus,f,t,d,vol){const c=A.ctx,o=c.createOscillator(),o2=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),lp=c.createBiquadFilter(),g=c.createGain();o.type='square';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f*1.003;
 lfo.frequency.value=5.2;lg.gain.value=f*.01;lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);lp.type='lowpass';lp.frequency.value=2600;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);g.gain.setValueAtTime(vol*.85,t+Math.max(.04,d-.06));g.gain.linearRampToValueAtTime(0,t+d);
 o.connect(lp);o2.connect(lp);lp.connect(g).connect(bus);for(const x of[o,o2,lfo]){x.start(t);x.stop(t+d+.05)}}
/* a rap flow stand-in: muted, pitched syllable blips that follow the line's rhythm */
function flow(bus,text,t,bar,vol){const syl=(text.toLowerCase().replace(/\([^)]*\)/g,'').match(/[aeiouy]+/g)||[]).length,n=Math.min(16,Math.max(6,syl)),step=bar/16,c=A.ctx;
 for(let i=0;i<n;i++){const at=t+Math.round(i*16/n)*step,f=NOTE(-2+[0,3,0,5,3,0,-2,0][i%8]),o=c.createOscillator(),bp=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*1.05,at);o.frequency.exponentialRampToValueAtTime(f,at+.05);bp.type='bandpass';bp.frequency.value=900;bp.Q.value=3;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.01);g.gain.exponentialRampToValueAtTime(.001,at+step*.9);o.connect(bp).connect(g).connect(bus);o.start(at);o.stop(at+step)}}

/* chords: verse in C minor (Cm Ab Eb Bb), hook in Eb major (Eb Bb Cm Ab) */
const CH={Cm:[3,6,10],Ab:[-1,3,6],Eb:[1,6,10],Bb:[1,5,8]},ROOT={Cm:-21,Ab:-25,Eb:-18,Bb:-23};
const VERSE=['Cm','Ab','Eb','Bb'],HOOK=['Eb','Bb','Cm','Ab'];
const HMEL=[[[13,.5],[15,.5],[18,1],[15,.5],[13,.5],[10,.5],[13,.5]],[[13,.5],[15,.5],[18,1],[17,.5],[15,.5],[13,1]],[[10,.5],[10,.5],[13,.5],[13,.5],[15,.5],[13,.5],[10,1]],[[13,.5],[15,.5],[18,1.5],[15,.5],[18,1]]];

A.themeStop=function(){if(live){try{live.gain.setTargetAtTime(0,A.ctx.currentTime,.08)}catch(e){}live=null}};
A.themeSong=function(mode){const short=mode==='short',lyr=short?LE.THEME_SHORT:LE.THEME_LYRICS,bpm=110,q=60/bpm,bar=q*4,lines=lyr.map((t,i)=>({t:bar+i*bar,text:t})),dur=bar*(lyr.length+2);
 if(!H.live()||!A.music)return{dur,lines};A.themeStop();
 const c=A.ctx,bus=c.createGain();bus.gain.value=.9;bus.connect(H.out('music'));live=bus;const t0=H.now()+.06;
 /* intro: the pad swells, a hi-hat riser, one 808 */
 pad(bus,CH.Cm,t0,bar,.05,500);for(let i=0;i<8;i++)hat(bus,t0+bar*.5+i*q/4,false,.02+i*.006);k808(bus,NOTE(-21),t0+bar-q*.5,q*.5,.25);
 lyr.forEach((text,i)=>{const L=t0+bar+i*bar,sec=short?'hook':i<8?'verse':i<12?'hook':'break',k=short?i:i-8;
  if(sec==='verse'){const ch=VERSE[i%4];pad(bus,CH[ch],L,bar,.045,700+i*60);
   /* trap: 808 on 1 and the & of 2, clap on 3, 8th hats with a roll on the last beat */
   k808(bus,NOTE(ROOT[ch]),L,q*1.4,.3);k808(bus,NOTE(ROOT[ch]),L+q*1.5,q*.9,.24);if(i%2)k808(bus,NOTE(ROOT[ch]+12),L+q*3.5,q*.4,.18);clap(bus,L+q*2,.2);
   for(let h=0;h<6;h++)hat(bus,L+h*q/2);const roll=i%4===3?8:4;for(let h=0;h<roll;h++)hat(bus,L+q*3+h*q/roll,false,.05);
   flow(bus,text,L,bar,.045)}
  else if(sec==='hook'){const ch=HOOK[k%4];
   /* dance-pop: four on the floor, claps on 2 and 4, open hats on the offbeats, stabs, a pumping octave bass */
   for(let b=0;b<4;b++){kick(bus,L+b*q,.36);hat(bus,L+b*q+q/2,true,.07);if(b%2)clap(bus,L+b*q,.2);stab(bus,CH[ch].map(n=>n+12),L+b*q+q/2,.05);tone(bus,'sawtooth',NOTE(ROOT[ch]+12),L+b*q+q/2,q*.4,.07);tone(bus,'sawtooth',NOTE(ROOT[ch]+24),L+b*q,q*.3,.04)}
   pad(bus,CH[ch].map(n=>n+12),L,bar,.03,2400);
   let tb=L;for(const [n,bt] of HMEL[k%4]){lead(bus,NOTE(n),tb,bt*q*.92,.06);tb+=bt*q}}
  else{/* the break: stop-time hits and a record scratch, then everybody */
   const ch=i===12?'Bb':'Cm';for(let b=0;b<4;b+=(i===12?2:1)){k808(bus,NOTE(ROOT[ch]),L+b*q,q*.8,.3);stab(bus,CH[ch].map(n=>n+12),L+b*q,.07);clap(bus,L+b*q,.22)}
   if(i===12)tone(bus,'sawtooth',600,L+q*3,.45,.05,90);
   if(i===13)[[18,0],[17,1],[15,2]].forEach(([n,b])=>lead(bus,NOTE(n),L+q*b,q*.9,.06))}});
 /* the button: a big chord, a long 808 and a crash */
 const end=t0+bar*(lyr.length+1);stab(bus,CH.Eb.map(n=>n+12),end,.09);pad(bus,CH.Eb,end,bar*.9,.05,1800);k808(bus,NOTE(-18),end,bar*.9,.32);nz(bus,end,1.2,.08,6000,'highpass',.5);
 return{dur,lines}};
A.theme=function(){return A.themeSong('short')};
/* ---------- the recorded song (Suno, 0:00-1:11). Line times were matched to the vocals by ear-by-machine; fix them in Extras ---------- */
const V=LE.THEME_LYRICS,REC_LINES=[[5.6,"(Yeah. Mistake Bay. You know how it go.)"]].concat(V.slice(0,8).map((t,i)=>[11.7+i*3.66,t]),V.slice(8,12).map((t,i)=>[41.0+i*3.66,t]),[[55.6,V[8]],[59.3,V[9]],[62.9,V[11]],[67.4,V[12]],[69.2,V[13]]]);
const REC_DUR=71,SHORT_FROM=40.6,SHORT_LEN=8.6,LKEY='mistakebay.lyrics';
let REC=null,RECP=null;
A.themeLoad=function(){if(REC)return Promise.resolve(REC);if(RECP)return RECP;if(!LE.THEME_MP3||!A.ctx)return Promise.resolve(null);
 RECP=new Promise(res=>{try{const s=atob(LE.THEME_MP3),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);A.ctx.decodeAudioData(u.buffer,b=>{REC=b;res(b)},()=>{RECP=null;res(null)})}catch(e){RECP=null;res(null)}});return RECP};
{const i0=A.init;A.init=function(){const r=i0.apply(this,arguments);try{A.themeLoad()}catch(e){}return r}}
LE.themeTimes=function(){let t=null;try{t=JSON.parse(localStorage.getItem(LKEY)||'null')}catch(e){}return REC_LINES.map((l,i)=>t&&typeof t[i]==='number'?t[i]:l[0])};
LE.themeSetTimes=function(a){try{if(a)localStorage.setItem(LKEY,JSON.stringify(a));else localStorage.removeItem(LKEY)}catch(e){}};
LE.themeLines=function(){return LE.THEME_MP3?REC_LINES.map(l=>l[1]):LE.THEME_LYRICS};
LE.THEME_REC_DUR=REC_DUR;
{const synth=A.themeSong;A.themeSong=function(mode){if(!LE.THEME_MP3||!A.ctx)return synth(mode);
  const T=LE.themeTimes(),short=mode==='short',lines=short?REC_LINES.map((l,i)=>({t:T[i]-SHORT_FROM,text:l[1]})).filter(l=>l.t>=0&&l.t<SHORT_LEN-1):REC_LINES.map((l,i)=>({t:T[i],text:l[1]})),dur=short?SHORT_LEN:REC_DUR;
  if(!REC){A.themeLoad();return synth(mode)}
  if(!H.live()||!A.music)return{dur,lines};A.themeStop();
  const c=A.ctx,bus=c.createGain(),src=c.createBufferSource(),t0=H.now()+.05;bus.connect(H.out('music'));live=bus;src.buffer=REC;src.connect(bus);
  if(short){bus.gain.setValueAtTime(0,t0);bus.gain.linearRampToValueAtTime(1,t0+.15);bus.gain.setValueAtTime(1,t0+SHORT_LEN-.9);bus.gain.linearRampToValueAtTime(0,t0+SHORT_LEN);src.start(t0,SHORT_FROM,SHORT_LEN+.1)}
  else{bus.gain.value=1;src.start(t0,0,REC_DUR)}
  return{dur,lines,rec:true}}}

/* TV-14: the swears get bleeped on the card */
LE.themeClean=t=>t.replace(/\b(fuckin'|fucking|fuckin|fuck|goddamn|damn|shit|bitch|ass|pissed|pissin'|piss)(?=[^\w']|$)/gi,'[BLEEP]');
})();
