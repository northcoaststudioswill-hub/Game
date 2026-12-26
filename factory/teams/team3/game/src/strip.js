// Recorder, keys and lit-metal builder by Sorensen (style/target.html), wired in by okafor.
// machine(w,h,sdf,cut,paint) turns a signed-distance outline plus a drawing of the cuts into lit metal. Built once per size, then drawImage.
const PAPER='#e4e8e2',INK='#101417',PEN='#d8431f',SEC=9,TF='"Share Tech Mono","IBM Plex Mono",ui-monospace,"DejaVu Sans Mono",Menlo,monospace',S=2,PI=Math.PI;
const N=(()=>{const a=new Float32Array(65536);let s=7;for(let i=0;i<65536;i++)a[i]=(s=s*16807%2147483647)/2147483647;return a})();
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,k=y-j,q=(a,b)=>N[(a&255)+(b&255)*256];return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-k)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*k};
export const rr=(x,y,l,t,r,b,c)=>{const dx=Math.abs(x-(l+r)/2)-(r-l)/2+c,dy=Math.abs(y-(t+b)/2)-(b-t)/2+c;return Math.hypot(Math.max(dx,0),Math.max(dy,0))+Math.min(Math.max(dx,dy),0)-c};

export function machine(w,h,sdf,cut,paint,bev=4){const W=w*S|0,H=h*S|0,c=document.createElement('canvas');c.width=W;c.height=H;const k=document.createElement('canvas');k.width=W;k.height=H;
 const q=k.getContext('2d');q.scale(S,S);q.filter='blur(.4px)';q.strokeStyle=q.fillStyle='#fff';q.lineCap='butt';cut(q);const cd=q.getImageData(0,0,W,H).data,Z=new Float32Array(W*H),o=c.getContext('2d'),im=o.createImageData(W,H),b=im.data;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=Math.min(1,Math.max(0,-sdf(x/S,y/S)/bev)),i=y*W+x;Z[i]=Math.sqrt(1-(1-e)*(1-e))*5-cd[i*4+3]/255*3+ns(x*.3,y*.3)*.3+ns(x*.07,y*.07)*.5-(N[(x*3+y*(1+(y>>5)))&65535]>.9992?1.4:0)}
 const z=(x,y)=>Z[Math.min(H-1,Math.max(0,y))*W+Math.min(W-1,Math.max(0,x))];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=Math.min(1,Math.max(0,.5-sdf(x/S,y/S)*S));if(!a)continue;const i=y*W+x,v=Z[i],nx=z(x-1,y)-z(x+1,y),ny=z(x,y-1)-z(x,y+1),l=1/Math.hypot(nx,ny,1.5),
  cv=(z(x-5,y)+z(x+5,y)+z(x,y-5)+z(x,y+5)+z(x-3,y-3)+z(x+3,y+3)+z(x+3,y-3)+z(x-3,y+3))/8-v,dirt=Math.min(1,Math.max(0,cv*.8)),chip=Math.min(1,Math.max(0,-cv*1.1-.25+ns(x*.12,y*.12)*.5)),
  lt=.34+.9*Math.max(0,(-nx*.45-ny*.6+.66*1.5)*l),sp=Math.pow(Math.max(0,(-nx*.36-ny*.48+.8*1.5)*l),26),dust=Math.min(1,Math.max(0,(ns(x*.03+9,y*.05)*.6+ns(x*.19,y*.19)*.4-.55)*4))*.45;
  let [r,g,u]=paint(x/S,y/S);r+=(148-r)*dust;g+=(142-g)*dust;u+=(140-u)*dust;const br=.86+.2*ns(x*.03,y*1.1),m=(1-dirt*.85)*lt*br,j=i*4,K=1-chip*.75;b[j]=r*m*K+chip*172*lt+sp*40;b[j+1]=g*m*K+chip*178*lt+sp*42;b[j+2]=u*m*K+chip*182*lt+sp*46;b[j+3]=a*255}
 o.putImageData(im,0,0);return c}
export const GRAPHITE=()=>[74,80,85],HAZARD=(x,y)=>((x+y)/7&1)?[196,152,34]:[34,36,38],ENAMEL=()=>[186,190,184],AMBERKEY=()=>[196,152,34];
const hexbolt=(q,x,y,r=3.4,a=.4)=>{q.lineWidth=1.1;q.beginPath();q.arc(x,y,r,0,7);q.stroke();q.beginPath();for(let i=0;i<6;i++)q.lineTo(x+Math.cos(a+i*PI/3)*r*.5,y+Math.sin(a+i*PI/3)*r*.5);q.fill()};
const hist=[];export function record(t,hp,heat,mark){hist.push({t,hp,heat,mark});while(hist.length&&t-hist[0].t>SEC+.5)hist.shift()}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const geo=w=>w<430?{s:1,L:92,R:66}:{s:0,L:142,R:98};let body=null,bodyKey='',sheet=null;const wheel={};

