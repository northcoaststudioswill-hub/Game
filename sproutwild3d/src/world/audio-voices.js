/* What every buddy sounds like. All of it is made from numbers here: a small throat (a buzz or a hum, some breath, two hollows that shape it)
   sings a two or three note call of its own. A grown form keeps the tune of the small one, deeper and slower.
   call(sp,mood) -> samples, pure, so it can be tested and saved without a browser. createVoices(G) plays them in the world:
   say(sp,mood,{pos,vol,dark}) and, by itself, the quiet calls of wild buddies you may not have seen yet. */
import {SR} from './audio-dsp.js';import {EVO,SPECIES} from '../core/data.js';
export const MOODS=['idle','ask','angry','join','happy','sleep'];
/* p: Hz of the first note. n: the tune in half steps. r: seconds for each note. s: how far each note slides, in half steps. x: the texture.
   end: another texture for the last note, whatever the mood, and at: how far down that one is (a storm hag sings like an angel and then burps) */
const TUNE={
 CINDERCAP:{p:430,n:[0,4],r:[.10,.17],s:[1,-2],x:'puff'},
 MAGMOSS:{p:150,n:[0,-3],r:[.22,.30],s:[-1,-2],x:'hum'},
 PEBBLIT:{p:520,n:[0,0,5],r:[.06,.06,.12],s:[2,2,-3],x:'yip'},
 BOULDERHOUND:{p:128,n:[0,0,5],r:[.10,.10,.26],s:[2,2,-6],x:'gravel'},
 DRIZZLET:{p:760,n:[0,4,9],r:[.07,.07,.10],s:[5,5,6],x:'drop'},
 TIDEBUD:{p:330,n:[4,0,2],r:[.11,.11,.19],s:[-1,2,3],x:'bubble'},
 ZIPWIG:{p:610,n:[0,7],r:[.09,.18],s:[3,-1],x:'buzz'},
 VOLTHARE:{p:560,n:[0,7,3],r:[.05,.05,.16],s:[3,3,-5],x:'spark'},
 FERNFANG:{p:300,n:[0,3],r:[.10,.20],s:[4,-5],x:'snarl'},
 BLOOMBOAR:{p:118,n:[0,0,-5],r:[.10,.10,.28],s:[-2,-2,-3],x:'snort'},
 CLOVERIMP:{p:690,n:[5,2,5],r:[.07,.07,.13],s:[-2,-2,-4],x:'giggle'},
 AURICORN:{p:420,n:[7,4,0],r:[.12,.09,.28],s:[0,-1,-2],x:'chime'},
 MELONKIN:{p:360,n:[0,5],r:[.13,.14],s:[0,2],x:'hollow'},
 PYTHORN:{p:98,n:[0,1],r:[.30,.36],s:[1,-3],x:'hiss'},
 LANTERNWISP:{p:500,n:[0,7,5],r:[.16,.14,.30],s:[1,0,-1],x:'air'},
 STONESQUIRE:{p:84,n:[0,-5],r:[.26,.38],s:[-1,-1],x:'stone'},
 CUYAPUP:{p:470,n:[0,3],r:[.08,.15],s:[5,-4],x:'pup'},
 BESSLING:{p:270,n:[0,5,3],r:[.12,.16,.20],s:[1,1,-2],x:'honk'},
 GRASSKIN:{p:205,n:[0,2,0],r:[.12,.12,.21],s:[1,0,-2],x:'wood'},
 /* Northeast Ohio */
 PECKLET:{p:820,n:[0,0,7],r:[.06,.06,.16],s:[6,6,-7],x:'whistle'},
 LUCKNUT:{p:640,n:[0,-5],r:[.05,.12],s:[0,-2],x:'tock'},
 HONKOLITH:{p:140,n:[0,0],r:[.22,.42],s:[0,-1],x:'horn'},
 CODPIECE:{p:170,n:[0,-2],r:[.10,.24],s:[-2,-4],x:'shale'},
 NEIGHSAYER:{p:310,n:[9,5,0],r:[.10,.10,.34],s:[2,-2,-8],x:'whinny'},
 TOADHOLE:{p:92,n:[0,3],r:[.18,.34],s:[3,-6],x:'gag'},
 RIVETROUT:{p:190,n:[0,4,0],r:[.08,.10,.24],s:[2,0,-4],x:'gargle'},
 DANGIT:{p:350,n:[0,0,0],r:[.05,.05,.11],s:[0,0,-3],x:'knock'},
 FLAMINGONE:{p:236,n:[0],r:[.22],s:[-1],x:'plastic'},
 HAGWASH:{p:390,n:[0,7,12],r:[.20,.26,.34],s:[3,2,-5],x:'siren',end:'belch',at:-19},
 NICKELKID:{p:340,n:[0,1,13],r:[.18,.20,.05],s:[2,-3,4],x:'bleat'},
 SOURPUFF:{p:450,n:[0,-4],r:[.18,.36],s:[1,-6],x:'sigh'},
 OHFER:{p:234,n:[0,-1,-2],r:[.16,.16,.40],s:[-.4,-.4,-2.2],x:'trombone'},
 BLIMPLE:{p:540,n:[0,9],r:[.12,.32],s:[2,-16],x:'balloon'},
 RETCHLING:{p:260,n:[0,0,-7],r:[.07,.07,.28],s:[-2,-2,-5],x:'gulp'},
 OOMPAPAW:{p:33,n:[0,12,12],r:[.20,.10,.13],s:[0,0,0],x:'reed'}};
