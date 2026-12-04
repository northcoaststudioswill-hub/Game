/* =====================================================================
   OUTDOOR CAT — SETTINGS, SECOND PASS
   TEXT SIZE   NORMAL / LARGE / LARGEST: the whole HUD (words, panels,
               the map) drawn bigger.
   MARKERS     STANDARD / COLORBLIND: the greens that mean home, safe and
               good turn sky blue, and the reds that mean danger turn
               orange, so the two never look alike.
   CAMERA      NORMAL / FAR / CLOSE.
   CONTROLS    the chart for every keyboard and pad, and keyboard 1's
               buttons can be changed: pick one, press the new key.
               RESET puts them back.
   All of it is saved with the cat (and kept for a new cat).
   ===================================================================== */
'use strict';
const TSIZE=[['NORMAL',1],['LARGE',1.15],['LARGEST',1.3]],CAMD=[['NORMAL',1],['FAR',1.25],['CLOSE',.85]];
/* the HUD's height in its own units: smaller is bigger on screen (the engine's layout asks) */
/* on a desktop screen, out walking, the HUD keeps to about two pixels a unit, so a big window gives the world more room
   instead of a bigger HUD. Menus keep their own size: they are the whole screen, and want reading. */
function HUDV(){const s=TSIZE[(SV&&SV.tsize)||0];let v=300;if(!touchSeen&&!portrait&&(typeof hudPlay!=='function'||hudPlay())){const h=window.innerHeight;v=Math.max(300,h/(1.6+h/1800))}return v/(s?s[1]:1)}
/* colorblind markers: the colors that carry a meaning, swapped for ones that cannot be confused */
const CBMAP={'#a8f080':'#56b4e9','#58d078':'#56b4e9','#ff6a5a':'#e69f00','#ff5a4a':'#e69f00','#ff8a7a':'#f0c060','#ff3030':'#e69f00','#ff3040':'#e69f00','#ffb0a0':'#f8d890'};
const cbc=c=>SV&&SV.cb&&typeof c==='string'?(CBMAP[c.toLowerCase()]||c):c;
(()=>{const T=text;text=function(s,x,y,sz,col,ol,al){return T(s,x,y,sz,cbc(col),ol,al)}})();
(()=>{const RR=r;r=function(c,x,y,w,h){return RR(cbc(c),x,y,w,h)}})();
(()=>{const RA=ringAt;ringAt=function(x,z,rad,col,a,g){return RA(x,z,rad,cbc(col),a,g)}})();
(()=>{const DA=discAt;discAt=function(x,z,rad,col,a,g){return DA(x,z,rad,cbc(col),a,g)}})();
(()=>{const FT=ftxt;ftxt=function(x,y,s,c){return FT(x,y,s,cbc(c))}})();
(()=>{const SY=say;say=function(m,t,c){return SY(m,t,cbc(c))}})();
/* the camera's distance */
(()=>{const cs=camSet;camSet=function(tx,tz,dt,D,pitch,snap){const k=CAMD[(SV&&SV.camd)||0];return cs(tx,tz,dt,D*(k?k[1]:1),pitch,snap)}})();
/* ---------------- keys ---------------- */
const KACT=[['a','CLAW / USE',['KeyZ','KeyJ','Space']],['b','HISS / YOWL',['KeyX','KeyK']],['sp','SNARE / SNIFF (HOLD)',['KeyC','KeyI']],['sup','SNEAK',['KeyV','KeyO']],['dash','POUNCE / JUMP UP',['ShiftLeft','KeyL']],['start','PAUSE',['Enter','KeyP']],['sel','CAM / SCRAPBOOK',['KeyQ','Escape']]];
function kmapList(act){const K=(SV&&SV.kmap)||{},A=KACT.find(a=>a[0]===act),mine=K[act]?[K[act]]:[],taken=new Set(Object.entries(K).filter(([k])=>k!==act).map(([,v])=>v));
 return mine.concat(A[2].filter(c=>!taken.has(c)&&c!==K[act]&&!(K[act]&&c===A[2][0])))}
