/* =====================================================================
   ERIN'S PHONE GAMES: three little mobile games Erin loves.
   SPROUT POP (match three), BLOOM MERGE (merge board with orders),
   TINY DINER (cooking orders against the clock). Erin only: Will's
   phone has nothing installed. Progress lives in S.eg.
   ===================================================================== */
PTABS.push('GAMES');
const EGT=PTABS.length-1;
const egInit=()=>{if(!S.eg)S.eg={swap:{lv:1,best:0,wins:0},merge:{lv:1,xp:0,b:null,e:30,eAt:0,orders:null,made:0,top:0},cook:{lv:1,best:0,stars:0,served:0},daily:0,streak:0,plays:0,watch:0};return S.eg};
const isErinPhone=()=>!!P&&P.who==='ERIN';
const EGAMES=[{k:'swap',n:'SPROUT POP',sub:'MATCH THREE',c:'#f078c0'},{k:'merge',n:'BLOOM MERGE',sub:'MERGE + ORDERS',c:'#58c048'},{k:'cook',n:'TINY DINER',sub:'COOKING RUSH',c:'#f8a030'}];
const egMin=()=>S.day*1440+S.min;
const EGW=150,EGH=172,egX=()=>Math.round(W/2-EGW/2),egY=()=>4;
let EGP=[]; /* little sparkles */
function egSpark(x,y,c,n){for(let i=0;i<(n||6);i++)EGP.push({x,y,vx:R(-40,40),vy:R(-60,-10),t:.6,c})}
function egFrame(title,col){const x=egX(),y=egY();r('rgba(6,5,12,.7)',0,0,W,H);r('#14101c',x-4,y-2,EGW+8,EGH+4);r('#0c0a12',x,y,EGW,EGH);r('#2a2234',x+EGW/2-14,y+2,28,3);
 r(col,x,y+7,EGW,13);text(title,x+5,y+8,1,'#181020',null);return[x,y]}
function egBar(x,y,w,k,c){r('#2c2440',x,y,w,4);r(c,x,y,Math.round(w*clamp(k,0,1)),4)}
function egParts(dt){EGP.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;p.t-=dt});EGP=EGP.filter(p=>p.t>0)}
function egDrawParts(){for(const p of EGP){r(p.c,Math.round(p.x),Math.round(p.y),2,2)}}
function egWinFx(){SFX.heart();const x=egX(),y=egY();for(let i=0;i<5;i++)egSpark(x+20+i*25,y+60,['#f8e060','#f078c0','#78e0c8'][i%3],8)}
const EGY=["YES. YES. Okay, one more.","Don't talk to me. I'm in the zone.","That was so satisfying. Did you see that? Nobody saw that.","Louie, I won. Louie. LOUIE. He doesn't care.","One more level and then I'm going to bed. (She is not going to bed.)","I'm actually so good at this."];
function egCheer(){if(Math.random()<.6)toast('ERIN: '+pick(EGY).toUpperCase())}
function egPlayed(){const E=egInit();E.plays++;S.stats.egPlays=(S.stats.egPlays||0)+1;chill=Math.min(240,(chill||0)+20);
 if(E.daily!==S.day){E.streak=E.daily===S.day-1?E.streak+1:1;E.daily=S.day;const b=Math.min(6,2+E.streak);S.shek+=b;later(()=>toast('DAILY LOGIN BONUS: +₪'+b+'  (STREAK '+E.streak+')'),300)}}

/* ---------------- SPROUT POP ---------------- */
const SPN=7,SPC=16;
function spNew(){const E=egInit().swap,lv=E.lv,g={k:'swap',lv,b:[],cur:[3,3],sel:false,moves:Math.max(14,22-Math.floor(lv/3)),score:0,target:500+lv*130,ph:'play',t:0,combo:0,shake:0,msg:''};
 for(let y=0;y<SPN;y++){g.b[y]=[];for(let x=0;x<SPN;x++){let t;do{t=RI(0,5)}while((x>1&&g.b[y][x-1].t===t&&g.b[y][x-2].t===t)||(y>1&&g.b[y-1][x].t===t&&g.b[y-2][x].t===t));g.b[y][x]={t,sp:0,oy:0}}}return g}
function spRuns(g){const M=[];const B=g.b;for(let y=0;y<SPN;y++)for(let x=0;x<SPN;x++)M.push(0);const runs=[];
 for(let y=0;y<SPN;y++){let x=0;while(x<SPN){const t=B[y][x]&&B[y][x].t;let e=x;while(e+1<SPN&&B[y][e+1]&&t>=0&&B[y][e+1].t===t)e++;if(t>=0&&e-x>=2)runs.push({cells:Array.from({length:e-x+1},(_,i)=>[x+i,y])});x=e+1}}
 for(let x=0;x<SPN;x++){let y=0;while(y<SPN){const t=B[y][x]&&B[y][x].t;let e=y;while(e+1<SPN&&B[e+1][x]&&t>=0&&B[e+1][x].t===t)e++;if(t>=0&&e-y>=2)runs.push({cells:Array.from({length:e-y+1},(_,i)=>[x,y+i])});y=e+1}}return runs}
