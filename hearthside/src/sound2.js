/* =====================================================================
   SOUND AND SETTINGS: a fuller settings menu, the ambient soundscape
   (birds by day, crickets at night, rain, the street hum, the Lantern's
   glow), and more music: the car radio, a night theme, a rainy-day theme
   and new records for the record player.
   ===================================================================== */
opts=Object.assign({amb:6,wx:1,tips:1},opts);
/* ---------- more music ---------- */
TRACKS.push({n:'CAR RADIO',ch:[[48,52,55,60],[45,48,52,57],[41,45,48,53],[43,47,50,55]],bpm:104,lead:'square',radio:1},
 {n:'NIGHT ON THE STREET',ch:[[45,48,52,55],[41,45,48,52],[43,46,50,53],[40,43,47,50]],bpm:60,lead:'sine',night:1},
 {n:'RAIN ON THE ROOF',ch:[[50,53,57,60],[46,50,53,57],[48,52,55,58],[45,48,52,55]],bpm:66,lead:'triangle',rain:1},
 {n:'GARDEN WALTZ',ch:[[55,59,62,66],[52,55,59,62],[50,54,57,60],[48,52,55,59]],bpm:84,lead:'triangle',rec:1,ok:()=>Object.keys(S.gGoals||{}).length>=1,why:"ONE OF ERIN'S GARDEN GOALS"},
 {n:'MOONBLOOM',ch:[[49,53,56,60],[46,49,53,58],[44,48,51,56],[42,46,49,54]],bpm:58,lead:'sine',rec:1,ok:()=>!!(S.garden&&S.garden.moonbloom),why:'HARVEST A MOONBLOOM'},
 {n:'FLOW PROS JINGLE',ch:[[48,52,55,59],[53,57,60,64],[50,53,57,60],[55,59,62,65]],bpm:120,lead:'sawtooth',rec:1,ok:()=>(S.stats.pitches||0)>=1,why:'SIT THROUGH A PITCH NIGHT'},
 {n:"LOUIE'S LULLABY",ch:[[52,55,59,64],[48,52,55,60],[45,48,52,57],[47,50,54,59]],bpm:54,lead:'sine',rec:1,ok:()=>(S.tricks||[]).length>=2,why:'TEACH LOUIE 2 TRICKS'});
const TR=n=>TRACKS.find(t=>t.n===n);
const curTrack0=curTrack;curTrack=function(){const t=curTrack0();if(state!=='play'||!S||musicOverride||cut)return t;if(t===TRACKS[0]){if(rainNow())return TR('RAIN ON THE ROOF');const h=hour();if(h>=21.5||h<6)return TR('NIGHT ON THE STREET')}return t};
recordMenu=function(){const L=TRACKS.filter((t,i)=>i===0||i===1||i===2||(t.n==="SAV'S TAPE"&&(S.savTape||[]).length)||t.rec);
 choose('THE RECORD PLAYER',L.map(t=>{const i=TRACKS.indexOf(t),lock=t.ok&&!t.ok();return{l:t.n,r:lock?'LOCKED':(S.track||0)===i?'ON':'',off:lock?'UNLOCK: '+t.why:0,f:()=>{S.track=i;toast('NOW PLAYING: '+t.n);if(dogs[0].scene===P.scene)dogs[0].say={s:t.n==="LOUIE'S LULLABY"?'zzz':'♪',t:2}}}}).concat([{l:'TURN THE MUSIC DOWN',f:()=>{opts.music=Math.max(0,opts.music-3);setVol();saveOpts()}}]));};