/* w wave, br breath, bf the pitch of the breath (0: it follows the note), f the two hollows and where they slide to, dry how much of the plain wave,
   g growl [depth, beats a second], v wobble [depth, a second], cr crackle, kn a knock at the start of each note, e echo */
const THROAT={
 puff:{w:'tri',br:.34,bf:1500,f:[520,1500,700,1250],dry:.5,cr:.22},hum:{w:'soft',br:.10,bf:500,f:[330,760,270,620],dry:.42,v:[.012,5]},yip:{w:'rich',br:.10,bf:2600,f:[900,2500,1250,2300],dry:.25,kn:[1500,.5]},
 gravel:{w:'rich',br:.30,bf:420,f:[430,1050,330,800],dry:.3,g:[.62,31]},drop:{w:'sin',br:.05,bf:2400,f:[1200,2600,1700,3000],dry:.95,v:[.02,16]},bubble:{w:'sin',br:.10,bf:900,f:[480,1100,760,1500],dry:.7,g:[.5,15]},
 buzz:{w:'rich',br:.12,bf:4200,f:[1300,3100,1500,3400],dry:.35,g:[.55,74]},spark:{w:'rich',br:.10,bf:3800,f:[1000,2900,800,2300],dry:.3,cr:.55},snarl:{w:'rich',br:.22,bf:1300,f:[640,1750,480,1300],dry:.25,g:[.45,42]},
 snort:{w:'rich',br:.50,bf:700,f:[310,1250,260,900],dry:.3,g:[.3,22]},giggle:{w:'tri',br:.08,bf:3000,f:[850,2900,1100,2600],dry:.55,v:[.03,24]},chime:{w:'glass',br:.05,bf:3000,f:[900,2700,800,2400],dry:.9,v:[.028,11],e:[.24,.11]},
 hollow:{w:'org',br:.12,bf:800,f:[380,760,470,900],dry:.55,kn:[620,.8]},hiss:{w:'rich',br:1.15,bf:5200,f:[210,470,190,420],dry:.35,v:[.02,7]},air:{w:'sin',br:.55,bf:0,f:[700,1500,900,1700],dry:.6,v:[.012,6],e:[.32,.13]},
 stone:{w:'rich',br:.55,bf:260,f:[230,560,190,470],dry:.35,g:[.4,13],kn:[210,.7]},pup:{w:'rich',br:.10,bf:2200,f:[700,1900,980,1600],dry:.2},honk:{w:'sqr',br:.05,bf:1200,f:[560,1150,470,1000],dry:.3,v:[.018,8]},wood:{w:'soft',br:.26,bf:520,f:[420,980,360,800],dry:.4,kn:[330,.45]},
 /* a bird through its teeth, a knuckle on a hollow nut, a truck, two slabs of rock, a horse on the stairs, a drain */
 whistle:{w:'sin',br:.16,bf:0,f:[1500,3300,1200,2600],dry:.85,v:[.02,28]},tock:{w:'org',br:.05,bf:900,f:[700,1500,520,1100],dry:.6,kn:[940,1.1],e:[.2,.09]},horn:{w:'sqr',br:.08,bf:900,f:[360,900,360,900],dry:.55,v:[.004,5]},
 shale:{w:'rich',br:.62,bf:1100,f:[300,900,220,620],dry:.22,g:[.5,17],kn:[420,1]},whinny:{w:'rich',br:.26,bf:1700,f:[900,2100,520,1300],dry:.25,v:[.05,13]},gag:{w:'rich',br:.55,bf:600,f:[420,900,260,640],dry:.25,g:[.7,18]},
 /* a drain with opinions, three raps on a plank, a hollow toy, a voice over the water and what comes after it, a goat, an old cat, a slide trombone, a balloon let go, a bird that is about to, three reeds at once */
 gargle:{w:'rich',br:.24,bf:760,f:[360,980,520,840],dry:.3,g:[.68,23],v:[.03,11]},knock:{w:'org',br:.10,bf:1400,f:[620,1700,500,1300],dry:.25,kn:[760,1.9]},plastic:{w:'sqr',br:.05,bf:2400,f:[980,2300,900,2100],dry:.12,g:[.34,96]},
 siren:{w:'sin',br:.10,bf:0,f:[760,1650,920,1900],dry:.75,v:[.016,5.5],e:[.3,.12]},belch:{w:'rich',br:.62,bf:420,f:[330,780,250,560],dry:.3,g:[.78,27]},bleat:{w:'rich',br:.14,bf:1900,f:[760,1700,640,1500],dry:.24,v:[.045,9.5],g:[.38,9.5]},
 sigh:{w:'tri',br:.85,bf:1250,f:[620,1350,420,980],dry:.34},trombone:{w:'rich',br:.05,bf:900,f:[480,1050,330,760],dry:.34,v:[.02,6]},balloon:{w:'sqr',br:.55,bf:3300,f:[1100,2700,620,1500],dry:.3,g:[.6,58],v:[.05,31]},
 gulp:{w:'tri',br:.30,bf:520,f:[360,820,240,520],dry:.5,g:[.45,20],kn:[260,1.1]},reed:{w:'chord',br:.12,bf:1600,f:[640,1500,640,1500],dry:.5,v:[.008,6.5]}};
