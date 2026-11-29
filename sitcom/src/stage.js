/* ================================================================
   MISTAKE BAY - the stage. Everything is drawn in code: nine sets
   and every cast member, as flat paper puppets with thick outlines.
   LOOKS is the place to restyle anyone.
   ================================================================ */
(function(){
const LE=globalThis.LE,W=960,H=540,GY=452,K='#1b1424';
/* kind: h human (default), dog, robot, neck, shell, book, star, head, goose, snake, eye
   hair: buzz bob bald pony curly long comb spike | hat: beanie cap sun bucket visor crown wide helmet hood foil band witch
   acc: glasses shades sash baby chain cape tie scarf beard stache clip glass pearls jaw mark drip */
const LOOKS=LE.LOOKS={
 zeke:{skin:'#f2c9a0',hair:'buzz',hc:'#f0e0a0',top:'#e0a820',bot:'#6a4aa8',acc:['glasses'],s:1.08,w:48},
 sav:{skin:'#b88a60',hair:'buzz',hc:'#1a1410',top:'#22344e',bot:'#c8b48a',acc:['beard']},
 bobby:{skin:'#f0c8a8',hair:'comb',hc:'#503828',top:'#e85838',bot:'#303848',acc:['tie','glasses']},
 kyron:{skin:'#c89870',hair:'bald',hc:'#181818',top:'#4868d8',bot:'#282830',acc:['beard'],s:1.1,w:64},
 keith:{skin:'#f0c8a0',hair:'curly',hc:'#1c140e',top:'#16161c',bot:'#2a2a34',acc:['beard']},
 scap:{skin:'#f0d0b0',hair:'spike',hc:'#e8d070',top:'#f4f4f4',bot:'#202028',acc:['jaw','chain']},
 triston:{skin:'#d8a884',hair:'buzz',hc:'#101014',top:'#ffd400',bot:'#101014',acc:['beard','shades','chain']},
 june:{skin:'#e8b088',hair:'bob',hc:'#201820',top:'#e86a5a',bot:'#4a78b8',hat:'sun',hatc:'#f0d890',over:'#4a78b8'},
 brick:{skin:'#f0c0a0',hair:'bald',top:'#20a0a8',bot:'#20a0a8',acc:['stache'],hc:'#a04020',hat:'visor',hatc:'#f06828',w:66,patch:1},
 gary:{skin:'#d8a880',hair:'buzz',hc:'#403020',top:'#b08850',bot:'#404858',hat:'cap',hatc:'#c83838',acc:['shades'],s:1.12,w:72},
 beef:{kind:'dog',c:'#f4ead8',c2:'#b87848'},
 cache:{kind:'robot',c:'#58d8b0',c2:'#7048b8'},
 glenn:{skin:'#f4d0b8',hair:'comb',hc:'#c8c8d0',top:'#b8a8e8',bot:'#b8a8e8',acc:['sash','tie'],s:.8},
 trish:{skin:'#f0c8b0',hair:'curly',hc:'#d85828',top:'#d84878',bot:'#303040',acc:['baby'],w:60},
 vern:{skin:'#d8b090',hair:'pony',hc:'#989898',top:'#c83030',bot:'#505860',over:'#8898a8',s:1.0,w:62},
 desmond:{skin:'#a87048',hair:'buzz',hc:'#181010',top:'#a8d838',bot:'#a8d838',hat:'band',hatc:'#ffffff'},
 volt:{skin:'#c89068',hair:'spike',hc:'#28e0e0',top:'#f06828',bot:'#181820',acc:['chain']},
 linda:{kind:'neck',c:'#48b868',c2:'#288848'},
 hank:{skin:'#c89870',hair:'bald',top:'#b06038',bot:'#584838',hat:'wide',hatc:'#786048',acc:['beard'],hc:'#d0d0d0'},
 piper:{skin:'#f0c8a8',hair:'pony',hc:'#683818',top:'#58a848',bot:'#786848',hat:'cap',hatc:'#387828',acc:['clip'],s:.92},
 merv:{kind:'shell',c:'#c84838',c2:'#f0c838'},
 soggy:{skin:'#88b8d8',hair:'long',hc:'#285878',top:'#3878b8',bot:'#284868',hat:'crown',hatc:'#c8b048',acc:['beard','drip']},
 todd:{skin:'#e8c0a0',hair:'buzz',hc:'#503018',top:'#58783a',bot:'#58783a',hat:'helmet',hatc:'#486830',s:.95},
 pappy:{skin:'#e0b898',hair:'bald',top:'#a0a0b0',bot:'#605850',acc:['beard'],hc:'#f0f0f0',s:.86},
 rhett:{skin:'#e8b890',hair:'spike',hc:'#e8c040',top:'#f0ece0',bot:'#302830',acc:['cape','scarf','clip'],sc:'#7a3ab0'},
 sum:{skin:'#f0d8c8',hair:'long',hc:'#f0e0a0',top:'#f4f0e8',bot:'#f4f0e8',acc:['clip'],hat:'crown',hatc:'#e8c848',s:1.05},
 mort:{skin:'#d8b8a0',hair:'bald',top:'#4a3a78',bot:'#4a3a78',hat:'hood',hatc:'#6a58a8',acc:['beard','glass'],hc:'#ffffff',s:1.1,w:48},
 reggie:{skin:'#c09070',hair:'long',hc:'#281828',top:'#9858c8',bot:'#382848',hat:'wide',hatc:'#281828',acc:['cape','stache'],sc:'#682898'},
 champ:{skin:'#e8e0f0',hair:'long',hc:'#f8f8ff',top:'#383848',bot:'#383848',acc:['scarf'],sc:'#d8d8f0',s:1.08},
 guy:{skin:'#c8c8c8',hair:'buzz',hc:'#888888',top:'#b8b8b8',bot:'#989898',acc:['mark']},
 grunk:{kind:'head',c:'#909088'},
 page:{kind:'book',c:'#8858c8'},
 sparkl:{kind:'star',c:'#f8d838'},
 feed:{kind:'eye',c:'#e838a8'},
 ted:{skin:'#e8c8a8',hair:'curly',hc:'#786858',top:'#786850',bot:'#484038',hat:'foil',hatc:'#d8d8e8',acc:['beard'],s:.95},
 jan:{skin:'#f0c8a8',hair:'bob',hc:'#e8d8a0',top:'#e89858',bot:'#f0e8d8',acc:['glasses']},
 chyron:{skin:'#f0b888',hair:'comb',hc:'#584028',top:'#3858c8',bot:'#283878',acc:['tie'],s:1.05},
 hustle:{skin:'#d8a878',hair:'buzz',hc:'#181818',top:'#181818',bot:'#181818',acc:['shades','chain'],w:62},
 jawson:{skin:'#e8c0a0',hair:'buzz',hc:'#483828',top:'#f0f0f0',bot:'#383838',acc:['jaw']},
 snake:{kind:'snake',c:'#48c848'},
 general:{skin:'#e0b090',hair:'bald',top:'#687838',bot:'#687838',hat:'cap',hatc:'#485828',acc:['stache','sash'],hc:'#888888',w:64},
 coach:{skin:'#f0b8a0',hair:'bald',top:'#e84828',bot:'#383838',hat:'visor',hatc:'#f0f0f0',acc:['clip'],w:74},
 oldhead:{skin:'#8a5a3a',hair:'bald',top:'#787088',bot:'#484058',hat:'band',hatc:'#e84828',acc:['glasses','beard'],hc:'#e8e8e8',s:.92},
 tony:{skin:'#e0b088',hair:'bald',top:'#f4f4f4',bot:'#484848',hat:'cap',hatc:'#f0d848',acc:['stache'],hc:'#282828',w:68},
 goose:{kind:'goose',c:'#f4f4f4'},
 cal:{skin:'#b8c0d8',hair:'spike',hc:'#283048',top:'#5868a8',bot:'#283048',acc:['scarf'],sc:'#d83838'},
 hex:{skin:'#e8e0d0',hair:'long',hc:'#383038',top:'#684888',bot:'#382848',hat:'witch',hatc:'#281830',acc:['scarf'],sc:'#c83838',s:1.04},
 digger:{skin:'#c8a888',hair:'buzz',hc:'#585048',top:'#686058',bot:'#383430',hat:'beanie',hatc:'#484038',acc:['beard']},
 countess:{skin:'#f0e8f0',hair:'long',hc:'#181018',top:'#a82848',bot:'#481828',acc:['cape','pearls'],sc:'#681830',s:1.06},
 brood:{skin:'#e0d0d8',hair:'long',hc:'#181828',top:'#282038',bot:'#181828',acc:['cape'],sc:'#483878',s:1.1},
 hal:{skin:'#f0c8a8',hair:'comb',hc:'#c8ccd4',top:'#283a68',bot:'#283a68',acc:['tie']},
 nigel:{skin:'#e8b898',hair:'bald',hc:'#784830',top:'#7a2434',bot:'#7a2434',acc:['beard','chain'],w:62},
 tess:{skin:'#f4d0b8',hair:'bob',hc:'#c84828',top:'#289890',bot:'#289890'},
 nova:{skin:'#f0d0c0',hair:'bob',hc:'#f4f4ff',top:'#e83838',bot:'#283858',s:.98}
};
const cv=typeof document!=='undefined'?document.createElement('canvas'):null;
const St=LE.Stage={W,H,actors:[],set:'living',flags:{},cam:{x:W/2,y:H/2,z:1},t:0,speaker:null,fade:1,snow:0,fx:{bars:0,barsK:0,sepia:false,lines:0,shake:0,spot:null,flash:0,haze:0,hazeK:0,ft:null}};
let g=null;
St.init=function(canvas){St.canvas=canvas;canvas.width=W;canvas.height=H;g=canvas.getContext('2d')};
const EDGE={},edge=c=>{if(typeof c!=='string'||c[0]!=='#'||c.length!==7)return K;return EDGE[c]||(EDGE[c]=shade(c,.5))};
const P=(f,fill,lw)=>{if(fill){g.save();g.translate(2.5,3.5);g.beginPath();f();g.fillStyle='rgba(24,12,36,.2)';g.fill();g.restore()}
 g.beginPath();f();if(fill){g.fillStyle=fill;g.fill()}g.lineWidth=lw?Math.max(2,lw-.8):3;g.strokeStyle=fill?edge(fill):K;g.lineJoin='round';g.stroke()};
let GRAIN=null;function grain(){if(GRAIN===null){try{const c=document.createElement('canvas');c.width=c.height=192;const x=c.getContext('2d'),d=x.createImageData(192,192);for(let i=0;i<d.data.length;i+=4){const v=218+Math.random()*37;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);x.strokeStyle='rgba(120,100,80,.10)';for(let i=0;i<40;i++){x.beginPath();const a=Math.random()*192,b=Math.random()*192;x.moveTo(a,b);x.lineTo(a+(Math.random()-.5)*30,b+(Math.random()-.5)*8);x.stroke()}GRAIN=g.createPattern(c,'repeat')}catch(e){GRAIN=false}}
 if(GRAIN){g.globalCompositeOperation='multiply';g.fillStyle=GRAIN;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}}
const rr=(x,y,w,h,r)=>{g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const B=(c,x,y,w,h,r)=>P(()=>rr(x,y,w,h,r==null?6:r),c);
const O=(c,x,y,rx,ry)=>P(()=>g.ellipse(x,y,rx,ry||rx,0,0,7),c);
const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return'#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')};

/* ---------- faces ---------- */
function heart(x,y,s,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.4,y,x-s*.9,y-s*1.1,x,y-s*.35);g.bezierCurveTo(x+s*.9,y-s*1.1,x+s*1.4,y,x,y+s*.9);g.fill();g.lineWidth=2.5;g.strokeStyle=K;g.stroke()}
function faceFx(a,ex,ey,hy){const xe=a.expr,t=St.t;
 if(xe==='shock'||xe==='cringe'||(a.yell&&a.talk>0)){const k=(t*1.2+(a.ph||0))%1;g.fillStyle='rgba(130,200,255,.95)';g.strokeStyle='#2a5a88';g.lineWidth=1.5;const x=ex+30,y=hy+16+k*16;g.beginPath();g.moveTo(x,y-7);g.quadraticCurveTo(x+6,y+2,x,y+5);g.quadraticCurveTo(x-6,y+2,x,y-7);g.fill();g.stroke()}
 if(xe==='mad'||a.emo==='mad'||(a.yell&&a.talk>0)){const p=1+.16*Math.sin(t*11);g.save();g.translate(ex-22,hy+12);g.scale(p,p);g.strokeStyle='#d82838';g.lineWidth=3;g.lineCap='round';for(let i=0;i<4;i++){const r=i*Math.PI/2+.785;g.beginPath();g.arc(Math.cos(r)*7,Math.sin(r)*7,4.2,r+Math.PI*.62,r+Math.PI*1.38);g.stroke()}g.restore();g.lineCap='butt'}
 if(xe==='love'||xe==='sparkle'||xe==='laugh'||a.emo==='high'){g.fillStyle='rgba(255,90,130,'+(xe==='laugh'?.28:.5)+')';for(const sd of[-1,1]){g.beginPath();g.ellipse(ex+sd*22,hy+50,10,6,0,0,7);g.fill()}}
 if(xe==='sparkle'){for(const sd of[-1,1]){const x=ex+sd*13+5,y=ey-4,s=3+1.5*Math.abs(Math.sin(t*6+sd));g.fillStyle='#fff';g.beginPath();g.moveTo(x,y-s*2);g.lineTo(x+s*.5,y-s*.5);g.lineTo(x+s*2,y);g.lineTo(x+s*.5,y+s*.5);g.lineTo(x,y+s*2);g.lineTo(x-s*.5,y+s*.5);g.lineTo(x-s*2,y);g.lineTo(x-s*.5,y-s*.5);g.closePath();g.fill()}}}