function spClear(g,runs,at){const kill=new Set();let made=null;
 for(const R0 of runs){R0.cells.forEach(([x,y])=>kill.add(x+','+y));if(R0.cells.length>=4&&!made){const c=R0.cells.find(([x,y])=>at&&x===at[0]&&y===at[1])||R0.cells[1];made={x:c[0],y:c[1],t:g.b[c[1]][c[0]].t,sp:R0.cells.length>=5?2:1}}}
 /* specials go off when cleared */
 let grew=true;while(grew){grew=false;for(const k of[...kill]){const [x,y]=k.split(',').map(Number),c=g.b[y][x];if(c&&c.sp===1&&!c.fired){c.fired=1;for(let i=0;i<SPN;i++)if(!kill.has(i+','+y)){kill.add(i+','+y);grew=true}}
  if(c&&c.sp===2&&!c.fired){c.fired=1;const tt=RI(0,5);for(let yy=0;yy<SPN;yy++)for(let xx=0;xx<SPN;xx++)if(g.b[yy][xx]&&g.b[yy][xx].t===tt&&!kill.has(xx+','+yy)){kill.add(xx+','+yy);grew=true}}}}
 g.combo++;const pts=kill.size*10*g.combo;g.score+=pts;const [x0,y0]=spOrigin();
 for(const k of kill){const [x,y]=k.split(',').map(Number);const c=g.b[y][x];if(c)egSpark(x0+x*SPC+8,y0+y*SPC+8,TYPES[c.t].l,3);g.b[y][x]=null}
 if(made&&made.sp){g.b[made.y][made.x]={t:made.t,sp:made.sp,oy:0};SFX.ok()}else SFX.blip();
 if(g.combo>=3)g.msg=g.combo>=5?'SPROUTACULAR!':g.combo>=4?'DELICIOUS!':'SWEET!';}
function spFall(g){for(let x=0;x<SPN;x++){let w=SPN-1;for(let y=SPN-1;y>=0;y--){const c=g.b[y][x];if(c){if(w!==y){g.b[w][x]=c;g.b[y][x]=null;c.oy-=(w-y)*SPC}w--}}
  for(let y=w;y>=0;y--)g.b[y][x]={t:RI(0,5),sp:0,oy:-(w+1)*SPC-6}}}
function spHasMove(g){const B=g.b;for(let y=0;y<SPN;y++)for(let x=0;x<SPN;x++)for(const [dx,dy] of[[1,0],[0,1]]){const x2=x+dx,y2=y+dy;if(x2>=SPN||y2>=SPN)continue;if(B[y][x].sp===2||B[y2][x2].sp===2)return true;const a=B[y][x];B[y][x]=B[y2][x2];B[y2][x2]=a;const ok=spRuns(g).length>0;B[y2][x2]=B[y][x];B[y][x]=a;if(ok)return true}return false}
function spOrigin(){return[egX()+Math.round((EGW-SPN*SPC)/2),egY()+41]}
function spUpdate(g,dt){if(g.ph==='win'||g.ph==='lose'){if(pressed('a')){if(g.ph==='win'){menu.g=spNew()}else menu.g=spNew();SFX.ok()}if(pressed('b'))egBack();return}
 let moving=false;for(const row of g.b)for(const c of row)if(c&&c.oy<0){c.oy=Math.min(0,c.oy+dt*260);moving=true}
 if(g.ph==='resolve'){g.t-=dt;if(g.t>0||moving)return;const runs=spRuns(g);if(runs.length){spClear(g,runs,null);spFall(g);g.t=.18;return}
  g.combo=0;if(!spHasMove(g)){g.msg='SHUFFLE!';const all=g.b.flat();all.sort(()=>Math.random()-.5);let i=0;for(let y=0;y<SPN;y++)for(let x=0;x<SPN;x++)g.b[y][x]=all[i++];if(spRuns(g).length){g.t=.2;return}}
  if(g.score>=g.target){g.ph='win';const E=egInit().swap;const st=g.moves>=6?3:g.moves>=3?2:1;g.stars=st;if(E.lv===g.lv){E.lv++;E.wins++;S.shek+=2;S.min+=15}E.best=Math.max(E.best,g.lv);egWinFx();egCheer();return}
  if(g.moves<=0){g.ph='lose';SFX.back();return}g.ph='play';return}
 if(pressed('b')){if(g.sel){g.sel=false;SFX.back()}else egBack();return}
 const d=pressed('left')?[-1,0]:pressed('right')?[1,0]:pressed('up')?[0,-1]:pressed('down')?[0,1]:null;
 if(d&&!g.sel){g.cur=[clamp(g.cur[0]+d[0],0,SPN-1),clamp(g.cur[1]+d[1],0,SPN-1)];return}
 if(pressed('a')){g.sel=!g.sel;SFX.blip();return}
 if(d&&g.sel){const [x,y]=g.cur,x2=x+d[0],y2=y+d[1];g.sel=false;if(x2<0||y2<0||x2>=SPN||y2>=SPN)return;const B=g.b,a=B[y][x],b2=B[y2][x2];
  if(a.sp===2||b2.sp===2){const bomb=a.sp===2?a:b2,o=a.sp===2?b2:a;g.moves--;g.combo=0;const tt=o.t;bomb.fired=1;let n=0;for(let yy=0;yy<SPN;yy++)for(let xx=0;xx<SPN;xx++)if(B[yy][xx]&&(B[yy][xx].t===tt||B[yy][xx]===bomb)){const [ox,oy]=spOrigin();egSpark(ox+xx*SPC+9,oy+yy*SPC+9,'#fff8a0',2);B[yy][xx]=null;n++}g.score+=n*20;g.msg='LANTERN BLAST!';SFX.heart();spFall(g);g.ph='resolve';g.t=.25;return}
  B[y][x]=b2;B[y2][x2]=a;const runs=spRuns(g);if(!runs.length){B[y2][x2]=b2;B[y][x]=a;g.shake=.25;SFX.back();return}
  g.moves--;g.combo=0;g.cur=[x2,y2];spClear(g,runs,[x2,y2]);spFall(g);g.ph='resolve';g.t=.22}}