const VOICE={};for(const id in TUNE)VOICE[id]=TUNE[id];
/* who grows into whom, whether or not it may already */
for(const[a,b]of Object.entries(EVO).concat(SPECIES.filter(s=>s.base).map(s=>[s.base,s.id]))){const t=TUNE[a];if(!t||VOICE[b])continue;VOICE[b]={p:Math.round(t.p*.6),n:t.n,r:t.r.map(d=>d*1.25),s:t.s,x:t.x,big:1,...(t.end?{end:t.end,at:t.at}:{})}}
export {VOICE};
const FALL={p:400,n:[0,3],r:[.1,.16],s:[1,-1],x:'puff'};
const TAU=Math.PI*2,TB=2048,table=f=>{const t=new Float32Array(TB+1);let m=0;for(let i=0;i<=TB;i++){t[i]=f(i/TB*TAU);m=Math.max(m,Math.abs(t[i]))}for(let i=0;i<=TB;i++)t[i]/=m;return t},sum=(n,f)=>a=>{let s=0;for(let k=1;k<=n;k++)s+=Math.sin(a*k)*f(k);return s};
let WAVES=null;const waves=()=>WAVES||(WAVES={sin:table(Math.sin),/* do, mi, so, and each of them an octave up: the note itself is two octaves over the number */chord:table(a=>{let s=0;for(const k of[4,5,6])s+=Math.sin(a*k)+.5*Math.sin(a*k*2)+.24*Math.sin(a*k*3)+.12*Math.sin(a*k*5);return s}),tri:table(sum(9,k=>k%2?(k%4===1?1:-1)/(k*k):0)),org:table(sum(4,k=>[0,1,.4,.24,.1][k])),sqr:table(sum(15,k=>k%2?1/k:.12/k)),glass:table(sum(9,k=>k===1?1:k===3?.3:k===8?.16:0)),rich:table(sum(26,k=>1/Math.pow(k,.85))),soft:table(sum(9,k=>1/k))});
/* the notes of a mood: [half steps, seconds, slide, loudness, rest after it] */
function score(V,mood){const L=V.n.length,q=V.big?1.2:1,k=[];const note=(n,d,s,v=1,rest=.02)=>k.push([n,d,s,v,rest*q]);
 if(mood==='ask'){const n=V.n[0];note(n,V.r[0]*.7,0,.55,.015);note(n+1,Math.max(.13,V.r[0]*1.25),5,1)}
 else if(mood==='angry'){note(V.n[0]-3,V.r[0]*1.1,-1,.8,.03);note(Math.min(...V.n)-5,Math.max(.26,V.r[L-1]*1.6),-4,1)}
 else if(mood==='join'){V.n.forEach((n,i)=>note(n+2,V.r[i]*(V.big?.72:.9),V.s[i]>0?V.s[i]*.6:0,.8+.2*i/L));note(Math.max(...V.n)+7,V.big?.3:.27,2,1)}
 else if(mood==='happy'){V.n.forEach((n,i)=>note(n+3,V.r[i]*.68,V.s[i],.85,.014));note(V.n[0]+5,V.r[0]*.7,3,.8,.014);note(V.n[L-1]+8,V.r[L-1]*.75,3,1)}
 else if(mood==='sleep'){note(-9,.46,1,.5,.05);note(-12,.55,-2,.8)}
 else V.n.forEach((n,i)=>note(n,V.r[i],V.s[i],i===L-1?1:.86,.024));
 return k}