/* keyboard 1, read through the map (the engine's input asks this) */
function kmapCur(K,two,l,r2,u,d){const on=a=>kmapList(a).some(c=>K[c]);return{a:on('a'),b:on('b'),sp:on('sp'),sup:on('sup'),dash:on('dash')||(!two&&!!K.ShiftRight&&!(SV.kmap&&Object.values(SV.kmap).includes('ShiftRight'))),start:on('start'),sel:on('sel'),left:!!l,right:!!r2,up:!!u,down:!!d}}
const kname=c=>!c?'-':c.startsWith('Key')?c.slice(3):c.startsWith('Digit')?c.slice(5):c==='Space'?'SPACE':/^Shift/.test(c)?'SHIFT':/^Control/.test(c)?'CTRL':/^Alt/.test(c)?'ALT':c.startsWith('Arrow')?c.slice(5).toUpperCase():c==='Escape'?'ESC':c.toUpperCase();
function kmapName(act){return kmapList(act).slice(0,2).map(kname).join('  ')}
let remapAct=null,keySel=0;
window.addEventListener('keydown',e=>{if(!remapAct)return;e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape'){remapAct=null;return}
 const bad=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];if(bad.includes(e.code)){snd(200,.1,0,'square',.03);return}
 SV.kmap=SV.kmap||{};for(const k in SV.kmap)if(SV.kmap[k]===e.code)delete SV.kmap[k];SV.kmap[remapAct]=e.code;remapAct=null;svSave();snd(880,.06,0,'triangle',.04)},true);
let remapT=0,keysMsgT=0;
function keysUpdate(){
 /* waiting for a key: only a keyboard can answer, so anything else (a pad, a tap) or eight quiet seconds lets go */
 if(remapAct){let other=false;for(const id in DEV)if(id!=='kb1'&&id!=='kb2'&&DEV[id].pr&&(DEV[id].pr.a||DEV[id].pr.b||DEV[id].pr.start))other=true;if(other||time-remapT>8){remapAct=null;snd(300,.05);holdRepeat()}return}const n=KACT.length+2;keySel=nav(keySel,n);
 if(pressed('b')){state='settings';return}if(pressed('a')){if(keySel<KACT.length){if(DEV.kb1.pr.a){remapAct=KACT[keySel][0];remapT=time;snd(660,.05,0,'triangle',.03)}else{keysMsgT=time+3;snd(300,.05)}}else if(keySel===KACT.length){SV.kmap={};svSave();snd(520,.05)}else state='settings'}}
function hudKeys2(){shell('CONTROLS','');const L=[['','KEYS 1','KEYS 2','PAD'],['MOVE','WASD','ARROWS','STICK']];L.forEach((row,i)=>row.forEach((c,j)=>text(c,PX+14+[0,120,190,246][j],40+i*15,1,i===0?'#ffd94d':j===0?'#c8d0e0':'#ffffff',null)));
 const K2={a:',',b:'.',sp:'M',sup:'N',dash:'/',start:'BKSP',sel:'-'},PD={a:'X  RT',b:'B',sp:'Y',sup:'LT  L3',dash:'A  LB RB',start:'MENU',sel:'D-UP'};
 KACT.forEach(([id,n],i)=>{const y=72+i*16,on=i===keySel;hitbox(PX+10,y-3,280,15,on,()=>{keySel=i});if(on)r('#2a3242',PX+10,y-3,280,15);text(n,PX+14,y,1,'#c8d0e0',null);
  text(remapAct===id?'PRESS A KEY...':kmapName(id),PX+134,y,1,remapAct===id?'#ffd94d':(SV.kmap&&SV.kmap[id])?'#a8f080':'#ffffff',null);text(K2[id],PX+204,y,1,'#ffffff',null);text(PD[id],PX+260,y,1,'#ffffff',null)});
 [['RESET KEYS 1','#ff8a7a'],['BACK','#ffffff']].forEach(([s,c],j)=>{const i=KACT.length+j,y=72+i*16+4,on=i===keySel;hitbox(PX+10,y-3,280,15,on,()=>{keySel=i});if(on)r('#2a3242',PX+10,y-3,280,15);text(s,PX+14,y,1,c,null)});
 text('PAD OUT WALKING: R-STICK LOOK · R3 CAMERA · VIEW MAP',PX+14,VH-40,1,'#a8c8e8',null);text(remapAct?'PRESS THE NEW KEY (ESC TO CANCEL)':time<keysMsgT?'THESE ARE THE KEYBOARD\'S KEYS: CHANGE ONE WITH Z ON THE KEYBOARD':'A: CHANGE KEYS 1\'S BUTTON · B: BACK',PX+14,VH-26,1,time<keysMsgT?'#ffd94d':'#8d94a8',null)}
/* ---------------- the settings list ---------------- */
(()=>{const si=setItems;setItems=function(){const L=si(),i=L.findIndex(x=>x[0]==='keys');L.splice(i,0,['tsize','TEXT SIZE',TSIZE[SV.tsize||0][0]],['cb','MARKERS',SV.cb?'COLORBLIND':'STANDARD'],['camd','CAMERA',CAMD[SV.camd||0][0]]);return L}})();
(()=>{const su=settingsUpdate;settingsUpdate=function(){const L=setItems();const id=L[setSel][0],dir=pressed('left')?-1:1;
  if((id==='tsize'||id==='cb'||id==='camd')&&(pressed('a')||pressed('left')||pressed('right'))){if(id==='tsize'){SV.tsize=((SV.tsize||0)+dir+3)%3;layout()}else if(id==='cb')SV.cb=!SV.cb;else SV.camd=((SV.camd||0)+dir+3)%3;svSave();snd(520,.05);return}
  if(id==='keys'&&pressed('a')){keySel=0;state='keys';snd(520,.05);return}su()}})();
