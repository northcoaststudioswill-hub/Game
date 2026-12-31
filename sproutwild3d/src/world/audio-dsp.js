/* Pure sound making: numbers in, samples out. No WebAudio here, so it can be tested anywhere. */
export const SR=32000;const TAU=Math.PI*2;
let seed=1;const rnd=()=>{seed=seed*1664525+1013904223>>>0;return seed/4294967296*2-1};
/* waves by phase 0..1 */
const TB=4096,table=f=>{const t=new Float32Array(TB+1);for(let i=0;i<=TB;i++)t[i]=f(i/TB);return t},SN=table(p=>Math.sin(p*TAU)),look=t=>p=>{p-=Math.floor(p);return t[p*TB|0]},sn=look(SN);
const WV={sin:sn,tri:look(table(p=>p<.25?4*p:p<.75?2-4*p:4*p-4)),sqr:look(table(p=>Math.tanh(Math.sin(p*TAU)*3.2)*.8)),saw:look(table(p=>{let s=0;for(let k=1;k<9;k++)s+=Math.sin(p*TAU*k)/k*(1-k/11);return s*.6})),
 bell:p=>sn(p)+.45*sn(p*2.756)+.22*sn(p*5.404),org:look(table(p=>(Math.sin(p*TAU)+.4*Math.sin(p*TAU*2)+.22*Math.sin(p*TAU*3))*.7))};
/* add a steady sine fast */
const osc=(o,N,w,ph,v,dec=0,a=0)=>{let x0=Math.sin(ph-w),x1=Math.sin(ph);const c=2*Math.cos(w),k=Math.exp(-dec/SR);let e=v;for(let i=0;i<N;i++){o[i]+=x1*e*(i<a?i/a:1);const n=c*x1-x0;x0=x1;x1=n;e*=k}};
/* a tone: at, length, from Hz, to Hz, volume, wave, {a attack, vib, vr, fm, fr, flat (holds before falling), cv curve of the slide} */
export const tone=(at,d,f0,f1,v,w='sin',o={})=>({k:0,at,d,f0,f1,v,w,o});
/* noise through a band: at, length, from Hz, to Hz, width (0.2 narrow .. 2 wide), volume, {a, flat} */
export const hiss=(at,d,f0,f1,q,v,o={})=>({k:1,at,d,f0,f1,q,v,o});
export function render(layers,{peak=.8,drive=0,sd=7,echo=0,et=.12}={}){seed=sd;let D=0;for(const l of layers)D=Math.max(D,l.at+l.d);const N=Math.ceil((D+(echo?et*3.2:.01))*SR),out=new Float32Array(N);
 for(const l of layers){const n=Math.floor(l.d*SR),s=Math.floor(l.at*SR),o=l.o,a=Math.max(.001,o.a??.004),flat=o.flat||0;const R=Math.log(Math.max(1,l.f1)/Math.max(1,l.f0));let ph=0,lo=0,bd=0,lo2=0,bd2=0;const W=WV[l.w];
  for(let i=0;i<n;i++){const t=i/SR,u=i/n;let e=t<a?t/a:1;const ff=u<=flat?0:(u-flat)/(1-flat);e*=Math.exp(-ff*4.6)*(1-ff*ff*ff);let f=l.f0*Math.exp(R*(o.cv?Math.pow(u,o.cv):u)),x;
   if(l.k===0){if(o.vib)f*=1+o.vib*sn((o.vr||6)*t);if(o.fm)f*=1+o.fm*sn(f*(o.fr||1.41)*t)*(1-u);ph+=f/SR;x=W(ph)}
   else{const q=Math.min(1.9,l.q),g=Math.min(2*Math.sin(Math.PI*Math.min(f,SR*.22)/SR),(2/q-q/2)*.85),y=rnd();lo+=g*bd;const hi=y-lo-q*bd;bd+=g*hi;lo2+=g*bd2;const h2=bd*q-lo2-q*bd2;bd2+=g*h2;x=(q<.8?bd2*q*1.6:bd*q)*1.5}
   out[s+i]+=x*e*l.v}}
 if(echo){const k=Math.floor(et*SR);for(let i=k;i<N;i++)out[i]+=out[i-k]*echo}
 return finish(out,peak,drive)}