/* one call, start to end */
export function call(id,mood='idle'){const V=VOICE[id]||FALL,T0=THROAT[V.x],W=waves(),K=score(V,mood),sleep=mood==='sleep',angry=mood==='angry',join=mood==='join';let len=0;for(const k of K)len+=k[1]+k[4];
 if(V.end&&!sleep)K[K.length-1][0]=V.at;const echo=T0.e||(join?[.2,.10]:null),room=echo?echo[1]*2.2:.02,fit=Math.min(1,(1.17-room)/len);len=len*fit+room;const N=Math.floor(len*SR),o=new Float32Array(N);
 let z=(id.length*7919+id.charCodeAt(0)*131+id.charCodeAt(id.length-1)*17+mood.length*3)>>>0;const rnd=()=>{z=z*1664525+1013904223>>>0;return z/2147483648-1};
 const bright=join?1.18:angry?.9:sleep?.7:V.big?.86:1;
 let at=0,ph=0,l1=0,b1=0,l2=0,b2=0,l3=0,b3=0,crk=0;
 for(let j=0;j<K.length;j++){const T=V.end&&!sleep&&j===K.length-1?THROAT[V.end]:T0,g=angry?[Math.min(.8,(T.g?T.g[0]:0)+.4),T.g?T.g[1]:V.p<200?26:38]:T.g,br=T.br*(sleep?2.4:angry?1.5:join?.7:1),dry=sleep?.25:T.dry;const[n,d0,sl,v,rest]=K[j],d=d0*fit,M=Math.floor(d*SR),S=Math.floor(at*SR),f0=V.p*Math.pow(2,n/12),a=sleep?d*.45:T.w==='sin'||T.w==='org'?.018:.009,w=W[T.w==='rich'&&f0>420?'soft':T.w];
  for(let i=0;i<M&&S+i<N;i++){const t=i/SR,u=i/M;let e=t<a?t/a:1;e*=u<.45?1:Math.pow(1-(u-.45)/.55,sleep?1.2:1.7);let f=f0*Math.pow(2,sl*(sl>0?u*u*(3-2*u):u)/12);if(T.v)f*=1+T.v[0]*(join?1.3:1)*Math.sin(TAU*T.v[1]*t);
   ph+=f/SR;ph-=Math.floor(ph);let x=w[ph*TB|0]*(sleep?.4:1);const y=rnd();if(g)x*=1-g[0]*(.5+.5*Math.sin(TAU*g[1]*(at+t)));
   /* breath: noise near one pitch */
   const nf=Math.min(6000,T.bf||f*2),gn=2*Math.sin(Math.PI*nf/SR);l3+=gn*b3;b3+=gn*(y-l3-.55*b3);const air=b3*br*.55;
   /* the two hollows, sliding from one vowel to the next */
   const F1=(T.f[0]+(T.f[2]-T.f[0])*u)*bright,F2=(T.f[1]+(T.f[3]-T.f[1])*u)*bright,g1=2*Math.sin(Math.PI*F1/SR),g2=2*Math.sin(Math.PI*F2/SR),src=x+air;l1+=g1*b1;b1+=g1*(src-l1-.22*b1);l2+=g2*b2;b2+=g2*(src-l2-.2*b2);
   let s=x*dry+b1*.34+b2*.26*(angry?1.3:1)+air*(sleep?.5:.7);if(T.cr){if(y>.9965-(T.cr*.004))crk=T.cr*(sleep?.2:1);s+=y*crk*.9;crk*=.985}
   if(T.kn&&t<.05&&!sleep)s+=Math.sin(TAU*T.kn[0]*t*(1-t*4))*T.kn[1]*Math.exp(-t*95);
   if(V.big&&!sleep)s+=Math.sin(TAU*f*.5*t)*.16;if(join)s+=(W.glass[(ph*2%1)*TB|0])*.13*(1-u);
   o[S+i]+=s*e*v}
  at+=d+rest*fit}
 if(echo){const k=Math.floor(echo[1]*SR);for(let i=k;i<N;i++)o[i]+=o[i-k]*echo[0]}
 /* even loudness, never over the top, no click at either end */
 const drive=angry?1.9:V.x==='stone'||V.x==='gravel'?1.4:1;let m=0,r=0,dc=0;for(let i=0;i<N;i++)dc+=o[i];dc/=N;for(let i=0;i<N;i++){const x=Math.abs(o[i]-=dc);if(x>m)m=x}for(let i=0;i<N;i++){o[i]=Math.tanh(o[i]/m*drive);r+=o[i]*o[i]}m=Math.tanh(drive);
 const k=Math.min(.9/m,.24/Math.sqrt(r/N)),q=200;for(let i=0;i<N;i++)o[i]*=k*Math.min(1,i/48,(N-1-i)/q);return o}

