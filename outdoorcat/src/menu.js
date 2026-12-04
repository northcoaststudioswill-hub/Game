/* =====================================================================
   OUTDOOR CAT — the front of the box
   North Coast Studios splash, the title, the main menu, settings,
   credits, and the PLAY TOGETHER lobby: up to four controllers press A
   to take a seat, each builds a cat (name, coat, collar, boy/girl) and
   picks which house on the street it lives at - Will and Erin's,
   Marcus's, or any neighbor's - then everybody readies up.
   ===================================================================== */
'use strict';
const GAMEVER='v0.2';
let splashT=0;
/* ---------------- splash ---------------- */
function lighthouse(x,y,s){/* the studio mark: a little striped lighthouse throwing its beam */
 const a=(time*1.3)%(Math.PI*2),bx=x,by=y-s*1.05;hx.save();hx.globalAlpha=.22+.12*Math.sin(time*3);hx.fillStyle='#fff2b0';hx.beginPath();hx.moveTo(bx,by);hx.lineTo(bx+Math.cos(a)*s*4,by+Math.sin(a)*s*.9-s*.3);hx.lineTo(bx+Math.cos(a+.25)*s*4,by+Math.sin(a+.25)*s*.9+s*.3);hx.closePath();hx.fill();hx.restore();
 for(let i=0;i<4;i++){r(i%2?'#ffffff':'#e04848',x-s*(.32-i*.02),y-s*(.2+i*.2),s*(.64-i*.04),s*.2)}r('#30384a',x-s*.24,y-s*1.0,s*.48,s*.16);r('#ffe680',x-s*.16,y-s*1.16,s*.32,s*.16);r('#30384a',x-s*.28,y-s*1.24,s*.56,s*.08);
 r('#3a78a8',x-s*1.6,y,s*3.2,s*.12);for(let i=0;i<5;i++){const wx=x-s*1.5+i*s*.7+Math.sin(time*2+i)*s*.08;r('#58a0d0',wx,y+s*.04,s*.3,s*.05)}}
function hudSplash(){r('#0b1220',0,0,VW,VH);const t=splashT,a=clamp(t/.6,0,1)*clamp((2.6-t)/.5,0,1);hx.globalAlpha=a;lighthouse(VW/2,VH*.52,48);
 logoText('NORTH COAST STUDIOS',VW/2,VH*.62,Math.min(30,VW/14));ctext('PRESENTS',VH*.62+40,1,'#a8c8e8',null);hx.globalAlpha=1}
function splashUpdate(dt){splashT+=dt;if(splashT>2.6||(splashT>.3&&(pressed('a')||pressed('start')))){state='title';audioWake()}}

/* ---------------- main menu ---------------- */
let menuSel=0,setSel=0,credY=0;
function menuItems(){return SV.cat?['go','party','cat','set','cred']:['new','party','set','cred']}
const MENUN={go:'CONTINUE',new:'NEW CAT',party:'PLAY TOGETHER',cat:'YOUR CAT',set:'SETTINGS',cred:'CREDITS'};
function menuPick(id){snd(660,.06,990,'triangle',.04);if(id==='go'){musStart();homeEnter(false)}else if(id==='new'){musStart();catOpen(true)}else if(id==='cat')catOpen(false);
 else if(id==='party'){LOBBY=[];kb2On=false;state='lobby';holdRepeat()}else if(id==='set'){setSel=0;state='settings'}else if(id==='cred'){credY=0;state='credits'}}
function menuUpdate(){const L=menuItems();menuSel=nav(menuSel,L.length);if(pressed('a'))menuPick(L[menuSel]);else if(pressed('b'))state='title'}
function hudMenu(){const g=hx.createLinearGradient(0,0,0,VH);g.addColorStop(0,'rgba(20,10,8,.55)');g.addColorStop(.45,'rgba(20,10,8,.05)');g.addColorStop(1,'rgba(20,10,8,.75)');hx.fillStyle=g;hx.fillRect(0,0,VW,VH);
 const lk=Math.min(1,VW/400);logoText('OUTDOOR CAT',VW/2,VH*.07,40*lk);ctext('HOME BY DARK',VH*.07+48*lk,1,'#ffe9c8','#120a18');
 const L=menuItems(),y0=VH*.42,w=170;L.forEach((id,i)=>{const y=y0+i*22,on=i===menuSel,x=VW/2-w/2;hitbox(x,y-3,w,19,on,()=>{menuSel=i});
  r(on?'#ffd94d':'rgba(12,8,20,.7)',x-1,y-4,w+2,21);r(on?'#2a3242':'rgba(26,34,48,.85)',x,y-3,w,19);ctext(MENUN[id]+(id==='go'&&SV.cat?'  ·  '+SV.cat.name:''),y+1,1,on?'#ffd94d':'#ffffff',null)});
 ctext('A NORTH COAST STUDIOS GAME  ·  '+GAMEVER,VH-16,1,'#c8b8a8','#120a18')}