function eyes(x,y,gap,r,a,look){const bl=a.blink>0&&!a.expr,ex=a.expr;for(const s of[-1,1]){const cx=x+s*gap;
  if(ex==='love'){const p=1+.12*Math.sin(St.t*14);heart(cx,y,r*1.15*p,'#ff4f8b')}
  else if(ex==='sparkle'){O('#ffffff',cx,y,r*1.3,r*1.4);g.fillStyle=K;g.beginPath();g.arc(cx,y+1,r*.85,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(cx-r*.3,y-r*.3,r*.32,0,7);g.arc(cx+r*.3,y+r*.35,r*.16,0,7);g.fill()}
  else if(ex==='cringe'){g.lineWidth=4;g.strokeStyle=K;g.beginPath();g.moveTo(cx-s*r,y-r*.8);g.lineTo(cx+s*r*.6,y);g.lineTo(cx-s*r,y+r*.8);g.stroke()}
  else if(ex==='cry'){g.lineWidth=4;g.strokeStyle=K;g.beginPath();g.arc(cx,y+4,r*.9,Math.PI*1.1,Math.PI*1.9);g.stroke();g.fillStyle='rgba(120,190,255,.85)';const k=(St.t*2.2+s*.4)%1;g.fillRect(cx-3,y+5,6,r*1.2+k*16);g.beginPath();g.arc(cx,y+r*1.2+k*16+5,4,0,7);g.fill()}
  else if(ex==='laugh'){g.lineWidth=4;g.strokeStyle=K;g.beginPath();g.moveTo(cx-r,y+3);g.lineTo(cx,y-r*.7);g.lineTo(cx+r,y+3);g.stroke()}
  else if(bl){g.lineWidth=4;g.strokeStyle=K;g.beginPath();g.moveTo(cx-r,y);g.lineTo(cx+r,y);g.stroke()}
  else{const rr2=ex==='shock'?r*1.35:r;O(a.emo==='high'?'#ffc0c0':'#ffffff',cx,y,rr2,rr2*1.1);const px=cx+(ex==='side'?-look*rr2*.6:ex==='shock'?0:look*rr2*.4),py=y+(ex==='roll'?-rr2*.55:1),pr=rr2*(ex==='shock'?.28:.45);g.fillStyle=K;g.beginPath();g.arc(px,py,pr,0,7);g.fill();g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(px-pr*.35,py-pr*.4,Math.max(1.2,pr*.38),0,7);g.fill();
   if(ex!=='shock'){g.strokeStyle=K;g.lineWidth=2.2;g.beginPath();g.arc(cx,y+1,rr2+.6,Math.PI*1.12,Math.PI*1.88);g.stroke();if(LE.VP&&LE.VP[a.id]&&LE.VP[a.id].g==='f'){g.lineWidth=2;for(let q=0;q<2;q++){const an=Math.PI*(s>0?1.82+q*.1:1.18-q*.1),lx=cx+Math.cos(an)*(rr2+.6),ly=y+1+Math.sin(an)*(rr2+.6);g.beginPath();g.moveTo(lx,ly);g.lineTo(lx+s*(3+q*1.5),ly-4-q);g.stroke()}}}
   if(ex==='deadpan'||ex==='side'||(a.emo==='high'&&ex!=='shock')){g.fillStyle=K;g.beginPath();g.arc(cx,y,rr2+1,Math.PI*1.08,Math.PI*1.92);g.closePath();g.fill()}}}
 if(a.emo==='mad'||ex==='mad'){g.lineWidth=5;g.strokeStyle=K;g.beginPath();g.moveTo(x-gap-r,y-r-6);g.lineTo(x-gap+r,y-r);g.moveTo(x+gap+r,y-r-6);g.lineTo(x+gap-r,y-r);g.stroke()}
 if(ex==='shock'){g.lineWidth=4;g.strokeStyle=K;g.beginPath();g.moveTo(x-gap-r,y-r*2);g.lineTo(x-gap+r,y-r*2.3);g.moveTo(x+gap+r,y-r*2);g.lineTo(x+gap-r,y-r*2.3);g.stroke()}}
function mouth(x,y,w,a){let open=a.talk>0?(.35+.65*Math.abs(Math.sin(a.tp*13)))*a.talk:0,round=0;const ex=a.expr;if(a.yell&&a.talk>0)w*=1.35;
 if(a.talk>0&&a.vis&&a.vis.length){const f=a.tp*a.vrate,i=Math.floor(f),v=a.vis[Math.min(a.vis.length-1,i)],nx=a.vis[Math.min(a.vis.length-1,i+1)],k=f-i;open=(v[0]+(nx[0]-v[0])*Math.min(1,k*2.2))*a.talk;round=v[1];if(i>=a.vis.length)open=.25*Math.abs(Math.sin(a.tp*9))*a.talk}
 if(a.hold==='mic'&&open>.08)round=1;
 if(round&&open>.08){P(()=>g.ellipse(x,y+1,w*.24,3+open*11,0,0,7),'#6a1828',3);return}
 if(open>.08){const mh=3+open*10;P(()=>g.ellipse(x,y,w*.5,mh,0,0,7),'#6a1828',3);g.fillStyle='#e86878';g.beginPath();g.ellipse(x,y+3+open*5,w*.3,open*4,0,0,7);g.fill();if(open>.35){g.save();g.beginPath();g.ellipse(x,y,w*.5-1.5,mh-1.5,0,0,7);g.clip();g.fillStyle='#fbf8f0';g.fillRect(x-w*.45,y-mh,w*.9,Math.min(6,1.5+open*5));if(a.yell)g.fillRect(x-w*.38,y+mh-Math.min(5,1+open*4),w*.76,6);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(x+i*w*.14,y-mh);g.lineTo(x+i*w*.14,y-mh+Math.min(6,1.5+open*5));g.stroke()}g.restore()}}
 else if(ex==='shock'){P(()=>g.ellipse(x,y+2,w*.26,w*.34,0,0,7),'#6a1828',3)}
 else if(ex==='cringe'){g.lineWidth=4;g.strokeStyle=K;g.beginPath();for(let i=0;i<=6;i++){const px=x-w*.45+i*w*.15,py=y+(i%2?-3:3);i?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()}
 else if(ex==='cry'){P(()=>g.ellipse(x,y+4,w*.38,5+3*Math.abs(Math.sin(St.t*9)),0,Math.PI,0),'#6a1828',3)}
 else if(ex==='love'){g.lineWidth=4;g.strokeStyle=K;g.beginPath();g.arc(x,y-7,w*.5,.35,2.8);g.stroke()}
 else if(ex==='laugh'){P(()=>{g.moveTo(x-w*.55,y-4);g.lineTo(x+w*.55,y-4);g.arc(x,y-4,w*.55,0,Math.PI);g.closePath()},'#6a1828',3);R('#ffffff',x-w*.4,y-3,w*.8,4)}
 else{g.lineWidth=4;g.strokeStyle=K;g.beginPath();if(a.emo==='mad'||a.emo==='sad'||ex==='mad')g.arc(x,y+7,w*.4,3.6,5.8);else if(ex==='deadpan'||ex==='side'){g.moveTo(x-w*.35,y+1);g.lineTo(x+w*.15,y);g.quadraticCurveTo(x+w*.32,y-1,x+w*.42,y-5)}else if(a.emo==='flat'||ex==='roll')g.moveTo(x-w*.35,y),g.lineTo(x+w*.35,y);else g.arc(x,y-5,w*.4,.5,2.6);g.stroke()}}

/* ---------- actions: what an arm is doing, and what is in the hand ---------- */
const DUR={wave:1.3,jump:.8,spin:1.1,cry:1.8,sign:1.4,dig:1.8,clap:1.2,punch:.7,bow:1.2,dab:3,cough:1,send:1,pass:1,plunge:2.2,wrench:2,snake:2.4,hydro:2.2,mop:1.8,photo:1.2,slap:.7,throw:1,drink:1.3,spray:1.4,gag:1.2,point:.9};
function armPose(a){const t=St.t,A=a.act;
 if(A){const k=A.t/A.dur;switch(A.kind){
  case'torch':return{ang:1.45+Math.sin(t*22)*.03,prop:'torch'};
  case'dab':return k<.25?{ang:1.3+k*4,prop:'rig'}:k<.62?{ang:2.3,prop:'rigm'}:{ang:1.1,prop:'rig'};
  case'send':case'pass':return{ang:1.5,prop:k<.45?(A.prop||'rig'):null};
  case'plunge':return{ang:.75+Math.abs(Math.sin(A.t*9))*.6,prop:'plunger'};
  case'wrench':return{ang:1.3+Math.sin(A.t*11)*.45,prop:'wrench'};
  case'snake':return{ang:1.05+Math.sin(A.t*5)*.15,prop:'snake'};
  case'hydro':return{ang:1.5+Math.sin(A.t*30)*.03,prop:'hose'};
  case'mop':return{ang:.65+Math.sin(A.t*6)*.3,prop:'mop'};
  case'photo':return{ang:2.05,prop:'phone'};
  case'slap':return{ang:k<.3?2.7:1.35,prop:null};
  case'throw':return{ang:k<.4?2.9:1.2,prop:k<.4?(A.prop||'cup'):null};
  case'drink':return{ang:2.75,prop:a.hold&&PROPS[a.hold]?a.hold:'cup'};
  case'point':return{ang:1.55,prop:null};
  case'wave':return{ang:2.75+Math.sin(A.t*16)*.3,prop:null};
  case'clap':return{ang:1.5+Math.abs(Math.sin(A.t*18))*.5,prop:null};
  case'sign':return{ang:1.2+Math.sin(A.t*20)*.12,prop:'clip'};
  case'dig':return{ang:.6+Math.abs(Math.sin(A.t*7))*.6,prop:'mop'};
  case'punch':return{ang:k<.3?2.2:1.5,prop:null};
  case'cry':return{ang:2.5,prop:null};
  case'gag':return{ang:2.6,prop:null}}}
 if(a.hold){const sip=Math.sin(t*.9+a.ph)>.82;switch(a.hold){case'cup':case'beer':case'slushie':case'food':return{ang:sip?2.7:.95,prop:a.hold};case'phone':return{ang:2.05,prop:'phone'};case'clip':return{ang:1+(a.talk?0:Math.sin(t*14)*.04),prop:'clip'};case'rig':return{ang:1,prop:'rig'};case'wrench':return{ang:.55,prop:'wrench'};case'mic':return{ang:2.45+(a.talk?Math.sin(t*9)*.08:0),prop:'mic'}}}
 return null}
const PROPS={
 rig(sd){B('#bfe8f0',-7,-30,14,30,5);R('#58b8f0',-5,-12,10,10);B('#bfe8f0',-4,-44,8,16,3);B('#d8d8e0',sd*6,-34,16,6,3);O('#f8a838',sd*20,-31,4)},
 rigm(sd,a){g.translate(-sd*20,24);PROPS.rig(-sd,a);for(let i=0;i<3;i++){g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(-3+i*3,-8-((St.t*40+i*7)%12),2,0,7);g.fill()}},
 torch(sd){B('#3858a8',-6,-22,12,24,4);B('#c8c8d0',-3,-30,6,10,2);const f=6+Math.random()*5;P(()=>{g.moveTo(sd*2,-30);g.lineTo(sd*(16+f),-36);g.lineTo(sd*2,-40);g.closePath()},'#58c8ff',2);P(()=>{g.moveTo(sd*4,-32);g.lineTo(sd*(9+f*.5),-36);g.lineTo(sd*4,-38);g.closePath()},'#f8f8ff',1.5)},
 plunger(){R('#a87848',-3,-6,6,58);P(()=>{g.moveTo(-15,52);g.quadraticCurveTo(0,30,15,52);g.closePath()},'#c83838')},
 wrench(){B('#a8b0b8',-4,-34,8,40,3);P(()=>{g.moveTo(-10,-34);g.lineTo(-10,-48);g.lineTo(-3,-42);g.lineTo(3,-42);g.lineTo(10,-48);g.lineTo(10,-34);g.closePath()},'#a8b0b8')},
 snake(sd){g.strokeStyle='#585860';g.lineWidth=5;g.beginPath();g.moveTo(0,0);for(let i=1;i<=10;i++)g.lineTo(sd*(i*5)+Math.sin(St.t*9+i)*7,i*9);g.stroke();B('#383840',-9,-12,18,16,5)},
 hose(sd){B('#383840',-6,-10,12,16,4);B('#787880',sd*4,-8,22,10,3)},
 mop(){R('#a87848',-3,-10,6,64);for(let i=-2;i<=2;i++)B('#e8e8e0',i*6-3,52,6,18,3)},
 phone(){B('#181820',-8,-22,16,28,4);B('#58a8f0',-6,-19,12,20,2)},
 mic(){B('#2a2a34',-4,-20,8,26,3);O('#a8b0c0',0,-24,9);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;for(let k=-5;k<=5;k+=5){g.beginPath();g.moveTo(-8,-24+k);g.lineTo(8,-24+k);g.stroke()}},
 cup(){B('#f4f0e4',-8,-18,16,22,4);B('#a86838',-6,-16,12,6,2)},
 beer(){B('#a86828',-6,-24,12,28,3);B('#c88838',-3,-34,6,12,2);B('#f4e8c0',-6,-12,12,8,1)},
 slushie(){P(()=>{g.moveTo(-9,-22);g.lineTo(9,-22);g.lineTo(6,4);g.lineTo(-6,4);g.closePath()},'#e8f0f8');R('#3888f0',-7,-18,14,14);R('#e83848',2,-36,3,18)},
 food(){O('#d8a058',0,-10,13,9);R('#58a838',-11,-8,22,3);R('#883820',-11,-5,22,4);O('#d8a058',0,-2,13,6)},
 clip(){B('#b88848',-11,-26,22,30,3);B('#ffffff',-8,-21,16,22,1);g.fillStyle='#585868';for(let i=0;i<4;i++)g.fillRect(-6,-18+i*5,12-(i%2)*4,2)},
 cash(){B('#58a858',-12,-10,24,14,2);O('#88c888',0,-3,4)},
 chair(){B('#885838',-12,-22,24,6,2);R('#885838',-12,-16,4,20);R('#885838',8,-16,4,20);R('#885838',-12,-40,4,20)}};
/* ---------- a person ---------- */
/* costumes for big events: everybody dresses for the occasion */
const COST={funeral:{top:'#1c1c24',bot:'#1c1c24',over:null},wedding:{top:'#16161e',bot:'#16161e',over:null},pjs:{top:'#7ea4dc',bot:'#5c82bc',over:null},hazmat:{top:'#f0d040',bot:'#e8c838',over:null},heist:{top:'#14141a',bot:'#14141a',over:null},gym:{top:'#e83848',bot:'#30384a',over:null},party:{top:'#c040c8',bot:'#282838',over:null}};
function dress(L,a){const k=St.costume;if(!k||!COST[k])return L;const o=Object.assign({},L,COST[k]);if(k==='wedding'&&a.id==='june'){o.top='#f8f4ee';o.bot='#f8f4ee'}if(k==='pjs')o.pj=1;return o}
/* the arm angle for each gesture; null leaves that arm alone */
function gestAng(G,sd,look){const m=sd===look,t=St.t;switch(G){case'shrug':return 1.25;case'wide':return 2.35;case'fist':return m?2.95+Math.sin(t*18)*.12:null;case'point':return m?1.62:null;case'palms':return .85+Math.sin(t*6)*.15;
 case'facepalm':return m?2.8:null;case'wag':return m?2.15+Math.sin(t*16)*.28:null;case'flail':return 1.7+Math.sin(t*19+sd*2)*1.1;case'hips':return .62;case'chin':return m?2.45:null;case'scratch':return m?2.95+Math.sin(t*15)*.12:null;
 case'stretch':return 2.95;case'type':return 1.15+Math.sin(t*28+sd*1.7)*.14;case'flex':return 2.1+Math.sin(t*5)*.08;case'cross':return .95;case'thumbs':return m?1.35:null;case'wave2':return m?2.6+Math.sin(t*12)*.35:null}return null}
function shadeRR(x,y,w,h,r,k){g.save();g.beginPath();rr(x,y,w,h,r);g.clip();g.fillStyle='rgba(30,14,40,'+k+')';g.fillRect(x+w*.6,y-2,w*.42,h+4);g.fillStyle='rgba(255,255,255,'+(k*.55)+')';g.fillRect(x+3,y+3,w*.16,h*.6);g.restore()}
function human(L,a){L=dress(L,a);const s=(L.s||1)*(a.sz||1);g.scale(s,s);const bw=L.w||56,legH=36,bh=74,hw=66,hh=70,by=-legH-bh,hy=by-hh+10+Math.sin(a.tp*13)*a.talk*2+(a.nodK||0)*5,look=a.face;
 const sw=a.walk?Math.sin(a.wp*12)*8:0,has=k=>(L.acc||[]).indexOf(k)>=0;
 if(has('cape'))P(()=>{g.moveTo(-bw/2-2,by+8);g.lineTo(-bw/2-16-sw*.3,-6);g.lineTo(bw/2+16-sw*.3,-6);g.lineTo(bw/2+2,by+8);g.closePath()},L.sc||'#682898');
 B(L.bot,-18+sw*.4,-legH,15,legH-6,4);B(L.bot,3-sw*.4,-legH,15,legH-6,4);R(shade(L.bot,.7),-18+sw*.4,-14,15,4);R(shade(L.bot,.7),3-sw*.4,-14,15,4);
 B(L.shoe||'#2a2230',-21+sw*.4,-10,21,10,5);B(L.shoe||'#2a2230',0-sw*.4,-10,21,10,5);R('#f4f0e4',-20+sw*.4,-3,19,3);R('#f4f0e4',1-sw*.4,-3,19,3);
 const ar=a.talk>0?Math.sin(a.tp*7)*.5*a.talk:0;
 const pose=armPose(a);
 const G=!pose&&a.gest&&a.gest.t>0?a.gest.k:null,gk=G?Math.min(1,(a.gest.d-a.gest.t)*6,a.gest.t*5):0;
 for(const sd of[-1,1]){g.save();g.translate(sd*(bw/2-2),by+16);const on=pose&&sd===look;let rot=on?-sd*pose.ang:sd*(.18+(sd===look?ar+.25*a.talk:0));
  if(!on&&a.walk)rot+=sd*Math.sin(a.wp*12)*.5;if(G){const ang=gestAng(G,sd,look);if(ang!==null)rot=rot+(-sd*ang-rot)*gk}g.rotate(rot);B(L.top,-7,0,14,44,7);O(L.skin,0,46,8);
  if(on&&pose.prop){g.translate(0,48);g.rotate(-rot);PROPS[pose.prop]&&PROPS[pose.prop](sd,a)}g.restore()}
 B(L.skin,-9,by-10,18,18,5);
 B(L.top,-bw/2,by,bw,bh,14);shadeRR(-bw/2,by,bw,bh,14,.16);if(!L.over&&!has('tie')&&!has('scarf')){const lt=shade(L.top,1.22);P(()=>{g.moveTo(-13,by);g.lineTo(0,by+15);g.lineTo(-2,by);g.closePath()},lt,2.4);P(()=>{g.moveTo(13,by);g.lineTo(0,by+15);g.lineTo(2,by);g.closePath()},lt,2.4)}
 R(shade(L.bot,.8),-bw/2+3,by+bh-7,bw-6,5);if(L.pj){g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<4;i++)g.fillRect(-bw/2+4,by+10+i*16,bw-8,4)}
 /* seams, buttons and a pocket */
 g.strokeStyle=shade(L.top,.72);g.lineWidth=1.6;g.setLineDash([3,3]);g.beginPath();g.moveTo(-bw/2+5,by+16);g.lineTo(-bw/2+5,by+bh-10);g.moveTo(bw/2-5,by+16);g.lineTo(bw/2-5,by+bh-10);g.stroke();g.setLineDash([]);
 if(!L.over&&!has('tie')&&!has('scarf')&&!has('baby')&&!L.pj){for(let i=0;i<3;i++)O(shade(L.top,.62),0,by+24+i*15,2.3);const px=look>0?6:-24;g.strokeStyle=shade(L.top,.6);g.lineWidth=2;g.beginPath();rr(px,by+16,18,14,3);g.stroke();g.beginPath();g.moveTo(px,by+21);g.lineTo(px+18,by+21);g.stroke()}
 if(L.over){B(L.over,-bw/2+6,by+26,bw-12,bh-26,6);g.strokeStyle=shade(L.over,1.25);g.lineWidth=1.5;g.setLineDash([3,3]);g.beginPath();rr(-bw/2+10,by+30,bw-20,bh-34,4);g.stroke();g.setLineDash([]);
  for(const sd of[-1,1]){B(L.over,sd*(bw/2-14)-4,by+1,8,30,3);B('#f0d040',sd*(bw/2-14)-5,by+24,10,8,2);O('#b89820',sd*(bw/2-14),by+28,1.6)}B(shade(L.over,.85),-10,by+34,20,14,3)}
 if(L.patch){B('#f4f4f4',6,by+16,20,13,3);g.fillStyle='#3a90e0';g.beginPath();g.moveTo(11,by+18);g.quadraticCurveTo(16,by+25,11,by+27);g.quadraticCurveTo(6,by+25,11,by+18);g.fill();g.fillStyle='#20606a';g.font='bold 6px sans-serif';g.textAlign='left';g.fillText('DD',15,by+25)}
 if(has('sash'))P(()=>{g.moveTo(-bw/2+2,by+6);g.lineTo(-bw/2+14,by+2);g.lineTo(bw/2-2,by+bh-8);g.lineTo(bw/2-12,by+bh-2);g.closePath()},'#f0d040',3);
 if(has('tie'))P(()=>{g.moveTo(0,by+4);g.lineTo(7,by+34);g.lineTo(0,by+44);g.lineTo(-7,by+34);g.closePath()},'#c83030',3);
 if(has('chain')){g.lineWidth=5;g.strokeStyle='#f0d040';g.beginPath();g.arc(0,by+6,17,.3,2.85);g.stroke();O('#f0d040',0,by+25,6)}
 if(has('pearls')){for(let i=-2;i<=2;i++)O('#ffffff',i*9,by+10+(2-Math.abs(i))*4,4)}
 if(has('baby')){B('#f4d8a0',-20,by+22,40,38,12);O('#f8d8c0',0,by+26,15);g.fillStyle=K;g.fillRect(-7,by+24,3,3);g.fillRect(4,by+24,3,3);P(()=>{g.moveTo(0,by+10);g.lineTo(-11,by+3);g.lineTo(-11,by+16);g.closePath()},'#f04888',2);P(()=>{g.moveTo(0,by+10);g.lineTo(11,by+3);g.lineTo(11,by+16);g.closePath()},'#f04888',2)}
 if(has('mark')){g.fillStyle='rgba(0,0,0,.35)';g.font='bold 11px monospace';g.textAlign='center';g.fillText('GUY (2)',0,by+40)}
 if(has('clip')){g.save();g.translate(look*(bw/2+4),by+44);B('#b88848',-11,-14,22,30,3);B('#ffffff',-8,-9,16,22,1);g.restore()}
 if(has('glass')){g.save();g.translate(-look*(bw/2+6),by+52);P(()=>{g.moveTo(-8,-14);g.lineTo(8,-14);g.lineTo(-8,14);g.lineTo(8,14);g.closePath()},'#f0d898',3);g.restore()}
 if(has('scarf')){B(L.sc||'#c83838',-bw/2+4,by-4,bw-8,14,7);B(L.sc||'#c83838',-look*14-6,by+6,12,30,5)}
 /* head */
 const hair=L.hair,hc=L.hc||'#403020';
 if(hair==='long')B(hc,-hw/2-5,hy+8,hw+10,hh+26,18);if(hair==='pony'){g.save();g.translate(-look*(hw/2+2),hy+26);g.rotate(-look*.5);B(hc,-8,0,16,46,8);g.restore()}
 if(hair==='curly')for(let i=0;i<7;i++)O(hc,-34+i*11.5,hy+6+Math.abs(i-3)*5,13);
 if(L.hat!=='hood'&&L.hair!=='long'&&L.hair!=='bob'){O(L.skin,-hw/2,hy+38,7,9);O(L.skin,hw/2,hy+38,7,9)}
 B(L.skin,-hw/2,hy,hw,hh,26);shadeRR(-hw/2,hy,hw,hh,26,.1);
 if(has('jaw'))B(L.skin,-hw/2-8,hy+hh-28,hw+16,36,10);
 if(hair==='buzz'||hair==='bob'||hair==='comb'||hair==='spike'||hair==='pony'||hair==='long'){P(()=>{g.moveTo(-hw/2,hy+26);g.quadraticCurveTo(-hw/2,hy-4,0,hy-4);g.quadraticCurveTo(hw/2,hy-4,hw/2,hy+26);
   if(hair==='bob'){g.lineTo(hw/2+4,hy+52);g.lineTo(hw/2-8,hy+30);g.lineTo(-hw/2+8,hy+30);g.lineTo(-hw/2-4,hy+52)}else if(hair==='comb'){g.quadraticCurveTo(10,hy+4,-hw/2,hy+18)}else g.quadraticCurveTo(0,hy+12,-hw/2,hy+26);g.closePath()},hc)}
 if(hair==='curly'){for(let i=0;i<6;i++)O(shade(hc,1.08),-28+i*11.5,hy-2+Math.abs(i-2.5)*4,9);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(let i=0;i<7;i++){g.beginPath();g.arc(-34+i*11.5,hy+6+Math.abs(i-3)*5,8,Math.PI*1.1,Math.PI*1.5);g.stroke()}}
 if(hair==='bob'||hair==='long'){g.strokeStyle=shade(hc,1.5);g.lineWidth=1.5;for(let i=0;i<6;i++){const x=-hw/2+8+i*(hw-16)/5;g.beginPath();g.moveTo(x,hy+2);g.quadraticCurveTo(x+(i-2.5)*2,hy+18,x+(i-2.5)*3,hy+(hair==='bob'?30:40));g.stroke()}}
 if(hair==='pony'){g.save();g.translate(-look*(hw/2+2),hy+26);g.rotate(-look*.5);g.strokeStyle=shade(hc,1.4);g.lineWidth=1.5;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-4+i*4,4);g.lineTo(-4+i*4,42);g.stroke()}B('#e83858',-9,-2,18,6,3);g.restore()}
 if(hair==='buzz'){g.fillStyle=shade(hc,.7);for(let i=0;i<14;i++){const x=-hw/2+8+((i*37)%(hw-16)),y=hy+2+((i*13)%16);g.fillRect(x,y,1.6,1.6)}}
 if(hair==='comb'){g.strokeStyle=shade(hc,1.35);g.lineWidth=1.4;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-hw/2+6,hy+8+i*3);g.quadraticCurveTo(0,hy-2+i*3,hw/2-8,hy+6+i*3);g.stroke()}}
 if(hair&&hair!=='bald'&&L.hat!=='hood'){g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(-6,hy+16,hw*.36,Math.PI*1.12,Math.PI*1.45);g.stroke();g.lineCap='butt'}
 if(hair==='spike'){for(let i=0;i<5;i++)P(()=>{g.moveTo(-28+i*12,hy+4);g.lineTo(-20+i*12,hy-18);g.lineTo(-12+i*12,hy+4);g.closePath()},hc,3);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-25+i*12,hy+2);g.lineTo(-20+i*12,hy-14);g.stroke()}}
 const hat=L.hat,tc=L.hatc||'#c83838';
 if(hat==='beanie')P(()=>{g.moveTo(-hw/2-2,hy+20);g.quadraticCurveTo(0,hy-30,hw/2+2,hy+20);g.closePath()},tc);
 if(hat==='cap'||hat==='visor'){if(hat==='cap')P(()=>{g.moveTo(-hw/2,hy+16);g.quadraticCurveTo(0,hy-26,hw/2,hy+16);g.closePath()},tc);B(tc,look>0?-4:-hw/2-18,hy+8,hw/2+22,10,5)}
 if(hat==='sun'){B(tc,-hw/2-18,hy+6,hw+36,10,5);P(()=>{g.moveTo(-hw/2+4,hy+8);g.quadraticCurveTo(0,hy-28,hw/2-4,hy+8);g.closePath()},tc)}
 if(hat==='wide'){B(tc,-hw/2-22,hy+4,hw+44,10,5);B(tc,-hw/2+6,hy-18,hw-12,24,6);R('#c83030',-hw/2+8,hy-2,hw-16,5)}
 if(hat==='crown')P(()=>{g.moveTo(-26,hy+6);g.lineTo(-26,hy-18);g.lineTo(-13,hy-6);g.lineTo(0,hy-22);g.lineTo(13,hy-6);g.lineTo(26,hy-18);g.lineTo(26,hy+6);g.closePath()},tc);
 if(hat==='helmet')P(()=>{g.moveTo(-hw/2-6,hy+24);g.quadraticCurveTo(-hw/2-4,hy-22,0,hy-22);g.quadraticCurveTo(hw/2+4,hy-22,hw/2+6,hy+24);g.closePath()},tc);
 if(hat==='hood')P(()=>{g.moveTo(-hw/2-8,hy+hh);g.quadraticCurveTo(-hw/2-14,hy-26,0,hy-26);g.quadraticCurveTo(hw/2+14,hy-26,hw/2+8,hy+hh);g.lineTo(hw/2-6,hy+hh);g.quadraticCurveTo(hw/2-2,hy+2,0,hy+2);g.quadraticCurveTo(-hw/2+2,hy+2,-hw/2+6,hy+hh);g.closePath()},tc);
 if(hat==='foil')P(()=>{g.moveTo(-hw/2-4,hy+14);g.lineTo(-10,hy-10);g.lineTo(0,hy-30);g.lineTo(12,hy-8);g.lineTo(hw/2+4,hy+14);g.closePath()},tc);
 if(hat==='band')B(tc,-hw/2-1,hy+10,hw+2,11,4);
 if(hat==='witch'){B(tc,-hw/2-24,hy+6,hw+48,10,5);P(()=>{g.moveTo(-24,hy+8);g.lineTo(4,hy-56);g.lineTo(16,hy-36);g.lineTo(24,hy+8);g.closePath()},tc)}
 const ex=look*5,ey=hy+34;
 if(!has('shades')){g.fillStyle='rgba(232,96,96,.26)';for(const sd of[-1,1]){g.beginPath();g.ellipse(ex+sd*22,hy+49,8,5,0,0,7);g.fill()}
  if(!a.expr&&a.emo!=='mad'){g.lineWidth=3.5;g.lineCap='round';g.strokeStyle=shade(L.hc&&L.hair!=='bald'?L.hc:'#584838',.7);const br=(a.brow||0)*(a.talk>0?.6+.4*Math.abs(Math.sin(a.tp*5)):.35),bu=-br*6,bt=a.yell&&a.talk>0?6:0;for(const sd of[-1,1]){g.beginPath();g.moveTo(ex+sd*6,ey-15+bu+bt);g.quadraticCurveTo(ex+sd*13,ey-19+bu,ex+sd*21,ey-14+bu-bt*.6);g.stroke()}g.lineCap='butt'}}
 g.lineWidth=3;g.strokeStyle=shade(L.skin,.62);g.beginPath();g.arc(ex+look*2,hy+45,4,.3,2.6);g.stroke();
 if(has('shades')){B('#181820',ex-26,ey-9,52,17,6)}else eyes(ex,ey,13,9,a,look);
 if(has('glasses')){g.lineWidth=3;g.strokeStyle=K;for(const sd of[-1,1]){g.beginPath();g.arc(ex+sd*13,ey,12,0,7);g.stroke()}}
 if(has('beard'))P(()=>{g.moveTo(-hw/2+2,hy+44);g.quadraticCurveTo(0,hy+hh+26,hw/2-2,hy+44);g.quadraticCurveTo(0,hy+56,-hw/2+2,hy+44);g.closePath()},hc);
 mouth(ex,hy+54,22,a);faceFx(a,ex,ey,hy);
 if(has('stache'))P(()=>{g.moveTo(ex-17,hy+50);g.quadraticCurveTo(ex,hy+38,ex+17,hy+50);g.quadraticCurveTo(ex,hy+48,ex-17,hy+50);g.closePath()},hc,3);
 if(has('drip')){g.fillStyle='#88c8f0';for(let i=0;i<3;i++){const y=((St.t*60+i*40)%90);g.fillRect(-20+i*20,hy+hh+y*.6,4,8)}}
 return hy*s}

/* ---------- everyone who is not a person ---------- */
const SPECIAL={
dog(L,a){const b=a.walk?Math.abs(Math.sin(a.wp*14))*4:0;B(L.c,-44,-52-b,84,40,18);O(L.c2,-18,-40-b,16,11);for(const x of[-36,-16,14,30])B(L.c,x,-18,13,18,5);
 g.save();g.translate(-44,-46-b);g.rotate(Math.sin(St.t*10)*.5);B(L.c,-12,-5,14,9,4);g.restore();
 const hx=a.face*30,hy=-78-b+Math.sin(a.tp*13)*a.talk*2;B(L.c,hx-30,hy-22,60,50,18);B(L.c2,hx-32,hy-26,16,20,7);B(L.c2,hx+16,hy-26,16,20,7);B('#f8f0e8',hx-24,hy+6,48,24,11);
 eyes(hx,hy-4,13,7,a,a.face);O(K,hx,hy+8,6,4);mouth(hx,hy+20,24,a);R('#ffffff',hx-9,hy+15,5,6);R('#ffffff',hx+5,hy+15,5,6);return hy-26},
robot(L,a){const sw=a.walk?Math.sin(a.wp*12)*6:0;B('#383848',-16+sw*.4,-34,13,30,3);B('#383848',4-sw*.4,-34,13,30,3);B('#181820',-20,-10,20,10,4);B('#181820',1,-10,20,10,4);
 for(const sd of[-1,1]){g.save();g.translate(sd*30,-98);g.rotate(sd*(.2+(a.talk?Math.sin(a.tp*8)*.4:0)+(a.gest&&a.gest.t>0&&a.gest.k==='robot'?(Math.floor(St.t*4+(sd>0?1:0))%2?1.4:-.2):0)));B(L.c2,-7,0,14,40,6);B('#c8d0d8',-8,38,16,12,4);if(a.mic&&sd===1){B('#2a2a34',-4,44,8,24,3);O('#a8b0c0',0,42,9);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;for(let k=-5;k<=5;k+=5){g.beginPath();g.moveTo(-8,42+k);g.lineTo(8,42+k);g.stroke()}}g.restore()}
 B(L.c2,-30,-106,60,74,10);g.lineWidth=5;g.strokeStyle='#f0d040';g.beginPath();g.arc(0,-100,18,.3,2.85);g.stroke();B('#f0d040',-9,-84,18,18,3);
 const hy=-176+Math.sin(a.tp*13)*a.talk*2;R(K,-2,hy-22,4,24);O('#f04848',0,hy-24,6);B(L.c,-40,hy,80,66,12);B('#102028',-30,hy+10,60,42,6);
 g.fillStyle='#58f0ff';const m=a.talk>0&&Math.sin(a.tp*13)>0;g.fillRect(-18,hy+20,8,a.blink>0?3:9);g.fillRect(10,hy+20,8,a.blink>0?3:9);
 if(m)g.fillRect(-10,hy+36,20,10);else{g.fillRect(-14,hy+36,5,5);g.fillRect(-9,hy+41,18,5);g.fillRect(9,hy+36,5,5)}
 B('#e8e0c8',-46,hy-8,92,12,5);P(()=>{g.moveTo(-30,hy-6);g.quadraticCurveTo(0,hy-36,30,hy-6);g.closePath()},'#e8e0c8');return hy-30},
neck(L,a){O('#f078a8',0,-12,92,22);O('#58b8f0',0,-16,80,15);const hy=-212+Math.sin(St.t*1.6)*5+Math.sin(a.tp*13)*a.talk*2,hx=a.face*26;
 P(()=>{g.moveTo(-26,-18);g.bezierCurveTo(-40,-110,hx-34,-120,hx-20,hy+30);g.lineTo(hx+20,hy+30);g.bezierCurveTo(hx+18,-110,36,-100,26,-18);g.closePath()},L.c);
 for(let i=0;i<4;i++)O(L.c2,-4+i*2+hx*(i/5),-50-i*30,6,4);for(let i=-2;i<=2;i++)O('#ffffff',hx+i*9,hy+34-Math.abs(i)*2,5);
 B(L.c,hx-34,hy-20,68+a.face*10,54,22);eyes(hx+a.face*6,hy,13,8,a,a.face);g.lineWidth=4;g.strokeStyle='#d83878';for(const sd of[-1,1]){g.beginPath();g.moveTo(hx+a.face*6+sd*4,hy-4);g.lineTo(hx+a.face*6+sd*28,hy-14);g.lineTo(hx+a.face*6+sd*24,hy+8);g.closePath();g.stroke()}
 mouth(hx+a.face*12,hy+22,26,a);return hy-24},
shell(L,a){for(const x of[-90,-40,30,80])B('#a83828',x,-24,26,24,8);P(()=>{g.moveTo(-130,-22);g.quadraticCurveTo(-120,-210,0,-210);g.quadraticCurveTo(120,-210,130,-22);g.closePath()},L.c);
 for(const[x,y]of[[-70,-120],[-20,-170],[40,-150],[80,-90],[-90,-60],[0,-100]])O(L.c2,x,y,13);const hx=a.face*128,hy=-70+Math.sin(a.tp*13)*a.talk*2;
 B('#d86050',hx-34,hy-28,68,56,22);a.blink=a.talk>0?a.blink:1;eyes(hx+a.face*6,hy-6,13,8,a,a.face);mouth(hx+a.face*8,hy+14,22,a);return-214},
book(L,a){const sw=a.walk?Math.sin(a.wp*12)*5:0;R(K,-14+sw,-22,5,22);R(K,9-sw,-22,5,22);const hy=-150+Math.sin(a.tp*13)*a.talk*3;B(L.c,-46,hy,92,128,6);B('#f4f0e0',-38,hy+6,82,116,2);R(shade(L.c,.7),-46,hy,10,128);
 eyes(4,hy+46,15,10,a,a.face);mouth(4,hy+84,26,a);P(()=>{g.moveTo(-34,hy+2);g.lineTo(0,hy-58);g.lineTo(34,hy+2);g.closePath()},'#4838a8');O('#f8d838',0,hy-58,7);return hy-60},
star(L,a){const cy=-120+Math.sin(St.t*3)*8,r=58;P(()=>{for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5+Math.sin(St.t*2)*.08,rr2=i%2?r*.48:r;g[i?'lineTo':'moveTo'](Math.cos(an)*rr2,cy+Math.sin(an)*rr2)}g.closePath()},L.c);
 eyes(0,cy-4,12,8,a,a.face);mouth(0,cy+16,18,a);for(let i=0;i<5;i++){const an=St.t*1.2+i*1.26;O('#f8e8c0',Math.cos(an)*82,cy+Math.sin(an)*50,8);for(let f=0;f<3+i%3;f++)R(K,Math.cos(an)*82-6+f*4,cy+Math.sin(an)*50-14,2,7)}return cy-r-6},