const LOUD={idle:.34,ask:.5,angry:.66,join:.72,happy:.5,sleep:.2},KEEP=72,REACH=30;
export function createVoices(G){let ctx=null,where=null;const bufs=new Map(),soon=[],later=[],ends=[0,0],next=new WeakMap(),last={};let live=0,tick=0,gap=0,look=0;
 const key=(id,m)=>id+':'+m,have=(id,m)=>bufs.has(key(id,m));
 function build(id,m){const s=call(id,m),b=ctx.createBuffer(1,s.length,SR);b.getChannelData(0).set(s);bufs.set(key(id,m),b);if(bufs.size>KEEP)bufs.delete(bufs.keys().next().value);return b}
 function sound(id,m,o){const at=where(o.pos);if(!at)return 0;const k=key(id,m),b=bufs.get(k);bufs.delete(k);bufs.set(k,b);/* used last, dropped last */
  const D=Math.max(0,Math.min(1,o.dark||0)),s=ctx.createBufferSource(),a=ctx.createGain(),r=(o.rate||1)*Math.pow(2,-4*D/12)*(.975+Math.random()*.05);s.buffer=b;s.playbackRate.value=r;a.gain.value=LOUD[m]*(o.vol??1)*at.v*(1+D*.7);let n=s;
  if(D>.04){const f=ctx.createBiquadFilter(),V=VOICE[id]||FALL,shut=Math.max(560,V.p*1.7);f.type='lowpass';f.Q.value=.4;f.frequency.value=shut*Math.pow(12000/shut,(1-D)*(1-D));s.connect(f);n=f}
  n.connect(a);if(at.pan&&ctx.createStereoPanner){const P=ctx.createStereoPanner();P.pan.value=at.pan;a.connect(P);P.connect(at.out)}else a.connect(at.out);live++;s.onended=()=>{live--};s.start();return b.duration/r}
 const X={/* set to a list by a test: what was asked for */log:null,get live(){return live},get kept(){return bufs.size},
  /* place(pos) -> {v,pan,out} or null when it is too far to hear */
  wire(c,place){ctx=c;where=place},
  say(id,m,o={}){if(!ctx)return 0;if(!VOICE[id])return 0;if(!LOUD[m])m='idle';const k=key(id,m),now=G.time;if(X.log){const b=bufs.get(k);X.log.push([now,id,m,(b?b.duration:1.2)*1.3,!!o.idle])}if(now-(last[k]??-9)<.12||live>7)return 0;last[k]=now;
   if(have(id,m))return sound(id,m,o);
   /* not made yet: first thing next frame, if anybody still wants it then */
   if(soon.length<6)soon.push({id,m,t:now,o:{pos:o.pos?{x:o.pos.x,y:o.pos.y,z:o.pos.z}:null,vol:o.vol,dark:o.dark,rate:o.rate,idle:o.idle}});return .3},
  /* one sound made a frame at most. true when it did some work */
  urgent(){const q=soon.shift();if(!q)return false;let made=false;if(!have(q.id,q.m)){build(q.id,q.m);made=true}if(G.time-q.t<.4)sound(q.id,q.m,q.o);return made},
  spare(){while(later.length){const[id,m]=later.shift();if(!have(id,m)){build(id,m);return true}}return false},
  /* who is near: have their calls ready, and let the quiet ones be heard */
  update(dt){if(!ctx||(tick-=dt)>0)return;tick=.25;const p=G.player&&G.player.pos,W=G.wild&&G.wild.list;if(!p||!W)return;const now=G.time;if(now<look-5){look=gap=ends[0]=ends[1]=0}
   if(now>look){look=now+1;later.length=0;const L=G.party&&G.party.lead;if(L)want(L.sp,'happy','ask');for(const w of W)if(!w.guardian&&Math.abs(w.pos.x-p.x)<60&&Math.abs(w.pos.z-p.z)<60)want(w.sp,'idle','ask',w.temper==='fierce'?'angry':'join','join')}
   if(!G.playing||G.player.frozen||G.battle&&(G.battle.active||G.battle.guardian))return;
   for(const w of W){if(w.guardian||w.gone||w.state!=='roam'&&w.state!=='eat'&&w.state!=='sleep')continue;const dx=w.pos.x-p.x,dz=w.pos.z-p.z,d=dx*dx+dz*dz;if(d>REACH*REACH)continue;const t=next.get(w);
    if(t===undefined||t<now-4||t>now+21){next.set(w,now+1+Math.random()*9);continue}if(t>now)continue;const nap=w.state==='sleep';if(nap&&d>196){next.set(w,now+4+Math.random()*6);continue}
    const i=ends[0]<=now?0:ends[1]<=now?1:-1;if(i<0||now<gap||w.awareness>=.4){next.set(w,now+.6+Math.random()*1.6);continue}
    /* a little longer than the call itself, so two at most are ever heard together */
    ends[i]=now+1.7;gap=now+.45;next.set(w,now+8+Math.random()*12);X.say(w.sp,nap?'sleep':'idle',{pos:w.pos,dark:1-w.light,idle:true})}}};
 function want(id,...m){if(VOICE[id])for(const q of m)if(!have(id,q)&&later.length<40)later.push([id,q])}
 return X}
