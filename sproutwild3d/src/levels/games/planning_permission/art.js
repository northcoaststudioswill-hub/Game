/* PLANNING PERMISSION, everything that is drawn: white card, brown card, one black felt pen and four loud markers. One picture for the houses and the people, one for the mat.
   atlas() -> {tex,at(name) -> [u,v,us,vs]}; mat(T) -> the cutting mat with its streets; text(...) small paper for what has to be read. */
import {THREE,rng} from '../../../core/kit.js';import {HALF,ROOFS} from './town.js';
export const INK='#1c1a22',COL=['#ff3b3b','#2f6bff','#ffc914','#1fb866'],PALE=['#ffd9d2','#d5e2ff','#fff1c2','#d3f3dc'],KRAFT='#cf9e68',CARD='#fbf8ef';
export const FONT='"Marker Felt","Comic Sans MS","Chalkboard SE","Segoe Print",ui-rounded,system-ui,sans-serif';
const R=rng(77);
/* a line the way a hand draws it */
export const wob=(g,x0,y0,x1,y1,j=2.2)=>{const n=Math.max(2,Math.hypot(x1-x0,y1-y0)/26|0);g.moveTo(x0+(R()-.5)*j,y0+(R()-.5)*j);for(let i=1;i<=n;i++)g.lineTo(x0+(x1-x0)*i/n+(R()-.5)*j,y0+(y1-y0)*i/n+(R()-.5)*j)};
export const pen=(g,pts,w=6,c=INK,close=false,fill=null)=>{g.lineWidth=w;g.lineCap=g.lineJoin='round';if(fill){g.fillStyle=fill;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()}g.strokeStyle=c;g.beginPath();for(let i=0;i<pts.length-(close?0:1);i++){const a=pts[i],b=pts[(i+1)%pts.length];wob(g,a[0],a[1],b[0],b[1])}if(w)g.stroke()};
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],oval=(x,y,a,b,n=14)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.283)*a,y+Math.sin(i/n*6.283)*b]);
const N=2048,C=256,NAMES={};
export function atlas(){const c=document.createElement('canvas');c.width=N;c.height=N;const g=c.getContext('2d');let cx=0,cy=0,rh=0;
 /* every tile gets its own colour round it, so the small pictures (mipmaps) do not bleed */
 const todo=[],tile=(...a)=>todo.push(a),lay=(name,w,h,bg,f)=>{if(cx+w>N){cx=0;cy+=rh;rh=0}NAMES[name]=[(cx+5)/N,1-(cy+h-5)/N,(w-10)/N,(h-10)/N];g.save();g.translate(cx,cy);g.beginPath();g.rect(0,0,w,h);g.clip();if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}f&&f(w,h);g.restore();cx+=w;rh=Math.max(rh,h)};
 const frame=(w,h,t=13)=>pen(g,rect(5,5,w-10,h-10),t,INK,true);
 const flutes=(w,h)=>{g.strokeStyle='#b98750';g.lineWidth=2;g.globalAlpha=.5;for(let x=6;x<w;x+=11){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}g.globalAlpha=1};
 const win=(x,y,s,t='#bfe3f5')=>{pen(g,rect(x,y,s,s*1.1),7,INK,true,t);g.beginPath();g.lineWidth=5;g.strokeStyle=INK;wob(g,x+s/2,y,x+s/2,y+s*1.1);wob(g,x,y+s*.55,x+s,y+s*.55);g.stroke()},door=(x,y,w,h,c)=>{pen(g,rect(x,y,w,h),8,INK,true,c);g.fillStyle=INK;g.beginPath();g.arc(x+w*.78,y+h*.55,6,0,7);g.fill()};
 /* roofs */
 tile('roof0',C,C,COL[0],(w,h)=>{g.strokeStyle='#8e0f1c';g.lineWidth=7;for(let y=0;y<5;y++)for(let x=-1;x<6;x++){g.beginPath();g.arc(x*50+(y%2)*25+14,y*52+4,25,0,Math.PI);g.stroke()}frame(w,h)});
 tile('roof1',C,C,COL[1],(w,h)=>{g.fillStyle='#ffffff';for(let x=22;x<w;x+=62)g.fillRect(x+R()*4,0,26,h);frame(w,h)});
 tile('roof2',C,C,COL[2],(w,h)=>{g.fillStyle='#e0402a';for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.beginPath();g.arc(x*64+(y%2)*32+18,y*64+32,15+R()*3,0,7);g.fill()}frame(w,h)});
 tile('roof3',C,C,COL[3],(w,h)=>{g.strokeStyle='#eafff0';g.lineWidth=13;g.lineJoin='miter';for(let y=0;y<4;y++){g.beginPath();for(let x=0;x<=8;x++)g.lineTo(x*32,y*62+(x%2?14:46));g.stroke()}frame(w,h)});
 tile('roofM',C,C,'#ff8fc4',(w,h)=>{g.fillStyle='#fff';g.font='900 92px '+FONT;for(let y=0;y<3;y++)for(let x=0;x<3;x++)g.fillText('\u2665',x*88+(y%2)*40-14,y*84+82);frame(w,h)});
 /* walls */
 const wall=(name,bg,f)=>tile(name,C,C,bg,(w,h)=>{if(bg===KRAFT)flutes(w,h);f(w,h);frame(w,h)});
 wall('w0',CARD,(w,h)=>{win(28,44,64);win(164,44,64);door(98,128,62,122,'#e8705a')});wall('w1',KRAFT,(w,h)=>{win(30,60,58,'#fff6d8');door(120,108,74,142,'#fbf8ef')});wall('w2',CARD,(w,h)=>{door(30,112,68,140,'#6aa9e8');win(136,60,82);pen(g,[[130,166],[226,166]],8)});
 wall('w3',CARD,(w,h)=>{win(24,34,54);win(101,34,54);win(178,34,54);door(92,140,72,112,'#8fd08a')});wall('w4',KRAFT,(w,h)=>{win(40,48,176*.42,'#fff6d8');win(146,48,176*.42,'#fff6d8');door(98,150,60,100,INK)});
 wall('s0',CARD,(w,h)=>win(88,70,76));wall('s1',KRAFT,(w,h)=>{win(92,80,66,'#fff6d8')});
 wall('wM','#ffe3ef',(w,h)=>{win(34,54,80,'#ffe45c');win(142,54,80,'#ffe45c');door(98,158,60,92,'#ff8fc4')});
 /* the tower: seven floors, washing */
 tile('tower',C,C*2,CARD,(w,h)=>{for(let y=0;y<7;y++){for(let x=0;x<3;x++)win(24+x*76,22+y*66,46,(x*3+y*5)%7===0?'#ffe45c':'#bfe3f5');if(y%2){pen(g,[[14,80+y*66],[242,80+y*66]],4)}}frame(w,h,14)});
 tile('van',C*1.5,C,'#fff',(w,h)=>{g.fillStyle=COL[2];g.fillRect(0,120,w,136);win(30,34,70);win(140,34,70);win(262,34,78);pen(g,[[0,122],[w,122]],8);g.font='900 44px '+FONT;g.fillStyle=INK;g.fillText('NOT A HOUSE',34,196);frame(w,h)});
 /* the four floors of the office. Each wears one roof as a belt */
 for(let q=0;q<4;q++)tile('off'+q,C*2,C,'#dfe0e4',(w,h)=>{g.fillStyle=COL[q];g.fillRect(0,0,w,66);if(q===0){g.strokeStyle='#8e0f1c';g.lineWidth=6;for(let x=0;x<12;x++){g.beginPath();g.arc(x*48+16,8,24,0,Math.PI);g.stroke()}}if(q===1){g.fillStyle='#fff';for(let x=18;x<w;x+=62)g.fillRect(x,0,26,66)}if(q===2){g.fillStyle='#e0402a';for(let x=30;x<w;x+=64){g.beginPath();g.arc(x,33,15,0,7);g.fill()}}if(q===3){g.strokeStyle='#eafff0';g.lineWidth=12;g.beginPath();for(let x=0;x<=16;x++)g.lineTo(x*32,x%2?14:50);g.stroke()}
  pen(g,[[0,66],[w,66]],9);for(let x=0;x<5;x++){win(28+x*96,104,64,'#fff6d8');/* somebody behind each window, saying no */const m=60+x*96;pen(g,oval(m,150,17,20,10),4,INK,true,['#ffd7b0','#c98e62','#ffe1c4'][(x+q)%3]);pen(g,[[m-7,158],[m,153],[m+7,158]],4);g.fillStyle=INK;g.fillRect(m-9,143,5,5);g.fillRect(m+4,143,5,5)}frame(w,h)});
 tile('offtop',C,C,'#c9cbd2',(w,h)=>{pen(g,rect(34,34,188,188),6,INK,true);frame(w,h)});
 tile('kraft',C,C,KRAFT,(w,h)=>flutes(w,h));tile('white',64,64,'#fff',(w,h)=>{});
 /* paper people: head, coat, a case. The clerk has a hat and a form */
 const eyes=(x,y,a=0)=>{g.fillStyle=INK;for(const s of[-1,1]){g.beginPath();g.arc(x+s*17,y,6,0,7);g.fill()}if(a)pen(g,[[x-32,y-20],[x-10,y-11]],7),pen(g,[[x+32,y-20],[x+10,y-11]],7)},doll=(name,skin,coat,hair,f)=>tile(name,C,C*1.5,null,(w,h)=>{const m=w/2;pen(g,[[m-26,300],[m-30,360],[m-6,362]],16);pen(g,[[m+26,300],[m+30,360],[m+54,362]],16);pen(g,[[m-46,186],[m+46,186],[m+62,312],[m-62,312]],10,INK,true,coat);pen(g,oval(m,118,58,60,18),10,INK,true,skin);f(m);});
 const mouth=(m,o)=>o?pen(g,oval(m,146,15,17,10),6,INK,true,'#7a1f2a'):pen(g,[[m-16,150],[m,142],[m+16,150]],8);
 doll('clerk','#ffdcb8','#6d7079','',m=>{eyes(m,112,1);mouth(m,0);pen(g,[[m-84,72],[m+84,72]],14);pen(g,[[m-52,70],[m-46,12],[m+46,12],[m+52,70]],10,INK,true,'#3a3b46');pen(g,rect(m+34,206,70,86),8,INK,true,'#fff');pen(g,[[m+46,228],[m+92,228]],6,'#e02a3a');pen(g,[[m+46,252],[m+84,252]],5);pen(g,[[m,190],[m-8,250],[m+2,262],[m+12,248],[m,190]],6,INK,true,'#e02a3a')});
 const folk=[['p0','#f2b98a','#58b7e8','#5a3420'],['p1','#ffdcb8','#f07fae','#ffcf4a'],['p2','#8a5a3a','#ffb02e','#241a1a'],['p3','#ffe3cb','#9a7be0','#b9b9c4'],['p4','#c98e62','#f3f0e6','#3a2418']];
 folk.forEach(([n,s,co,ha],i)=>doll(n,s,co,ha,m=>{pen(g,i===1?[[m-62,130],[m-60,60],[m,40],[m+60,60],[m+62,130],[m+40,86],[m-40,86]]:i===3?[[m-56,100],[m-46,66],[m-10,58],[m+10,52],[m+46,66],[m+56,100],[m+30,82],[m-30,82]]:[[m-60,100],[m-52,56],[m,44],[m+52,56],[m+60,100],[m+20,78],[m-30,84]],8,INK,true,ha);eyes(m,114,i%2);mouth(m,1);/* the case */pen(g,rect(m-112,262,58,50),8,INK,true,['#a86a3a','#e0564a','#3f8f7a'][i%3]);pen(g,[[m-96,262],[m-94,246],[m-72,246],[m-70,262]],7);/* the fist */if(i%2===0){pen(g,[[m+46,206],[m+84,170],[m+80,130]],16);pen(g,oval(m+80,118,16,16,9),7,INK,true,s)}else pen(g,[[m+48,204],[m+78,250]],16)}));
 /* a tree of cotton wool, a mouse arrow, a puff, a star of pen strokes, an arrow, three forms */
 tile('tree',C,C*1.5,null,(w,h)=>{pen(g,rect(112,250,32,122),9,INK,true,KRAFT);const b=[[80,190,58],[176,190,58],[70,110,58],[186,112,60],[128,70,60],[128,150,74]];g.fillStyle=INK;for(const[x,y,r]of b){g.beginPath();g.arc(x,y,r+9,0,7);g.fill()}g.fillStyle='#f4fff2';for(const[x,y,r]of b){g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.fillStyle='#bfe8c4';for(const[x,y,r]of b.slice(0,2)){g.beginPath();g.arc(x+4,y+16,r-14,0,7);g.fill()}pen(g,[[84,120],[100,104],[120,112]],6,'#7fbf8a');pen(g,[[150,80],[166,66],[182,78]],6,'#7fbf8a')});
 tile('cursor',C,C*1.5,null,(w,h)=>pen(g,[[40,26],[40,300],[104,240],[142,344],[192,324],[150,224],[232,218]],24,INK,true,'#ffffff'));
 tile('puff',C,C,null,(w,h)=>{const b=[[86,150,52],[168,152,54],[82,96,46],[172,92,50],[128,70,48],[128,128,60]];g.fillStyle=INK;for(const[x,y,r]of b){g.beginPath();g.arc(x,y,r+9,0,7);g.fill()}g.fillStyle='#fffdf6';for(const[x,y,r]of b){g.beginPath();g.arc(x,y,r,0,7);g.fill()}pen(g,[[70,130],[86,150],[110,150]],7,'#c9c4b4')});
 tile('star',C*2,C*2,null,(w,h)=>{for(let i=0;i<22;i++){const a=i/22*6.283+R()*.1,r0=150+R()*20,r1=196+R()*48;pen(g,[[256+Math.cos(a)*r0,256+Math.sin(a)*r0],[256+Math.cos(a)*r1,256+Math.sin(a)*r1]],i%2?16:10)}});
 const form=(n,t,c)=>tile(n,C,C,'#fffef8',(w,h)=>{pen(g,rect(8,8,240,240),12,INK,true);for(let y=0;y<3;y++)pen(g,[[34,164+y*30],[34+120+R()*70,164+y*30]],7,'#9a9aa6');g.fillStyle=c;g.font='900 '+(t.length>3?64:104)+'px '+FONT;g.textAlign='center';g.fillText(t,128,120)});form('f0','NO','#e02a3a');form('f1','NO!','#e02a3a');form('f2','STOP','#2f6bff');form('f3','WHY','#1c1a22');
 for(const a of todo.sort((a,b)=>b[2]-a[2]))lay(...a);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;if(cy+rh>N)console.error('planning atlas is full',cy+rh);return{tex,at:n=>NAMES[n]||(console.error('no tile',n),NAMES.white)}}