function housing(w,h){const k=w+'x'+h;if(k===bodyKey)return body;bodyKey=k;const{s,L,R}=geo(w),X1=w-R;
 const out=(x,y)=>Math.max(rr(x,y,1,1,w-1,h-1,7),-(rr(x,y,L+18,-9,X1-18,4,3)),-(rr(x,y,L+34,h-4,X1-34,h+9,3)));
 return body=machine(w,h,out,q=>{q.fillRect(L,9,X1-L,h-18);q.lineWidth=1;q.strokeRect(L-5,5.5,X1-L+10,h-11);for(const[x,y]of[[8,8],[8,h-8],[w-8,8],[w-8,h-8]])hexbolt(q,x,y,3.2,x*.3+y);
  for(let i=0;i<5;i++)q.fillRect(L+(X1-L)*(i+1)/6-9,h-4.6,18,1.4);q.fillRect(X1+(s?9:13),9,s?4:5,h-18);},(x,y)=>(x>L-5&&x<X1+5&&(y<9||y>h-9))?HAZARD(x,y):GRAPHITE())}

function drum(c,id,v,x,y,n,u,col=PAPER){const cur=wheel[id]=wheel[id]==null?v:wheel[id]+(v-wheel[id])*.16,s=Math.min(Math.abs(cur-v)<.02?v:cur,10**n-1),cw=u*.74,ch=u*1.24;c.fillStyle='#050607';c.fillRect(x-2,y-2,n*cw+3,ch+4);
 for(let i=0;i<n;i++){const p=10**(n-1-i),d=i===n-1?s%10:Math.floor(s/p)%10,f=d%1,X=x+i*cw;c.save();c.beginPath();c.rect(X,y,cw-1.2,ch);c.clip();c.fillStyle='#17191b';c.fillRect(X,y,cw,ch);c.fillStyle=s<p&&i<n-1?'#e4e8e240':col;c.font=`700 ${u}px ${TF}`;c.textAlign='center';c.textBaseline='middle';c.fillText(Math.floor(d)%10,X+cw/2-.5,y+ch*.54-f*ch);if(f>.01)c.fillText((Math.floor(d)+1)%10,X+cw/2-.5,y+ch*1.54-f*ch);
  const g=c.createLinearGradient(0,y,0,y+ch);g.addColorStop(0,'#000c');g.addColorStop(.32,'#0000');g.addColorStop(.45,'#ffffff12');g.addColorStop(.7,'#0000');g.addColorStop(1,'#000c');c.fillStyle=g;c.fillRect(X,y,cw,ch);c.restore()}}

