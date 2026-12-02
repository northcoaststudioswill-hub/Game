/* =====================================================================
   THREE SAVE SLOTS. PLAY and TWO PLAYERS on the title screen both open the
   slot picker. Each slot keeps its own save, previous save and morning
   backup. Slot 1 is the old single save, so nothing is lost.
   ===================================================================== */
function setSlot(n){opts.slot=n;KEY=n===1?KEY0:KEY0+'.slot'+n;BKEY='hearthside3d.save.backup'+(n===1?'':'.slot'+n);PKEY='hearthside3d.save.prev'+(n===1?'':'.slot'+n);}
setSlot(opts.slot||1);
function slotInfo(n){try{const s=JSON.parse(localStorage.getItem(n===1?KEY0:KEY0+'.slot'+n)||'null');if(!s)return null;const m=Math.floor(s.min||480)%1440,h=Math.floor(m/60),ap=h>=12?'PM':'AM';
 return{day:s.day||1,time:((h%12)||12)+':'+String(m%60-m%10).padStart(2,'0')+' '+ap,shek:s.shek||0,met:Object.keys(s.met||{}).length,mems:(s.mems||[]).length}}catch(e){return{broken:1}}}
function openSlots(mode){menu={k:'slots',mode,i:(opts.slot||1)-1};SFX.ok();}
on('menu',m=>{if(m.k!=='slots')return;if(m.del!==undefined){if(pressed('a')){const n=m.del+1;for(const k of[n===1?KEY0:KEY0+'.slot'+n,'hearthside3d.save.backup'+(n===1?'':'.slot'+n),'hearthside3d.save.prev'+(n===1?'':'.slot'+n)])try{localStorage.removeItem(k)}catch(e){}m.del=undefined;SFX.back();toast('SLOT '+n+' ERASED')}else if(pressed('b'))m.del=undefined;return}
 m.i=nav(m.i,3);if(pressed('b')||pressed('menu')){menu=null;SFX.back();return}
 if(pressed('x')&&slotInfo(m.i+1)){m.del=m.i;SFX.blip();return}
 if(pressed('a')){const n=m.i+1;setSlot(n);saveOpts();menu=null;SFX.ok();if(m.mode==='coop'){openJoin('title');return}if(hasSave()&&load())startPlay();else{menu={k:'choice',title:'WHO ARE YOU PLAYING?',opts:[{l:'WILL',r:'MAKES GAMES',f:()=>{heroPick='WILL';startNew()}},{l:'ERIN',r:'GARDENS, ROASTS',f:()=>{heroPick='ERIN';startNew()}}],i:0}}}});
let heroPick='WILL';const startNew0=startNew;startNew=function(){startNew0();if(S){S.hero=heroPick;if(P&&!coop)P.who=heroPick}heroPick='WILL'};
on('drawMenu',m=>{if(m.k!=='slots')return false;r('rgba(6,5,12,.86)',0,0,W,H);const w=250,rh=30,h=3*rh+40,x=Math.round(W/2-w/2),y=Math.max(6,Math.round(H/2-h/2)+10);panel(x,y,w,h,m.mode==='coop'?'TWO PLAYERS: PICK A SAVE':'PICK A SAVE');
 for(let i=0;i<3;i++){const inf=slotInfo(i+1),yy=y+20+i*rh,sel=i===m.i;r(sel?'rgba(248,224,96,.18)':'rgba(255,255,255,.04)',x+6,yy-2,w-12,rh-4);text('SLOT '+(i+1),x+12,yy,2,sel?'#f8e060':'#d8d4e8',null);
  if(!inf)text('EMPTY: START A NEW GAME',x+12,yy+13,1,'#8a8098',null);else if(inf.broken)text('DAMAGED (WILL TRY THE BACKUP)',x+12,yy+13,1,'#f05868',null);
  else{rtext('DAY '+inf.day+'  '+inf.time,x+w-12,yy+2,1,'#fff8e0',null);text('₪'+inf.shek+'   MET '+inf.met+'/8   MEMORIES '+inf.mems,x+12,yy+13,1,'#a8a0b8',null)}}
 const pp=[['a','PLAY'],['x','ERASE'],['b','BACK']];prompt(pp,x+w-promptW(pp)-6,y+h-13);
 if(m.del!==undefined){r('rgba(0,0,0,.6)',0,0,W,H);r('#06050c',W/2-110,H/2-26,220,52);r('#f05868',W/2-110,H/2-26,220,1);ctext('ERASE SLOT '+(m.del+1)+'?',H/2-20,2,'#fff8e0',null);ctext('THIS CANNOT BE UNDONE.',H/2-6,1,'#d8d4e8',null);const p2=[['a','ERASE'],['b','KEEP IT']];prompt(p2,Math.round(W/2-promptW(p2)/2),H/2+10)}return true});