/* the mat, seen from above: x right, z down */
export function mat(T){const P=2048,c=document.createElement('canvas'),g=c.getContext('2d'),W=60,k=P/W,X=v=>(v+W/2)*k;c.width=c.height=P;g.fillStyle='#e4e8e4';g.fillRect(0,0,P,P);
 /* quarters: four sheets of pale paper, laid by eye */
 [[-1,1],[-1,-1],[1,-1],[1,1]].forEach(([sx,sz],q)=>{const a=3.9,b=27.6,p=[[a,a],[b,a+.15],[b-.1,b],[a+.1,b-.15]].map(([x,z])=>[X(sx*x),X(sz*z)]);pen(g,p,5,INK,true,PALE[q]);});
 g.strokeStyle='rgba(60,90,90,.17)';for(let i=-29;i<=29;i++){g.lineWidth=i%5?1.5:4;g.beginPath();g.moveTo(X(i),X(-29));g.lineTo(X(i),X(29));g.moveTo(X(-29),X(i));g.lineTo(X(29),X(i));g.stroke()}
 pen(g,rect(X(-29),X(-29),58*k,58*k),7,'#5e7a78',true);g.fillStyle='#5e7a78';g.font='700 26px '+FONT;for(let i=-25;i<=25;i+=5){g.fillText(String(i+30),X(i)+4,X(29)-8);g.fillText(String(i+30),X(-29)+6,X(i)-6)}
 /* streets: brown paper with a pen line down the middle */
 g.fillStyle='#d9b485';const r=2.3;for(const[x0,z0,x1,z1]of[[-r,-27.6,r,27.6],[-27.6,-r,27.6,r]])g.fillRect(X(x0),X(z0),(x1-x0)*k,(z1-z0)*k);pen(g,[[X(-r),X(-27.6)],[X(-r),X(27.6)]],5);pen(g,[[X(r),X(-27.6)],[X(r),X(27.6)]],5);pen(g,[[X(-27.6),X(-r)],[X(27.6),X(-r)]],5);pen(g,[[X(-27.6),X(r)],[X(27.6),X(r)]],5);
 g.fillStyle='#fffaf0';for(let i=7;i<27;i+=2.2)for(const s of[-1,1]){g.fillRect(X(-.12),X(s*i-.5),.24*k,k);g.fillRect(X(s*i-.5),X(-.12),k,.24*k)}for(const s of[-1,1])for(let i=0;i<5;i++){g.fillRect(X(-1.9+i*.85),X(s*6.6-.6),.45*k,1.2*k);g.fillRect(X(s*6.6-.6),X(-1.9+i*.85),1.2*k,.45*k)}
 pen(g,oval(X(0),X(0),5.4*k,5.4*k,40),7,INK,true,'#e9cda4');pen(g,oval(X(0),X(0),4.6*k,4.6*k,36),4,'#b98750',true);
 /* a plot round every house: thin, with a number */
 for(const h of T.H){if(h.type==='van'||h.q>3)continue;g.save();g.translate(X(h.x),X(h.z));g.rotate(-h.rot);pen(g,rect(-(h.w*.5+.32)*k,-(h.d*.5+.32)*k,(h.w+.64)*k,(h.d+.64)*k),3,'rgba(28,26,34,.45)',true,'rgba(255,255,255,.55)');g.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return{tex:t,W}}