(()=>{const gu=gameUpdate;gameUpdate=function(dt){if(state==='keys'){time+=dt;IN=readIn();keysUpdate();return}gu(dt)}})();
(()=>{const dh=drawHud;drawHud=function(){if(state==='keys'){HIT=[];hx.setTransform(hudS,0,0,hudS,0,0);hx.clearRect(0,0,VW,VH);hudKeys2();if(typeof padLabels==='function')padLabels();return}dh()}})();
/* the tips name keyboard 1's buttons as they are now */
(()=>{const kn=keyName;keyName=function(b){const pad=Object.values(DEV).some(d=>d.live&&String(d.id).startsWith('gp'));if(touchSeen||pad||b==='move')return kn(b);return kname(kmapList(b)[0])}})();
/* a new cat keeps the settings */
(()=>{const nc=newCat;newCat=function(){const keep={tsize:SV.tsize,cb:SV.cb,camd:SV.camd,kmap:SV.kmap,badges:SV.badges,album:SV.album,cam:SV.cam};const r0=nc.apply(this,arguments);Object.assign(SV,keep);return r0}})();
/* the size takes effect from the saved settings at once */
setTimeout(()=>{try{layout()}catch(e){}},0);

/* ---------------- save backup ----------------
   EXPORT downloads the whole save (the cat, the scrapbook with its pictures, the badges, the settings) as a file;
   IMPORT reads one back in. A cleared browser no longer loses everything. */
let setMsg=null,setMsgT=0,fileIn=null;
function saveExport(){try{const blob=new Blob([JSON.stringify(SV)],{type:'application/json'}),a=document.createElement('a'),nm=((SV.cat&&SV.cat.name)||'cat').toLowerCase().replace(/[^a-z0-9]+/g,'-');
 a.href=URL.createObjectURL(blob);a.download='outdoor-cat-'+nm+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);setMsg='SAVED TO A FILE: '+a.download.toUpperCase();setMsgT=4}catch(e){setMsg='COULD NOT MAKE THE FILE';setMsgT=3}}
function saveImportText(t){try{const o=JSON.parse(t);if(!o||o.v!==1||!o.stats)throw 0;const f=freshSave();SV=Object.assign(f,o);for(const w in MISSIONS)if(!SV.m[w])SV.m[w]={ix:0,given:false,prog:0};svSave();nbUnlocks();layout();
  setMsg='LOADED: '+((SV.cat&&SV.cat.name)||'A CAT')+', '+(SV.stats.trips||0)+' TRIPS';setMsgT=4;return true}catch(e){setMsg='THAT FILE IS NOT AN OUTDOOR CAT SAVE';setMsgT=3;return false}}
function saveImport(){if(!fileIn){fileIn=document.createElement('input');fileIn.type='file';fileIn.accept='.json,application/json';fileIn.style.display='none';document.body.appendChild(fileIn);
  fileIn.addEventListener('change',()=>{const f=fileIn.files&&fileIn.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>saveImportText(String(rd.result));rd.readAsText(f);fileIn.value=''})}fileIn.click()}
(()=>{const si=setItems;setItems=function(){const L=si(),i=L.findIndex(x=>x[0]==='back');L.splice(i,0,['export','SAVE BACKUP: EXPORT',''],['import','SAVE BACKUP: IMPORT',''],);return L}})();
(()=>{const su=settingsUpdate;settingsUpdate=function(){if(setMsgT>0)setMsgT-=1/60;const L=setItems();const id=L[setSel][0];
  if(id==='export'&&pressed('a')){saveExport();snd(660,.05);return}if(id==='import'&&pressed('a')){saveImport();snd(660,.05);return}su()}})();
(()=>{const hs=hudSettings;hudSettings=function(){hs();const L=setItems(),st=Math.min(26,(VH-72)/L.length),rh=Math.min(22,st-3);
  /* on a phone the file picker has to open inside the tap itself */
  const i=L.findIndex(x=>x[0]==='import');if(i>=0)HIT.unshift({x:PX+20,y:46+i*st-4,w:260,h:rh,sel:false,set:()=>{setSel=i;saveImport()}});
  if(setMsg&&setMsgT>0)ctext(setMsg,VH-16,1,'#a8f080',null)}})();