function spTile(px,py,c){const T=TYPES[c.t];r(T.d,px+1,py+2,14,13);r(T.c,px+1,py+1,14,12);r(T.l,px+3,py+2,5,2);
 r('#181020',px+4,py+6,2,3);r('#181020',px+10,py+6,2,3);if(c.t%2===0)r('#181020',px+7,py+10,2,1);
 if(c.sp===1){r('#ffffff',px+1,py+4,14,1);r('#ffffff',px+1,py+9,14,1)}if(c.sp===2){r('#fff8a0',px+1,py+1,14,12);r('#f8c030',px+4,py+3,8,8);r('#ffffff',px+6,py+5,4,4)}}
function spDraw(g){const [x,y]=egFrame('SPROUT POP   LEVEL '+g.lv,'#f078c0');text('SCORE '+g.score,x+5,y+22,1,'#fff8e0',null);rtext('MOVES '+g.moves,x+EGW-5,y+22,1,g.moves<=3?'#f86060':'#78e0c8',null);egBar(x+5,y+33,EGW-10,g.score/g.target,'#f078c0');
 const [ox,oy]=spOrigin(),sx=g.shake>0?Math.round(Math.sin(time*60)*2):0;if(g.shake>0)g.shake-=1/60;r('#1c1628',ox-2,oy-2,SPN*SPC+4,SPN*SPC+4);
 for(let yy=0;yy<SPN;yy++)for(let xx=0;xx<SPN;xx++){r((xx+yy)%2?'#241c34':'#2a2240',ox+xx*SPC,oy+yy*SPC,SPC,SPC);const c=g.b[yy][xx];if(c){const py=oy+yy*SPC+Math.round(c.oy);if(py>=oy-SPC/2)spTile(ox+xx*SPC+sx,Math.max(oy,py),c)}}
 const [cx,cy]=g.cur,cc=g.sel?'#f8e060':'#ffffff',bx=ox+cx*SPC,by=oy+cy*SPC;r(cc,bx,by,SPC,1);r(cc,bx,by+SPC-1,SPC,1);r(cc,bx,by,1,SPC);r(cc,bx+SPC-1,by,1,SPC);if(g.sel){const k=Math.sin(time*10)>0;if(k){r(cc,bx-2,by+7,2,2);r(cc,bx+SPC,by+7,2,2);r(cc,bx+7,by-2,2,2);r(cc,bx+7,by+SPC,2,2)}}
 if(g.msg){ctext(g.msg,oy+SPN*SPC/2-6,2,'#f8e060');if(!g.msgT)g.msgT=1.2;g.msgT-=1/60;if(g.msgT<=0){g.msg='';g.msgT=0}}
 text(g.sel?'ARROWS: SWAP IT':gl('a')+': PICK UP   '+gl('b')+': BACK',x+5,y+EGH-10,1,'#a098b0',null);
 if(g.ph==='win'||g.ph==='lose'){r('rgba(12,8,20,.95)',x+8,y+56,EGW-16,62);ctext(g.ph==='win'?'LEVEL CLEAR!':'OUT OF MOVES',y+66,2,g.ph==='win'?'#f8e060':'#f8a0a0');if(g.ph==='win')for(let i=0;i<3;i++)heartIcon(W/2-12+i*10,y+84,i<g.stars?'#f8e060':'#3a3050');else ctext('SO CLOSE. ONE MORE?',y+84,1,'#d8d4e8',null);ctext(gl('a')+': '+(g.ph==='win'?'NEXT LEVEL':'TRY AGAIN')+'   '+gl('b')+': BACK',y+98,1,'#a098b0',null)}}

/* ---------------- BLOOM MERGE ---------------- */
const MG=['SEED','SPROUT','BUD','DAISY','TULIP','SUNFLOWER','MOONBLOOM','LANTERN LILY'],MGC=[['#8a5a30','#c89050'],['#2c8030','#70d850'],['#3a9040','#f8e060'],['#e8e8f0','#f8d040'],['#d83868','#f8a0c8'],['#d89818','#f8d040'],['#6878c8','#c8d8ff'],['#f8c030','#fff8c0']];
const MCOL=6,MROW=5,MCS=18,MWHO=['RUBY','MAMA','MARCUS','SAV','BIBI','RANGER','DEREK'];
function mgState(){const E=egInit().merge;if(!E.b){E.b=Array(MCOL*MROW).fill(-1);E.b[0]=0;E.b[1]=0;E.b[2]=1;E.eAt=egMin()}if(!E.orders)E.orders=[mgOrder(E),mgOrder(E)];
 const gain=Math.floor((egMin()-(E.eAt||egMin()))/6);if(gain>0){E.e=Math.min(30,E.e+gain);E.eAt=egMin()}return E}