export function finish(out,peak,drive=0){let m=0;const N=out.length;if(drive)for(let i=0;i<N;i++)out[i]=Math.tanh(out[i]*drive);let dc=0;for(let i=0;i<N;i++)dc+=out[i];dc/=N;for(let i=0;i<N;i++){out[i]-=dc;const a=Math.abs(out[i]);if(a>m)m=a}const g=m>0?peak/m:0,f=Math.min(160,N>>2);for(let i=0;i<N;i++){out[i]*=g;if(i<32)out[i]*=i/32;if(i>N-f)out[i]*=(N-i)/f}return out}
/* ---- instruments: one note each, played at other speeds for other pitches ---- */
const hz=m=>440*Math.pow(2,(m-69)/12);
const partials=(m,d,P,{a=.004,peak=.7,noise=0,nf=2000}={})=>{const f=hz(m),N=Math.floor(d*SR),o=new Float32Array(N);seed=m;for(const[r,v,dec,det=0]of P)osc(o,N,TAU*f*r*(1+det)/SR,0,v,dec,a*SR);if(noise){let l=0;const g=Math.min(1,TAU*nf/SR);for(let i=0;i<SR*.05;i++){l+=(rnd()-l)*g;o[i]+=l*noise*Math.exp(-i/SR*90)}}return finish(o,peak)};
const string=(m,d,{bright=.5,damp=.996,peak=.75,pick=.18}={})=>{const f=hz(m),N=Math.floor(d*SR),L=SR/f,n=Math.ceil(L-.5)-1,fr=n+1-(L-.5),b=new Float32Array(n+2),o=new Float32Array(N);seed=m*7+1;let l=0;for(let i=0;i<n+2;i++){l+=(rnd()-l)*bright;b[i]=l}const pk=Math.max(1,Math.floor(n*pick));const c=b.slice();for(let i=0;i<n+2;i++)b[i]=c[i]-c[(i+n-pk)%n]*.85;
  let p=0,last=0;for(let i=0;i<N;i++){const q=(p+1)%(n+1),x=b[p]*(1-fr)+b[q]*fr,y=(x*.5+last*.5)*damp;last=x;o[i]=x;b[p]=y;p=q}for(let i=0;i<N;i++)o[i]*=Math.min(1,i/40);return finish(o,peak)};
/* sounds that hold: loop length has a whole number of waves so it repeats without a click */
const loopTone=(m,d,H,{det=0,air=0,peak=.6}={})=>{const N=Math.floor(d*SR),o=new Float32Array(N),f0=hz(m);H.forEach((v,k)=>{for(const s of det?[-det,0,det*1.1]:[0]){const cyc=Math.max(1,Math.round(f0*(k+1)*(1+s)*d)),ph=k*1.7+s*900;osc(o,N,TAU*cyc/N,ph,v)}});if(air){for(let k=0;k<70;k++){seed=k*991+m;const c=Math.round((f0*(1.5+Math.abs(rnd())*4))*d),ph=rnd()*9;osc(o,N,TAU*c/N,ph,air/9)}}let mx=0;for(const x of o)mx=Math.max(mx,Math.abs(x));for(let i=0;i<N;i++)o[i]*=peak/mx;return o};
export const INST={
 kal:{m:72,make:()=>partials(72,1.8,[[1,1,3.2],[2.01,.12,6],[5.42,.16,16],[8.9,.05,30]],{noise:.5,nf:1500})},
 pno:{m:60,make:()=>partials(60,3,[[1,1,1.5],[2.002,.42,2.2],[3.006,.2,3.2],[4.01,.1,4.6],[5.02,.05,7],[1,.35,1.7,.0011]],{a:.007,noise:.35,nf:700})},
 mar:{m:60,make:()=>partials(60,1.1,[[1,1,5.5],[3.93,.3,14],[9.6,.08,30]],{noise:.6,nf:1200})},
 bel:{m:84,make:()=>partials(84,2.6,[[1,1,2.1],[2.76,.32,4],[5.4,.14,7],[1,.3,2.2,.0016]],{a:.002,peak:.5})},
 str:{m:55,make:()=>string(55,2.6,{bright:.42,damp:.9965})},
 hrp:{m:67,make:()=>string(67,2.4,{bright:.24,damp:.998,pick:.4})},
 low:{m:40,make:()=>string(40,2,{bright:.3,damp:.994,pick:.12})},
 bas:{m:36,make:()=>partials(36,2,[[1,1,1.7],[2,.45,2.6],[3,.18,4.5],[4,.07,7]],{a:.012,peak:.8})},
 flu:{m:72,hold:1,make:()=>loopTone(72,1.5,[1,.2,.1,.03],{air:.16})},
 pad:{m:60,hold:1,make:()=>loopTone(60,2.5,[1,.55,.34,.2,.12,.07,.04],{det:.0032,peak:.5})},
 cho:{m:60,hold:1,make:()=>loopTone(60,2.5,[1,.75,.2,.3,.08,.1],{det:.005,air:.1,peak:.5})},
 brs:{m:48,hold:1,make:()=>loopTone(48,2,[1,.8,.62,.46,.3,.2,.13,.08,.05],{det:.0022,peak:.6})},
 chu:{m:60,hold:1,make:()=>loopTone(60,1,[1,.02,.33,.02,.2,.01,.12,.01,.06],{peak:.5})},
 k:{m:0,make:()=>render([tone(0,.28,120,44,1,'sin',{cv:.35}),hiss(0,.02,900,400,1.4,.2)],{peak:.85})},
 t:{m:0,make:()=>render([tone(0,.42,150,88,1,'sin',{cv:.4}),hiss(0,.05,700,300,1.2,.35)],{peak:.8})},
 s:{m:0,make:()=>render([hiss(0,.16,2600,1900,1.6,.8),tone(0,.09,210,160,.4)],{peak:.55})},
 h:{m:0,make:()=>render([hiss(0,.06,6400,6800,1.5,1,{a:.008})],{peak:.35})},
 w:{m:0,make:()=>render([tone(0,.09,900,820,1,'tri'),tone(0,.05,1700,1600,.3)],{peak:.5})},
 c:{m:0,make:()=>render([hiss(0,.35,3300,3100,.35,.7),tone(0,.4,1870,1860,.35,'bell'),tone(0,.3,1210,1200,.3,'sqr')],{peak:.5})},
 y:{m:0,make:()=>render([hiss(0,1.9,5200,4200,1.8,1,{a:.7})],{peak:.35})}};