/* ---------------- settings ---------------- */
function setItems(){return[['mus','MUSIC',SV.mus===0?'OFF':'ON'],['shake','SCREEN SHAKE',SV.noshake?'OFF':'ON'],['keys','CONTROLS',''],['back','BACK','']]}
function settingsUpdate(){const L=setItems();setSel=nav(setSel,L.length);const id=L[setSel][0];
 if(pressed('b'))state='menu';else if(pressed('a')||pressed('left')||pressed('right')){if(id==='mus'){SV.mus=SV.mus===0?1:0;if(SV.mus)musStart()}else if(id==='shake')SV.noshake=!SV.noshake;else if(id==='keys'&&pressed('a'))state='keys';else if(id==='back'&&pressed('a'))state='menu';svSave();snd(520,.05)}}
function hudSettings(){shell('SETTINGS',GAMEVER);const SL=setItems(),st=Math.min(26,(VH-72)/SL.length),rh=Math.min(22,st-3);SL.forEach(([id,n,v],i)=>{const y=46+i*st,on=i===setSel;hitbox(PX+20,y-4,260,rh,on,()=>{setSel=i});r(on?'#ffd94d':'#0c0814',PX+19,y-5,262,rh+2);r(on?'#2a3242':'#1a2230',PX+20,y-4,260,rh);text(n,PX+30,y+1,1,'#ffffff',null);if(v)rtext(v,PX+270,y+1,1,'#a8f080',null)})}
function hudKeys(){shell('CONTROLS','');const L=[['','KEYS 1','KEYS 2','PAD'],['MOVE','WASD','ARROWS','STICK'],['CLAW / USE','Z  SPACE',',','X  RT'],['HISS','X','.','B'],['SNARE','C','M','Y'],['SNEAK','V','N','LT  L3'],['POUNCE / CLIMB','SHIFT','/','A  LB  RB'],['PAUSE','ENTER','BACKSPACE','MENU']];
 L.forEach((row,i)=>row.forEach((c,j)=>text(c,PX+14+[0,104,166,226][j],44+i*17,1,i===0?'#ffd94d':j===0?'#c8d0e0':'#ffffff',null)));
 text('PLAY TOGETHER: every keyboard half and every pad is its own',PX+14,44+8*17+6,1,'#a8f080',null);text('player. Press its A to take a seat. Touch counts as one.',PX+14,44+9*17+2,1,'#a8f080',null)}
/* ---------------- credits ---------------- */
const CREDITS=[['OUTDOOR CAT',3,'#ffd94d'],['A NORTH COAST STUDIOS GAME',1,'#ffffff'],['',1],['DIRECTED BY',1,'#a8c8e8'],['WILL',2,'#ffffff'],['',1],['STARRING',1,'#a8c8e8'],["WILL AND ERIN'S CAT",2,'#ffffff'],['WILL · ERIN · LOUIE · MARCUS',1,'#ffffff'],['',1],
 ['THE NEIGHBORS',1,'#a8c8e8'],['GAS GUY · CORBIN · MAMA AND BEAN',1,'#ffffff'],['FROM NORTH COAST KNOCKOUT',1,'#c8b8a8'],['LIL BOTTIE',1,'#ffffff'],['FROM KNOCKOUT AND SPROUTWILD',1,'#c8b8a8'],['RANGER · SCOUT · PIP · THE ELDER',1,'#ffffff'],['FROM SPROUTS, SPROUTWILD AND ROOTDEEP',1,'#c8b8a8'],['',1],
 ['THE STREET',1,'#a8c8e8'],["TRACED FROM WILL'S OWN MAP",1,'#ffffff'],['MAP DETAIL (C) OPENSTREETMAP CONTRIBUTORS, ODBL',1,'#ffffff'],['',1],['ENGINE',1,'#a8c8e8'],['ROOTDEEP 64',1,'#ffffff'],['',1],['BUILT WITH CLAUDE',1,'#a8c8e8'],['',1],['THANKS FOR PLAYING',2,'#ffd94d']];
