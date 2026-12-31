/* Plays the tunes: a band that looks a little ahead and books notes. Works the same live or in an offline test. */
import {SR,INST,room} from './audio-dsp.js';import {TUNES} from './audio-tunes.js';
const parse=s=>s.replace(/\|/g,' ').trim().split(/\s+/).map(x=>x==='-'?'-':x==='.'?'.':+x);
const done={};const prep=n=>done[n]||(done[n]=(()=>{const t=TUNES[n],o={};for(const k of'AB'){o[k]=parse(t[k]);o['c'+k]=parse(t['c'+k.toLowerCase()])}o.arp=parse(t.arp[1]);o.bass=parse(t.bass);o.dr=t.drums?t.drums.split(/\s+/):null;return o})());
export function makeBand(ctx,out){const buf={},wet=ctx.createGain();wet.gain.value=.3;const cv=ctx.createConvolver();{const[l,r]=room(ctx.sampleRate),b=ctx.createBuffer(2,l.length,ctx.sampleRate);b.getChannelData(0).set(l);b.getChannelData(1).set(r);cv.buffer=b}wet.connect(cv);cv.connect(out);
 const get=n=>{if(!buf[n]){const s=INST[n].make(),b=ctx.createBuffer(1,s.length,SR);b.getChannelData(0).set(s);buf[n]=b}return buf[n]};
 const pan=ctx.createStereoPanner?v=>{const p=ctx.createStereoPanner();p.pan.value=v;return p}:()=>ctx.createGain();
 function player(name,at){const t=TUNES[name],P=prep(name),g=ctx.createGain();g.gain.value=0;const strip={};for(const[k,p,w]of[['lead',.08,.5],['arp',-.28,.4],['pad',0,.35],['bass',0,.05],['dr',.18,.15]]){const n=pan(p),s=ctx.createGain();s.gain.value=w;n.connect(g);n.connect(s);s.connect(g._w||(g._w=ctx.createGain()));strip[k]=n}
  const gw=g._w;gw.gain.value=0;g.connect(out);gw.connect(wet);
  const midi=d=>{const s=d>0?d-1:-d-1,o=d>0?0:-1;return t.key+t.sc[((s%7)+7)%7]+12*(Math.floor(s/7)+o)};
  const note=(ins,m,when,dur,v,bus)=>{const I=INST[ins],s=ctx.createBufferSource(),a=ctx.createGain();s.buffer=get(ins);s.playbackRate.value=I.m?Math.pow(2,(m-I.m)/12):1;s.connect(a);a.connect(strip[bus]);
   if(I.hold){s.loop=true;const at=bus==='pad'?.55:ins==='brs'||ins==='chu'?.03:.07,rl=bus==='pad'?.9:.16;a.gain.setValueAtTime(0,when);a.gain.linearRampToValueAtTime(v,when+Math.min(at,dur*.6));a.gain.setValueAtTime(v,when+dur*.92);a.gain.linearRampToValueAtTime(0,when+dur+rl);if(ins==='flu'&&dur>.5&&s.detune){s.detune.setValueAtTime(0,when+.25);for(let k=0;k<Math.min(10,(dur-.3)*10);k++)s.detune.linearRampToValueAtTime(k%2?9:-9,when+.3+k*.1)}s.start(when);s.stop(when+dur+rl+.05)}
   else{a.gain.value=v;const L=s.buffer.duration/s.playbackRate.value,e=Math.min(L,dur+.9);if(L>dur+.9){a.gain.setValueAtTime(v,when+dur+.2);a.gain.linearRampToValueAtTime(0,when+e)}s.start(when);s.stop(when+e+.02)}};
  const R=Math.random,E=30/t.bpm;let step=0,next=at,bar=0,sec=0,off=1;
  const X={name,g,dead:false,fade(v,d,w=ctx.currentTime){for(const n of[g.gain,gw.gain]){n.cancelScheduledValues(w);n.setValueAtTime(n.value,w);n.linearRampToValueAtTime(v*(t.g||1),w+d)}if(v===0){X.dead=true;X.end=w+d}},
   kill(){try{g.disconnect();gw.disconnect()}catch(e){}},
   run(until){if(next<until-3)next=until-.3; /* after a long sleep, do not rush through what was missed */
    while(next<until){const n=t.n,F=t.form[sec%t.form.length],U=F==='B'||F==='b'?'B':'A',lead=F==='i'||F==='r'?null:t.lead[F==='a'||F==='b'?1:0],b=bar%8,st=step%n,ch=P['c'+U][b],w=next+(st%2?t.swing*E:0)+R()*.008,thin=F==='i'||F==='r',late=sec>0;
     if(lead){const M=P[U],i=b*n+st,d=M[i];if(typeof d==='number'){let L=1;while(i+L<M.length&&M[i+L]==='-'&&L<n*2)L++;const skip=late&&sec>=t.form.length&&st&&L<2&&R()<.16;if(!skip){const oc=INST[lead].m<=48&&INST[lead].hold?-12:0;const m=midi(d)+(t.lo&&lead!=='flu'?t.lo:0)+oc;note(lead,m,w,L*E*.95,t.leadv*(st===0?1:.84+R()*.12)*(INST[lead].hold?.42:1),'lead');if(late&&sec>=t.form.length&&L>=3&&R()<.12&&!INST[lead].hold)note(lead,midi(d+2),w+E*(L-1),E,t.leadv*.4,'lead')}}}
     const tone=k=>midi(ch+[0,2,4,7][k%4]);
     {const a=P.arp[st];if(typeof a==='number'&&!(F==='r'&&R()<.25)){const low=INST[t.arp[0]].m<=40;note(t.arp[0],tone(a)-(low?24:12),w,E*1.6,t.arpv*(.8+R()*.25)*(thin?.9:.8),'arp')}}
     {const a=P.bass[st];if(typeof a==='number'&&!(F==='i'&&bar%8<4)){let m=midi(ch)+(a?7:0);while(m>47)m-=12;note('bas',m,w,E*(n>6?3:2.6),t.basv*(st?.8:1),'bass')}}
     if(st===0&&t.pad)for(const k of[0,1,2]){let m=tone(k)-12;while(m<50)m+=12;note(t.pads,m,next,E*n*.98,t.pad*(thin?.36:.3),'pad')}
     if(P.dr&&!(thin&&b<(F==='i'?6:4)&&t.dv<.3)){const d=P.dr[st];if(d!=='.')note(d,0,w,.3,t.dv*(.85+R()*.2),'dr')}
     if(R()<.05&&thin&&INST[t.lead[0]]&&!INST[t.lead[0]].hold&&st%2===0)note(t.lead[0],tone(1+(R()*3|0))+(t.lo||0),w,E*2,t.leadv*.3,'lead');
     next+=E;if(++step%n===0){if(++bar%8===0)sec++}}}};
  return X}
 return{get,player,warm(){for(const n in INST)if(!buf[n]){get(n);return true}return false}}}