/* ---------- the ambient soundscape ---------- */
let AMB=null;
function ambInit(){if(AMB||!ac)return;try{const len=ac.sampleRate*2,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);let b=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;d[i]=w}
  const bb=ac.createBuffer(1,len,ac.sampleRate),bd=bb.getChannelData(0);for(let i=0;i<len;i++){b=(b+.02*(Math.random()*2-1))/1.02;bd[i]=b*3.5}
  const src=(B)=>{const s=ac.createBufferSource();s.buffer=B;s.loop=true;s.start();return s};
  const rain=src(buf),rf=ac.createBiquadFilter(),rg=ac.createGain();rf.type='lowpass';rf.frequency.value=2400;rain.connect(rf);rf.connect(rg);rg.connect(ac.destination);rg.gain.value=0;
  const hum=src(bb),hf=ac.createBiquadFilter(),hg=ac.createGain();hf.type='lowpass';hf.frequency.value=300;hum.connect(hf);hf.connect(hg);hg.connect(ac.destination);hg.gain.value=0;
  const lg=ac.createGain();lg.gain.value=0;lg.connect(ac.destination);for(const f of[110,164.8,220.5]){const o=ac.createOscillator();o.type='sine';o.frequency.value=f;const og=ac.createGain();og.gain.value=f===110?.6:.25;o.connect(og);og.connect(lg);o.start()}
  AMB={rg,rf,hg,lg,bird:2,crk:0};}catch(e){AMB={}}}
const ambVol=()=>Math.pow((opts.amb||0)/10,1.5)*(ac&&ac.state==='running'?1:0);
function ambTick(dt){if(!ac)return;ambInit();if(!AMB||!AMB.rg)return;const v=ambVol(),t=ac.currentTime,play=state==='play'&&S&&P&&!ko,out=play&&(P.scene==='out'||(cut&&(cut.shots[cut.i].sc||'out')==='out')),h=play?hour():12,nf=play?nightF(h):0;
 const wet=play&&(rainNow()||(cut&&cut.shots[cut.i].rain))?1:0,ins=play&&!out;
 AMB.rg.gain.setTargetAtTime(v*wet*(ins?.05:.12),t,.4);AMB.rf.frequency.setTargetAtTime(ins?700:2400,t,.3);
 AMB.hg.gain.setTargetAtTime(v*(out?.05:ins?.012:0),t,.5);
 const ld=play&&P.scene==='out'?Math.hypot(P.x-LANTERN[0],P.z-LANTERN[1]):99;AMB.lg.gain.setTargetAtTime(v*.03*clamp(1-ld/9,0,1)*(.5+nf*.5),t,.4);
 if(!opts.sfx&&!opts.amb)return;
 if(out&&!wet&&nf<.5&&h>=6){AMB.bird-=dt;if(AMB.bird<=0){AMB.bird=R(1.2,4.5);const f=R(2200,3600),n=RI(2,4);for(let i=0;i<n;i++)later(()=>ambBlip(f*R(.9,1.15),f*R(1.2,1.5),.07,'sine',.022*v),i*R(80,140))}}
 if(play&&nf>.5&&!wet){AMB.crk-=dt;if(AMB.crk<=0){AMB.crk=R(.5,1.3);const f=R(4200,4800);for(let i=0;i<RI(3,5);i++)later(()=>ambBlip(f,f*.98,.025,'square',(ins?.003:.008)*v),i*55)}}}