function creditsUpdate(dt){credY+=dt*22;if(pressed('a')||pressed('b')||pressed('start'))state='menu'}
function hudCredits(){r('rgba(8,10,18,.9)',0,0,VW,VH);let y=VH-credY;for(const[s,z,c]of CREDITS){if(y>-30&&y<VH+10&&s)ctext(s,y,z,c||'#ffffff','#120a18');y+=z===3?34:z===2?22:15}if(y<0)credY=0;lighthouse(VW-40,VH-16,14)}

/* ---------------- PLAY TOGETHER: the lobby ---------------- */
const CATNAMES=['MOCHI','BISCUIT','PEPPER','SMOKEY','TIGER','LUNA','OREO','GINGER','MAX','CLEO','JUNIPER','PUMPKIN','BEANS','NOODLE','ZIGGY','POPCORN'];
const LROWS=['NAME','COAT','COLLAR','IS A','LIVES AT','READY'];
function lobbyJoin(dev){if(LOBBY.length>=4||LOBBY.some(s=>s.dev===dev))return;let seat=0;while(LOBBY.some(s=>s.seat===seat))seat++;if(dev.id==='kb2')kb2On=true;
 const mine=seat===0&&SV.cat,H=houseList(),mem=(SV.party||[])[seat];
 const look=mine?{name:SV.cat.name,coat:SV.cat.coat,collar:SV.cat.collar,girl:SV.cat.girl}:mem?Object.assign({},mem.look):{name:CATNAMES[(seat*5+3)%CATNAMES.length],coat:(seat*3+1)%COATS.length,collar:seat%6,girl:seat%2===1};
 const house=mem&&H.some(h=>h.id===mem.house)?mem.house:H[seat===0?0:Math.min(H.length-1,seat*2)].id;
 LOBBY.push({seat,dev,row:0,look,house,ready:false,justJoined:true});LOBBY.sort((a,b)=>a.seat-b.seat);snd(660,.08,990,'triangle',.04);meow()}
function lobbyUpdate(){
 for(const id in DEV){const d=DEV[id];if(d.pr.a&&!LOBBY.some(s=>s.dev===d))lobbyJoin(d)}
 if(!LOBBY.length&&(pressed('b')||pressed('start'))){kb2On=false;state='menu';return}
 for(const s of LOBBY){const d=s.dev,P=b=>d.pr[b]||(d.rp===b&&(b==='up'||b==='down'));if(d.pr.a&&s.justJoined){s.justJoined=false;continue}
  if(s.ready){if(P('b')){s.ready=false;snd(300,.05)}continue}
  if(P('down')){s.row=(s.row+1)%LROWS.length;snd(520,.03)}if(P('up')){s.row=(s.row+LROWS.length-1)%LROWS.length;snd(520,.03)}
  const lr=(P('right')?1:0)-(P('left')?1:0)||(P('a')&&s.row<5?1:0);
  if(lr){const H=houseList(),L=s.look;if(s.row===0){const all=SV.cat&&s.seat===0?[SV.cat.name].concat(CATNAMES):CATNAMES,i=all.indexOf(L.name);L.name=all[(i+lr+all.length)%all.length]}
   else if(s.row===1)L.coat=(L.coat+lr+COATS.length)%COATS.length;else if(s.row===2)L.collar=(L.collar+lr+COLLARS.length)%COLLARS.length;else if(s.row===3)L.girl=!L.girl;
   else if(s.row===4){const i=H.findIndex(h=>h.id===s.house);s.house=H[(i+lr+H.length)%H.length].id}snd(520,.04)}
  if(s.row===5&&P('a')){s.ready=true;snd(880,.08,1200,'triangle',.04);meow()}
  if(P('b')){LOBBY.splice(LOBBY.indexOf(s),1);if(s.dev.id==='kb2')kb2On=false;snd(300,.05);break}}
 const all=LOBBY.length>=2&&LOBBY.every(s=>s.ready);
 if(all&&LOBBY.some(s=>s.dev.pr.start||s.dev.pr.a)){SV.party=[];for(const s of LOBBY)SV.party[s.seat]={look:s.look,house:s.house};svSave();musStart();partyStart(LOBBY.map(s=>({seat:s.seat,dev:s.dev,look:Object.assign({},s.look),house:s.house})))}}