function mgOrder(E){const top=Math.min(6,2+Math.floor((E.lv||1)/2));return{who:pick(MWHO),t:RI(Math.max(1,top-3),top),n:1}}
const GEN=MCOL*MROW-1; /* the watering can lives in the bottom-right cell */
function mgOpen(){const E=mgState();return{k:'merge',cur:[0,0],sel:-1,row:0,msg:''}}
function mgUpdate(g,dt){const E=mgState();if(pressed('b')){if(g.sel>=0){g.sel=-1;SFX.back()}else egBack();return}
 if(pressed('left'))g.cur[0]=Math.max(0,g.cur[0]-1);if(pressed('right'))g.cur[0]=Math.min(g.row<0?E.orders.length-1:MCOL-1,g.cur[0]+1);
 if(pressed('up')){if(g.cur[1]>0)g.cur[1]--;else if(g.row===0){g.row=-1;g.cur[0]=Math.min(g.cur[0],E.orders.length-1)}}
 if(pressed('down')){if(g.row<0){g.row=0;g.cur[1]=0}else g.cur[1]=Math.min(MROW-1,g.cur[1]+1)}
 if(!pressed('a'))return;
 if(g.row<0){const o=E.orders[g.cur[0]];if(g.sel<0){g.msg=o.who+' WANTS A '+MG[o.t];SFX.blip();return}
  if(E.b[g.sel]===o.t){E.b[g.sel]=-1;g.sel=-1;E.xp+=o.t*3+2;E.made++;S.stats.egOrders=(S.stats.egOrders||0)+1;const [x,y]=[egX()+20+g.cur[0]*60,egY()+30];egSpark(x,y,'#f8e060',10);SFX.heart();g.msg=o.who+': '+pick(['PERFECT!','OH IT\'S GORGEOUS.','YOU\'RE THE BEST.','I\'M PUTTING IT IN A VASE.']);
   E.orders[g.cur[0]]=mgOrder(E);const need=10+E.lv*8;if(E.xp>=need){E.xp-=need;E.lv++;S.shek+=2;S.min+=10;g.msg='GARDEN LEVEL '+E.lv+'!';egWinFx();egCheer()}}
  else{g.msg='NOT THAT ONE.';SFX.back()}return}
 const i=g.cur[1]*MCOL+g.cur[0];
 if(i===GEN){if(E.e<=0){g.msg='OUT OF WATER. IT REFILLS AS TIME PASSES.';SFX.back();return}const free=E.b.map((v,j)=>v<0&&j!==GEN?j:-1).filter(j=>j>=0);if(!free.length){g.msg='BOARD FULL. MERGE SOMETHING.';SFX.back();return}
  const j=pick(free);E.b[j]=Math.random()<.15?1:0;E.e--;SFX.blip();return}
 if(g.sel<0){if(E.b[i]>=0){g.sel=i;SFX.blip()}return}
 if(i===g.sel){g.sel=-1;return}
 const a=E.b[g.sel],b=E.b[i];
 if(b===a&&a<MG.length-1){E.b[i]=a+1;E.b[g.sel]=-1;g.sel=-1;E.top=Math.max(E.top,a+1);const px=egX()+21+g.cur[0]*MCS+9,py=egY()+60+g.cur[1]*MCS+9;egSpark(px,py,MGC[a+1][1],8);SFX.ok();if(a+1>=6)g.msg=a+1===7?'A LANTERN LILY!! ERIN SCREAMS A LITTLE.':'A MOONBLOOM! SO PRETTY.';return}
 if(b<0){E.b[i]=a;E.b[g.sel]=-1;g.sel=-1;SFX.blip();return}
 E.b[i]=a;E.b[g.sel]=b;g.sel=-1;SFX.blip()}
function mgIcon(t,px,py,s){const [d,l]=MGC[t];s=s||1;const c=(x,y,w,h,col)=>r(col,px+x*s,py+y*s,w*s,h*s);
 if(t===0){c(7,10,6,4,d);c(8,9,4,2,l)}else if(t===1){c(9,6,2,8,d);c(5,6,4,3,l);c(11,4,4,3,l)}else if(t===2){c(9,8,2,7,'#2c8030');c(7,4,6,5,d);c(8,3,4,3,l)}
 else{c(9,10,2,6,'#2c8030');const n=t>=5?8:5;for(let k=0;k<n;k++){const a=k/n*6.283;c(Math.round(10+Math.cos(a)*4)-2,Math.round(7+Math.sin(a)*4)-2,4,4,d)}c(8,5,4,4,t===6?'#ffffff':l);if(t>=6)c(9,6,2,2,'#ffffff')}}