head(L,a){const hy=-190+Math.sin(a.tp*13)*a.talk*2;B(L.c,-46,hy,92,190,16);B(shade(L.c,.85),-12,hy+70,24,54,8);B('#181820',-40,hy+48,80,22,6);B(shade(L.c,.8),-52,hy+50,10,44,4);B(shade(L.c,.8),42,hy+50,10,44,4);
 mouth(0,hy+146,34,Object.assign({},a,{emo:'flat'}));g.lineWidth=6;g.strokeStyle='#f0d040';g.beginPath();g.arc(0,hy+168,34,.4,2.75);g.stroke();return hy-6},
goose(L,a){const sw=a.walk?Math.sin(a.wp*12)*6:0;R('#f08828',-12+sw,-34,6,34);R('#f08828',8-sw,-34,6,34);B('#f08828',-20+sw,-6,20,6,3);B('#f08828',2-sw,-6,20,6,3);O(L.c,-4,-78,44,50);
 const hx=a.face*18,hy=-232+Math.sin(a.tp*13)*a.talk*3;P(()=>{g.moveTo(-10,-110);g.quadraticCurveTo(hx-22,-170,hx-12,hy+20);g.lineTo(hx+12,hy+20);g.quadraticCurveTo(hx+8,-170,18,-110);g.closePath()},L.c);
 O(L.c,hx,hy,24,22);g.fillStyle=K;g.beginPath();g.arc(hx+a.face*8,hy-4,4,0,7);g.fill();const op=a.talk>0?6+Math.abs(Math.sin(a.tp*13))*12:0;
 P(()=>{g.moveTo(hx+a.face*18,hy-4);g.lineTo(hx+a.face*54,hy+2-op*.3);g.lineTo(hx+a.face*18,hy+6);g.closePath()},'#f08828');if(op){P(()=>{g.moveTo(hx+a.face*18,hy+8);g.lineTo(hx+a.face*50,hy+8+op);g.lineTo(hx+a.face*18,hy+16);g.closePath()},'#f08828');g.fillStyle='#fff';for(let i=0;i<5;i++)g.fillRect(hx+a.face*(22+i*5),hy+5,3,4)}
 B('#3858c8',hx-20,hy-30,40,12,5);return hy-34},
snake(L,a){for(let i=0;i<5;i++){const y=-18-i*30,w=120-i*14;B('#283038',-w/2,y-26,w,30,8);for(let k=0;k<6;k++){g.fillStyle=(Math.floor(St.t*4+k+i)%3)?L.c:'#f04848';g.fillRect(-w/2+10+k*(w-20)/6,y-16,6,6)}}
 const hy=-196+Math.sin(St.t*2)*4+Math.sin(a.tp*13)*a.talk*2,hx=a.face*20;B('#283038',hx-38,hy-10,76,50,14);g.fillStyle='#f04848';g.fillRect(hx-22,hy+2,12,a.blink>0?3:10);g.fillRect(hx+10,hy+2,12,a.blink>0?3:10);mouth(hx,hy+28,30,a);return hy-16},
eye(L,a){const cy=-150+Math.sin(St.t*2)*6;const cols=['#e83838','#f09828','#f0d838','#48c848','#3888e8','#a848d8'];for(let i=0;i<6;i++)P(()=>{g.moveTo(0,cy-110+i*8);g.lineTo(-100+i*13,cy+70-i*5);g.lineTo(100-i*13,cy+70-i*5);g.closePath()},cols[i],i?2:4);
 O('#ffffff',0,cy+8,42,a.blink>0?4:26+a.talk*4*Math.sin(a.tp*13));if(!(a.blink>0))O(L.c,a.face*8,cy+8,15);g.fillStyle=K;g.beginPath();g.arc(a.face*8,cy+8,7,0,7);g.fill();return cy-116}
};
function drawActor(a){const L=LOOKS[a.id]||{};g.save();g.translate(Math.round(a.x+a.sx+(a.shk>0?(Math.random()-.5)*9*a.shk:0)),GY+(a.id==='beef'?4:0));g.globalAlpha=a.alpha;
 g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(0,2,L.kind==='shell'?130:L.kind==='neck'?96:44,9,0,0,7);g.fill();
 g.translate(0,-a.oy-(a.walk&&!BIG[L.kind]?Math.abs(Math.sin(a.wp*12))*4:0)-(a.gest&&a.gest.t>0&&a.gest.k==='robot'?Math.abs(Math.sin(St.t*8))*5:0));if(a.act&&a.act.kind==='spin'){g.translate(0,-70);g.rotate(a.act.t/a.act.dur*12.566);g.translate(0,70)}if(!BIG[L.kind])g.rotate(Math.sin(St.t*1.5+a.ph)*.014+(a.walk?Math.sin(a.wp*12)*.03:0)+(a.talk?Math.sin(a.tp*9)*.02:0));if(!a.walk)g.scale(1,1+.012*Math.sin(St.t*2.2+a.ph*3));if(a.sqT>0){const k=a.sqT/.35,w=Math.sin((1-k)*Math.PI*2)*k;g.scale(1+.07*w,1-.1*w)}if(a.expr==='laugh'&&!a.walk&&!BIG[L.kind]){g.translate(0,-Math.abs(Math.sin(St.t*17+a.ph))*5);g.rotate(Math.sin(St.t*9+a.ph)*.03)}if(a.expr==='cringe'&&!BIG[L.kind]){g.translate(-a.face*4,0);g.scale(.96,.96)}const top=L.kind?SPECIAL[L.kind](L,a):human(L,a);g.restore();a.top=GY+top-a.oy;
 if(a.emoIcon&&a.emoT>0){g.save();g.globalAlpha=Math.min(1,a.emoT*3);g.font='bold 40px sans-serif';g.textAlign='center';g.lineWidth=6;g.strokeStyle=K;g.strokeText(a.emoIcon,a.x,a.top-14);g.fillStyle='#fff';g.fillText(a.emoIcon,a.x,a.top-14);g.restore()}}