/* panel rectangles, in HUD units: four across on a wide screen, two by two on a tall one */
function lobbyRects(){const n=4,wide=VW>=VH*1.25,out=[];if(wide){const w=(VW-30)/4;for(let i=0;i<n;i++)out.push([10+i*(w+3.3),46,w,VH-78])}else{const w=(VW-24)/2,h=(VH-86)/2;for(let i=0;i<n;i++)out.push([8+(i%2)*(w+8),46+((i/2)|0)*(h+6),w,h])}return out}
function hudLobby(){r('rgba(8,10,18,.55)',0,0,VW,VH);logoText('PLAY TOGETHER',VW/2,8,Math.min(26,VW/18));const R0=lobbyRects(),H=houseList();
 for(let seat=0;seat<4;seat++){const[x,y,w,h]=R0[seat],s=LOBBY.find(q=>q.seat===seat),col=SEATC[seat];
  if(!s){panel(x,y,w,h,'rgba(18,24,36,.75)','#2a3242');ctext('P'+(seat+1),y+h*.3,3,'#3a4458',null,x+w/2);ctext('PRESS A',y+h*.3+30,1,'#8d94a8',null,x+w/2);ctext('TO JOIN',y+h*.3+42,1,'#8d94a8',null,x+w/2);continue}
  const top0=y+h*.46-2;panel(x,top0,w,y+h-top0,'rgba(18,24,36,.92)',col);hx.strokeStyle=col;hx.lineWidth=2;hx.strokeRect(x,y,w,h);r(col,x,y,w,12);text('P'+(seat+1)+'  ·  '+s.dev.label,x+5,y+2,1,'#120a18',null);
  const top=y+h*.46,rh=Math.min(15,(y+h-top-4)/6),hs=H.find(q=>q.id===s.house)||H[0];
  const vals=[s.look.name,COATS[s.look.coat].n,COLLARS[s.look.collar][0],s.look.girl?'GIRL':'BOY',hs.n,s.ready?'READY!':'READY?'];
  LROWS.forEach((n,i)=>{const yy=top+i*rh,on=i===s.row&&!s.ready;r(on?'rgba(255,217,77,.18)':'rgba(10,14,22,.6)',x+3,yy,w-6,rh-1);text(n,x+6,yy+(rh-9)/2,1,on?'#ffd94d':'#8d94a8',null);
   rtext((on&&i<5?'< ':'')+vals[i]+(on&&i<5?' >':''),x+w-6,yy+(rh-9)/2,1,i===4?hs.c:i===5?(s.ready?'#a8f080':'#ffffff'):'#ffffff',null)});
  if(s.ready){r('rgba(40,80,40,.35)',x,y+12,w,h*.46-14);ctext('READY',y+h*.25,2,'#a8f080','#120a18',x+w/2)}}
 const n=LOBBY.length,rd=LOBBY.filter(s=>s.ready).length;
 ctext(n<2?'EVERY CONTROLLER IS A PLAYER: PRESS A TO JOIN (KEYS 1: Z · KEYS 2: , · PADS: A)':rd<n?rd+'/'+n+' READY · UP/DOWN PICK · LEFT/RIGHT CHANGE · B BACK':'EVERYBODY READY: PRESS A OR START',VH-24,1,n>=2&&rd===n?'#a8f080':'#ffe9c8','#120a18');
 if(!n)ctext('B: BACK TO THE MENU',VH-12,1,'#8d94a8','#120a18');else if(n===1)ctext('IT TAKES TWO · B LEAVES THE SEAT, B AGAIN GOES BACK',VH-12,1,'#8d94a8','#120a18');if(SV.team&&SV.team.score)rtext('TEAM SCORE '+SV.team.score+' · JOBS '+SV.team.jobs,VW-10,12,1,'#ffd94d','#120a18')}
/* their cats, turning, in the top of each panel */
function sceneLobby(dt){sceneTitle(dt);const R0=lobbyRects(),W=cv.width,H=cv.height,fa=RN.asp;
 for(const s of LOBBY){const[x,y,w,h]=R0[s.seat],vx=Math.round(x/VW*W),vy=Math.round(H-(y+12+h*.46-14)/VH*H),vw=Math.round(w/VW*W),vh=Math.round((h*.46-14)/VH*H);if(vw<4||vh<4)continue;
  RN.view=[vx,vy,vw,vh];RN.asp=vw/vh;setLight([.35,.85,.45],[.9,.86,.76],[.55,.56,.6]);setFog(mix3(SEATC[s.seat],'#101820',.75),300,600);setCam([0,15,34],[0,5,0],.62);frameBegin();
  const L=s.look;shadow(0,0,7);drawBeast(catModel(L.coat,L.collar),'lob'+s.seat,0,0,time*.8+s.seat,{happy:s.ready,nosit:!s.ready,cheer:s.ready?((time*.7)%1):-1});frameEnd()}
 RN.view=null;RN.asp=fa}