function chart(c,x,y,w,h,now){if(!sheet){sheet=document.createElement('canvas');sheet.width=512;sheet.height=140;const q=sheet.getContext('2d');q.fillStyle=PAPER;q.fillRect(0,0,512,140);for(let i=0;i<1300;i++){q.fillStyle=`rgba(50,70,80,${N[i]*.085})`;q.fillRect(N[i+3000]*512,N[i+6000]*140,1+N[i+9000]*9,1)}}
 const px=w/SEC,off=now*px%512,top=y+15,bot=y+h-15,HH=bot-top,at=t=>x+w-(now-t)*px,Y=v=>bot-clamp(v,0,1)*HH;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let i=-off;i<w;i+=512)c.drawImage(sheet,x+i,y,512,h);
 c.lineWidth=1;for(const[st,al]of[[.25,.13],[1,.42]]){c.strokeStyle=`rgba(24,112,104,${al})`;c.beginPath();for(let t=Math.ceil((now-SEC)/st)*st;t<=now;t+=st){c.moveTo(at(t),top);c.lineTo(at(t),bot)}const n=st<1?8:4;for(let i=0;i<=n;i++){const yy=Math.round(top+HH*i/n)+.5;c.moveTo(x,yy);c.lineTo(x+w,yy)}c.stroke()}
 c.fillStyle='#24292c';for(let t=Math.ceil((now-SEC)*2.5)/2.5;t<=now+.4;t+=.4){for(const yy of[y+3.5,y+h-8.5]){c.beginPath();c.roundRect(at(t)-3,yy,6,5,1.5);c.fill()}}c.font=`10px ${TF}`;c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#17705fcc';for(let t=Math.ceil(now-SEC);t<=now;t++)c.fillText('-'+Math.max(0,Math.round(now-t))+'s',at(t)+3,bot-2);
 const bleed=(col,lw,f)=>{c.lineJoin='round';c.strokeStyle=col+'33';c.lineWidth=lw*2.4;c.beginPath();f();c.stroke();c.strokeStyle=col;c.lineWidth=lw;c.beginPath();f();c.stroke()};let ly=top,lt=top;
 bleed(INK,1.4,()=>{let pen=0;for(const s of hist){if(s.heat<.3&&(Math.floor(s.t*14)%3)<(1-s.heat/.3)*2.4){pen=0;continue}lt=Y(s.heat);pen?c.lineTo(at(s.t),lt):c.moveTo(at(s.t),lt);pen=1}});
 bleed(PEN,2.5,()=>{let kick=0,pv=hist[0]?.hp;hist.forEach((s,i)=>{if(s.hp<pv-.02)kick=1;pv=s.hp;ly=Y(s.hp+(kick>.05?Math.sin(i*2.4)*kick*.22:0));kick*=.74;i?c.lineTo(at(s.t),ly):c.moveTo(at(s.t),ly)})});
 c.strokeStyle=INK;c.lineWidth=1.8;c.lineCap='round';for(const s of hist){if(!s.mark)continue;const X=at(s.t),v=bot-13;c.beginPath();if(s.mark==='roll')c.arc(X,v,4.6,.6,6.5);else if(s.mark==='hit'){c.moveTo(X-4,top+3);c.lineTo(X+4,top+11);c.moveTo(X+4,top+3);c.lineTo(X-4,top+11)}else for(const o of s.mark==='heavy'?[-3,3]:[0]){c.moveTo(X-4+o,v+5);c.lineTo(X+4+o,v-6)}c.stroke()}
 // paper curls away on the left, the lip of the window shades it, glass over all
 let g=c.createLinearGradient(x,0,x+38,0);g.addColorStop(0,'#05080be0');g.addColorStop(.45,'#05080b55');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(x,y,38,h);g=c.createLinearGradient(0,y,0,y+11);g.addColorStop(0,'#000a');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(x,y,w,11);
 c.fillStyle='#ffffff2b';c.beginPath();c.moveTo(x+w*.16,y);c.lineTo(x+w*.27,y);c.lineTo(x+w*.27-h*.55,y+h);c.lineTo(x+w*.16-h*.55,y+h);c.fill();c.fillStyle='#ffffff16';c.beginPath();c.moveTo(x+w*.29,y);c.lineTo(x+w*.31,y);c.lineTo(x+w*.31-h*.55,y+h);c.lineTo(x+w*.29-h*.55,y+h);c.fill();c.restore();return{ly,lt}}

export function drawStrip(cv,w,h,p,now){const d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=w*d;cv.height=h*d;cv.style.width=w+'px';cv.style.height=h+'px'}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 const{s,L,R}=geo(w),X1=w-R;c.drawImage(housing(w,h),0,0,w,h);c.fillStyle='#dfe5e0';c.textAlign='left';c.textBaseline='alphabetic';c.font=`700 ${s?9.5:11}px ${TF}`;for(const[a,X,Y]of[['SCRAP',s?15:18,s?16:19],['COOLANT',s?15:18,s?55:67],['HP',X1+(s?20:30),s?16:19],['HEAT',X1+(s?20:30),s?57:71],...(s?[]:[['INJ',L-41,19]])])c.fillText(a,X,Y);const e=chart(c,L+1,10,X1-L-2,h-20,now),x=s?15:18,u=s?17:22;drum(c,'s',p.scrap,x,s?20:24,4,u);drum(c,'c',p.coolant,x,s?59:72,s?3:3,u);
 const hot=p.hp<p.maxHp*.3,cold=p.heat<30;drum(c,'h',Math.ceil(p.hp),X1+(s?20:30),s?20:24,3,s?17:24,hot?'#ff6a3d':PAPER);drum(c,'t',Math.round(p.heat),X1+(s?20:30),s?61:76,3,s?14:18,cold?'#ff6a3d':PAPER);
 for(let i=0;i<p.maxFlasks;i++){const n=p.maxFlasks,fw=s?5:8,X=s?x+42+i*(26/n):L-41+i*(31/n),Y=s?59:26,H=s?22:h-42,f=i<p.flasks;c.fillStyle='#050607';c.beginPath();c.roundRect(X-1,Y-1,fw+2,H+2,3);c.fill();const g=c.createLinearGradient(X,0,X+fw,0);g.addColorStop(0,f?'#fff':'#3a4044');g.addColorStop(.5,f?'#c9d2d2':'#1b1f22');g.addColorStop(1,f?'#6f7a7c':'#0c0e10');c.fillStyle=g;c.beginPath();c.roundRect(X,Y,fw,H,2);c.fill();c.fillStyle='#8b9497';c.fillRect(X,Y,fw,3);if(f){c.fillStyle='#c4981f';c.fillRect(X,Y+H*.6,fw,3)}}
 // pen carriage: two arms on a lead screw
 const sx=X1+(s?9:13),sw=s?4:5;for(let y=10;y<h-10;y+=2){c.fillStyle=(y>>1)&1?'#9aa4a8':'#30363a';c.fillRect(sx,y,sw,1.4)}const pen=(yy,col,lw,z)=>{c.strokeStyle='#0008';c.lineWidth=lw+1;c.beginPath();c.moveTo(X1-3,yy+3);c.lineTo(sx,yy+3);c.stroke();c.strokeStyle='#c3cbcd';c.lineWidth=lw;c.beginPath();c.moveTo(X1-6,yy);c.lineTo(sx+2,yy);c.stroke();c.fillStyle='#59636a';c.fillRect(sx-3,yy-z,sw+6,z*2);c.fillStyle='#dfe5e6';c.fillRect(sx-3,yy-z,sw+6,1.2);c.fillStyle=col;c.beginPath();c.moveTo(X1-9,yy);c.lineTo(X1,yy-3.4);c.lineTo(X1,yy+3.4);c.fill()};pen(e.lt,INK,1.8,3.5);pen(e.ly,PEN,2.6,5)}