/* ---------- sets ---------- */
function dome(){g.save();g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;for(let i=0;i<7;i++){g.beginPath();g.ellipse(W/2,GY-60,560-i*4,420-i*46,0,Math.PI,0);g.stroke()}for(let i=0;i<=16;i++){g.beginPath();g.moveTo(W/2+(i-8)*70,GY-60);g.quadraticCurveTo(W/2+(i-8)*52,-120,W/2,-360);g.stroke()}g.restore()}
function sky2(x,y,w,h){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#88c0f0');gr.addColorStop(1,'#f0d8b8');g.fillStyle=gr;g.fillRect(x,y,w,h);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=2;for(let i=1;i<5;i++){g.beginPath();g.moveTo(x+w*i/5,y);g.lineTo(x+w*i/5,y+h);g.stroke()}for(let j=1;j<3;j++){g.beginPath();g.moveTo(x,y+h*j/3);g.lineTo(x+w,y+h*j/3);g.stroke()}}
function sky(c1,c2){const gr=g.createLinearGradient(0,0,0,GY);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,W,GY);dome()}
function floor(c,c2){R(c,0,GY-28,W,H-GY+28);R(c2||shade(c,.85),0,GY-28,W,6);R(K,0,GY-30,W,3)}
function sign(x,y,w,h,c,txt,tc,fs){B(c,x,y,w,h,6);g.fillStyle=tc||'#fff';g.font='bold '+(fs||22)+'px Impact, "Arial Narrow", sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x+w/2,y+h/2+1);g.textBaseline='alphabetic'}
const SETS={
living(){R('#e8b878',0,0,W,GY);for(let i=0;i<12;i++)R('#e0ac68',i*80+30,0,20,GY);floor('#a86848');B('#88c8f0',90,90,190,150,4);R('#fff',182,90,6,150);R('#fff',90,162,190,6);g.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<9;i++)g.fillRect(100+(i*37+St.t*20)%170,100+(i*53+St.t*30)%130,4,4);
 B('#d85848',330,GY-150,380,96,22);B('#c04838',310,GY-110,420,86,18);B('#e87868',350,GY-128,160,50,12);B('#e87868',530,GY-128,160,50,12);B('#f0e0b0',780,GY-250,70,70,30);R(K,812,GY-180,6,150);B('#584838',790,GY-36,50,10,3);
 B('#f4f0e0',600,60,110,80,3);B('#58a868',612,72,86,56,2);O('#f0d838',655,100,16)},
stand(){sky('#78c8f0','#d8f0c8');R('#68b848',0,GY-90,W,90);for(let i=0;i<14;i++)O('#58a838',i*74+20,GY-92,44,22);floor('#c8a868');for(const x of[150,810])R('#885830',x,GY-270,14,244);
 P(()=>{g.moveTo(110,GY-250);g.lineTo(850,GY-250);g.lineTo(880,GY-300);g.lineTo(80,GY-300);g.closePath()},'#e86a5a');for(let i=0;i<9;i++)P(()=>{g.moveTo(125+i*82,GY-250);g.arc(166+i*82,GY-250,41,Math.PI,0,true);g.closePath()},i%2?'#fff':'#e86a5a',3);
 sign(360,GY-246,240,46,'#f4e8c0',"JUNE'S",'#a83828',30);B('#a87848',170,GY-112,620,86,6);for(let i=0;i<8;i++){B('#c89858',184+i*76,GY-150,64,44,4);for(let k=0;k<3;k++)O(['#e83838','#f0a028','#58a838','#a848a8'][(i+k)%4],200+i*76+k*16,GY-152,11)}},
van(){sky('#f0a868','#f8e0a0');R('#78b858',0,GY-70,W,70);P(()=>g.ellipse(170,GY-52,200,34,0,0,7),'#58a8d8');floor('#98a060');
 B('#f4f4f4',470,GY-220,400,170,18);B('#20a0a8',470,GY-120,400,70,10);B('#88c8f0',770,GY-200,84,66,8);sign(500,GY-196,250,60,'#f4f4f4','DRAIN DADDIES','#20a0a8',34);g.fillStyle='#20a0a8';g.font='italic bold 18px sans-serif';g.textAlign='center';g.fillText('WE GO DEEP.',625,GY-126);
 O('#282830',560,GY-44,34);O('#888',560,GY-44,14);O('#282830',790,GY-44,34);O('#888',790,GY-44,14);g.fillStyle='rgba(230,240,220,.4)';for(let i=0;i<7;i++){g.beginPath();g.arc(480+i*40+Math.sin(St.t+i)*20,GY-250-i*14-(St.t*14+i*30)%60,26+i*5,0,7);g.fill()}},
gas(){R('#d8e0e8',0,0,W,GY);floor('#98a0a8','#788088');for(let i=0;i<10;i++)R(i%2?'#a8b0b8':'#98a0a8',i*96,GY-22,96,H);sign(300,26,360,60,'#e83838','GAS-N-GO','#f8e038',40);
 for(let r=0;r<3;r++){B('#687078',40,120+r*86,260,12,2);for(let i=0;i<9;i++)B(['#e85838','#f0c838','#58a8e8','#68c868','#c868c8'][(i+r)%5],48+i*28,84+r*86,22,36,3)}
 B('#3878c8',700,150,90,170,8);B('#58b8ff',712,164,66,60,4);R('#fff',728,240,34,8);sign(690,112,110,30,'#3878c8','BLUE','#fff',20);B('#586068',560,GY-140,360,116,6);B('#e8e8e8',580,GY-170,90,34,4);for(let i=0;i<4;i++)B('#c86848',590+i*20,GY-164+((St.t*20+i*5)%4),14,9,4)},
hall(){R('#c8b8a0',0,0,W,GY);for(const x of[110,300,660,850]){B('#f0e8d8',x-24,40,48,GY-70,8);B('#e0d8c8',x-34,30,68,20,4)}floor('#784848','#583030');B('#3858a8',380,60,200,130,4);g.fillStyle='#f0d040';g.font='bold 60px Impact, sans-serif';g.textAlign='center';g.fillText('MB',480,150);
 B('#885838',410,GY-150,140,124,6);O('#f0d040',480,GY-96,22);if(St.flags.dome2){g.fillStyle='rgba(200,230,255,.3)';P(()=>g.ellipse(480,GY-150,120,150,0,Math.PI,0),'rgba(200,230,255,.3)',3)}
 B('#484848',790,GY-190,30,164,4);g.save();g.translate(805,GY-190);g.rotate(-.5);B('#e83838',-6,-70,12,74,5);O('#e83838',0,-72,13);g.restore();sign(740,GY-244,130,30,'#f4f0e0','TEMPORARY','#383838',18)},
data(){R('#181828',0,0,W,GY);floor('#282838','#383858');for(let i=0;i<6;i++){const x=40+i*80+(i>2?400:0);B('#303048',x,90,60,GY-120,4);for(let k=0;k<14;k++){g.fillStyle=(Math.floor(St.t*3+k*i)%4)?'#48f0a0':'#f04868';g.fillRect(x+10,104+k*22,8,6);g.fillStyle='#58a8f0';g.fillRect(x+26,104+k*22,24,3)}}
 B('#484860',410,GY-120,140,94,8);O('#f03838',480,GY-126,40,22);O('#ff7070',480,GY-134,26,10);sign(400,GY-200,160,34,'#f8e038','DO NOT PRESS','#181818',20);O('#f4f4f4',480,130,60,60);O('#181828',480,130,44,44)},
pier(){sky('#586898','#f0a888');O('#f8e8b0',760,120,44);R('#3868a8',0,GY-120,W,120);g.fillStyle='rgba(255,255,255,.3)';for(let i=0;i<12;i++)g.fillRect((i*97+St.t*24)%W,GY-110+i*8,50,3);
 B('#f4f4f4',96,GY-330,44,220,4);B('#e83838',90,GY-260,56,30,2);B('#e83838',90,GY-190,56,30,2);B('#484848',84,GY-360,68,34,6);g.fillStyle='rgba(255,240,160,.25)';g.beginPath();g.moveTo(150,GY-344);g.lineTo(700,GY-420+Math.sin(St.t)*40);g.lineTo(700,GY-300+Math.sin(St.t)*40);g.fill();
 R('#a87848',0,GY-30,W,H);for(let i=0;i<13;i++){R(K,i*80,GY-30,3,H);B('#885830',i*80+60,GY-60,14,60,3)}R(K,0,GY-32,W,3)},
gutter(){R('#382830',0,0,W,GY);for(let i=0;i<20;i++)for(let j=0;j<8;j++)R((i+j)%2?'#403038':'#382830',i*50+(j%2)*25,j*54,48,52);floor('#583828','#402818');
 B('#281820',80,GY-170,560,144,6);B('#885838',70,GY-184,580,22,4);for(let i=0;i<5;i++){B('#c8a858',120+i*100,GY-244,16,60,4);B('#58a868',160+i*100,GY-234,14,50,4)}B('#181018',90,70,540,90,4);
 g.save();g.shadowColor='#f048a8';g.shadowBlur=18;g.fillStyle=Math.sin(St.t*9)>-.8?'#f868c0':'#783858';g.font='bold 56px Impact, sans-serif';g.textAlign='center';g.fillText('THE GUTTER',360,136);g.restore();
 B('#284828',720,GY-130,170,104,6);O('#f4f4f4',770,GY-150,10);O('#e83838',810,GY-150,10);O('#181818',850,GY-150,10)},
kitchen(){R('#f0e0b8',0,0,W,GY);for(let i=0;i<24;i++)for(let j=0;j<3;j++)B((i+j)%2?'#58b8a8':'#f4f4e8',i*40,GY-190+j*40,40,40,0);floor('#d8c8a8','#b8a888');for(let i=0;i<12;i++)R(i%2?'#c8b898':'#d8c8a8',i*80,GY-22,80,H);
 B('#e8a858',40,60,300,110,6);B('#d89848',52,72,130,86,3);B('#d89848',196,72,130,86,3);B('#e8a858',40,GY-150,560,124,6);B('#f4f4f4',30,GY-164,580,18,4);for(let i=0;i<4;i++){B('#d89848',56+i*136,GY-132,120,90,4);O('#886030',116+i*136,GY-118,5)}
 B('#c8d0d8',380,GY-200,90,36,6);R('#889098',420,GY-230,8,32);B('#f4f4f4',680,GY-330,190,304,10);R('#c8c8c8',680,GY-190,190,4);B('#889098',840,GY-300,10,60,4);B('#889098',840,GY-170,10,90,4);B('#f8e038',720,GY-300,60,44,2);
 B('#88c8f0',410,70,150,110,4);R('#fff',483,70,5,110);O('#58a838',700,GY-178,20);B('#c86838',684,GY-166,32,22,4)},
diner(){R('#f0d8c0',0,0,W,GY);R('#e83858',0,150,W,26);R('#f4f4f4',0,176,W,8);floor('#282830');for(let i=0;i<20;i++)for(let j=0;j<3;j++)R((i+j)%2?'#f4f4f4':'#282830',i*48,GY-22+j*38,48,38);
 g.save();g.shadowColor='#58e8f0';g.shadowBlur=16;g.fillStyle='#58e8f0';g.font='bold 54px Impact, sans-serif';g.textAlign='center';g.fillText("TONY'S",250,110);g.restore();sign(160,118,180,26,'#e83858','EAT HERE. OR DON\'T.','#fff',15);
 for(const x of[60,520]){B('#e83858',x,GY-170,60,144,10);B('#e83858',x+320,GY-170,60,144,10);B('#c8d0d8',x+90,GY-96,200,14,4);R('#889098',x+184,GY-82,12,56);B('#f4f4f4',x+150,GY-112,30,16,3);B('#e8c838',x+200,GY-124,14,28,3)}
 B('#88c8f0',470,40,420,96,4);for(let i=1;i<4;i++)R('#fff',470+i*105,40,4,96);O('#f8e8b0',820,74,22)},
laundry(){R('#c8e0e8',0,0,W,GY);floor('#e8e8e0','#c8c8c0');for(let i=0;i<12;i++)R(i%2?'#d8d8d0':'#e8e8e0',i*80,GY-22,80,H);sign(330,30,300,56,'#3888e8','SPIN CITY','#fff',38);
 for(let i=0;i<6;i++){const x=40+i*150;B('#f4f4f4',x,GY-250,130,224,8);B('#d8d8d8',x+8,GY-242,114,30,4);O('#c83838',x+24,GY-227,6);O('#38a838',x+44,GY-227,6);O('#889098',x+65,GY-130,48);O('#58a8e8',x+65,GY-130,38);
  g.save();g.translate(x+65,GY-130);g.rotate(St.t*(i%2?5:-4));g.fillStyle=['#e83858','#f8e038','#f4f4f4','#a848d8'][i%4];g.fillRect(-22,-8,26,14);g.fillStyle='#fff';g.fillRect(2,4,18,10);g.restore()}
 B('#885838',700,GY-70,220,14,4);R('#684828',716,GY-56,10,30);R('#684828',894,GY-56,10,30)},
basement(){R('#383038',0,0,W,GY);for(let i=0;i<16;i++)for(let j=0;j<7;j++){g.fillStyle=(i+j)%2?'#403840':'#383038';g.fillRect(i*64+(j%2)*32,j*62,62,60)}floor('#584858','#403040');
 R('#281820',0,0,W,26);for(let i=0;i<5;i++)R('#687078',100+i*190,26,10,30);B('#f8e8a0',474,52,22,30,10);g.fillStyle='rgba(255,240,160,.12)';g.beginPath();g.moveTo(484,80);g.lineTo(260,GY);g.lineTo(710,GY);g.fill();
 B('#685040',120,GY-120,330,16,4);R('#483828',136,GY-104,14,78);R('#483828',420,GY-104,14,78);for(let i=0;i<3;i++){B('#181820',140+i*104,GY-212,92,70,4);B(['#38d898','#58a8f0','#f05888'][i],146+i*104,GY-206,80,58,2);g.fillStyle='rgba(0,0,0,.35)';for(let k=0;k<5;k++)g.fillRect(152+i*104,GY-198+k*10,30+((k*17+i*11)%40),4)}
 B('#a83858',640,GY-150,230,124,20);B('#c84868',660,GY-120,190,60,12);B('#f4f4f4',700,GY-260,100,80,2);g.fillStyle='#181820';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText('SHIP IT',750,GY-214)},
lantern(){const gr=g.createLinearGradient(0,0,0,GY);gr.addColorStop(0,'#181838');gr.addColorStop(1,'#584878');g.fillStyle=gr;g.fillRect(0,0,W,GY);g.fillStyle='#fff';for(let i=0;i<40;i++)g.fillRect((i*197)%W,(i*83)%260,2,2);dome();
 P(()=>{g.moveTo(0,GY);g.quadraticCurveTo(480,GY-170,W,GY);g.closePath()},'#385838');floor('#486848','#385838');for(let i=0;i<9;i++)B(['#f8e038','#f09828','#e85848'][i%3],60+i*104,GY-56-(i%3)*10,5,5,2);
 R('#685848',470,GY-330,20,300);B('#685848',430,GY-40,100,16,4);P(()=>{g.moveTo(420,GY-330);g.lineTo(540,GY-330);g.lineTo(520,GY-440);g.lineTo(440,GY-440);g.closePath()},'#f8e8a0');B('#685848',430,GY-456,100,18,4);B('#685848',410,GY-336,140,14,4);
 g.strokeStyle=K;g.lineWidth=4;g.beginPath();g.moveTo(470,GY-436);g.lineTo(492,GY-400);g.lineTo(476,GY-378);g.lineTo(500,GY-336);g.stroke();g.fillStyle='rgba(255,240,160,'+(.1+.06*Math.sin(St.t*7))+')';g.beginPath();g.arc(480,GY-386,150,0,7);g.fill();
 B('#885838',700,GY-76,170,14,4);R('#684828',712,GY-62,10,36);R('#684828',848,GY-62,10,36);B('#885838',700,GY-120,170,12,4)},
hoa(){R('#d8d0b8',0,0,W,GY);R('#b8a888',0,GY-150,W,124);R('#988868',0,GY-152,W,6);floor('#887868','#685848');sign(250,36,460,56,'#f4f0e0','LAKEVIEW ESTATES H.O.A.','#383838',30);sign(330,100,300,26,'#c83838','NO AUDIBLE JOY AFTER 9 P.M.','#fff',15);
 B('#685040',280,GY-110,400,18,4);R('#483828',300,GY-92,14,66);R('#483828',646,GY-92,14,66);B('#f4f4f4',330,GY-128,60,18,2);B('#f4f4f4',560,GY-128,60,18,2);O('#c8a858',480,GY-124,12,7);
 for(let i=0;i<6;i++){const x=40+i*40+(i>2?700:0);B('#a8a8b0',x,GY-96,30,34,4);R('#787880',x+4,GY-62,4,36);R('#787880',x+22,GY-62,4,36)}B('#885838',60,120,120,150,3);B('#f4f0e0',70,130,100,130,1);g.fillStyle='#383838';for(let k=0;k<9;k++)g.fillRect(78,142+k*13,84-(k*13)%30,4);
 B('#3858a8',800,110,90,60,2);O('#f0d040',845,140,16)},
house(){R('#b8a878',0,0,W,GY);for(let i=0;i<16;i++){R('#a89868',i*64+20,0,8,GY);O('#988850',i*64+24,90+(i*53)%250,7,10)}floor('#786848','#584828');
 g.fillStyle='rgba(70,80,30,.5)';for(const[x,y,rx,ry]of[[140,120,70,40],[620,80,110,50],[860,260,60,90],[380,300,50,30]]){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
 g.fillStyle='rgba(90,50,20,.55)';g.beginPath();g.moveTo(560,0);g.lineTo(600,0);g.lineTo(612,150);g.quadraticCurveTo(590,190,574,150);g.fill();
 B('#e8e8e0',700,GY-170,110,144,10);B('#d8d8d0',690,GY-190,130,30,8);O('#c8c8b8',755,GY-150,40,14);O('#687028',755,GY-150,30,9);B('#e8e8e0',60,GY-150,250,124,30);O('#788038',185,GY-140,112,20);g.fillStyle='rgba(120,130,50,.6)';for(let i=0;i<5;i++){g.beginPath();g.arc(120+i*34,GY-150-((St.t*14+i*17)%34),5+i%3,0,7);g.fill()}
 for(const[x,y]of[[380,GY-60],[430,GY-52],[470,GY-70],[900,GY-58]]){P(()=>{g.moveTo(x-28,y+34);g.quadraticCurveTo(x-36,y-10,x-8,y-22);g.lineTo(x+10,y-22);g.quadraticCurveTo(x+36,y-10,x+28,y+34);g.closePath()},'#282830');R('#484858',x-6,y-30,14,10)}
 B('#885838',350,90,120,90,3);B('#c8c0a0',360,100,100,70,1);g.fillStyle='#584828';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText('LIVE',410,128);g.fillText('LAUGH',410,146);g.fillText('LEAK',410,164);
 g.fillStyle='#181818';for(let i=0;i<9;i++){const a=St.t*(2+i%3)+i*2.1;g.fillRect(480+Math.cos(a)*(120+i*30)+Math.sin(a*3)*20,200+Math.sin(a*1.3)*110,4,3)}},
church(){R('#d8c8b0',0,0,W,GY);for(const x of[150,810]){B('#e8dcc8',x-22,30,44,GY-56,6)}floor('#6a3838','#4a2424');R('#883040',400,GY-28,160,H);
 P(()=>{g.moveTo(380,250);g.lineTo(380,120);g.arc(480,120,100,Math.PI,0);g.lineTo(580,250);g.closePath()},'#3858a8');const cs=['#e83858','#f8c838','#48b868','#58a8f0','#a858d8'];for(let i=0;i<5;i++)P(()=>{g.moveTo(480,120);g.arc(480,120,96,Math.PI+i*Math.PI/5,Math.PI+(i+1)*Math.PI/5);g.closePath()},cs[i],2.4);P(()=>g.arc(480,196,34,Math.PI,0),'#f4f0e0');R('#f4f0e0',446,196,68,40);
 B('#885838',420,GY-150,120,124,6);B('#a87848',410,GY-164,140,18,4);sign(404,GY-112,152,30,'#f4f0e0',"ST. DOME'S",'#683828',20);for(let r=0;r<2;r++)for(const x of[40,640]){B('#885838',x+r*20,GY-70+r*-34,270,16,4);B('#684828',x+r*20,GY-96+r*-34,270,30,4)}
 for(const x of[250,710]){R('#c8b868',x,GY-220,6,150);O('#f8e8a0',x+3,GY-228,7,11)}},
cemetery(){const gr=g.createLinearGradient(0,0,0,GY);gr.addColorStop(0,'#28304a');gr.addColorStop(1,'#687088');g.fillStyle=gr;g.fillRect(0,0,W,GY);O('#e8e8d0',760,110,40);dome();P(()=>{g.moveTo(0,GY);g.quadraticCurveTo(480,GY-90,W,GY);g.closePath()},'#3a5040');floor('#405848','#304838');
 for(const[x,y,h,t]of[[120,GY-40,90,'R.I.P.'],[300,GY-70,110,'DIGNITY'],[470,GY-80,96,'AGAIN'],[640,GY-66,120,'KEVIN'],[820,GY-36,86,'2019']]){P(()=>{g.moveTo(x-34,y);g.lineTo(x-34,y-h+30);g.arc(x,y-h+30,34,Math.PI,0);g.lineTo(x+34,y);g.closePath()},'#98a0a8');g.fillStyle='#485058';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText(t,x,y-h+44)}
 g.strokeStyle='#201820';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(920,GY-30);g.lineTo(914,GY-200);g.moveTo(914,GY-150);g.lineTo(870,GY-210);g.moveTo(914,GY-180);g.lineTo(950,GY-240);g.moveTo(878,GY-196);g.lineTo(850,GY-190);g.stroke();g.lineCap='butt';
 for(let i=0;i<25;i++)R('#201820',i*40,GY-56,5,34);R('#201820',0,GY-46,W,4)},
lot(){const gr=g.createLinearGradient(0,0,0,GY);gr.addColorStop(0,'#141830');gr.addColorStop(1,'#483858');g.fillStyle=gr;g.fillRect(0,0,W,GY);dome();B('#585060',0,GY-250,W,224,0);R('#383040',0,GY-262,W,14);
 const sh=[['VAPE','#58e8a0'],['TAX','#f8d848'],['PAWN','#f05888'],['NAILS','#58c8f8'],['???','#c878f8']];sh.forEach((q,i)=>{const x=24+i*188;B('#201828',x,GY-190,164,164,2);B('#88a8c8',x+12,GY-150,90,110,2);B('#403848',x+112,GY-150,40,124,2);g.save();g.shadowColor=q[1];g.shadowBlur=14;g.fillStyle=(i===4&&Math.sin(St.t*11)>.2)?'#403048':q[1];g.font='bold 30px Impact, sans-serif';g.textAlign='center';g.fillText(q[0],x+82,GY-204);g.restore()});
 floor('#383840','#282830');g.fillStyle='#e8d868';for(let i=0;i<8;i++)g.fillRect(60+i*124,GY-16,6,H);R('#788090',470,GY-330,8,304);B('#f8e8a0',440,GY-342,68,14,5);g.fillStyle='rgba(255,240,160,.14)';g.beginPath();g.moveTo(450,GY-330);g.lineTo(320,GY);g.lineTo(640,GY);g.lineTo(500,GY-330);g.fill();
 B('#a8b0b8',860,GY-76,70,40,3);O('#282830',876,GY-30,8);O('#282830',916,GY-30,8)},
dispensary(){R('#1c2a24',0,0,W,GY);for(let i=0;i<12;i++)R('#22342c',i*80,0,40,GY);floor('#483828','#302418');g.save();g.shadowColor='#58f098';g.shadowBlur=20;g.fillStyle='#58f098';g.font='bold 58px Impact, sans-serif';g.textAlign='center';g.fillText('HIGH TIDE',480,96);g.restore();sign(390,108,180,24,'#f8d848','MEDICINAL. SURE.','#283020',15);
 for(let r=0;r<2;r++){B('#584838',60,150+r*86,360,12,2);B('#584838',540,150+r*86,360,12,2);for(let i=0;i<7;i++){for(const x0 of[70,550]){const x=x0+i*50;B('#d8e8e0',x,106+r*86,34,44,6);B(['#58a848','#78b838','#488838','#98c848'][(i+r)%4],x+4,124+r*86,26,22,4);B('#383830',x+2,100+r*86,30,10,3)}}}
 B('#684830',200,GY-130,560,104,6);B('#c8a868',190,GY-144,580,18,4);B('#383838',430,GY-190,100,48,4);B('#58f098',438,GY-184,84,30,2);O('#f8d848',700,GY-158,14);for(let i=0;i<5;i++){g.fillStyle='rgba(220,240,220,.18)';g.beginPath();g.arc(300+i*90+Math.sin(St.t+i)*16,GY-210-((St.t*12+i*40)%90),20+i*4,0,7);g.fill()}},
cellar(){R('#1a1420',0,0,W,GY);for(let i=0;i<14;i++)for(let j=0;j<6;j++)B((i*3+j)%5?'#2a2230':'#342a3a',(j%2?-36:0)+i*74,j*58,70,54,5);
 for(const x of[150,480,810]){P(()=>{g.moveTo(x-90,GY-28);g.lineTo(x-90,150);g.quadraticCurveTo(x,40,x+90,150);g.lineTo(x+90,GY-28);g.closePath()},'#120e18')}
 for(const x of[70,400,730]){for(let r=0;r<3;r++){R('#4a3424',x,170+r*70,170,8);for(let k=0;k<5;k++){const jx=x+12+k*32,jy=140+r*70;B('rgba(150,220,230,.35)',jx,jy,22,30,6);O(['#8ef0e0','#f0e08e','#f0a8d8','#a8c8f8','#c8f0a0'][(k+r)%5],jx+11,jy+18+Math.sin(St.t*2+k+r)*2,5);R('#6a4a34',jx+4,jy-4,14,6)}}}
 floor('#2a2028','#1c1620');for(const q of[[120,150,60],[330,110,44],[600,170,70],[850,120,50]]){P(()=>{g.moveTo(q[0]-q[1],GY-24);g.quadraticCurveTo(q[0],GY-24-q[2]*2.1,q[0]+q[1],GY-24);g.closePath()},'#e8b830');for(let k=0;k<9;k++)O('#ffe070',q[0]-q[1]*.7+((k*53)%(q[1]*1.4)),GY-30-((k*29)%q[2]),9,4)}
 const gl=g.createRadialGradient(480,GY-60,20,480,GY-60,520);gl.addColorStop(0,'rgba(255,200,80,.22)');gl.addColorStop(1,'rgba(255,200,80,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);
 B('#f3ead6',440,70,80,110,3);g.fillStyle='#5a4030';for(let i=0;i<7;i++)g.fillRect(450,84+i*12,60-(i%3)*12,3);O('#c83030',480,172,9)},
office(){R('#6a5aa8',0,0,W,GY);R('#5a4a98',0,GY-150,W,122);R('#3a2c68',0,GY-154,W,6);B('#201838',90,50,230,150,6);sky2(98,58,214,134);B('#c8a040',400,36,160,190,6);B('#3a3058',410,46,140,170,2);O('#f4d0b8',480,116,38,42);B('#c8c8d0',444,74,72,26,12);B('#b8a8e8',430,160,100,56,14);R('#f0d040',470,160,14,56);
 g.fillStyle='#1a1228';g.fillRect(466,108,8,8);g.fillRect(488,108,8,8);g.fillStyle='#c8a040';g.font='bold 15px Impact, sans-serif';g.textAlign='center';g.fillText('SAFE.',480,244);
 floor('#4a3c78','#3a2e60');for(let i=0;i<5;i++){const x=610+i*68,h=70+i*26;B('#7a5a3a',x,GY-28-h,52,h,5);B('#5a4028',x-5,GY-28-h-10,62,14,4);R('#181820',x+24,GY-28-h-30,4,22);O('#282830',x+26,GY-28-h-34,6,7)}
 B('#c83030',40,GY-190,12,162,3);P(()=>{g.moveTo(52,GY-188);g.lineTo(132,GY-170);g.lineTo(52,GY-140);g.closePath()},'#f0d040')},
dogpark(){sky('#78c0f0','#d8f0c8');R('#68b048',0,GY-70,W,70);for(let i=0;i<26;i++){R('#e8dcc0',i*38+6,GY-150,10,96);P(()=>{g.moveTo(i*38+6,GY-150);g.lineTo(i*38+11,GY-164);g.lineTo(i*38+16,GY-150);g.closePath()},'#e8dcc0')}R('#d8ccb0',0,GY-124,W,8);R('#d8ccb0',0,GY-84,W,8);
 R('#6a4a30',760,GY-250,26,222);O('#3c8838',773,GY-270,96,70);O('#48a040',720,GY-240,56,44);O('#48a040',830,GY-236,60,46);
 floor('#58a040','#488c34');B('#d83828',150,GY-100,34,72,8);B('#b82818',142,GY-76,50,12,5);O('#b82818',167,GY-104,14,10);for(const b of[[330,GY-8],[520,GY+30],[610,GY-2]])O('#d8f040',b[0],b[1],8);
 B('#7a5a3a',420,GY-74,150,12,4);B('#7a5a3a',420,GY-110,150,10,4);R('#4a3424',432,GY-62,10,34);R('#4a3424',548,GY-62,10,34);B('#f3ead6',40,60,170,60,6);g.fillStyle='#2a6a28';g.font='bold 26px Impact, sans-serif';g.textAlign='center';g.fillText('DOG PARK',125,92);g.font='bold 12px monospace';g.fillText('no Mayors',125,110)},
wall(){sky('#283058','#c06858');g.fillStyle='#b83a2a';g.globalAlpha=.5;g.fillRect(650,170,150,90);g.globalAlpha=1;g.fillStyle='rgba(255,230,200,.7)';g.font='bold 54px Impact, sans-serif';g.textAlign='center';g.fillText('W',725,236);
 g.strokeStyle='rgba(200,240,255,.55)';g.lineWidth=4;for(let i=0;i<11;i++){g.beginPath();g.moveTo(520+i*46,0);g.quadraticCurveTo(470+i*40,GY*.5,440+i*56,GY);g.stroke()}for(let j=0;j<6;j++){g.beginPath();g.moveTo(430,60+j*70);g.lineTo(W,40+j*72);g.stroke()}g.fillStyle='rgba(160,220,255,.12)';g.fillRect(430,0,W-430,GY);
 floor('#5a5060','#484050');B('#e8dcc0',90,GY-200,150,172,6);B('#58a8c8',104,GY-184,122,60,3);B('#c83030',80,GY-214,170,20,5);g.fillStyle='#fff';g.font='bold 14px Impact, sans-serif';g.fillText('CHECKPOINT',165,GY-199);
 R('#383040',250,GY-110,12,82);for(let i=0;i<7;i++)R(i%2?'#f4f4f4':'#c83030',262+i*28,GY-104,28,12);B('#f0d040',300,GY-170,150,44,4);g.fillStyle='#221606';g.font='bold 13px Impact, sans-serif';g.fillText('TEMPORARY',375,GY-152);g.fillText('SINCE DAY 1',375,GY-136)},
gym(){R('#d8c8a0',0,0,W,GY);R('#c8b890',0,0,W,40);for(let i=0;i<9;i++)R('#b09868',0,GY-250+i*18,300,12);B('#c83030',340,40,280,56,6);g.fillStyle='#fff3c4';g.font='bold 32px Impact, sans-serif';g.textAlign='center';g.fillText('VOTE (AGAIN)',480,80);
 R('#e8e8f0',700,90,120,84);g.strokeStyle='#c83030';g.lineWidth=5;g.strokeRect(736,118,48,36);g.beginPath();g.ellipse(760,180,26,7,0,0,7);g.stroke();
 floor('#c89850','#a87838');g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=4;g.beginPath();g.ellipse(480,GY+60,200,46,0,0,7);g.stroke();
 for(let i=0;i<4;i++){const x=330+i*120;B('#e8e8f0',x,GY-190,96,162,4);B(['#3858a8','#c83030','#3858a8','#c83030'][i],x+8,GY-176,80,96,2);R('#888',x+4,GY-180,88,5);B('#f3ead6',x+30,GY-66,36,24,2)}
 B('#7a5a3a',60,GY-90,200,14,4);R('#4a3424',72,GY-76,10,48);R('#4a3424',238,GY-76,10,48);B('#383040',120,GY-128,80,40,4);g.fillStyle='#f0d040';g.font='bold 12px monospace';g.fillText('BALLOTS',160,GY-104)},
court(){R('#5a3c28',0,0,W,GY);for(let i=0;i<13;i++)B(i%2?'#6a4830':'#62422c',i*76,20,70,GY-70,3);B('#f3ead6',330,30,300,50,4);g.fillStyle='#3a2414';g.font='bold 26px Impact, sans-serif';g.textAlign='center';g.fillText('H.O.A. TRIBUNAL',480,64);
 R('#c8a040',476,96,8,70);R('#c8a040',420,104,120,6);for(const sx of[-1,1]){g.strokeStyle='#c8a040';g.lineWidth=3;g.beginPath();g.moveTo(480+sx*56,110);g.lineTo(480+sx*72,150);g.moveTo(480+sx*56,110);g.lineTo(480+sx*40,150);g.stroke();P(()=>{g.moveTo(480+sx*80,150);g.quadraticCurveTo(480+sx*56,176,480+sx*32,150);g.closePath()},'#c8a040')}
 floor('#4a3020','#3a2416');B('#3a2414',300,GY-190,360,162,6);B('#4a3020',290,GY-204,380,22,5);B('#7a5a3a',620,GY-226,60,16,4);R('#5a4028',646,GY-250,8,26);
 B('#3a2414',40,GY-110,170,82,6);B('#3a2414',760,GY-110,170,82,6);g.fillStyle='#f0d040';g.font='bold 13px Impact, sans-serif';g.fillText('THE PEOPLE',125,GY-70);g.fillText('THE MAYOR',845,GY-70);g.font='bold 11px monospace';g.fillText('(absent)',845,GY-54)},
yukon(){sky('#88c0f0','#e8f0d8');R('#58a040',0,GY-150,W,60);R('#484850',0,GY-96,W,96);for(let i=0;i<9;i++)R('#f0d040',((i*130-St.t*520)%(W+130)+W+130)%(W+130)-65,GY-52,70,8);for(let i=0;i<6;i++){const x=((i*210-St.t*260)%(W+260)+W+260)%(W+260)-130;R('#6a4a30',x,GY-230,10,84);O('#3c8838',x+5,GY-244,34,30)}
 floor('#3a3a42','#2c2c34');B('#f4f4f4',90,GY-250,780,200,36);B('#e0e0e4',90,GY-120,780,70,18);B('#1c2430',170,GY-232,250,96,14);B('#1c2430',450,GY-232,230,96,14);B('#1c2430',710,GY-222,120,86,14);R('#c8c8d0',436,GY-236,10,186);R('#c8c8d0',694,GY-236,10,186);
 for(const x of[230,720]){O('#181818',x,GY-44,58);O('#b8b8c0',x,GY-44,26);g.save();g.translate(x,GY-44);g.rotate(St.t*14);R('#787880',-24,-3,48,6);R('#787880',-3,-24,6,48);g.restore()}B('#f8e070',858,GY-170,18,30,6);B('#c83030',84,GY-170,14,30,5);B('#c8c8d0',840,GY-110,44,14,5);g.fillStyle='#888';g.font='bold 15px Impact, sans-serif';g.textAlign='center';g.fillText('YUKON',560,GY-78)},
wheel(){R('#1a1030',0,0,W,GY);for(let i=0;i<24;i++){const x=20+i*40;O(['#f0d040','#ff5a7a','#58d8b0'][(i+Math.floor(St.t*3))%3],x,26,7)}B('#30204a',0,GY-150,W,122,0);R('#f0d040',0,GY-154,W,5);
 g.save();g.translate(480,200);St.wheelA=(St.wheelA||0)+(St.fx.wheel>0?St.fx.wheel*.35:.003);g.rotate(St.wheelA);const cs=['#c83030','#f0d040','#3858a8','#58a838','#b048b8','#f08830','#28a0a8','#e8e8f0'];for(let i=0;i<8;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,150,i*.7854,(i+1)*.7854);g.closePath();g.fillStyle=cs[i];g.fill();g.strokeStyle='#18101c';g.lineWidth=3;g.stroke()}g.fillStyle='#18101c';g.font='bold 15px Impact, sans-serif';g.textAlign='center';for(let i=0;i<8;i++){g.save();g.rotate(i*.7854+.39);g.fillText(['RUIN','NOTHING','MORT','LOSS','MORT','DOOM','MORT','SOON'][i],96,5);g.restore()}g.restore();O('#f0d040',480,200,16);P(()=>{g.moveTo(480,38);g.lineTo(466,66);g.lineTo(494,66);g.closePath()},'#ff5a7a',3);
 B('#30101c',60,64,210,54,10);g.fillStyle='#ffcf5a';g.font='bold 22px Impact, sans-serif';g.textAlign='center';g.fillText('WHEEL OF',165,88);g.fillText('FORTUNE*',165,110);g.font='bold 10px monospace';g.fillStyle='#a99cc0';g.fillText('*his',165,132);floor('#3a2a58','#2a1e44');for(const x of[150,810]){B('#7a5a3a',x-40,GY-100,80,72,6);B('#f0d040',x-34,GY-92,68,14,3)}},
roof(){sky('#1c2048','#583868');for(let i=0;i<40;i++){g.fillStyle='rgba(255,255,255,'+(.3+.5*Math.abs(Math.sin(St.t+i)))+')';g.fillRect((i*97)%W,(i*53)%220,2,2)}for(let i=0;i<9;i++){const h=60+((i*71)%110);R('#181428',i*112-10,GY-60-h,96,h+60);for(let k=0;k<3;k++)for(let j=0;j<Math.floor(h/26);j++)if((i+j+k)%3)R('#f0d070',i*112+4+k*26,GY-50-h+j*26,12,14)}
 floor('#484050','#383040');B('#585060',80,GY-130,120,102,4);R('#383040',96,GY-150,10,26);R('#383040',160,GY-170,10,46);B('#6a6078',700,GY-90,170,62,6);for(let i=0;i<4;i++)R('#383040',712+i*40,GY-84,6,50);B('#7a5a3a',400,GY-64,120,10,3);R('#4a3424',408,GY-54,8,26);R('#4a3424',504,GY-54,8,26);g.strokeStyle='#383040';g.lineWidth=5;g.beginPath();g.moveTo(0,GY-60);g.lineTo(W,GY-60);g.stroke()},
creek(){sky('#88b8d8','#d8e8c0');R('#4a8038',0,GY-110,W,82);for(let i=0;i<7;i++){const x=40+i*140;R('#5a4028',x,GY-240,12,140);O('#2c6830',x+6,GY-250,44,40)}P(()=>{g.moveTo(0,GY-60);g.quadraticCurveTo(240,GY-90,480,GY-56);g.quadraticCurveTo(720,GY-24,W,GY-64);g.lineTo(W,GY-28);g.lineTo(0,GY-28);g.closePath()},'#6a88a0');g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<10;i++)g.fillRect((i*113+St.t*40)%W,GY-58+((i*17)%22),40,3);
 g.save();g.translate(700,GY-74);g.rotate(.22);B('#c8b890',-90,-70,180,90,4);P(()=>{g.moveTo(-100,-70);g.lineTo(0,-120);g.lineTo(100,-70);g.closePath()},'#7a3a2a');B('#3a2c20',-20,-30,36,50,2);B('#88b8d8',40,-50,30,26,2);g.restore();B('#a04030',150,GY-66,70,36,10);O('#181818',166,GY-30,10);O('#181818',204,GY-30,10);floor('#6a5a3a','#5a4a2c');for(let i=0;i<8;i++)O('#8a8a88',70+i*118,GY+20+((i*29)%34),16,9)},
mall(){R('#e8dcc8',0,0,W,GY);R('#d0c0a8',0,0,W,40);for(let i=0;i<6;i++)R('#f8f0e0',40+i*160,8,110,22);
 const shops=[['PRETZEL PIT','#e89838'],['CLOSED (FOREVER)','#7a7a80'],['PHONE CASES 4 U','#3878c8']];shops.forEach((s,i)=>{const x=40+i*300;B('#c8b8a0',x,90,250,250,4);B(s[1],x+10,100,230,40,4);g.fillStyle='#fff';g.font='bold 18px Impact, sans-serif';g.textAlign='center';g.fillText(s[0],x+125,127);B(i===1?'#5a5048':'#bfe0f0',x+20,150,210,180,3);if(i===1){for(let k=0;k<4;k++)R('#8a6a48',x+20,170+k*40,210,12)}});
 g.save();g.strokeStyle='#8a8a90';g.lineWidth=10;g.beginPath();g.moveTo(640,GY-30);g.lineTo(880,140);g.stroke();g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.moveTo(650+i*26,GY-38-i*30);g.lineTo(668+i*26,GY-38-i*30);g.stroke()}g.restore();
 floor('#d8d0c0','#c8c0b0');for(let i=0;i<12;i++)R('rgba(0,0,0,.06)',i*80,GY-28,2,H-GY+28);O('#9ab8c8',420,GY-40,110,24);O('#bfe0f0',420,GY-44,96,18);for(let i=0;i<5;i++){const a=St.t*2+i;g.fillStyle='rgba(255,255,255,.7)';g.fillRect(420+Math.cos(a)*70,GY-46+Math.sin(a)*10,3,3)}R('#9a9aa0',414,GY-110,12,66);O('#bfe0f0',420,GY-114,26,10);O('#f0d040',400,GY-42,4,2);O('#f0d040',446,GY-40,4,2)},
casino(){R('#3a0c18',0,0,W,GY);for(let i=0;i<30;i++)O((i+Math.floor(St.t*4))%2?'#f0d040':'#ff5a7a',20+i*32,20,5);B('#1a0610',250,40,460,70,8);g.fillStyle='#f0d040';g.font='bold 30px Impact, sans-serif';g.textAlign='center';g.fillText('THE LUCKY DOME',480,86);g.font='bold 11px monospace';g.fillStyle='#e8a0b0';g.fillText('the house always wins. the house is mort.',480,104);
 for(let i=0;i<6;i++){const x=30+i*80;B('#c8a030',x,GY-210,64,150,8);B('#1a1a24',x+8,GY-196,48,40,4);for(let k=0;k<3;k++)g.fillText(['7','$','J'][(k+i+Math.floor(St.t*6))%3],x+18+k*14,GY-170);O((i+Math.floor(St.t*3))%2?'#ff5a7a':'#58d8b0',x+32,GY-216,6);R('#888',x+58,GY-180,4,40);O('#c83030',x+60,GY-182,6)}
 floor('#4a1424','#3a0e1c');O('#1c6a3a',730,GY-40,190,40);O('#2a8a4a',730,GY-46,174,32);O('#5a3a1c',730,GY-46,60,14);g.save();g.translate(730,GY-46);g.rotate(St.t*2);for(let i=0;i<8;i++){g.fillStyle=i%2?'#c83030':'#181818';g.beginPath();g.moveTo(0,0);g.ellipse(0,0,54,12,0,i*.785,(i+1)*.785);g.closePath();g.fill()}g.restore();for(let i=0;i<4;i++)O('#f0e8d8',650+i*40,GY-64,8,4)},
lanes(){R('#1c1430',0,0,W,GY);for(let i=0;i<4;i++){const x=120+i*200;P(()=>{g.moveTo(x-60,GY-28);g.lineTo(x-18,150);g.lineTo(x+18,150);g.lineTo(x+60,GY-28);g.closePath()},'#d8a868');R('#2a2038',x-66,150,8,GY-178);for(let k=0;k<10;k++){const r=k<4?3:k<7?2:k<9?1:0,c=k<4?k:k<7?k-4:k<9?k-7:0;O('#f8f0e8',x-12+c*8+(3-r)*4,132+r*-6+20,3,6)}}
 B('#ff5aa8',300,24,360,56,10);g.fillStyle='#fff';g.font='bold 30px Impact, sans-serif';g.textAlign='center';g.fillText('GUTTER LANES',480,62);B('#101018',740,96,190,70,6);g.fillStyle='#58d8b0';g.font='bold 14px monospace';g.textAlign='left';g.fillText('BRICK   0 0 0',752,120);g.fillText('GARY  300',752,140);g.fillText('MORT   ???',752,158);
 floor('#3a2a48','#2a1e38');B('#5a5068',40,GY-80,140,40,10);O('#3858a8',80,GY-84,14);O('#c83030',120,GY-84,14);O('#181818',156,GY-84,14)},