/* ---- beds: long quiet loops ---- */
export function bed(kind){const D=kind==='wave'?9:kind==='cricket'?4:6,N=D*SR,o=new Float32Array(N);seed=kind.length*77+kind.charCodeAt(0);
 if(kind==='cricket'){for(const[f,v,r,ph]of[[4350,.5,3.25,0],[4720,.35,2.75,.4],[3880,.3,2.25,.7]])for(let i=0;i<N;i++){const t=i/SR,c=(t*r+ph)%1,g=c<.32?Math.max(0,Math.sin(c/.32*Math.PI*3.0))**2*Math.sin(c/.32*Math.PI):0;o[i]+=Math.sin(TAU*f*t)*Math.max(0,g)*v*(.6+.4*Math.sin(TAU*t/D*2+ph*9))}return looped(o,.5,0)}
 let a=0,b=0,c=0;for(let i=0;i<N;i++){const t=i/SR,u=t/D,x=rnd();let g=.04,e=1;
  if(kind==='wind'){const s=.5+.5*Math.sin(TAU*u)*Math.sin(TAU*u*3+1);g=.03+.05*s;e=.45+.55*s}
  if(kind==='wave'){const s=Math.pow(.5+.5*Math.sin(TAU*u-1.2),2.4),q=Math.pow(.5+.5*Math.sin(TAU*u*2+1.7),3);g=.05+.24*s+.08*q;e=.14+.8*s+.3*q}
  if(kind==='rain'){g=.5;e=.75+.1*Math.sin(TAU*u*2)}if(kind==='stream'){g=.16+.07*Math.sin(TAU*u*7)*Math.sin(TAU*u*11);e=.8}if(kind==='gloom'){g=.012;e=1}
  a+=(x-a)*g;b+=(a-b)*g;c+=(b-c)*.004;let y=(kind==='rain'?a:b)-c;
  if(kind==='rain'&&Math.abs(rnd())>.9985)y+=rnd()*.9;if(kind==='stream')y+=Math.sin(TAU*(420+260*Math.sin(t*9.1)+190*Math.sin(t*23.3))*t*.02)*.012;
  if(kind==='gloom')y=y*2+(Math.sin(TAU*55*t)*.05+Math.sin(TAU*(82.5+1/6)*t)*.035)*(.6+.4*Math.sin(TAU*u*2))+Math.sin(TAU*330*t)*.006*(1+Math.sin(TAU*u*3));
  o[i]=y*e}
 if(kind==='ember'||kind==='fire')for(let k=0;k<46;k++){const p=Math.floor(Math.abs(rnd())*(N-900)),v=.05+Math.abs(rnd())**3*.7;for(let i=0;i<700;i++)o[p+i]+=rnd()*v*Math.exp(-i/(40+v*200))}
 return looped(o,.6,Math.floor(SR*.5))}
/* fold the end over the start, so a loop has no seam */
function looped(o,peak,x){if(x){const n=o.length-x,r=new Float32Array(n);for(let i=0;i<n;i++){r[i]=o[i]}for(let i=0;i<x;i++){const k=i/x;r[i]=o[i]*Math.sqrt(k)+o[n+i]*Math.sqrt(1-k)}o=r}let m=0;for(const v of o)m=Math.max(m,Math.abs(v));for(let i=0;i<o.length;i++)o[i]*=peak/m;return o}
/* a small bright room */
export function room(sr,d=1.9){const n=Math.floor(sr*d),L=new Float32Array(n),R=new Float32Array(n);let a=0,b=0;for(let i=0;i<n;i++){const t=i/sr,e=Math.pow(1-i/n,2)*Math.exp(-t*2.3)*Math.min(1,t/.012),g=.55*Math.exp(-t*1.8)+.06;a+=((Math.random()*2-1)-a)*g;b+=((Math.random()*2-1)-b)*g;L[i]=a*e;R[i]=b*e}return[L,R]}