function mgDraw(g){const E=mgState(),[x,y]=egFrame('BLOOM MERGE   LV '+E.lv,'#58c048');
 E.orders.forEach((o,k)=>{const ox=x+5+k*72,oy=y+22,on=g.row<0&&g.cur[0]===k;r(on?'#3a5a30':'#1c2a1c',ox,oy,68,30);if(on){r('#f8e060',ox,oy,68,1);r('#f8e060',ox,oy+29,68,1)}text(o.who,ox+3,oy+2,1,WHO[o.who]||'#d8d4e8',null);text(MG[o.t],ox+3,oy+19,1,'#fff8e0',null);mgIcon(o.t,ox+48,oy+4,1)});
 egBar(x+5,y+54,EGW-10,E.xp/(10+E.lv*8),'#58c048');
 const bx=x+Math.round((EGW-MCOL*MCS)/2),by=y+60;for(let j=0;j<MCOL*MROW;j++){const cx=j%MCOL,cy=(j/MCOL)|0,px=bx+cx*MCS,py=by+cy*MCS;r((cx+cy)%2?'#1c2a1c':'#223422',px,py,MCS-1,MCS-1);
  if(j===GEN){r('#3878c0',px+3,py+6,10,9);r('#78b8f0',px+4,py+7,8,3);r('#3878c0',px+13,py+4,3,3);text(E.e,px+1,py,1,'#fff8e0',null)}else if(E.b[j]>=0&&!(j===g.sel&&Math.sin(time*12)>0))mgIcon(E.b[j],px-1,py,1)}
 if(g.row>=0){const px=bx+g.cur[0]*MCS,py=by+g.cur[1]*MCS,cc=g.sel>=0?'#f8e060':'#ffffff';r(cc,px-1,py-1,MCS+1,1);r(cc,px-1,py+MCS-1,MCS+1,1);r(cc,px-1,py-1,1,MCS+1);r(cc,px+MCS-1,py-1,1,MCS+1)}
 egMsg(g,x,y+151);
 text(g.sel>=0?gl('a')+': DROP  UP: ORDERS':gl('a')+': PICK UP  CAN: GROW',x+5,y+EGH-10,1,'#a098b0',null)}
function egMsg(g,x,yy){if(!g.msg)return;const L=wrapPx(g.msg,EGW-8,1);const y0=yy-(L.length-1)*9;L.slice(-2).forEach((l,i)=>{r('rgba(12,8,20,.8)',x+2,y0+i*9-1,EGW-4,9);text(l,x+4,y0+i*9,1,'#f8e060',null)})}

/* ---------------- TINY DINER ---------------- */
const DI={burger:{n:'BURGER'},fries:{n:'FRIES'},soda:{n:'SODA'},pie:{n:'PIE'}};
const DST=[['seat',0],['seat',1],['seat',2],['grill',0],['grill',1],['fryer',0],['soda',0],['pie',0],['trash',0]];
function dnNew(){const E=egInit().cook,lv=E.lv;return{k:'cook',lv,t:75,coins:0,goal:30+lv*10,seats:[null,null,null],grill:[null,null],fry:null,tray:[],cur:[0,1],next:1.5,ph:'play',served:0,lost:0,msg:'',menu:lv>=3?['burger','fries','soda','pie']:['burger','fries','soda']}}
function dnCust(g){const n=RI(1,Math.min(3,1+Math.floor(g.lv/2)));const o=[];for(let i=0;i<n;i++)o.push(pick(g.menu));const pat=Math.max(14,26-g.lv*1.2);return{who:pick(MWHO.concat(['LOUIE'])),o,p:pat,p0:pat}}
function dnUpdate(g,dt){if(g.ph!=='play'){if(pressed('a')){menu.g=dnNew();SFX.ok()}if(pressed('b'))egBack();return}
 if(pressed('b')&&g.tray.length===0){egBack();return}
 g.t-=dt;g.next-=dt;if(g.next<=0){const k=g.seats.findIndex(s=>!s);if(k>=0)g.seats[k]=dnCust(g);g.next=Math.max(2.5,6-g.lv*.4)+R(0,2)}
 g.seats.forEach((s,k)=>{if(!s)return;s.p-=dt;if(s.p<=0){g.seats[k]=null;g.lost++;g.msg=s.who+' LEFT. HUNGRY.';SFX.back()}});
 g.grill.forEach(gr=>{if(gr)gr.t+=dt});if(g.fry)g.fry.t+=dt;
 if(g.t<=0){g.ph='end';const E=egInit().cook;g.stars=g.coins>=g.goal*1.6?3:g.coins>=g.goal*1.25?2:g.coins>=g.goal?1:0;E.best=Math.max(E.best,g.coins);E.served+=g.served;if(g.stars>0){if(E.lv===g.lv){E.lv++;S.shek+=2}E.stars+=g.stars;egWinFx();egCheer()}else SFX.back();S.min+=20;return}
 if(pressed('left'))g.cur[0]=Math.max(0,g.cur[0]-1);if(pressed('right'))g.cur[0]=Math.min(2,g.cur[0]+1);if(pressed('up'))g.cur[1]=Math.max(0,g.cur[1]-1);if(pressed('down'))g.cur[1]=Math.min(2,g.cur[1]+1);
 if(pressed('b')){g.tray=[];g.msg='TRAY CLEARED.';SFX.back();return}
 if(!pressed('a'))return;const [kind,i]=DST[g.cur[1]*3+g.cur[0]];
 const full=()=>{if(g.tray.length>=4){g.msg='TRAY IS FULL.';SFX.back();return true}return false};
 if(kind==='grill'){const gr=g.grill[i];if(!gr){g.grill[i]={t:0};SFX.blip()}else if(gr.t>=9){g.grill[i]=null;g.msg='BURNT. INTO THE BIN.';SFX.back()}else if(gr.t>=3){if(full())return;g.grill[i]=null;g.tray.push('burger');SFX.ok()}else{g.msg='STILL COOKING...';}}
 else if(kind==='fryer'){if(!g.fry){g.fry={t:0};SFX.blip()}else if(g.fry.t>=2.5){if(full())return;g.fry=null;g.tray.push('fries');SFX.ok()}else g.msg='SIZZLING...'}
 else if(kind==='soda'){if(full())return;g.tray.push('soda');SFX.blip()}
 else if(kind==='pie'){if(!g.menu.includes('pie')){g.msg='PIE UNLOCKS AT SHIFT 3.';return}if(full())return;g.tray.push('pie');SFX.blip()}
 else if(kind==='trash'){g.tray=[];SFX.back()}
 else if(kind==='seat'){const s=g.seats[i];if(!s){g.msg='NOBODY THERE YET.';return}const T=g.tray.slice();for(const it of s.o){const j=T.indexOf(it);if(j<0){g.msg=s.who+' WANTS '+s.o.map(o=>DI[o].n).join(' + ');SFX.back();return}T.splice(j,1)}
  g.tray=T;const tip=Math.round(3*s.p/s.p0);const pay=s.o.length*4+tip;g.coins+=pay;g.served++;g.seats[i]=null;g.msg=s.who+': '+pick(['YUM!','THANK YOU!','FIVE STARS.','PERFECT.','MY FAVORITE.'])+' +'+pay;egSpark(egX()+25+i*50,egY()+40,'#f8e060',8);SFX.heart()}}