function ambBlip(f,f2,d,type,vol){if(!ac||vol<=0)return;try{const o=ac.createOscillator(),ga=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);ga.gain.setValueAtTime(vol,t);ga.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(ga);ga.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
on('frame',dt=>ambTick(dt));
/* weather off: it never rains */

/* ---------- the settings menu ---------- */
const SETROWS=[['MUSIC','music'],['SOUND','sfx'],['AMBIENCE','amb'],['TEXT SPEED','txt'],['DAY LENGTH','day'],['CAMERA','cam'],['CHILL HAZE','haze'],['WEATHER','wx'],['TIPS','tips'],['BACKUP SAVE','backup'],['DONE','done']];
function setVal(k){switch(k){case 'music':case 'sfx':case 'amb':return bar(opts[k]||0);case 'txt':return TXTNAMES[opts.txt];case 'day':return DAYNAMES[opts.day];case 'cam':return opts.cam?'CLOSE':'HIGH';
 case 'haze':return opts.haze?'ON':'OFF';case 'wx':return opts.wx?'ON':'OFF';case 'tips':return opts.tips?'ON':'OFF';case 'backup':return hasBackup()?'RESTORE':'NONE YET';default:return ''}}
on('menu',m=>{if(m.k==='options'){m.k='settings';m.i=0}if(m.k!=='settings')return;const N=SETROWS.length;m.i=nav(m.i,N);const k=SETROWS[m.i][1];
 if(m.confirm){if(pressed('a')){m.confirm=0;restoreBackup()}else if(pressed('b')){m.confirm=0;SFX.back()}return}
 const d=(pressed('right')?1:0)-(pressed('left')?1:0)+(pressed('a')&&!['done','backup'].includes(k)?1:0);
 if(d){SFX.blip();if(k==='music'){opts.music=clamp(opts.music+d,0,10);setVol()}else if(k==='sfx')opts.sfx=clamp(opts.sfx+d,0,10);else if(k==='amb')opts.amb=clamp((opts.amb||0)+d,0,10);
  else if(k==='txt')opts.txt=(opts.txt+d+3)%3;else if(k==='day')opts.day=(opts.day+d+3)%3;else if(k==='cam'){opts.cam=opts.cam?0:1;camPos=null}else if(k==='haze')opts.haze=opts.haze?0:1;else if(k==='wx')opts.wx=opts.wx?0:1;else if(k==='tips')opts.tips=opts.tips?0:1;saveOpts()}
 if(pressed('a')&&k==='backup'){if(hasBackup()){m.confirm=1;SFX.ok()}else{SFX.back();toast('NO BACKUP YET. ONE IS MADE EVERY MORNING.')}return}
 if((pressed('a')&&k==='done')||pressed('b')||pressed('menu')){saveOpts();if(m.back)menu={k:m.back,i:PAUSE.indexOf('OPTIONS')};else menu=null;SFX.back()}});
on('drawMenu',m=>{if(m.k!=='settings')return false;r('rgba(6,5,12,.45)',0,0,W,H);const rh=12,w=236,h=SETROWS.length*rh+28,x=Math.round(W/2-w/2),y=Math.max(4,Math.round(H/2-h/2));panel(x,y,w,h,'SETTINGS');
 SETROWS.forEach(([n,k],i)=>{const yy=y+19+i*rh,sel=i===m.i;if(sel)r('rgba(248,224,96,.18)',x+2,yy-1,w-4,rh);text(n,x+12,yy,1,sel?'#f8e060':'#d8d4e8',null);rtext(setVal(k),x+w-12,yy,1,'#f8e060',null)});
 const k=SETROWS[m.i][1],help={music:'LEFT/RIGHT TO CHANGE',amb:'BIRDS, CRICKETS, RAIN, THE LANTERN',wx:'RAINY DAYS ON OR OFF',tips:'HELPFUL HINTS ON SCREEN',backup:'LOADS THIS MORNING\'S SAVE',day:'HOW LONG A DAY LASTS',haze:'THE PURPLE GLOW AFTER A SESH'}[k]||'';if(help)text(help,x+12,y+h-10,1,'#8a8098',null);
 if(m.confirm){r('rgba(0,0,0,.6)',0,0,W,H);r('#06050c',W/2-110,H/2-26,220,52);r('#f8e060',W/2-110,H/2-26,220,1);ctext('RESTORE THE BACKUP?',H/2-20,2,'#fff8e0',null);ctext("YOU'LL GO BACK TO THIS MORNING.",H/2-6,1,'#d8d4e8',null);const p2=[['a','YES'],['b','NO']];prompt(p2,Math.round(W/2-promptW(p2)/2),H/2+10)}return true;});