yard(){sky('#78b8e8','#e8f0c8');R('#68a848',0,GY-90,W,62);B('#d8c8a0',40,GY-260,300,190,4);P(()=>{g.moveTo(24,GY-260);g.lineTo(190,GY-340);g.lineTo(356,GY-260);g.closePath()},'#8a4a3a');B('#5a4028',160,GY-170,60,100,3);B('#88b8d8',70,GY-220,60,50,3);B('#88b8d8',250,GY-220,60,50,3);
 B('#20a0a8',560,GY-160,260,90,14);B('#1c8890',560,GY-106,260,36,10);B('#bfe8f0',584,GY-148,80,40,6);O('#181818',610,GY-62,26);O('#181818',770,GY-62,26);g.fillStyle='#fff';g.font='bold 15px Impact, sans-serif';g.textAlign='center';g.fillText('DRAIN DADDIES',730,GY-116);g.font='bold 10px monospace';g.fillText('we go deep',730,GY-100);
 floor('#58a040','#488c34');B('#f0d040',380,GY-150,150,50,6);g.fillStyle='#221606';g.font='bold 20px Impact, sans-serif';g.fillText('BRICKLAND',455,GY-118);R('#5a4028',450,GY-100,10,72);g.save();g.translate(420,GY-12);g.rotate(-.2);B('#c83030',-40,-22,70,26,6);O('#181818',-34,8,12);R('#5a4028',26,-16,50,6);g.restore();for(let i=0;i<5;i++)R('#e8dcc0',880+i*18,GY-120,8,92)},
garden(){const gr=g.createLinearGradient(0,0,0,GY);gr.addColorStop(0,'#3a2858');gr.addColorStop(.6,'#c0607a');gr.addColorStop(1,'#f0a868');g.fillStyle=gr;g.fillRect(0,0,W,GY);dome();O('#ffd890',760,GY-40,60);R('#8a6a20',0,GY-90,W,90);for(let i=0;i<8;i++){R('#3a2a1c',i*130-10,GY-150,14,90);R('#3a2a1c',i*130-10,GY-150,130,8)}
 R('#7a5c1c',40,GY-72,880,40);for(let i=0;i<14;i++){const x=70+i*62,k=i%4,sw=Math.sin(St.t*1.3+i)*3;R('#c8a030',x-2,GY-112+(k===2?20:0),4,44-(k===2?20:0));if(k===0)O('#f0c838',x+sw,GY-118,11);else if(k===1){P(()=>{g.moveTo(x-9+sw,GY-134);g.lineTo(x+9+sw,GY-134);g.lineTo(x-9+sw,GY-108);g.lineTo(x+9+sw,GY-108);g.closePath()},'#f0e0a8',2)}else if(k===2)O('#d8b848',x,GY-84,15,11);else{O('#fff3c4',x+sw,GY-122,12);g.strokeStyle='#302838';g.lineWidth=2;g.beginPath();g.moveTo(x+sw,GY-122);g.lineTo(x+sw,GY-130);g.moveTo(x+sw,GY-122);g.lineTo(x+5+sw,GY-120);g.stroke()}}
 O('#e88830',820,GY-70,74,58);R('#c8a030',814,GY-136,10,16);B('rgba(200,230,240,.3)',150,GY-150,44,70,18);R('#201828',170,GY-120,3,36);O('#18101c',171,GY-124,8);
 floor('#6a5424','#58441c');for(let i=0;i<10;i++)O('#f0d060',60+i*96,GY+26+((i*37)%40),20,7);for(let i=0;i<22;i++){const x=(i*173+St.t*18)%W,y=GY-200+((i*97)%190)+Math.sin(St.t*1.4+i)*8;g.fillStyle='rgba(255,232,140,'+(.35+.3*Math.sin(St.t*3+i))+')';g.fillRect(x,y,3,3)}const gl=g.createRadialGradient(760,GY-40,20,760,GY-40,480);gl.addColorStop(0,'rgba(255,200,120,.25)');gl.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=gl;g.fillRect(0,0,W,H)},
studio(){R('#1c1826',0,0,W,GY);for(let i=0;i<16;i++)for(let j=0;j<6;j++)B((i+j)%2?'#2a2438':'#241e30',14+i*59,14+j*56,52,50,6);B('#0c0a12',300,60,360,200,10);B('#182030',312,72,336,176,6);for(let i=0;i<6;i++)R(['#e85838','#f0b030','#e85838','#c83030','#e85838','#901818'][i],340+i*50,220-(150-i*24),34,150-i*24);g.strokeStyle='#ff4060';g.lineWidth=5;g.beginPath();g.moveTo(336,96);g.lineTo(628,214);g.stroke();P(()=>{g.moveTo(628,214);g.lineTo(604,214);g.lineTo(622,194);g.closePath()},'#ff4060',2);B('#30101c',720,70,170,56,10);g.fillStyle='#ff5a7a';g.font='bold 30px Impact, sans-serif';g.textAlign='center';g.fillText('ON AIR',805,109);B('#30101c',70,70,170,56,10);g.fillStyle='#ffcf5a';g.fillText('LIVE',155,109);floor('#3a3048','#2a2238');B('#5a4034',330,GY-96,300,70,10);B('#48322a',340,GY-30,24,30,3);B('#48322a',596,GY-30,24,30,3);for(const x of[400,560]){R('#181820',x-3,GY-150,6,56);O('#282830',x,GY-158,13,16);R('#484858',x-9,GY-162,18,5)}},
restroom(){R('#c8d8d0',0,0,W,GY);for(let i=0;i<24;i++)for(let j=0;j<11;j++)B((i+j)%7===0?'#a8c0b0':'#d8e8e0',i*40,j*40,40,40,0);floor('#8898a0','#687880');
 for(let i=0;i<3;i++){const x=60+i*170;B('#5878a8',x,GY-300,150,260,3);B('#486898',x+8,GY-290,134,220,2);O('#c8c8c8',x+126,GY-170,6)}g.fillStyle='#283848';g.font='bold 16px sans-serif';g.textAlign='center';g.fillText('FOR A BAD TIME',305,GY-200);g.fillText('CALL THE MAYOR',305,GY-180);g.fillStyle='#a83838';g.font='italic bold 14px sans-serif';g.fillText('dale was here',135,GY-120);g.fillText('(he still is)',135,GY-102);
 B('#f4f4f4',640,GY-150,220,30,8);B('#e4e4e4',720,GY-120,60,94,6);R('#889098',746,GY-180,8,32);B('#a8d0e8',640,60,220,150,4);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=4;g.beginPath();g.moveTo(660,190);g.lineTo(700,80);g.moveTo(690,190);g.lineTo(720,110);g.stroke();
 g.strokeStyle='#283848';g.lineWidth=3;g.beginPath();g.moveTo(820,70);g.lineTo(850,200);g.lineTo(800,150);g.stroke();B('#d8d0b8',900,GY-200,40,60,3);if(Math.sin(St.t*1.9)>.86&&Math.sin(St.t*37)>0){g.fillStyle='rgba(10,10,30,.3)';g.fillRect(0,0,W,GY)}},
cage(){sky('#f08858','#f8d0a0');for(let i=0;i<8;i++)B(['#584868','#685878','#483858'][i%3],i*130-20,GY-260-(i*37)%90,120,300,2);floor('#587888','#486878');g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=4;g.beginPath();g.arc(480,GY+60,150,Math.PI,0);g.stroke();
 g.strokeStyle='rgba(30,20,40,.45)';g.lineWidth=2;for(let i=0;i<50;i++){g.beginPath();g.moveTo(i*26-200,GY-30);g.lineTo(i*26+60,60);g.moveTo(i*26+60,GY-30);g.lineTo(i*26-200,60);g.stroke()}
 R('#788090',836,GY-330,10,304);B('#f4f4f4',760,GY-340,90,64,3);R('#e83838',782,GY-322,46,34);R('#f4f4f4',786,GY-318,38,26);g.strokeStyle='#e85828';g.lineWidth=5;g.beginPath();g.ellipse(770,GY-270,26,7,0,0,7);g.stroke()}
};

/* ---------- direction ---------- */
function layout(){const on=St.actors.filter(a=>!a.leaving),n=on.length;on.forEach((a,i)=>{const wide=(LOOKS[a.id]||{}).kind==='shell'?1:0;a.tx=n===1?W/2:190+i*(580/(n-1))+(wide&&i===0?40:0)})}
function mk(id,x){return{id,x,tx:x,face:1,talk:0,tp:0,wp:0,walk:false,alpha:1,blink:0,bt:1+Math.random()*3,emo:'',emoIcon:'',emoT:0,top:0,expr:'',exprT:0,oy:0,vy:0,sx:0,shk:0,ph:Math.random()*6,act:null,hold:null}}
const CROWD={diner:4,gutter:5,hall:6,mall:5,casino:6,lanes:5,church:5,laundry:3,gas:2,stand:3};
const SPARK={garden:1,casino:1,wheel:1,mall:1,cellar:1};
const EXT={stand:1,van:1,pier:1,cage:1,lantern:1,cemetery:1,lot:1,dogpark:1,wall:1,garden:1,yukon:1,roof:1,creek:1,yard:1};
St.setScene=function(set,ids,flags){St.minis=[];St.set=set;St.flags=flags||{};{const r=Math.random();St.tod=(set==='lantern'||set==='cemetery'||set==='lot'||set==='garden'||set==='yukon')?'day':EXT[set]?(r<.5?'day':r<.78?'sunset':'night'):(r<.68?'day':'night');St.amb=SPARK[set]&&Math.random()<.7?'sparkle':EXT[set]?['blimp','snow','sprout','blimp','leaves','leaves','rain'][Math.floor(Math.random()*7)]:['sprout','dale','flicker','sprout','dust','dust','none'][Math.floor(Math.random()*7)];St.trans={k:['iris','wipe','star','logo','blinds','burst','iris','wipe'][Math.floor(Math.random()*8)],t:0}}St.actors=ids.map(id=>mk(id,0));layout();St.actors.forEach(a=>{a.x=a.tx});St.speaker=null;St.fade=1;St.cam={x:W/2,y:H/2,z:1,rot:0,t:null}};
/* signature entrances: how each regular comes into a scene */
const ENTR={trish:{fx:'honk',spd:2,stomp:1,say:'{N} enters. The Yukon is parked on something.'},brick:{fx:'slide',spd:2.6,skid:1,say:'{N} slides in. Nobody saw the van park. Everybody heard it.'},mort:{fx:'pop',appear:'#6a3a9a',say:'{N} is simply there. Nobody heard the door.',wait:1.1},cache:{fx:'zap',appear:'#3fd0c0',say:'{N} spawns in. bzzt.',wait:1},glenn:{fx:'tada',hop:1,say:'{N} enters. Somebody behind him is carrying a podium.'},zeke:{fx:'typing',say:'{N} enters, still typing.'},beef:{fx:'bark',hop:1,say:'{N} waddles in.'},rhett:{fx:'wind',spd:.7,say:'{N} enters slowly. There is wind. There is no window.',wait:1.2},vern:{fx:'kaching',say:'{N} enters. Something in his pocket rings up a sale.'},kyron:{fx:'scratch',spd:1.5,say:'{N} enters, mid-sentence, already questioning something.'},gary:{spd:.5,say:'{N} enters. Eventually.',wait:1.3},june:{hop:1,say:'{N} enters, waving at everybody.'}};
St.enter=function(id){if(St.actors.find(a=>a.id===id&&!a.leaving))return null;const en=ENTR[id]||null,left=St.actors.length%2===0,a=mk(id,left?-120:W+120);if(left)St.actors.unshift(a);else St.actors.push(a);layout();if(id==='sav'){a.x=a.tx;a.oy=470}
 if(en){a.spd=en.spd||1;a.arrive=en;if(en.appear){a.x=a.tx;a.expr='side';a.exprT=1;for(let i=0;i<34;i++){const an=Math.random()*6.283,v=60+Math.random()*160;St.parts.push({x:a.x+Math.cos(an)*20,y:GY-90+Math.sin(an)*50,vx:Math.cos(an)*v,vy:Math.sin(an)*v-40,g:-30,r:9+Math.random()*12,gr:20,life:.8+Math.random()*.5,c:i%3?en.appear:'#f0e8ff',a:.75})}}}return en};
St.size=function(id,k){const a=St.actors.find(q=>q.id===id);if(a){a.szT=k?Math.min(1.7,(a.szT||1)*k):1;a.shk=.5}};
St.minis=[];St.spawn=function(id){const a=St.actors.find(q=>q.id===id);if(!a)return;for(let i=0;i<3;i++)St.minis.push({x:a.x,tx:a.x+(i-1)*70+(Math.random()-.5)*30,t:0,life:7+i,ph:Math.random()*6});if(St.minis.length>9)St.minis.splice(0,St.minis.length-9);a.shk=.5};
St.beamUp=function(id){const a=St.actors.find(q=>q.id===id);if(a){a.up=1;a.talk=0}};
/* signature exits: how each regular leaves a scene */
const EXITS={mort:{fx:'pop',vanish:'#6a3a9a',say:'{N} is simply gone. The chair is still warm. Too warm.'},cache:{fx:'zap',flicker:1,say:'{N} despawns. bzzt.'},trish:{fx:'slam',late:.55,spd:2.2,slam:1,say:'{N} storms out. A door slams. There was no door.'},brick:{fx:'slide',spd:3,skid:1,say:'{N} peels out. Bro.'},glenn:{fx:'gavel',spd:.8,say:'{N} exits, waving at a crowd that isn\'t there.'},zeke:{fx:'typing',say:'{N} leaves, still typing.'},beef:{fx:'bark',spd:.6,say:'{N} waddles off with something that isn\'t his.'},rhett:{fx:'wind',spd:.6,say:'{N} exits. Slowly. Into the wind. There is still no window.'},vern:{fx:'kaching',say:'{N} leaves. Something in his pocket rings up a refund.'},kyron:{fx:'scratch',spd:1.3,say:'{N} leaves, still questioning things on the way out.'},gary:{spd:.45,say:'{N} leaves. Nobody noticed until now.'},june:{wave:1,say:'{N} leaves, waving at everybody.'}};
St.exit=function(id){const a=St.actors.find(q=>q.id===id);if(!a||a.up)return null;const ex=EXITS[id]||null;a.leaving=true;a.tx=a.x<W/2?-160:W+160;
 if(ex){a.spd=ex.spd||1;a.exitEx=ex;if(ex.wave)St.act(id,'wave');if(ex.vanish){for(let i=0;i<40;i++){const an=Math.random()*6.283,v=60+Math.random()*180;St.parts.push({x:a.x+Math.cos(an)*20,y:GY-90+Math.sin(an)*50,vx:Math.cos(an)*v,vy:Math.sin(an)*v-40,g:-30,r:9+Math.random()*12,gr:20,life:.8+Math.random()*.5,c:i%3?ex.vanish:'#f0e8ff',a:.75})}a.gone=true}
  if(ex.flicker){a.tx=a.x;a.walk=false;a.flick=.55}if(ex.skid){a.sqT=.35;for(let i=0;i<16;i++)St.parts.push({x:a.x,y:GY-4,vx:(a.tx<a.x?1:-1)*(80+Math.random()*180),vy:-60-Math.random()*90,life:.5,r:5,c:'#b8a890'})}if(ex.slam){a.expr='mad';a.exprT=2}}
 layout();return ex};
/* mouth shapes from the actual words: [how open, rounded] per syllable, timed to the line */
const VIS=t=>{const out=[],s=String(t||'').toLowerCase().replace(/\([^)]*\)/g,'');const re=/[aeiouy]+|[.,!?;:]+|\s+/g;let m;while((m=re.exec(s))){const v=m[0];if(/^\s/.test(v)){out.push([.12,0]);continue}if(/[.,!?;:]/.test(v)){out.push([0,0],[0,0]);continue}const c=v[0];out.push(c==='a'?[1,0]:c==='o'?[.85,1]:c==='u'?[.5,1]:c==='e'?[.65,0]:c==='i'||c==='y'?[.45,0]:[.5,0],[.18,0])}return out.length?out:[[.6,0]]};
const GEST=t=>{t=String(t||'');const caps=(t.match(/\b[A-Z]{3,}\b/g)||[]).length;if(caps>=4&&t.length>60)return'flail';if(/\b(ugh|why me|oh my god|seriously\?|come on|unbelievable|kill me)\b/i.test(t))return'facepalm';if(/\b(no no|don'?t you dare|absolutely not|not happening|not in my|over my dead)\b/i.test(t))return'wag';if(/\b(hmm+|i think|technically|actually|in theory|let me think)\b/i.test(t))return'chin';if(/\b(excuse me|um+,|oh really|the audacity)\b/i.test(t))return'hips';if(/\?["']?\s*$/.test(t)||/i don'?t know|who knows|whatever/i.test(t))return'shrug';if(/\bbro\b/i.test(t)&&(caps||/!/.test(t)))return'wide';if(/!["']?\s*$/.test(t)||caps>=2)return'fist';if(/\byou\b|\byour\b|\byou're\b/i.test(t))return'point';return Math.random()<.35?'palms':null};
/* props that turn up when somebody mentions them: [what the words say, what they hold] */
const MENTION=[[/\bphone|text(ed|ing)?\b|calling|call me|group chat/i,'phone'],[/\bcoffee|\bdrink\b|\bcup\b|\btea\b|\bslushie/i,'cup'],[/\bbeer|\bshots?\b|\bwine\b|\bbooze/i,'beer'],[/\bplunger|\bclog|\btoilet|\bpipe/i,'plunger'],[/\bwrench|\bfix(ed|ing)?\b|\bvan\b/i,'wrench'],[/\bclipboard|\bform\b|\bfile\b|write(-| )?up|\bpaperwork/i,'clip'],[/\bmoney|\bcash|\bdollars?\b|\bpaid\b|\bbet\b|\$/i,'cash'],[/\bhot dog|\bsandwich|\bpizza|\bcake\b|\bham\b|\bsnack|\bchips\b/i,'food'],[/\bdab\b|\brig\b|\bsesh\b|\bhit\b/i,'rig']];
St.speak=function(id,text,dur){St.speaker=id;for(const a of St.actors){a.talk=a.id===id?1:0;if(a.id===id&&text){const gk=GEST(text);a.gest=gk?{k:gk,t:Math.min(1.8,(dur||2)*.6),d:Math.min(1.8,(dur||2)*.6)}:null;if(!a.hold||a.tmpHold){const mm=MENTION.find(z=>z[0].test(text));if(mm&&Math.random()<.75){a.hold=mm[1];a.tmpHold=4}}}if(a.id===id){a.tp=0;a.vis=text?VIS(text):null;{const tx=text||'',up=(tx.match(/[A-Z]/g)||[]).length,lo=(tx.match(/[a-z]/g)||[]).length;a.yell=up>14&&up>lo*1.4;a.brow=a.yell?-1:/\?\s*$/.test(tx)?1:/!\s*$/.test(tx)?.7:/\.\.\./.test(tx)?-.4:0;if(a.yell){a.shk=Math.max(a.shk,.5);a.sqT=.3}}a.vrate=a.vis?a.vis.length/Math.max(.8,(dur||a.vis.length/9)):0}}};
St.hush=function(){St.speaker=null;for(const a of St.actors)a.talk=0};
St.emote=function(id,icon,emo){const a=St.actors.find(q=>q.id===id);if(a){a.emoIcon=icon;a.emoT=1.4;if(emo!==undefined)a.emo=emo}};
St.react=function(icon){for(const a of St.actors)if(a.id!==St.speaker&&Math.random()<.6){a.emoIcon=icon;a.emoT=1.2}};
St.tick=function(dt){St.t+=dt;{const p=St.pip;p.k+=((p.on?1:0)-p.k)*Math.min(1,dt*8);const a=p.act;if(a){if(a.talk)a.tp+=dt;a.bt-=dt;if(a.bt<0){a.blink=.12;a.bt=2+Math.random()*3}a.blink-=dt}}{const b=St.booth;b.k+=((b.on?1:0)-b.k)*Math.min(1,dt*9);for(const k in b.act){const a=b.act[k];if(a.talk)a.tp+=dt;a.bt-=dt;if(a.bt<0){a.blink=.12;a.bt=1.5+Math.random()*3}a.blink-=dt;a.vy-=1500*dt;a.oy=Math.max(0,a.oy+a.vy*dt);if(a.oy===0)a.vy=0}}for(const p of St.parts){p.vy+=(p.g===undefined?700:p.g)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.gr)p.r=(p.r||5)+p.gr*dt}St.parts=St.parts.filter(p=>p.life>0&&p.y<GY+6);if(St.parts.length>420)St.parts.splice(0,St.parts.length-420);
 for(const it of St.items){it.t+=dt;if(it.t>=it.dur&&!it.done){it.done=1;it.end&&it.end()}}St.items=St.items.filter(i=>!i.done);
 for(const a of St.actors)if(a.act){const A=a.act,k0=A.t/A.dur;A.t+=dt;const k=A.t/A.dur;actFx(a,A,k0,k,dt);if(k>=1)a.act=null}St.fade=Math.max(0,St.fade-dt*2.2);if(St.trans){St.fade=0;St.trans.t+=dt;if(St.trans.t>.62)St.trans=null}{const F=St.fx;F.barsK+=(F.bars-F.barsK)*Math.min(1,dt*10);F.hazeK+=(F.haze-F.hazeK)*Math.min(1,dt*1.5);F.lines=Math.max(0,F.lines-dt);F.shake=Math.max(0,F.shake-dt);if(St.reduced){F.shake=0;F.flash=Math.min(F.flash,.2);F.glitch=Math.min(F.glitch||0,.25)}F.flash=Math.max(0,F.flash-dt*4);F.whip=Math.max(0,(F.whip||0)-dt);if(F.glitch>.2&&Math.random()<dt*14)for(let i=0;i<5;i++){const x=Math.random()*W,y=Math.random()*GY;St.parts.push({k:'spark',x,y,vx:(Math.random()-.5)*500,vy:(Math.random()-.5)*400,g:300,life:.35,c:['#3fd0ff','#ff4f8b','#f0f0ff'][i%3]})}F.calmK=(F.calmK||0)+((F.calm||0)-(F.calmK||0))*Math.min(1,dt*2.2);F.glitch=Math.max(0,(F.glitch||0)-dt);F.wheel=Math.max(0,(F.wheel||0)-dt*.5)}const sp=St.actors.find(a=>a.id===St.speaker);
 for(const a of St.actors){const d=a.tx-a.x;a.walk=Math.abs(d)>3;if(!a.walk&&a.arrive){const en=a.arrive;a.arrive=null;a.spd=1;if(en.hop&&a.oy===0)a.vy=340;if(en.stomp){St.fx.shake=Math.max(St.fx.shake||0,.25);a.sqT=.35;a.expr='mad';a.exprT=.9}if(en.skid){a.sqT=.35;for(let i=0;i<14;i++)St.parts.push({x:a.x-a.face*20,y:GY-4,vx:-a.face*(80+Math.random()*160),vy:-60-Math.random()*90,life:.5,r:5,c:'#b8a890'})}}if(a.walk){a.x+=Math.sign(d)*Math.min(Math.abs(d),300*(a.spd||1)*dt);a.wp+=dt;a.face=d>0?1:-1}
  else if(sp&&sp!==a)a.face=sp.x>a.x?1:-1;else if(sp===a){const o=St.actors.filter(q=>q!==a&&!q.leaving).sort((p,q)=>Math.abs(p.x-a.x)-Math.abs(q.x-a.x))[0];if(o)a.face=o.x>a.x?1:-1}
  if(a.szT){a.sz=(a.sz||1)+(a.szT-(a.sz||1))*Math.min(1,dt*3)}if(a.up){a.vy=560+1500*dt;if(a.oy>640)a.gone=true}a.vy-=1500*dt;const pv=a.vy;a.oy=Math.max(0,a.oy+a.vy*dt);if(a.oy>6)a.air=1;else if(a.air){a.air=0;if(pv<-250&&!BIG[(LOOKS[a.id]||{}).kind])for(let i=0;i<8;i++)St.parts.push({x:a.x+(i-3.5)*7,y:GY-4,vx:(i-3.5)*28,vy:-40-Math.random()*50,g:60,r:5+Math.random()*4,gr:18,life:.55,c:'rgba(200,180,150,.8)',a:.7})}if(a.oy===0)a.vy=0;a.sx+=((a.talk&&!a.walk?a.face*16:0)-a.sx)*Math.min(1,dt*6);a.shk=Math.max(0,a.shk-dt);
  if(a.gest)a.gest.t-=dt;if(!a.talk&&!a.walk&&!a.act&&!(a.gest&&a.gest.t>0)&&!BIG[(LOOKS[a.id]||{}).kind]){a.idleT=(a.idleT===undefined?3+Math.random()*6:a.idleT)-dt;if(a.idleT<0){a.idleT=6+Math.random()*8;const k=['scratch','stretch','hips','chin','phone','cross'][Math.floor(Math.random()*6)];if(k==='phone'){if(!a.hold){a.hold='phone';a.tmpHold=2.6}}else a.gest={k,t:1.5,d:1.5}}}if(a.tmpHold){a.tmpHold-=dt;if(a.tmpHold<=0){a.tmpHold=0;a.hold=null}}
  if(sp&&sp!==a&&!a.walk){a.nt=(a.nt===undefined?1+Math.random()*3:a.nt)-dt;if(a.nt<0){a.nod=.45;a.nt=2.5+Math.random()*4.5}}a.nod=Math.max(0,(a.nod||0)-dt);a.nodK=a.nod>0?Math.sin((.45-a.nod)/.45*Math.PI*2):0;
  if(a.talk)a.tp+=dt;a.bt-=dt;if(a.bt<0){a.blink=.12;a.bt=1.5+Math.random()*3.5}a.blink-=dt;a.emoT-=dt;a.sqT=Math.max(0,(a.sqT||0)-dt);if(a.expr!==a.lastExpr){if(a.expr)a.sqT=.35;a.lastExpr=a.expr}if(a.expr==='laugh'&&a.exprT>.3&&Math.random()<dt*5&&a.top){for(const s of[-1,1])St.parts.push({x:a.x+s*16,y:a.top+64,vx:s*(60+Math.random()*60),vy:-120-Math.random()*60,life:.6,r:3.5,c:'#9fd4ff'})}if(a.expr){a.exprT-=dt;if(a.exprT<=0)a.expr=''}if(a.flick){a.flick-=dt;a.alpha=Math.random()<.5?.15:1;if(a.flick<=0)a.gone=true}if(a.leaving&&!a.walk&&!a.flick){a.gone=true;if(a.exitEx&&a.exitEx.slam){St.fx.shake=Math.max(St.fx.shake||0,.3);for(const o of St.actors)if(o!==a&&!o.leaving){o.expr='shock';o.exprT=.9}}}}
 St.actors=St.actors.filter(a=>!a.gone);
 /* camera: hard cuts to a framed shot, then a slow push in while it holds */
 const c=St.cam,T=c.t||{x:W/2,y:H/2,z:1,rot:0};if(T.follow){const f=St.actors.find(a=>a.id===T.follow);if(f&&T.type!=='two')T.x=f.x}
 T.push=Math.min(T.pc||.09,(T.push||0)+dt*(T.pr||.014));const z=T.z*(1+T.push),k=Math.min(1,dt*9),hw=W/2/z,hh=H/2/z,m=T.rot?60:0;
 const tx=Math.max(hw+m,Math.min(W-hw-m,T.x+(T.type==='wide'?Math.sin(St.t*.33)*14:0))),ty=Math.max(hh+m*.6,Math.min(H-hh-m*.6,T.y));
 if(c.cut){c.x=tx;c.y=ty;c.z=z;c.rot=T.rot||0;c.cut=false}else{c.z+=(z-c.z)*k;c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k;c.rot+=((T.rot||0)-c.rot)*k}};