function dnIcon(it,px,py){if(it==='burger'){r('#c88838',px,py+1,10,3);r('#6a3818',px,py+4,10,2);r('#58c048',px,py+6,10,1);r('#c88838',px,py+7,10,2)}
 else if(it==='fries'){r('#f8d040',px+2,py,1,5);r('#f8d040',px+4,py-1,1,6);r('#f8d040',px+6,py,1,5);r('#d83838',px+1,py+4,8,5)}
 else if(it==='soda'){r('#f8f0e0',px+2,py,6,9);r('#d83838',px+2,py+3,6,3);r('#ffffff',px+5,py-2,1,3)}
 else if(it==='pie'){r('#c88838',px,py+4,10,4);r('#a83050',px+1,py+2,8,3);r('#f0d8a0',px,py+2,10,1)}}
function dnDraw(g){const [x,y]=egFrame('TINY DINER   SHIFT '+g.lv,'#f8a030');text('₵ '+g.coins+' / '+g.goal,x+5,y+22,1,'#f8e060',null);rtext(Math.max(0,Math.ceil(g.t))+'s',x+EGW-5,y+22,1,g.t<10?'#f86060':'#fff8e0',null);
 const cell=(cx,cy)=>[x+5+cx*47,y+32+cy*36];
 for(let k=0;k<9;k++){const cx=k%3,cy=(k/3)|0,[px,py]=cell(cx,cy),[kind,i]=DST[k],on=g.cur[0]===cx&&g.cur[1]===cy;r(cy===0?'#2a1c1c':'#1c1c28',px,py,45,34);if(on){r('#f8e060',px,py,45,1);r('#f8e060',px,py+33,45,1);r('#f8e060',px,py,1,34);r('#f8e060',px+44,py,1,34)}
  if(kind==='seat'){const s=g.seats[i];if(!s){text('SEAT '+(i+1),px+5,py+14,1,'#5a5068',null);continue}const L=lookOf(s.who);r(s.who==='LOUIE'?'#e89040':(L&&L.coat)||'#888',px+3,py+17,12,12);r((L&&L.skin)||'#f8dcb0',px+4,py+9,10,9);r(s.who==='LOUIE'?'#e89040':(L&&L.cap)||'#555',px+3,py+7,12,4);r('#181020',px+6,py+12,1,2);r('#181020',px+11,py+12,1,2);
   const bh=s.o.length>2?25:13;r('#f8f0e0',px+17,py+3,26,bh);r('#f8f0e0',px+15,py+10,2,2);s.o.forEach((o,j)=>dnIcon(o,px+19+((j%2)*12),py+5+((j/2)|0)*12));egBar(px+2,py+30,41,s.p/s.p0,s.p/s.p0<.3?'#f86060':'#58c048')}
  else{const lab={grill:'GRILL',fryer:'FRYER',soda:'SODA',pie:'PIE',trash:'BIN'}[kind];text(lab,px+3,py+2,1,kind==='pie'&&!g.menu.includes('pie')?'#5a5068':'#d8d4e8',null);
   if(kind==='grill'){r('#383048',px+6,py+14,33,14);const gr=g.grill[i];if(gr){const k=gr.t>=9?'#281810':gr.t>=3?'#8a4a20':'#d87070';r(k,px+12,py+16,20,7);if(gr.t>=3&&gr.t<9&&Math.sin(time*8)>0)text('OK',px+33,py+2,1,'#58d878',null);if(gr.t>=7&&gr.t<9)text('!',px+38,py+2,1,'#f86060',null);if(gr.t>=9)r('#686078',px+14,py+10+Math.round(Math.sin(time*5)*2),4,4);egBar(px+6,py+29,33,Math.min(1,gr.t/3),'#f8a030')}}
   else if(kind==='fryer'){r('#c8a030',px+8,py+13,29,15);if(g.fry){dnIcon('fries',px+17,py+15);egBar(px+6,py+29,33,Math.min(1,g.fry.t/2.5),'#f8d040')}}
   else if(kind==='soda'){dnIcon('soda',px+17,py+15)}else if(kind==='pie'){dnIcon('pie',px+17,py+16)}else{r('#585868',px+14,py+13,16,16);r('#787888',px+12,py+11,20,3)}}}
 const ty=y+141;r('#2a2234',x+4,ty,EGW-8,13);text('TRAY',x+7,ty+3,1,'#a098b0',null);g.tray.forEach((it,j)=>dnIcon(it,x+34+j*14,ty+2));if(!g.tray.length)text('EMPTY',x+34,ty+3,1,'#5a5068',null);
 egMsg(g,x,y+131);
 text(gl('a')+': USE  '+gl('b')+': '+(g.tray.length?'CLEAR TRAY':'BACK'),x+5,y+EGH-10,1,'#a098b0',null);
 if(g.ph==='end'){r('rgba(12,8,20,.88)',x+10,y+56,EGW-20,58);ctext(g.stars?'SHIFT DONE!':'SLOW SHIFT',y+62,2,g.stars?'#f8e060':'#f8a0a0');for(let i=0;i<3;i++)heartIcon(W/2-12+i*10,y+80,i<g.stars?'#f8e060':'#3a3050');ctext('SERVED '+g.served+'   ₵'+g.coins,y+90,1,'#d8d4e8',null);ctext(gl('a')+': '+(g.stars?'NEXT SHIFT':'AGAIN')+'   '+gl('b')+': BACK',y+102,1,'#a098b0',null)}}