/* keys: makeKey(w,h,glyph,paint) -> canvas. Glyphs are 60x60 SVG path data, cut into the cap. */
export const GLYPH={light:'M8 14h16v10M8 46h16v-10M8 14v32M30 30l8-8 4 14 12-10',heavy:'M30 6v26M14 22l16 18 16-18M8 54h44',roll:'M46 18A20 20 0 1 0 50 36M50 8v14H36',flask:'M20 6h20M30 6v10M20 16h20v28H20zM30 44v12M20 30h20',lock:'M8 20V8h12M40 8h12v12M52 40v12H40M20 52H8V40M30 24v12M24 30h12',build:'M8 52V26l22-16 22 16v26M8 38h44M30 10v42'};
export const makeKey=(w,h,gl,paint)=>machine(w,h,(x,y)=>rr(x,y,1,1,w-1,h-1,7),q=>{q.lineWidth=1.2;q.beginPath();q.roundRect(5,5,w-10,h-10,4);q.stroke();const k=Math.min(w,h)/60*.62;q.translate(w/2-30*k,h/2-30*k);q.scale(k,k);q.lineWidth=6.4;q.lineCap='square';q.stroke(new Path2D(gl))},paint,6);

export const wipe = () => { hist.length = 0; };
export function drawTorn(cv, now) { const w = Math.min(760, innerWidth * .94), h = w < 500 ? 130 : 180; cv.width = w * 2; cv.height = h * 2; const c = cv.getContext('2d'); c.scale(2, 2); chart(c, 0, 0, w, h, now); }
export function drawBoss(cv, name, k, lag, phase2) {
  const w = Math.min(640, innerWidth - 24), h = 44, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * d)) { cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = '#14181a'; c.fillRect(0, 0, w, h);
  const rip = (kk, col) => { const W = Math.max(0, w * kk); c.fillStyle = col; c.beginPath(); c.moveTo(0, 2); c.lineTo(W, 2); for (let i = 0; i <= 8; i++) c.lineTo(W + ((i * 7) % 5 - 2) * 2.2 - 3, 2 + (h - 4) * i / 8); c.lineTo(0, h - 2); c.fill(); };
  rip(lag, '#c0492b'); rip(k, PAPER); c.save(); c.beginPath(); c.rect(0, 0, w * k - 5, h); c.clip(); c.fillStyle = '#1c2225'; for (let i = 6; i < w; i += 16) { c.fillRect(i, 5, 5, 3); c.fillRect(i, h - 8, 5, 3); } c.restore();
  c.font = `600 23px "Saira Extra Condensed","Arial Narrow",sans-serif`; c.textBaseline = 'middle'; c.fillStyle = PAPER; c.fillText(name, 14, h / 2 + 1); c.save(); c.beginPath(); c.rect(0, 0, w * k - 3, h); c.clip(); c.fillStyle = phase2 ? '#a82c10' : INK; c.fillText(name, 14, h / 2 + 1); c.restore();
}