/* frame a shot. type: wide, med, close, xclose, two, low, dutch */
const BIG={shell:1,eye:1,snake:1,head:1,neck:1,goose:1};
St.shot=function(type,id,id2){const a=St.actors.find(q=>q.id===id),b=St.actors.find(q=>q.id===id2),c=St.cam;let T={x:W/2,y:H/2,z:1,rot:0,type};
 if(a&&type!=='wide'){const top=a.top||GY-190,big=BIG[(LOOKS[id]||{}).kind],dog=(LOOKS[id]||{}).kind==='dog';T.follow=id;
  if(type==='two'&&b){T.z=Math.max(1.1,Math.min(1.7,W/(Math.abs(a.x-b.x)+380)));T.x=(a.x+b.x)/2;T.y=Math.min(top,b.top||top)+150}
  else if(type==='med'||type==='two'){T.z=1.32;T.x=a.x;T.y=H/2-4}
  else if(type==='low'){T.z=1.55;T.x=a.x;T.y=top+(big?150:120);T.rot=0}
  else if(type==='dutch'){T.z=1.5;T.x=a.x;T.y=top+(big?130:95);T.rot=(Math.random()<.5?-1:1)*.1}
  else if(type==='xclose'&&!big){T.z=dog?2.6:3.2;T.x=a.x+a.face*4;T.y=top+(dog?40:44)}
  else{T.z=big?1.5:dog?2.1:2.35;T.x=a.x;T.y=top+(big?120:dog?48:56)}}
 c.t=T;c.cut=true};
/* a listener reacts; the main cast is picked first. Returns who, so the camera can cut to them */
St.reaction=function(expr,icon){const l=St.actors.filter(a=>a.id!==St.speaker&&!a.leaving&&!a.walk);if(!l.length)return null;const reg=l.filter(a=>!(LE.CAST[a.id]||{}).guest),a=(reg.length?reg:l)[Math.floor(Math.random()*(reg.length?reg:l).length)];
 a.expr=expr;a.exprT=1.6;if(icon){a.emoIcon=icon;a.emoT=1.1}return a.id};
St.hop=function(id,pw){const a=St.actors.find(q=>q.id===id);if(a&&a.oy===0)a.vy=pw||330};
St.crackup=function(){let i=0;for(const a of St.actors)if(a.id!==St.speaker&&!a.walk&&!a.leaving){const d=i++*.12+Math.random()*.1;setTimeout(()=>{a.expr=Math.random()<.85?'laugh':'cry';a.exprT=1.8+Math.random()*.6;if(a.oy===0)a.vy=180+Math.random()*140;if(Math.random()<.35&&!a.act)St.act(a.id,'clap')},d*1000)}};
St.gasp=function(){for(const a of St.actors)if(a.id!==St.speaker&&!a.walk){a.expr='shock';a.exprT=1.4;if(a.oy===0)a.vy=260+Math.random()*120}};
St.bounce=function(){for(const a of St.actors)if(a.id!==St.speaker&&!a.walk&&Math.random()<.6&&a.oy===0)a.vy=150+Math.random()*120};
St.rage=function(id){const a=St.actors.find(q=>q.id===id);if(a){a.shk=2.2;a.expr='mad';a.exprT=4}};
St.cross=function(id,to){const a=St.actors.find(q=>q.id===id),b=St.actors.find(q=>q.id===to);if(a&&b&&!a.walk&&Math.abs(a.x-b.x)>170)a.tx=b.x+(a.x<b.x?-120:120)};
/* a whip-pan: the camera swings to the next speaker with a motion blur instead of cutting */
St.whip=function(id,type){const prev=St.cam.x;St.shot(type||'med',id);const c=St.cam;c.cut=false;St.fx.whip=.32;St.fx.whipDir=(c.t&&c.t.x>prev)?1:-1};
/* a slow dolly in on somebody after a punchline */
St.dolly=function(id){St.shot('med',id);const T=St.cam.t;if(T){T.pr=.07;T.pc=.34}};
/* a signature move per regular */
const SIG={brick:a=>{a.gest={k:'flex',t:1.8,d:1.8};St.hop(a.id,300)},june:a=>{a.gest={k:Math.random()<.5?'hips':'wag',t:1.6,d:1.6}},zeke:a=>{a.gest={k:'type',t:1.8,d:1.8}},trish:a=>{a.gest={k:'wag',t:1.6,d:1.6};St.act(a.id,'slap')},cache:a=>{a.gest={k:'robot',t:2.4,d:2.4}},mort:a=>{a.gest={k:'chin',t:1.8,d:1.8};a.expr='side';a.exprT=1.6},glenn:a=>{a.gest={k:'wave2',t:1.8,d:1.8}},vern:a=>{a.gest={k:'thumbs',t:1.5,d:1.5}},gary:a=>{a.gest={k:'cross',t:2.4,d:2.4}},volt:a=>{St.act(a.id,'photo')},kyron:a=>{a.gest={k:'wag',t:1.6,d:1.6}},beef:a=>{St.hop(a.id,320)},rhett:a=>{a.gest={k:'stretch',t:1.6,d:1.6}}};
St.sig=function(id){const a=St.actors.find(q=>q.id===id&&!q.leaving&&!q.walk);if(a&&SIG[id]&&!a.act)try{SIG[id](a)}catch(e){}};
St.costume=null;
/* an establishing shot of the town under the Dome, with the place we're going to lit up */
St.estab=function(name){St.est=name?{name:String(name),t:0,seed:Math.floor(Math.random()*1e6)}:null};
function estabDraw(){const E=St.est;if(!E)return;E.t+=1/60;g.save();g.setTransform(1,0,0,1,0,0);const tod=E.seed%3,sk=g.createLinearGradient(0,0,0,H);
 sk.addColorStop(0,tod===0?'#6cb4f0':tod===1?'#f08a5c':'#141436');sk.addColorStop(1,tod===0?'#f0dcb8':tod===1?'#f8d488':'#3c2c6c');g.fillStyle=sk;g.fillRect(0,0,W,H);
 if(tod===2){g.fillStyle='rgba(255,255,240,.8)';for(let i=0;i<40;i++)g.fillRect((i*137+E.seed)%W,(i*71)%(H*.55),2,2)}
 const z=1+E.t*.05;g.translate(W/2,H*.8);g.scale(z,z);g.translate(-W/2,-H*.8);
 /* the hill and its glow */
 g.fillStyle='#2c4a34';g.beginPath();g.ellipse(W*.78,H*.86,W*.3,H*.28,0,Math.PI,0);g.fill();g.fillStyle='rgba(255,230,140,'+(.25+.15*Math.sin(E.t*3))+')';g.beginPath();g.arc(W*.78,H*.6,26,0,7);g.fill();
 /* the skyline */
 let x=-20;const r=k=>((Math.sin(E.seed*.001+k*12.9898)*43758.5453)%1+1)%1;let i=0;while(x<W+20){const w=40+r(i)*60,h=50+r(i+.5)*150,lit=i===Math.floor(r(99)*12)+3;g.fillStyle=lit?'#ffc83d':(tod===2?'#22203a':'#4a4060');g.fillRect(x,H*.86-h,w-6,h);g.fillStyle=tod===2?'rgba(255,220,120,.75)':'rgba(255,255,255,.35)';for(let yy=H*.86-h+10;yy<H*.86-12;yy+=18)for(let xx=x+6;xx<x+w-14;xx+=14)if(r(xx*.1+yy)>.45)g.fillRect(xx,yy,6,8);if(lit){g.fillStyle='#ff4f8b';g.fillRect(x+(w-6)/2-2,H*.86-h-22,4,22)}x+=w;i++}
 g.fillStyle='#2a2238';g.fillRect(0,H*.86,W,H*.14);
 /* traffic */
 for(let c=0;c<3;c++){const cx=((E.t*(120+c*40)+c*300)%(W+120))-60;g.fillStyle=['#e83848','#3878c8','#f0d040'][c];g.fillRect(cx,H*.88,44,14);g.fillStyle='#111';g.fillRect(cx+6,H*.88+12,8,6);g.fillRect(cx+30,H*.88+12,8,6)}
 /* the Dome */
 g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.beginPath();g.ellipse(W/2,H*.88,W*.62,H*.86,0,Math.PI,0);g.stroke();g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=2;for(let k=1;k<6;k++){g.beginPath();g.ellipse(W/2,H*.88,W*.62*k/6,H*.86,0,Math.PI,0);g.stroke()}
 const gl=(E.t*.6)%1;g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=5;g.beginPath();g.ellipse(W/2,H*.88,W*.62,H*.86,0,Math.PI+gl*.6,Math.PI+gl*.6+.12);g.stroke();
 g.restore();g.save();g.setTransform(1,0,0,1,0,0);const fa=Math.min(1,E.t*3);g.globalAlpha=fa;g.fillStyle='rgba(12,8,20,.78)';const lab=E.name.toUpperCase();g.font='bold 26px Impact, sans-serif';const tw=g.measureText(lab).width;g.fillRect(W/2-tw/2-22,H*.1,tw+44,46);g.fillStyle='#ffc83d';g.textAlign='center';g.fillText(lab,W/2,H*.1+34);g.restore()}
/* living backgrounds: people walking past, birds over the outdoor sets */
function bgLife(){const t=St.t,ext=EXT[St.set],n=ext?2:(['diner','gutter','gas','hall','laundry','stand'].indexOf(St.set)>=0?1:0);
 for(let i=0;i<n;i++){const sp=38+i*17,dir=i%2?-1:1,span=W+200,x=dir>0?((t*sp+i*420)%span)-100:W+100-((t*sp+i*420)%span),y=GY-118,c=['#6a5a7a','#5a6a7a','#7a6a5a'][i%3];g.save();g.globalAlpha=.55;g.translate(x,y);g.scale(.42*dir,.42);
  const st=Math.sin(t*9+i)*6;B(c,-14,40+0,28,56,10);O(shade(c,1.3),0,22,18);B(c,-12+st*.4,96,10,30,4);B(c,2-st*.4,96,10,30,4);g.restore()}
 if(ext&&St.tod!=='night'){g.strokeStyle='rgba(40,30,50,.7)';g.lineWidth=2;for(let i=0;i<3;i++){const x=((t*(55+i*9)+i*170)%(W+160))-80,y=70+i*18+Math.sin(t*1.3+i)*8,f=Math.sin(t*11+i)*5;g.beginPath();g.moveTo(x-8,y-f);g.quadraticCurveTo(x-3,y-5,x,y);g.quadraticCurveTo(x+3,y-5,x+8,y-f);g.stroke()}}}
function whipDraw(){const F=St.fx;if(!(F.whip>0))return;g.save();g.setTransform(1,0,0,1,0,0);const a=Math.min(1,F.whip/.32);g.globalAlpha=.55*a;for(let i=0;i<26;i++){const y=(i*53+St.t*900)%H;g.fillStyle=i%3?'rgba(255,255,255,.25)':'rgba(20,14,30,.35)';g.fillRect(0,y,W,4+(i%4)*3)}g.globalAlpha=.25*a;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.restore()}
St.parts=[];St.items=[];
const mouthOf=a=>({x:a.x+a.face*10,y:(a.top||GY-180)+(BIG[(LOOKS[a.id]||{}).kind]?40:56)}),handOf=a=>({x:a.x+a.face*52,y:(a.top||GY-180)+96});
function puff(x,y,n,col,sp,up){for(let i=0;i<n;i++)St.parts.push({x:x+(Math.random()-.5)*14,y:y+(Math.random()-.5)*10,vx:(Math.random()-.3)*sp,vy:-(up||30)-Math.random()*40,g:-8,r:8+Math.random()*10,gr:16+Math.random()*14,life:1.6+Math.random()*1.4,a:.5,c:col})}
function water(x,y,n,dx,up){for(let i=0;i<n;i++)St.parts.push({x,y,vx:dx*(60+Math.random()*240)+(Math.random()-.5)*120,vy:-(up||120)-Math.random()*220,life:.9+Math.random()*.4,r:3+Math.random()*3,c:i%4?'#58a8e8':'#c8e8ff'})}
/* what an action throws off, as it passes each moment */
function actFx(a,A,k0,k,dt){const cross=x=>k0<x&&k>=x,m=mouthOf(a),h=handOf(a);
 if(A.kind==='dab'){if(k>.62&&k<.95&&Math.random()<dt*26)puff(m.x+a.face*14,m.y,2,'#e8f0e0',a.face*120,20);if(cross(.62)){St.fx.haze=Math.max(St.fx.haze,.7);a.expr='laugh';a.exprT=1.6}if(cross(.5)){a.blink=.5}if(k>=1){a.emo='high'}}
 else if(A.kind==='cough'){if(cross(.1)){a.shk=.9;puff(m.x+a.face*10,m.y,6,'#e8f0e0',a.face*160,10);a.expr='shock';a.exprT=.8}if(cross(.5))a.vy=160}
 else if((A.kind==='send'||A.kind==='pass')&&cross(.45)){const b=St.actors.find(q=>q.id===A.to);if(b)St.items.push({x:h.x,y:h.y,tx:b.x-b.face*-40,ty:(b.top||GY-180)+96,t:0,dur:.5,kind:A.prop||'rig',spin:A.prop?6:0,end:()=>{if(!A.prop||A.prop==='rig'){b.hold='rig';a.hold=a.hold==='rig'?null:a.hold}b.vy=120}})}
 else if(A.kind==='plunge'){if(cross(.35)||cross(.7)||cross(.95)){water(a.x+a.face*56,GY-30,14,a.face*.2,180);a.vy=110}}
 else if(A.kind==='wrench'){if(cross(.3)||cross(.6)||cross(.9))for(let i=0;i<8;i++)St.parts.push({x:h.x,y:h.y-30,vx:(Math.random()-.5)*300,vy:-Math.random()*240,life:.4,r:2.5,c:'#f8d848'})}
 else if(A.kind==='hydro'){if(Math.random()<dt*60)water(h.x+a.face*20,h.y-6,3,a.face*1.6,20)}
 else if(A.kind==='spray'){if(Math.random()<dt*50)water(a.x-a.face*150,(a.top||GY-180)+70,3,a.face*1.5,10);if(cross(.1)){a.shk=1.3;a.expr='deadpan';a.exprT=2}}
 else if(A.kind==='snake'&&cross(.7)){a.vy=140;a.shk=.5}
 else if(A.kind==='jump'&&cross(.05)){a.vy=380;a.expr='laugh';a.exprT=.8}
 else if(A.kind==='clap'){if(cross(.2)||cross(.5)||cross(.8)){a.vy=120;for(let i=0;i<5;i++)St.parts.push({x:h.x,y:h.y-20,vx:(Math.random()-.5)*200,vy:-Math.random()*160,life:.35,r:3,c:'#fff3c4'})}}
 else if(A.kind==='cry'){a.expr='shock';a.exprT=.3;if(Math.random()<dt*30)St.parts.push({x:m.x+(Math.random()-.5)*26,y:m.y-18,vx:(Math.random()-.5)*60,vy:60,life:.6,r:3,c:'#78c8f8'})}
 else if(A.kind==='dig'){if(cross(.3)||cross(.6)||cross(.9))for(let i=0;i<9;i++)St.parts.push({x:a.x+a.face*50,y:GY-10,vx:(Math.random()-.5)*220,vy:-120-Math.random()*200,life:.5,r:4,c:'#6a4a30'})}
 else if(A.kind==='sign'&&cross(.8)){for(let i=0;i<8;i++)St.parts.push({x:h.x,y:h.y-10,vx:(Math.random()-.5)*160,vy:-Math.random()*140,life:.5,r:2.5,c:'#f0d040'})}
 else if(A.kind==='bow'&&cross(.2)){a.vy=90}
 else if(A.kind==='punch'&&cross(.3)){const b=St.actors.find(q=>q.id===A.to);if(b){b.shk=1;b.vy=260;b.expr='shock';b.exprT=1;for(let i=0;i<14;i++)St.parts.push({x:b.x,y:(b.top||GY-180)+50,vx:(Math.random()-.5)*460,vy:-Math.random()*340,life:.4,r:4,c:'#f8e048'})}St.fx.shake=Math.max(St.fx.shake,.35)}
 else if(A.kind==='photo'&&cross(.5)){St.fx.flash=.55}
 else if(A.kind==='gag'&&cross(.2)){a.expr='shock';a.exprT=1;a.shk=.6;puff(a.x+a.face*50,GY-70,5,'#a8c868',40,30)}
 else if(A.kind==='slap'&&cross(.3)){const b=St.actors.find(q=>q.id===A.to);if(b){b.shk=.8;b.vy=200;b.expr='shock';b.exprT=.9;for(let i=0;i<10;i++)St.parts.push({x:b.x,y:(b.top||GY-180)+50,vx:(Math.random()-.5)*380,vy:-Math.random()*300,life:.35,r:4,c:'#f8e048'})}}
 else if(A.kind==='throw'&&cross(.4)){const b=St.actors.find(q=>q.id===A.to),tx=b?b.x:a.x+a.face*300,ty=b?(b.top||GY-180)+50:GY-120;St.items.push({x:h.x,y:h.y-60,tx,ty,t:0,dur:.45,kind:A.prop||'cup',spin:9,end:()=>{if(A.prop==='chair'){if(b){b.shk=.6;b.vy=160}}else{water(tx,ty,22,0,160)}if(b){b.expr='shock';b.exprT=1.2}}})}
 else if(A.kind==='drink'&&cross(.7)){a.expr='laugh';a.exprT=.6}}
St.act=function(id,kind,to,prop){const a=St.actors.find(q=>q.id===id&&!q.leaving);if(!a||!DUR[kind])return 0;const b=to&&St.actors.find(q=>q.id===to);if(b&&!a.walk)a.face=b.x>a.x?1:-1;a.act={kind,t:0,dur:DUR[kind],to:to||null,prop:prop||null};if(kind==='torch'||kind==='dab')a.hold='rig';return DUR[kind]};
St.setHolds=function(set){const H=LE.HOLDS||{},O=LE.HOLD_OWN||{};for(const a of St.actors){const L=LOOKS[a.id]||{};if(L.kind){a.hold=null;continue}const own=O[a.id],r=Math.random();a.hold=own&&r<.5?own[Math.floor(Math.random()*own.length)]:(H[set]&&H[set].length&&r<.8?H[set][Math.floor(Math.random()*H[set].length)]:null)}};
St.spit=function(id){const a=St.actors.find(q=>q.id===id);if(!a)return;for(let i=0;i<26;i++)St.parts.push({x:a.x+a.face*20,y:(a.top||GY-180)+62,vx:a.face*(180+Math.random()*260),vy:-60-Math.random()*200,life:.9,c:i%3?'#58b8f0':'#c8e8ff'})};
St.express=function(id,expr,t){const a=St.actors.find(q=>q.id===id);if(a){a.expr=expr;a.exprT=t||1.5}};
function ftDraw(){const F=St.fx,ids=F.ft.filter(id=>St.actors.find(a=>a.id===id)),n=ids.length||1,pw=Math.min(330,(W-60-(n-1)*22)/n),ph=H-70,x0=(W-(n*pw+(n-1)*22))/2;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#0c0814';g.fillRect(0,0,W,H);
 ids.forEach((id,i)=>{const a=St.actors.find(q=>q.id===id),L=LOOKS[id]||{},x=x0+i*(pw+22),y=30,on=St.speaker===id,col=(LE.CAST[id]||{}).col||'#888';
  g.save();g.beginPath();rr(x,y,pw,ph,34);g.clip();g.fillStyle=shade(col,.55);g.fillRect(x,y,pw,ph);g.fillStyle='rgba(255,255,255,.07)';for(let k=0;k<6;k++)g.fillRect(x,y+k*90+((St.t*20+i*30)%90),pw,30);
  const big=BIG[L.kind],dog=L.kind==='dog',sc=big?1.25:dog?2.3:2.05;g.translate(x+pw/2+Math.sin(St.t*1.1+i)*5,y+ph+(big?-10:dog?-90:34)+Math.sin(St.t*1.7+i*2)*4-a.oy);g.scale(sc,sc);const f=a.face;a.face=n===1?1:(i<n/2?1:-1);if(L.kind)SPECIAL[L.kind](L,a);else human(L,a);a.face=f;g.restore();
  g.lineWidth=on?9:4;g.strokeStyle=on?'#ffc83d':'#3a2c50';g.beginPath();rr(x,y,pw,ph,34);g.stroke();
  g.fillStyle='rgba(8,4,16,.75)';g.beginPath();rr(x+16,y+ph-56,pw-32,40,20);g.fill();g.fillStyle='#fff';g.font='bold 20px sans-serif';g.textAlign='left';g.fillText((LE.CAST[id]||{}).name||id,x+52,y+ph-30);g.fillStyle=on?'#48e070':'#687080';g.beginPath();g.arc(x+36,y+ph-36,7,0,7);g.fill();
  B('#e83848',x+pw/2-26,y+14,52,16,8)});
 if(F.hazeK>.02)haze();grain();boothDraw();if(F.flash>0){g.fillStyle='rgba(255,255,255,'+Math.min(1,F.flash)+')';g.fillRect(0,0,W,H)}if(St.fade>0){g.fillStyle='rgba(12,8,20,'+St.fade+')';g.fillRect(0,0,W,H)}}
St.booth={ids:[],act:{},k:0,on:false,speaker:null};
St.boothShow=function(ids){const b=St.booth;b.ids=ids;b.on=true;for(const id of ids)b.act[id]=b.act[id]||mk(id,0);b.speaker=null};
St.boothSpeak=function(id){const b=St.booth;b.speaker=id;for(const k in b.act){b.act[k].talk=k===id?1:0;if(k===id)b.act[k].tp=0}};
St.boothHide=function(){St.booth.on=false;St.boothSpeak(null)};
St.pip={on:false,k:0,act:null};St.pipShow=function(on){const p=St.pip;p.on=!!on;if(!p.act){p.act=mk('cache',0);p.act.mic=true}};St.pipTalk=function(on){const p=St.pip;if(!p.act)St.pipShow(p.on);p.act.talk=on?1:0;if(on)p.act.tp=0};
/* music-video tools: a colour wash, sweeping stage beams, confetti, a beat kick */
function tintDraw(t){g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='soft-light';g.fillStyle=t;g.globalAlpha=.55;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=.08;g.fillStyle=t;g.fillRect(0,0,W,H);g.restore()}
function beamsDraw(){g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='lighter';const cols=['rgba(255,79,139,.16)','rgba(63,208,192,.15)','rgba(255,200,61,.14)','rgba(140,90,255,.15)'];
 for(let i=0;i<4;i++){const ox=W*(.12+i*.25),an=Math.sin(St.t*(1.1+i*.23)+i*1.7)*.55;g.save();g.translate(ox,-10);g.rotate(an);const gr=g.createLinearGradient(0,0,0,H*1.2);gr.addColorStop(0,cols[i].replace(/[\d.]+\)$/,'.45)'));gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.moveTo(-14,0);g.lineTo(14,0);g.lineTo(150,H*1.2);g.lineTo(-150,H*1.2);g.closePath();g.fill();g.restore()}
 g.globalCompositeOperation='source-over';g.restore()}