/* ---------------- the app screen ---------------- */
function egBack(){menu={k:'phone',i:0,tab:EGT,scroll:0,sel:menu&&menu.from||0};SFX.back()}
function egOpen(k){egPlayed();menu={k:'eg',g:k==='swap'?spNew():k==='merge'?mgOpen():dnNew(),from:EGAMES.findIndex(a=>a.k===k)};SFX.ok();if(!(S.seen.eg||{})[k]){(S.seen.eg=S.seen.eg||{})[k]=1;later(()=>toast(k==='swap'?'SWAP SPROUTS TO MATCH THREE. HIT THE SCORE.':k==='merge'?'TAP THE CAN TO GROW. MATCH TWO TO MERGE. FILL ORDERS.':'GRILL, FRY, POUR. SERVE THE ORDER BEFORE THEY LEAVE.'),200)}}
on('menu',m=>{if(m.k!=='eg')return;const g=m.g,dt=1/60;egParts(dt);if(g.k!=='swap'){if(g.msg!==g._lm){g._lm=g.msg;g._mt=2.5}else if(g.msg&&(g._mt-=dt)<=0){g.msg='';g._lm=''}}if(g.k==='swap')spUpdate(g,dt);else if(g.k==='merge')mgUpdate(g,dt);else dnUpdate(g,dt)});
on('drawMenu',m=>{if(m.k!=='eg')return false;const g=m.g;if(g.k==='swap')spDraw(g);else if(g.k==='merge')mgDraw(g);else dnDraw(g);egDrawParts();return true});
on('phoneUpdate',m=>{if(m.tab!==EGT)return false;if(pressed('b')||pressed('pocket')||pressed('menu')){if(m.back)menu={k:m.back,i:2};else closeMenu();return true}
 if(!isErinPhone())return true;m.sel=m.sel||0;if(pressed('down'))m.sel=Math.min(2,m.sel+1);if(pressed('up'))m.sel=Math.max(0,m.sel-1);if(pressed('a'))egOpen(EGAMES[m.sel].k);return true});
on('phoneDraw',(m,x,y,w,h,top,bot)=>{if(m.tab!==EGT)return false;const TH=phoneTheme();
 if(!isErinPhone()){text('NO GAMES INSTALLED.',x+10,top+4,1,TH.ac,null);egWrap(["Erin has three games on her phone and plays them every night. You have a calculator and 4,000 unread emails.","ERIN: \"You can watch me play. That's the app.\"","(Switch to Erin to play. Or talk to her on the couch in the evening.)"],x+10,top+18,w-20,'#d8d4e8');return true}
 const E=egInit();text("ERIN'S GAMES",x+10,top+2,1,TH.ac,null);rtext('STREAK '+E.streak,x+w-10,top+2,1,'#f8e060',null);
 const info=[`LEVEL ${E.swap.lv}`,`GARDEN LV ${mgState().lv}   WATER ${mgState().e}`,`SHIFT ${E.cook.lv}   BEST ₵${E.cook.best}`];
 EGAMES.forEach((a,i)=>{const yy=top+16+i*28,sel=i===(m.sel||0);r(sel?'rgba(248,224,96,.18)':'rgba(255,255,255,.04)',x+6,yy,w-12,25);r(a.c,x+10,yy+3,19,19);r('#ffffff',x+14,yy+8,3,3);r('#ffffff',x+22,yy+8,3,3);r('#181020',x+15,yy+9,1,2);r('#181020',x+23,yy+9,1,2);
  text(a.n,x+34,yy+3,1,sel?TH.ac:'#fff8e0',null);text(info[i],x+34,yy+14,1,'#a098b0',null)});
 text(gl('a')+': PLAY',x+10,bot-12,1,'#a098b0',null);return true});