St.confetti=function(n){const cs=['#ff4f8b','#ffc83d','#3fd0c0','#8c5aff','#ffffff','#6fdc8c'];for(let i=0;i<(n||60);i++)St.parts.push({x:Math.random()*W,y:-20-Math.random()*120,vx:(Math.random()-.5)*120,vy:60+Math.random()*120,g:90,r:3+Math.random()*4,life:2.5+Math.random()*1.5,c:cs[i%cs.length]})};
St.kick=function(k){if(St.reduced)return;const c=St.cam;c.z*=1+(k||.035)};
/* set dressing: small details that make the main sets feel lived in */
const DECOR={
 living(){B('#8a4a3a',360,GY+6,260,22,10);g.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<6;i++)g.fillRect(372+i*42,GY+12,22,4);B('#6a4a30',890,GY-180,54,140,4);for(let i=0;i<3;i++){R(['#c83838','#3878c8','#e8b838'][i],896+i*15,GY-174,12,30);R(['#58a858','#a858c8','#e87838'][i],896+i*15,GY-130,12,30)}R('#f4f0e8',330,GY-200,14,20);R('#d0c8c0',333,GY-196,8,4)},
 gas(){B('#f4f0e8',30,40,120,70,4);g.fillStyle='#c83030';g.font='bold 16px Impact';g.textAlign='center';g.fillText('2 FOR $5',90,70);g.fillStyle='#303030';g.font='bold 11px sans-serif';g.fillText('ROLLER DOGS',90,92);R('rgba(0,0,0,.08)',260,GY-30,90,6);B('#e8e0c8',830,GY-120,90,96,4);R('#4a8ad8',838,GY-112,74,18);R('#e83838',838,GY-88,74,18)},
 diner(){B('#f4ecd8',80,190,110,70,4);g.fillStyle='#c83858';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText("TODAY'S SOUP:",135,214);g.fillStyle='#303030';g.font='italic 12px serif';g.fillText('a man',135,236);for(const x of[300,700]){R('#c8d0d8',x,140,3,36);O('#f8e8b0',x+1,178,10)}},
 gutter(){B('#2a1c24',740,60,150,90,4);g.strokeStyle='#f0d040';g.lineWidth=3;g.strokeRect(748,68,134,74);g.fillStyle='#f0d040';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText('TRIVIA NITE',815,96);g.font='11px sans-serif';g.fillText('Q: what is the Dome for',815,118);for(let i=0;i<5;i++)O(['#c83838','#f0d040','#3878c8','#58a858','#e87838'][i],100+i*14,GY-188,5)},
 hall(){B('#f4ecd8',650,170,70,90,3);g.fillStyle='#303030';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('VOTE',685,195);g.fillText('GLENN',685,210);g.fillText('(AGAIN)',685,225);R('#c8b040',80,GY-26,800,4)},
 kitchen(){for(let i=0;i<4;i++)O(['#c83838','#f0d040','#58a858','#3878c8'][i],705+i*14,GY-300,5);B('#f4f0e8',700,GY-285,40,46,2);R('#c8c0b0',704,GY-278,32,3);R('#c8c0b0',704,GY-270,24,3);R('#c8c0b0',704,GY-262,28,3)},
 laundry(){B('#f4f0e8',40,60,90,110,3);g.fillStyle='#303030';g.font='bold 11px sans-serif';g.textAlign='center';g.fillText('LOST SOCK',85,84);g.fillText('BOARD',85,98);for(let i=0;i<5;i++)R(['#e83858','#3878c8','#f0d040','#58a858','#a858c8'][i],52+i*15,110+(i%2)*12,10,26)},
 basement(){for(let i=0;i<6;i++){B('#f4f0a0',560+i*28,70+(i%2)*14,22,22,2)}g.fillStyle='#303030';g.font='9px sans-serif';g.textAlign='center';['TODO','BUG','BUG','SHIP','???','BUG'].forEach((t,i)=>g.fillText(t,571+i*28,84+(i%2)*14))},
 stand(){B('#f4ecd8',800,GY-160,80,46,3);g.fillStyle='#a83828';g.font='bold 12px sans-serif';g.textAlign='center';g.fillText('TOMATOES',840,GY-140);g.fillStyle='#303030';g.font='11px sans-serif';g.fillText('$1 (face: 60c)',840,GY-124)},
 van(){B('#c8a878',60,GY-140,60,90,3);g.fillStyle='#303030';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('NO',90,GY-110);g.fillText('FISHING',90,GY-96);g.fillText('(no fish)',90,GY-80);R('#685040',88,GY-50,4,50)},
 pier(){for(let i=0;i<3;i++)O('#f4f4f4',300+i*190,GY-36,9,6)},
 cemetery(){g.fillStyle='#3a4458';B('#4a5468',560,GY-230,160,150,6);P(()=>{g.moveTo(550,GY-230);g.lineTo(640,GY-290);g.lineTo(730,GY-230);g.closePath()},'#3a4458');R('#22283a',618,GY-160,44,80);for(const [x,c] of [[150,'#e85878'],[430,'#f0d040'],[800,'#e85878']]){for(let i=0;i<3;i++){O(c,x+i*8-8,GY-46-(i%2)*4,4);R('#3a7a40',x+i*8-9,GY-42,2,12)}}
  for(let i=0;i<2;i++){const x=240+i*360;R('#8a90a0',x-3,GY-120,6,56);R('#8a90a0',x-16,GY-104,32,6)}g.fillStyle='rgba(200,210,230,.22)';for(let i=0;i<5;i++){g.beginPath();g.ellipse((i*230+St.t*8)%(W+200)-100,GY-18,170,20,0,0,7);g.fill()}for(let i=0;i<3;i++){g.fillStyle='#181820';const x=300+i*60;g.beginPath();g.ellipse(x,GY-102,8,6,0,0,7);g.fill();O('#181820',x+6,GY-108,4)}},
 creek(){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;for(let i=0;i<10;i++){const x=(i*97+St.t*30)%W;g.beginPath();g.moveTo(x,GY-30+(i%3)*8);g.lineTo(x+30,GY-30+(i%3)*8);g.stroke()}for(let i=0;i<4;i++){O('#3a8a50',120+i*230,GY-24,16,6);O('#f8a8c8',124+i*230,GY-28,4)}
  for(let i=0;i<9;i++){const x=20+i*14+(i>4?820:0);R('#4a7a38',x,GY-110-(i%3)*12,4,90);O('#8a5a30',x+2,GY-112-(i%3)*12,4,10)}g.strokeStyle='#6a4a30';g.lineWidth=4;g.beginPath();g.moveTo(860,GY-40);g.lineTo(780,GY-150);g.stroke();g.lineWidth=1;g.beginPath();g.moveTo(780,GY-150);g.lineTo(760,GY-40);g.stroke();
  B('#8a6a48',380,GY-200,200,14,4);for(let i=0;i<5;i++)R('#6a4a30',390+i*44,GY-186,6,40)},
 dogpark(){B('#d83838',720,GY-62,22,48,6);B('#d83838',714,GY-48,34,8,3);O('#b82828',731,GY-64,8);B('#4a8a4a',110,GY-150,46,70,4);g.fillStyle='#fff';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('BAGS',133,GY-128);g.fillText('(none)',133,GY-114);R('#3a3a3a',131,GY-80,4,80);O('#f0d040',520,GY-12,7);
  for(let i=0;i<3;i++){const x=(i*310+St.t*(40+i*15))%(W+200)-100;g.fillStyle='rgba(60,50,40,.6)';g.beginPath();g.ellipse(x,GY-86,16,9,0,0,7);g.fill();g.beginPath();g.arc(x+14,GY-92,7,0,7);g.fill();g.fillRect(x-12,GY-82,3,10);g.fillRect(x+8,GY-82,3,10)}},
 office(){B('#7a5030',300,GY-130,360,26,6);R('#5a3820',320,GY-104,14,104);R('#5a3820',626,GY-104,14,104);B('#f4f0e8',340,GY-150,60,22,2);B('#f4f0e8',350,GY-160,60,22,2);O('#2a2a2a',600,GY-142,10,6);R('#c8b040',598,GY-170,4,28);
  B('#6a4a30',60,GY-280,120,220,4);for(let r=0;r<4;r++)for(let i=0;i<5;i++)R(['#c83838','#3878c8','#e8b838','#58a858','#a858c8'][(i+r)%5],70+i*21,GY-270+r*52,16,40);B('#c8a040',320,GY-40,320,16,6);
  B('#c89838',760,60,70,90,4);B('#f0e0c8',770,70,50,70,2);O('#f4d0b8',795,95,12);R('#b8a8e8',785,110,20,26);g.fillStyle='#303030';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('ALSO GLENN',795,164);
  for(let i=0;i<6;i++)R('rgba(255,255,255,.35)',892,95+i*14,98,4)},
 roof(){R('#6a6878',120,GY-260,14,170);B('#8a8898',70,GY-320,110,70,30);for(let i=0;i<4;i++)R('#6a6878',80+i*28,GY-260,6,40);g.fillStyle='#fff';g.font='bold 14px Impact';g.textAlign='center';g.fillText('MB',125,GY-280);
  B('#a8a8b0',640,GY-110,110,70,6);for(let i=0;i<4;i++)R('#787880',650+i*24,GY-100,14,50);R('#585868',820,GY-230,6,170);for(let i=0;i<3;i++)R('#585868',800-i*6,GY-230+i*30,46+i*12,4);
  g.strokeStyle='#303040';g.lineWidth=1.5;g.beginPath();g.moveTo(0,90);g.quadraticCurveTo(W/2,150,W,90);g.stroke();for(let i=0;i<14;i++){const x=i*W/13,y=90+Math.sin(i/13*Math.PI)*45;O(['#ffd040','#ff5878','#58d8ff'][i%3],x,y+6,5)}},
 yard(){for(const x of [160,720]){g.strokeStyle='#e85888';g.lineWidth=3;g.beginPath();g.moveTo(x,GY-4);g.lineTo(x,GY-40);g.stroke();O('#ff70a8',x+4,GY-50,14,10);O('#ff70a8',x+14,GY-70,5);R('#ff70a8',x+12,GY-68,3,16)}
  B('#58b8e8',420,GY-24,140,22,11);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(432,GY-20,116,3);B('#303038',600,GY-90,50,40,8);R('#202028',620,GY-50,4,50);g.fillStyle='rgba(200,200,200,.5)';for(let i=0;i<3;i++){g.beginPath();g.arc(612+i*12,GY-100-((St.t*20+i*10)%30),5,0,7);g.fill()}
  g.strokeStyle='#585858';g.lineWidth=1.5;g.beginPath();g.moveTo(40,GY-190);g.lineTo(380,GY-200);g.stroke();for(let i=0;i<4;i++)B(['#e83858','#f4f4f4','#3878c8','#f0d040'][i],70+i*76,GY-196,40,46,3)},
 church(){for(const bx of[200,640])for(let i=0;i<4;i++){const h=150-Math.abs(i-1.5)*26;R('#a89878',bx+i*30,50+(150-h),22,h);O('#f0d040',bx+11+i*30,50+(150-h),3)}B('#4a3828',90,GY-250,80,90,4);g.fillStyle='#f4f0e8';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('HYMNS',130,GY-230);g.font='bold 14px sans-serif';g.fillText('4  8  15',130,GY-208);g.fillText('16 23',130,GY-188);
  for(let i=0;i<5;i++){R('#f4f0e0',820+i*16,GY-120,6,24);O('#ffc83d',823+i*16,GY-124-Math.sin(St.t*9+i)*1.5,4,6)}},
 lot(){for(let i=0;i<7;i++)R('rgba(255,255,255,.55)',40+i*140,GY+4,6,40);for(let i=0;i<3;i++){const x=180+i*280;g.fillStyle='rgba(255,90,170,.18)';g.beginPath();g.ellipse(x,GY+18,60,8,0,0,7);g.fill()}
  g.strokeStyle='#a8a8b0';g.lineWidth=2.5;for(const x of[100,140]){g.beginPath();rr(x,GY-60,36,30,3);g.stroke();O('#303030',x+6,GY-24,4);O('#303030',x+30,GY-24,4)}P(()=>{g.moveTo(860,GY);g.lineTo(876,GY-44);g.lineTo(892,GY);g.closePath()},'#ff7a28');R('#fff',866,GY-24,20,5)}};
/* each place has its own colour and light */
const GRADE={living:['#ffcf8a',.16],kitchen:['#fff0b0',.12],gas:['#c8f0ff',.14],diner:['#ffd8a0',.14],gutter:['#ff70c8',.18],hall:['#ffe8c0',.12],laundry:['#c0f0ff',.14],basement:['#7080ff',.16],stand:['#ffe890',.12],van:['#ffb070',.14],pier:['#ff9070',.16],lot:['#8070ff',.18],cellar:['#d0a0ff',.18],data:['#60ff90',.14],church:['#fff0c0',.14],cemetery:['#8090c0',.18],yukon:['#ffd090',.12],wall:['#90c8ff',.14],roof:['#ffb080',.14],dogpark:['#c0ff90',.1],yard:['#ffe0a0',.12],office:['#ffe8c0',.12],hoa:['#e0e0ff',.12],lantern:['#9080ff',.18]};
const LAMPS={living:[[805,GY-215]],kitchen:[[480,60]],diner:[[301,178],[701,178]],gutter:[[480,20]],basement:[[485,66]],hall:[[480,30]],laundry:[[480,20]]};
function gradeDraw(){const gr=GRADE[St.set];g.save();g.setTransform(1,0,0,1,0,0);if(gr){g.globalCompositeOperation='soft-light';g.globalAlpha=gr[1]*2.2;g.fillStyle=gr[0];g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=1}
 const c=St.cam;for(const [lx,ly] of (LAMPS[St.set]||[])){if(St.tod!=='night'&&EXT[St.set])continue;const sx=(lx-c.x)*c.z+W/2,sy=(ly-c.y)*c.z+H/2,rad=(St.tod==='night'?220:150)*c.z,gg=g.createRadialGradient(sx,sy,4,sx,sy,rad);gg.addColorStop(0,'rgba(255,214,140,'+(St.tod==='night'?.32:.16)+')');gg.addColorStop(1,'rgba(255,214,140,0)');g.globalCompositeOperation='lighter';g.fillStyle=gg;g.fillRect(sx-rad,sy-rad,rad*2,rad*2);g.globalCompositeOperation='source-over'}
 const v=g.createRadialGradient(W/2,H*.52,H*.42,W/2,H*.52,H*.95);v.addColorStop(0,'rgba(10,6,20,0)');v.addColorStop(1,'rgba(10,6,20,.38)');g.fillStyle=v;g.fillRect(0,0,W,H);g.restore()}
/* depth: a light haze between the set and the people, and soft dark shapes in the foreground */
function depthHaze(){const gr=GRADE[St.set],c=gr?gr[0]:'#ffffff';g.save();g.globalAlpha=.07;g.fillStyle=c;g.fillRect(-200,-200,W+400,GY+200);g.restore()}
const FG={living:()=>{fgLeaf(W-30,GY+70,1)},kitchen:()=>{fgCounter(-40,230,'#d89848',['mug','bowl'])},diner:()=>{fgStool(70);fgStool(W-90)},gutter:()=>{fgStool(60);fgCounter(W-250,300,'#6a3c24',['bottle','bottle','glass'])},gas:()=>{fgCounter(W-200,260,'#8a929a',['chips','chips','can'])},hall:()=>{fgPost(60);fgPost(W-60)},laundry:()=>{fgCounter(-40,220,'#c8d0d8',['basket'])},stand:()=>{fgCounter(W-210,260,'#a87848',['tomato','tomato','tomato'])},pier:()=>{fgPost(40);fgPost(W-40)},basement:()=>{fgCounter(W-220,280,'#4a3a40',['mug','can'])},van:()=>{fgLeaf(30,GY+80,-1)},dogpark:()=>{fgLeaf(30,GY+80,-1);fgLeaf(W-20,GY+80,1)},lot:()=>{fgPost(W-50)}};
/* a soft-focus counter edge across a bottom corner, with a few things on it */
function fgCounter(x,w,c,items){const y=GY+46;g.save();if('filter' in g)g.filter='blur(1.2px)';g.fillStyle=shade(c,.62);g.beginPath();rr(x,y,w,120,10);g.fill();g.fillStyle=shade(c,1.05);g.beginPath();rr(x,y,w,14,7);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+8,y+3,w-16,3);
 items.forEach((k,i)=>{const ix=x+40+i*((w-80)/Math.max(1,items.length-1||1));if(ix<0||ix>W)return;const by=y;
  if(k==='mug'){g.fillStyle='#e8e0d0';g.beginPath();rr(ix-14,by-30,28,30,5);g.fill();g.strokeStyle='#e8e0d0';g.lineWidth=5;g.beginPath();g.arc(ix+15,by-16,8,-1.2,1.2);g.stroke()}
  else if(k==='bowl'){g.fillStyle='#c84838';g.beginPath();g.ellipse(ix,by-8,34,14,0,0,Math.PI);g.fill();for(let q=0;q<3;q++){g.fillStyle=['#f0d040','#58a838','#e86838'][q];g.beginPath();g.arc(ix-16+q*16,by-14,9,0,7);g.fill()}}
  else if(k==='bottle'){g.fillStyle='rgba(40,110,70,.95)';g.beginPath();rr(ix-10,by-46,20,46,6);g.fill();g.fillRect(ix-4,by-64,8,20);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(ix-6,by-40,3,30)}
  else if(k==='glass'){g.fillStyle='rgba(220,240,255,.55)';g.beginPath();rr(ix-11,by-32,22,32,4);g.fill();g.fillStyle='rgba(240,190,60,.8)';g.fillRect(ix-9,by-18,18,16)}
  else if(k==='chips'){g.fillStyle=i%2?'#e84838':'#3878c8';g.beginPath();rr(ix-16,by-44,32,44,6);g.fill();g.fillStyle='#f0d040';g.fillRect(ix-10,by-30,20,8)}
  else if(k==='can'){g.fillStyle='#58b858';g.beginPath();rr(ix-9,by-30,18,30,4);g.fill();g.fillStyle='#d8e0e8';g.fillRect(ix-9,by-30,18,4)}
  else if(k==='basket'){g.fillStyle='#d8b878';g.beginPath();rr(ix-34,by-34,68,34,8);g.fill();g.fillStyle='#e85878';g.fillRect(ix-24,by-42,20,12);g.fillStyle='#58a8e8';g.fillRect(ix+2,by-40,22,10)}
  else if(k==='tomato'){g.fillStyle='#e03828';g.beginPath();g.arc(ix,by-12,13,0,7);g.fill();g.fillStyle='#58a838';g.fillRect(ix-3,by-27,6,6)}});
 g.restore()}
function fgStool(x){g.save();if('filter' in g)g.filter='blur(1.2px)';g.fillStyle='#2a2030';g.fillRect(x-6,GY+40,12,90);g.fillStyle='#c83848';g.beginPath();g.ellipse(x,GY+40,40,14,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.ellipse(x-8,GY+36,18,4,0,0,7);g.fill();g.restore()}
function fgPost(x){g.save();if('filter' in g)g.filter='blur(1px)';g.fillStyle='rgba(60,40,30,.95)';g.fillRect(x-10,GY-40,20,200);g.fillStyle='#c8a040';g.beginPath();g.arc(x,GY-40,14,0,7);g.fill();g.restore()}
function fgLeaf(x,y,d){g.save();if('filter' in g)g.filter='blur(1.5px)';g.fillStyle='rgba(40,90,50,.92)';for(let i=0;i<6;i++){g.save();g.translate(x,y);g.rotate(d*(-1.2+i*.28)+Math.sin(St.t*.8+i)*.03);g.beginPath();g.ellipse(0,-70,18,80,0,0,7);g.fill();g.restore()}g.restore()}
let BLOOM=null,DOTS=null;
function finishDraw(){if(St.reduced)return;g.save();g.setTransform(1,0,0,1,0,0);
 try{if(!BLOOM){BLOOM=document.createElement('canvas');BLOOM.width=120;BLOOM.height=68}const bx=BLOOM.getContext('2d');bx.clearRect(0,0,120,68);bx.drawImage(St.canvas,0,0,120,68);g.globalCompositeOperation='screen';g.globalAlpha=.13;g.imageSmoothingEnabled=true;g.drawImage(BLOOM,0,0,W,H);
  g.globalCompositeOperation='soft-light';g.globalAlpha=.18;g.drawImage(St.canvas,0,0)}catch(e){}
 try{if(!DOTS){const c=document.createElement('canvas');c.width=c.height=6;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,1)';x.beginPath();x.arc(3,3,1,0,7);x.fill();DOTS=g.createPattern(c,'repeat')}g.globalCompositeOperation='multiply';g.globalAlpha=.045;g.fillStyle=DOTS;g.fillRect(0,0,W,H)}catch(e){}
 g.restore()}
function pipDraw(){const p=St.pip;if(p.k<.01||!p.act)return;const pw=190,ph=176,x=16-(1-p.k)*(pw+40),y=16;g.setTransform(1,0,0,1,0,0);
 g.fillStyle='rgba(8,4,16,.5)';g.beginPath();rr(x+5,y+7,pw,ph,16);g.fill();g.save();g.beginPath();rr(x,y,pw,ph,16);g.clip();
 const gr=g.createLinearGradient(0,y,0,y+ph);gr.addColorStop(0,'#2a0f3a');gr.addColorStop(1,'#0c0614');g.fillStyle=gr;g.fillRect(x,y,pw,ph);
 for(let i=0;i<3;i++){const ax=x+pw*(.2+i*.3)+Math.sin(St.t*1.3+i*2)*30;g.fillStyle=['rgba(255,79,139,.22)','rgba(63,208,192,.2)','rgba(255,200,61,.2)'][i];g.beginPath();g.moveTo(ax-8,y);g.lineTo(ax+8,y);g.lineTo(ax+60,y+ph);g.lineTo(ax-60,y+ph);g.closePath();g.fill()}
 const a=p.act;a.face=1;g.save();g.translate(x+pw/2,y+ph+112-Math.abs(Math.sin(St.t*6.86))*(a.talk?6:2));g.scale(1.05,1.05);try{SPECIAL.robot(LOOKS.cache,a)}catch(e){}g.restore();
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x,y+ph-26,pw,26);g.fillStyle='#fff';g.font='bold 14px sans-serif';g.textAlign='left';g.fillText('LIL CACHE',x+28,y+ph-8);g.fillStyle=Math.sin(St.t*5)>0?'#f04848':'#802828';g.beginPath();g.arc(x+15,y+ph-13,5,0,7);g.fill();g.fillStyle='#ffc83d';g.textAlign='right';g.fillText('LIVE',x+pw-10,y+ph-8);
 g.restore();g.lineWidth=5;g.strokeStyle='#ff4f8b';g.beginPath();rr(x,y,pw,ph,16);g.stroke()}
function boothDraw(){const b=St.booth;if(b.k<.01)return;const n=b.ids.length,pw=n>1?330:210,ph=214,x=W-pw-16+(1-b.k)*(pw+50),y=16;g.setTransform(1,0,0,1,0,0);
 g.fillStyle='rgba(8,4,16,.5)';g.beginPath();rr(x+5,y+7,pw,ph,16);g.fill();g.save();g.beginPath();rr(x,y,pw,ph,16);g.clip();
 const gr=g.createLinearGradient(0,y,0,y+ph);gr.addColorStop(0,'#1a2a58');gr.addColorStop(1,'#3a2a68');g.fillStyle=gr;g.fillRect(x,y,pw,ph);g.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<8;i++)g.fillRect(x+i*48-((St.t*14)%48),y,20,ph);
 b.ids.forEach((id,i)=>{const a=b.act[id],L=LOOKS[id]||{};g.save();g.translate(x+(n>1?(i?pw*.72:pw*.28):pw/2),y+ph+18-a.oy);g.scale(1.02,1.02);a.face=n>1?(i?-1:1):1;human(L,a);g.restore()});
 B('#584030',x-6,y+ph-44,pw+12,60,4);B('#785838',x-6,y+ph-52,pw+12,14,4);if(n>1){O('#e8c088',x+pw-70,y+ph-56,22,8);O('#a86838',x+pw-70,y+ph-60,17,6)}else{B('#383838',x+pw/2+40,y+ph-90,10,44,4);O('#585858',x+pw/2+45,y+ph-96,11)}
 g.restore();g.lineWidth=5;g.strokeStyle=n>1?'#ffc83d':'#3fd0c0';g.beginPath();rr(x,y,pw,ph,16);g.stroke();
 g.fillStyle=n>1?'#ffc83d':'#3fd0c0';g.beginPath();rr(x+12,y+10,n>1?142:128,24,6);g.fill();g.fillStyle='#1b1424';g.font='bold 15px Impact, sans-serif';g.textAlign='left';g.fillText(n>1?'THE BOOTH · LIVE':'SIDELINE · LIVE',x+20,y+27);
 g.fillStyle='#e83848';g.beginPath();g.arc(x+pw-22,y+22,6+Math.sin(St.t*6)*1.5,0,7);g.fill()}