function egWrap(L,x,y,w,c,max){let yy=y,n=0;for(const s of L){for(const l of wrapPx(s,w,1)){if(max&&n>=max)return;text(l,x,yy,1,c,null);yy+=10;n++}yy+=4}}

/* ---------------- Erin loves them ---------------- */
LINES.ERIN.e.push("Don't judge me, I'm on level forty of Sprout Pop. It's a very hard level. It's the hardest level.","I served eleven burgers in Tiny Diner today. Fake burgers. But still. Eleven.");
LINES.ERIN.n.push("I'll come to bed in a minute. I just have to merge one more tulip. ...Okay, two more.","My garden in Bloom Merge is so pretty. I'll show you. You don't have to look. You're going to look.");
/* as Will: in the evening, Erin's on the couch with her phone */
const talkToEG=talkTo;talkTo=function(id){if(id==='ERIN'&&!heroErin()&&!coop&&P.scene==='in:home'&&hour()>=19&&!asleep('ERIN',hour())){const E=egInit();if(E.watch!==S.day&&Math.random()<.6){hook('talk',id);
 say('ERIN',[pick(["Shh shh shh. I'm on a really good one.","Hi babe. One sec. ONE sec. I'm about to make a moonbloom.","Look. Look at this. Look at my diner. I have a pie now."]),'(Erin is curled up on the couch, playing her phone games. She looks completely happy.)']);
 talk.then=()=>choose('ERIN IS PLAYING',[{l:'WATCH HER PLAY',f:()=>watchErin()},{l:'LET HER PLAY',f:()=>{E.watch=S.day;say('ERIN',"Love you. Bring snacks if you're going to the kitchen.")}}]);return}}return talkToEG(id)};
function watchErin(){const E=egInit();E.watch=S.day;S.stats.egWatch=(S.stats.egWatch||0)+1;const h=HB.home,s1=SEAT(h,1);
 const st=couchStage(h,['ERIN'],{up:(t,i)=>i===1?.35:.1}),stage=t=>{st(t);c3Glow(s1[0]-.4,.98,s1[1],.26+Math.sin(t*9)*.03,['#f078c0','#58c048','#f8a030'][(t*.7|0)%3],.7)};
 const cam=t=>[s1[0]-2.4,1.5,s1[1]+1.6+t*.03,s1[0],.95,s1[1],44],sh=(w,c)=>({cap:[w,c],sc:'in:home',night:1,cam,stage,tv:0});
 const lines=[["","You sit down next to Erin. She tilts the phone so you can see. This is a big deal. She doesn't tilt it for everyone."],
  ["ERIN",pick(["Okay so this is Sprout Pop. Level "+E.swap.lv+". Watch. If I match these four I get a striped one. ...SEE?","This is my garden. In Bloom Merge. It's garden level "+mgState().lv+". Every flower in it, I made. With merging.","This is Tiny Diner. Shift "+E.cook.lv+". Ruby always orders three things. Ruby is my hardest customer. In both lives."])],
  ["WILL",pick(["How are you so fast at this.","What does the gold one do?","Can I try? ...No? Okay."])],
  ["ERIN",pick(["No. It's my thing. You can watch. Watching is a big privilege.","It's the only time my brain is quiet, you know? Little puzzles. Little wins.","I've been playing these since before we met. They've seen me through some stuff."])],
  ["",pick(["She wins. She does a tiny fist pump. Louie thumps his tail once, supportive.","She loses on one move. She says a word Ruby isn't allowed to hear. Then she smiles and hits RETRY.","An hour goes by. Neither of you notices. It's one of the good ones."])]];
 cut=mkCut(lines.map(([w,c])=>sh(w,c)),()=>{addHeart('ERIN',1);chill=Math.min(240,(chill||0)+40);S.min+=40;toast('A COZY HOUR ON THE COUCH. +ERIN')})}
/* push notifications for Erin */
on('day',()=>{if(!S||!(S.hero==='ERIN')||!S.eg)return;const E=S.eg;if(Math.random()<.5)later(()=>{chatPost('SPROUT POP',pick(['Your lives are full! Level '+E.swap.lv+' misses you.','NEW EVENT: LANTERN WEEK. (It is the same as last week.)','Erin! Your streak is on fire!']));S.unread=(S.unread||0)+1},1500)});
ACH.push(['POP STAR','Clear 10 Sprout Pop levels as Erin',()=>((S.eg||{}).swap||{}).lv>10,15],['GREEN THUMBS','Grow a Moonbloom in Bloom Merge',()=>(((S.eg||{}).merge||{}).top||0)>=6,15],['LANTERN LILY','Merge all the way to a Lantern Lily',()=>(((S.eg||{}).merge||{}).top||0)>=7,30],['ORDER UP','Finish 5 Tiny Diner shifts',()=>(((S.eg||{}).cook||{}).lv||1)>5,15],['HER THING','Watch Erin play her phone games 3 times',()=>(S.stats.egWatch||0)>=3,10]);