function haze(){const k=St.fx.hazeK;g.fillStyle='rgba(200,225,190,'+(.2*k)+')';g.fillRect(0,0,W,H);for(let i=0;i<9;i++){const x=(i*173+St.t*(14+i*3))%(W+300)-150,y=110+((i*97)%300)+Math.sin(St.t*.6+i)*30,r=110+(i%4)*40,gr=g.createRadialGradient(x,y,10,x,y,r);gr.addColorStop(0,'rgba(235,245,225,'+(.3*k)+')');gr.addColorStop(1,'rgba(235,245,225,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}}
/* the recap reel looks like an old tape */
function reelDraw(lab){g.save();g.globalCompositeOperation='multiply';g.fillStyle='rgba(255,214,170,.9)';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.fillStyle='rgba(0,0,0,.09)';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1.5);
 const band=((St.t*90)%(H+80))-40;g.fillStyle='rgba(255,255,255,.07)';g.fillRect(0,band,W,22);g.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<6;i++)g.fillRect(Math.random()*W,band+Math.random()*22,30+Math.random()*90,1.5);
 g.font='bold 30px "Courier New",monospace';g.textAlign='left';g.lineWidth=5;g.strokeStyle='rgba(0,0,0,.6)';const t1=(Math.floor(St.t*2)%2?'\u25c0\u25c0 ':'   ')+'PREVIOUSLY';g.textAlign='right';g.strokeText(t1,W-40,62);g.fillStyle='#f4f0e8';g.fillText(t1,W-40,62);
 let fs=20;const t2=String(lab).length>78?String(lab).slice(0,76)+'…"':String(lab);g.font='bold 20px "Courier New",monospace';while(fs>12&&g.measureText(t2).width>W*.72){fs--;g.font='bold '+fs+'px "Courier New",monospace'}g.strokeText(t2,W-40,94);g.fillText(t2,W-40,94);g.restore()}
/* ---------- set life: small things moving in every main set ---------- */
const cloud=(x,y,s)=>{g.fillStyle='rgba(255,255,255,.78)';g.beginPath();g.ellipse(x,y,34*s,13*s,0,0,7);g.ellipse(x+24*s,y-8*s,22*s,14*s,0,0,7);g.ellipse(x-22*s,y-4*s,18*s,11*s,0,0,7);g.fill()};
const drift=(t,sp,off,span)=>((t*sp+off)%(span+240))-120;
const bird=(x,y,s,t)=>{g.strokeStyle=K;g.lineWidth=2.5;const f=Math.sin(t*10)*5*s;g.beginPath();g.moveTo(x-10*s,y-f);g.quadraticCurveTo(x-4*s,y-6*s,x,y);g.quadraticCurveTo(x+4*s,y-6*s,x+10*s,y-f);g.stroke()};
const steam=(x,y,t,n)=>{for(let i=0;i<(n||3);i++){const k=(t*.5+i/(n||3))%1;g.fillStyle='rgba(255,255,255,'+(.45*(1-k))+')';g.beginPath();g.arc(x+Math.sin(t*2+i*2+k*5)*8,y-k*60,5+k*10,0,7);g.fill()}};
const clock=(x,y,r,t)=>{O('#f8f4e8',x,y,r);g.strokeStyle=K;g.lineWidth=3;const s=Math.floor(t)%60,m=t/60;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(m)*r*.5,y-Math.cos(m)*r*.5);g.stroke();g.lineWidth=1.5;g.strokeStyle='#c83838';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(s/60*6.283)*r*.8,y-Math.cos(s/60*6.283)*r*.8);g.stroke()};
const bug=(x,y,t,c)=>{const bx=x+Math.sin(t*1.7)*40+Math.sin(t*5.3)*10,by=y+Math.cos(t*2.3)*22+Math.sin(t*7)*6;O(c||'#f0c838',bx,by,5,4);g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(bx-2,by-5,3,5*Math.abs(Math.sin(t*40)),0,0,7);g.ellipse(bx+2,by-5,3,5*Math.abs(Math.sin(t*40+1)),0,0,7);g.fill()};
const LIFE={
 living(t){clock(480,78,22,t);g.save();g.beginPath();g.rect(90,90,190,150);g.clip();cloud(drift(t,9,0,190)+90,130,.7);bird(drift(t,40,300,190)+90,170+Math.sin(t)*8,.8,t);g.restore();
  g.save();g.translate(905,GY-30);g.rotate(Math.sin(t*1.3)*.05);B('#c86838',-18,0,36,28,5);for(let i=0;i<5;i++){g.save();g.rotate(-1+i*.5+Math.sin(t*1.6+i)*.06);g.fillStyle='#58a838';g.beginPath();g.ellipse(0,-34,8,30,0,0,7);g.fill();g.restore()}g.restore()},
 stand(t){for(let i=0;i<3;i++)cloud(drift(t,7+i*3,i*420,W),40+i*26,.9-i*.15);bug(300,GY-200,t,'#f0c838');bug(640,GY-190,t+3,'#f0c838');{const x=drift(t,30,200,W),y=GY-230+Math.sin(t*3)*30;g.fillStyle='#f08838';g.beginPath();g.ellipse(x-6,y,7,10*Math.abs(Math.sin(t*12)),0,0,7);g.ellipse(x+6,y,7,10*Math.abs(Math.sin(t*12)),0,0,7);g.fill()}},
 van(t){for(let i=0;i<2;i++)cloud(drift(t,6+i*4,i*500,W),50+i*40,.9);for(let i=0;i<3;i++){const k=(t*.4+i/3)%1;g.strokeStyle='rgba(255,255,255,'+(.5*(1-k))+')';g.lineWidth=2;g.beginPath();g.ellipse(150+i*30,GY-50,10+k*50,3+k*8,0,0,7);g.stroke()}
  for(let i=0;i<2;i++){const x=90+i*90+Math.sin(t*.4+i*2)*40,y=GY-58+Math.sin(t*2+i)*2;O('#f8f8f0',x,y,14,8);O('#2a8a48',x+(i?-10:10),y-10,7);g.fillStyle='#f0a838';g.fillRect(x+(i?-21:15),y-11,7,3)}bird(drift(t,26,100,W),90+Math.sin(t*.7)*12,.8,t)},
 gas(t){const fl=Math.sin(t*23)>.93||Math.sin(t*1.1)>.995;g.fillStyle=fl?'rgba(20,20,40,.18)':'rgba(255,255,240,.10)';g.fillRect(0,0,W,GY);B(fl?'#c8c8b8':'#fffff0',380,4,200,8,4);
  g.save();g.beginPath();g.rect(712,164,66,60);g.clip();for(let i=0;i<4;i++){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.beginPath();g.arc(745,194,8+i*7,t*3+i,t*3+i+2.2);g.stroke()}g.restore();bug(560,140,t*1.4,'#303030')},
 hall(t){g.fillStyle='rgba(255,250,220,.08)';for(const x of[200,560]){g.beginPath();g.moveTo(x,0);g.lineTo(x+90,0);g.lineTo(x+220,GY);g.lineTo(x+60,GY);g.closePath();g.fill()}g.fillStyle='rgba(255,255,230,.6)';for(let i=0;i<14;i++){const x=(i*71+Math.sin(t*.3+i)*30+t*6)%W,y=(i*47+t*(4+i%3))%GY;g.fillRect(x,y,2.5,2.5)}},
 pier(t){for(let i=0;i<3;i++)bird(drift(t,28+i*6,i*330,W),70+i*24+Math.sin(t*.8+i)*14,1-i*.15,t+i);g.fillStyle='rgba(255,255,255,.4)';for(let i=0;i<10;i++){const x=(i*101+t*24)%W;g.fillRect(x,GY-110+i*9,24+Math.sin(t*2+i)*8,2)}
  {const x=drift(t,5,300,W),y=GY-118+Math.sin(t*1.2)*2;g.save();g.translate(x,y);g.rotate(Math.sin(t*1.2)*.05);B('#f4f4f4',-22,-6,44,10,4);R(K,-1,-36,2,30);P(()=>{g.moveTo(1,-34);g.lineTo(18,-10);g.lineTo(1,-10);g.closePath()},'#f4f4f4',2);g.restore()}},
 gutter(t){g.save();g.translate(480,24);g.rotate(t*2.2);for(let i=0;i<4;i++){g.rotate(Math.PI/2);B('#584848',-6,0,12,58,4)}g.restore();O('#484040',480,24,9);
  for(let i=0;i<4;i++){const k=(t*.12+i/4)%1;g.fillStyle='rgba(220,200,230,'+(.12*(1-k))+')';g.beginPath();g.ellipse(200+i*170+Math.sin(t*.5+i)*30,GY-200-k*160,40+k*60,14+k*20,0,0,7);g.fill()}},
 kitchen(t){steam(425,GY-206,t,4);g.save();g.beginPath();g.rect(410,70,150,110);g.clip();cloud(drift(t,10,40,150)+410,110,.6);g.restore();clock(620,92,18,t)},
 diner(t){g.save();g.beginPath();g.rect(470,40,420,96);g.clip();for(let i=0;i<2;i++){const dir=i?-1:1,x=dir>0?drift(t,140,i*600,420)+470:890-drift(t,110,i*300,420),c=['#e83838','#3878c8'][i];B(c,x-40,92,80,26,10);B(c,x-24,76,46,22,8);O('#282830',x-24,120,9);O('#282830',x+24,120,9)}g.restore();
  for(const x of[220,740]){g.save();g.translate(x,14);g.scale(1,.3);g.rotate(t*4);for(let i=0;i<3;i++){g.rotate(2.094);B('#685848',-5,0,10,70,4)}g.restore();O('#584838',x,14,7)}steam(160,GY-120,t,2)},
 laundry(t){for(let i=0;i<7;i++){const k=(t*.15+i/7)%1,x=60+i*130+Math.sin(t+i)*20,y=GY-40-k*300;g.strokeStyle='rgba(255,255,255,'+(.7*(1-k))+')';g.lineWidth=2;g.beginPath();g.arc(x,y,6+(i%3)*3,0,7);g.stroke()}},
 basement(t){for(let i=0;i<3;i++){g.save();g.beginPath();g.rect(144+i*104,GY-208,84,62);g.clip();for(let j=0;j<9;j++){const y=GY-208+((j*9-t*(14+i*5))%81+81)%81;g.fillStyle=['#58e870','#58b8ff','#f8e038'][(i+j)%3];g.fillRect(150+i*104+(j*13)%20,y,18+(j*29+i*7)%40,3)}g.restore()}
  O(Math.sin(t*4)>0?'#58e870':'#1a3a20',470,GY-30,4)},
 lantern(t){for(let i=0;i<30;i++){const a=.3+.7*Math.abs(Math.sin(t*(.7+i%5*.3)+i));g.fillStyle='rgba(255,255,240,'+a+')';g.fillRect((i*131)%W,(i*67)%(GY-200),2.5,2.5)}for(let i=0;i<8;i++){const x=(i*127+Math.sin(t*.6+i)*60+W)%W,y=GY-60-((i*37+Math.sin(t*.8+i*2)*40)%150),a=Math.max(0,Math.sin(t*2.5+i*1.7));g.fillStyle='rgba(220,255,120,'+a+')';g.beginPath();g.arc(x,y,3.5,0,7);g.fill();g.fillStyle='rgba(220,255,120,'+(a*.25)+')';g.beginPath();g.arc(x,y,10,0,7);g.fill()}},
 data(t){for(let i=0;i<6;i++){const x=40+i*80+(i>2?400:0);for(let j=0;j<14;j++){const on=Math.sin(t*(3+(i*7+j)%5)+j*1.3+i)>.2;g.fillStyle=on?((i+j)%4?'#58e870':'#f8a838'):'#1a2a20';g.fillRect(x+10+(j%3)*16,104+Math.floor(j/3)*44,8,4)}}}
};
St.draw=function(){if(!g)return;if(St.est){estabDraw();return}if(St.fx.ft)return ftDraw();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);const c=St.cam,F=St.fx;g.translate(W/2+(F.shake>0?(Math.random()-.5)*26*F.shake:0),H/2+(F.shake>0?(Math.random()-.5)*20*F.shake:0));g.rotate(c.rot||0);g.scale(c.z,c.z);g.translate(-c.x,-c.y);
 (SETS[St.set]||SETS.living)();try{DECOR[St.set]&&DECOR[St.set]()}catch(e){}try{bgLife()}catch(e){}if(LIFE[St.set])try{g.save();LIFE[St.set](St.t);g.restore()}catch(e){g.restore()}
 /* background life: something is always going on behind them */
 {const t=St.t,am=St.amb;
  if(am==='sprout'){for(let i=0;i<2;i++){const x=((t*(70+i*35)+i*500)%(W+300))-150,y=GY-34+Math.abs(Math.sin(t*9+i))*-7;g.save();g.translate(x,y);O(['#f09038','#58a8e8'][i],0,0,9,8);g.fillStyle='#58a838';g.beginPath();g.ellipse(4,-11,6,3,-.6,0,7);g.fill();g.fillStyle=K;g.fillRect(-4,-2,2,3);g.fillRect(2,-2,2,3);if(i===0){g.fillStyle='#f0d048';g.fillRect(-3,-18,7,5)}g.restore()}}
  else if(am==='goose'){const x=W+80-((t*120)%(W+400)),y=110+Math.sin(t*2)*18;g.save();g.translate(x,y);O('#f4f4f4',0,0,22,10);O('#f4f4f4',-22,-6,7,6);B('#f08828',-36,-7,10,4,2);const fl=Math.sin(t*14)*16;P(()=>{g.moveTo(-6,-4);g.lineTo(8,-22-fl);g.lineTo(14,-4);g.closePath()},'#e8e8e8',3);g.restore()}
  else if(am==='blimp'){const x=((t*22)%(W+420))-210;g.save();g.translate(x,84+Math.sin(t*.7)*8);O('#d8d0e8',0,0,110,36);B('#585068',-22,30,44,16,5);g.fillStyle='#c8202c';g.font='bold 20px Impact, sans-serif';g.textAlign='center';g.fillText("EAT AT TONY'S",0,7);g.restore()}
  else if(am==='snow'){g.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<46;i++){const x=(i*137+Math.sin(t+i)*20)%W,y=((t*(40+i%5*14)+i*61)%(GY+20));g.fillRect(x,y,3,3)}}
  else if(am==='dale'){const k=Math.sin(t*.55);if(k>.35){const up=Math.min(1,(k-.35)*5),x=W-64,y=GY-150+((1-up)*150);g.save();g.translate(x,y);B('#e8c0a0',-30,0,60,150,24);B('#786048',-32,-6,64,22,10);eyes(-4,44,12,8,{blink:0,expr:'side',emo:''},-1);g.lineWidth=4;g.strokeStyle=K;g.beginPath();g.moveTo(-14,72);g.lineTo(8,72);g.stroke();O('#f4f4f4',-34,100,20,9);O('#e89838',-34,98,15,5);g.restore()}}
  else if(am==='dust'){g.fillStyle='rgba(255,244,210,.35)';for(let i=0;i<26;i++){const x=(i*173+Math.sin(t*.3+i)*60)%W,y=60+((i*89+t*(6+i%4*3))%(GY-80));g.fillRect(x,y,2,2)}}
  else if(am==='leaves'){for(let i=0;i<9;i++){const x=((i*211+t*(30+i*6))%(W+80))-40,y=((t*(38+i*7)+i*93)%(GY+20)),r=Math.sin(t*3+i);g.save();g.translate(x+Math.sin(t*2+i)*24,y);g.rotate(r);g.fillStyle=['#d88a2c','#c8502a','#e8c040'][i%3];g.beginPath();g.ellipse(0,0,7,3.5,0,0,7);g.fill();g.restore()}}
  else if(am==='rain'){g.strokeStyle='rgba(200,220,255,.45)';g.lineWidth=2;g.beginPath();for(let i=0;i<70;i++){const x=(i*97+t*60)%W,y=((t*(520+i%5*40)+i*57)%(GY+40))-20;g.moveTo(x,y);g.lineTo(x-6,y+16)}g.stroke()}
  else if(am==='sparkle'){for(let i=0;i<18;i++){const k=Math.abs(Math.sin(t*2.4+i*1.7));if(k<.55)continue;const x=(i*157)%W,y=40+((i*71)%(GY-90)),s=2+k*5;g.fillStyle='rgba(255,236,150,'+k+')';g.beginPath();g.moveTo(x,y-s*2);g.lineTo(x+s*.5,y-s*.5);g.lineTo(x+s*2,y);g.lineTo(x+s*.5,y+s*.5);g.lineTo(x,y+s*2);g.lineTo(x-s*.5,y+s*.5);g.lineTo(x-s*2,y);g.lineTo(x-s*.5,y-s*.5);g.closePath();g.fill()}}
  else if(am==='flicker'&&Math.sin(t*1.3)>.92&&Math.sin(t*40)>0){g.fillStyle='rgba(8,4,20,.35)';g.fillRect(0,0,W,GY)}}
 /* Cache's spawns: small, bad copies of him, hopping about for a few seconds */
 for(const m of St.minis){m.t+=1/60;m.x+=(m.tx-m.x)*.06;const al=Math.min(1,m.t*3,(m.life-m.t)*2);if(al<=0)continue;g.save();g.globalAlpha=Math.max(0,al);g.translate(m.x,GY+6-Math.abs(Math.sin(St.t*7+m.ph))*16);g.scale(.36,.36);try{SPECIAL.robot(LOOKS.cache,{face:m.tx>m.x?1:-1,talk:0,tp:0,blink:0,expr:'',emo:'',wp:0,walk:false,act:null,hold:null,ph:m.ph,oy:0,sx:0})}catch(e){}g.restore()}St.minis=St.minis.filter(m=>m.t<m.life);
 /* extras: the town's anonymous public, in the back of public places */
 if(CROWD[St.set]){const n=CROWD[St.set];for(let i=0;i<n;i++){const x=90+i*(W-180)/Math.max(1,n-1)+((i*53)%40)-20,sc=.42+((i*7)%3)*.04,by=GY-118-((i*11)%14),bob=Math.sin(St.t*1.6+i*1.9)*2,turn=Math.sin(St.t*.4+i*2.3)>.92?-1:1,col=['#4a4058','#5a4a40','#3a4a58','#584048','#40504a'][i%5];
  g.save();g.translate(x,by+bob);g.scale(sc*turn,sc);g.globalAlpha=.75;B(col,-26,0,52,84,16);O(shade(col,1.25),0,-26,26,28);g.fillStyle='rgba(20,12,30,.6)';g.beginPath();g.arc(8,-28,3,0,7);g.fill();g.beginPath();g.arc(-6,-28,3,0,7);g.fill();g.restore()}}
 depthHaze();
 const order=St.actors.slice().sort((a,b)=>(a.id===St.speaker)-(b.id===St.speaker));for(const a of order)drawActor(a);
 if(FG[St.set]&&!St.fx.ft)try{FG[St.set]()}catch(e){}
 for(const p of St.parts){const al=Math.min(p.a||1,p.life*2*(p.a||1));if(p.k==='spark'){g.globalAlpha=al;g.strokeStyle=p.c;g.lineWidth=2.5;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);g.stroke();continue}if(p.gr){const r=p.r||5,gg=g.createRadialGradient(p.x-r*.3,p.y-r*.3,r*.1,p.x,p.y,r);gg.addColorStop(0,p.c);gg.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=al*.9;g.fillStyle=gg;g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill();continue}g.fillStyle=p.c;g.globalAlpha=al;g.beginPath();g.arc(p.x,p.y,p.r||5,0,7);g.fill()}g.globalAlpha=1;
 for(const it of St.items){const k=Math.min(1,it.t/it.dur),x=it.x+(it.tx-it.x)*k,y=it.y+(it.ty-it.y)*k-Math.sin(k*Math.PI)*90;g.save();g.translate(x,y);g.rotate(k*(it.spin||0));PROPS[it.kind]&&PROPS[it.kind](1,{});g.restore()}
 g.setTransform(1,0,0,1,0,0);
 gradeDraw();
 if(St.tod==='night'){g.globalCompositeOperation='multiply';g.fillStyle=EXT[St.set]?'#8a92d4':'#b8bce6';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.fillStyle='rgba(20,20,80,.12)';g.fillRect(0,0,W,H)}else if(St.tod==='sunset'){g.globalCompositeOperation='multiply';g.fillStyle='#ffd2a6';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
 /* Sav's light: the colours calm down and a warm beam comes from outside */
 if(F.calmK>.02){const k=F.calmK,a=St.actors.find(q=>q.id==='sav'),sx=((a?a.x:770)-c.x)*c.z+W/2;g.globalCompositeOperation='saturation';g.fillStyle='rgba(128,128,128,'+(.55*k)+')';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'rgba(255,246,216,'+(.5*k)+')');bg.addColorStop(1,'rgba(255,246,216,'+(.1*k)+')');g.fillStyle=bg;g.beginPath();g.moveTo(sx-58*c.z,0);g.lineTo(sx+58*c.z,0);g.lineTo(sx+135*c.z,H);g.lineTo(sx-135*c.z,H);g.closePath();g.fill();g.globalCompositeOperation='source-over';const rg=g.createRadialGradient(W/2,H*.3,40,W/2,H*.3,W*.7);rg.addColorStop(0,'rgba(255,250,230,'+(.2*k)+')');rg.addColorStop(1,'rgba(255,246,216,0)');g.fillStyle=rg;g.fillRect(0,0,W,H)}
 /* cartoon transitions into the new scene: an iris, a wipe or a spinning star */
 if(St.trans){const T=St.trans,p=Math.min(1,T.t/.62),e=p*p*(3-2*p);g.fillStyle='#0c0814';
  if(T.k==='iris'){g.beginPath();g.rect(0,0,W,H);g.arc(W/2,H*.48,e*Math.hypot(W,H)*.56,0,7,true);g.fill('evenodd')}
  else if(T.k==='wipe'){const x=e*(W+220)-110;g.beginPath();g.moveTo(x,0);g.lineTo(W,0);g.lineTo(W,H);g.lineTo(x-110,H);g.closePath();g.fill();g.fillStyle='#ffc83d';g.beginPath();g.moveTo(x-14,0);g.lineTo(x,0);g.lineTo(x-110,H);g.lineTo(x-124,H);g.closePath();g.fill()}
  else if(T.k==='blinds'){for(let i=0;i<9;i++){const hh=H/9,k=Math.max(0,Math.min(1,e*1.6-i*.06));g.fillRect(0,i*hh+hh*k,W,hh*(1-k)+1)}}
  else if(T.k==='burst'){const cs=['#ff4f8b','#ffc83d','#3fd0c0','#8c5aff'];for(let i=0;i<16;i++){const an=i/16*6.283+e*1.2;g.fillStyle=i%2?'#0c0814':cs[i%4];g.globalAlpha=1-e;g.beginPath();g.moveTo(W/2,H/2);g.arc(W/2,H/2,Math.hypot(W,H),an,an+6.283/16);g.closePath();g.fill()}g.globalAlpha=1}
  else if(T.k==='logo'){g.globalAlpha=Math.min(1,(1-e)*2.2);g.fillRect(0,0,W,H);g.globalAlpha=1;g.save();g.translate(W/2,H/2);g.rotate((1-e)*6.283);const sc=.4+e*3.2;g.scale(sc,sc);g.font='bold 54px Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#ff4f8b';g.strokeText('MB',0,0);g.fillStyle='#ffc83d';g.fillText('MB',0,0);g.restore()}
  else{const r=e*980,rot=e*2.4;g.beginPath();g.rect(0,0,W,H);for(let i=0;i<10;i++){const an=rot+i*Math.PI/5,rad=i%2?r*.45:r;const px=W/2+Math.cos(an)*rad,py=H/2+Math.sin(an)*rad;if(i)g.lineTo(px,py);else g.moveTo(px,py)}g.closePath();g.fill('evenodd')}}
 /* stylization: spotlight for confessionals, speed lines for shouting, sepia and scratches for cutaways, letterbox, cut flash */
 if(F.spot){const a=St.actors.find(q=>q.id===F.spot);if(a){const sx=(a.x-c.x)*c.z+W/2,sy=((a.top||GY-180)+70-c.y)*c.z+H/2,sp=g.createRadialGradient(sx,sy,90*c.z,sx,sy,230*c.z);sp.addColorStop(0,'rgba(10,6,24,0)');sp.addColorStop(1,'rgba(10,6,24,.82)');g.fillStyle=sp;g.fillRect(0,0,W,H)}}
 if(F.lines>0){g.save();g.translate(W/2,H/2);g.fillStyle='rgba(255,255,255,'+Math.min(.75,F.lines*1.4)+')';for(let i=0;i<46;i++){const an=i/46*6.283+Math.sin(St.t*40+i)*.03,r0=230+((i*37+Math.floor(St.t*24)*13)%90),w=.012+(i%3)*.008;g.beginPath();g.moveTo(Math.cos(an)*r0,Math.sin(an)*r0*.62);g.lineTo(Math.cos(an-w)*900,Math.sin(an-w)*900);g.lineTo(Math.cos(an+w)*900,Math.sin(an+w)*900);g.fill()}g.restore()}
 if(F.sepia){g.fillStyle='rgba(176,124,52,.3)';g.fillRect(0,0,W,H);g.globalCompositeOperation='multiply';g.fillStyle='rgba(214,180,130,.55)';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.fillStyle='rgba(255,245,220,.35)';for(let i=0;i<5;i++){const x=(Math.floor(St.t*12)*97+i*211)%W;g.fillRect(x,0,1,H)}g.strokeStyle='rgba(30,16,8,.85)';g.lineWidth=26;g.strokeRect(0,0,W,H);g.fillStyle='#f3ead6';g.font='bold 20px Impact, sans-serif';g.textAlign='left';g.fillText('CUTAWAY',30,44)}
 const v=g.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H*.95);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(10,5,20,.45)');g.fillStyle=v;g.fillRect(0,0,W,H);
 if(F.hazeK>.02)haze();
 finishDraw();if(F.beams)beamsDraw();if(F.tint)tintDraw(F.tint);whipDraw();
 grain();
 if(F.reel)reelDraw(F.reel);
 pipDraw();
 if(F.barsK>.01){g.fillStyle='#07040d';const bh=H*.115*F.barsK;g.fillRect(0,0,W,bh);g.fillRect(0,H-bh,W,bh)}
 boothDraw();
 if(F.flash>0){g.fillStyle='rgba(255,255,255,'+Math.min(1,F.flash)+')';g.fillRect(0,0,W,H)}
 /* Zeke pushed a patch: the picture tears */
 if(F.glitch>0){const k=Math.min(1,F.glitch);try{for(let i=0;i<10;i++){const y=Math.floor(Math.random()*H),h=8+Math.floor(Math.random()*48),dx=(Math.random()-.5)*170*k;g.drawImage(St.canvas,0,y,W,h,dx,y,W,h)}}catch(e){}g.globalCompositeOperation='screen';g.fillStyle=['rgba(255,0,80,.16)','rgba(0,255,220,.16)','rgba(90,60,255,.16)'][Math.floor(St.t*18)%3];g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.fillStyle='#07040d';g.fillRect(16,H-50,190,30);g.fillStyle='#7cf7c8';g.font='bold 18px monospace';g.textAlign='left';g.fillText('PATCHING'+'...'.slice(0,1+Math.floor(St.t*6)%3),26,H-29)}
 if(St.fade>0){g.fillStyle='rgba(12,8,20,'+St.fade+')';g.fillRect(0,0,W,H)}};
/* a head-and-shoulders portrait for cards and the menu */
St.portrait=function(id,size){const c=document.createElement('canvas');c.width=c.height=size;const old=g,L=LOOKS[id]||{};g=c.getContext('2d');const a=mk(id,0);a.face=1;
 const big=L.kind==='shell'||L.kind==='eye'||L.kind==='neck'||L.kind==='goose'||L.kind==='head'||L.kind==='snake';const sc=size/(big?270:L.kind==='dog'?150:L.kind?230:150);
 g.fillStyle=(LE.CAST[id]||{}).col||'#888';g.fillRect(0,0,size,size);g.translate(size/2,size*(big?1.02:L.kind==='dog'?1.05:L.kind?1.06:1.42));g.scale(sc,sc);if(L.kind)SPECIAL[L.kind](L,a);else human(L,a);g=old;return c};
})();
