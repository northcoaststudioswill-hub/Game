/* =====================================================================
   OUTDOOR CAT — UI POLISH
   A short fade between screens (not between a trip and its pause, which
   should be instant). A hint line along the bottom of the menus with the
   buttons for what you are holding. And on the gate screen, what this
   trip has going for it: a dream perk, the badge and scrapbook count,
   and whether the lost and found board is waiting.
   ===================================================================== */
'use strict';
let uiLast=null,uiFade=0;
const UIQUIET={raid:{pause:1,map:1,album:1},pause:{raid:1,map:1,album:1},map:{pause:1},album:{pause:1,home:1},talk:{home:1},home:{talk:1,album:1,stash:1,tree:1,decor:1,deploy:1},
 stash:{home:1},tree:{home:1},decor:{home:1,place:1},place:{decor:1,home:1},deploy:{home:1},settings:{keys:1},keys:{settings:1}};
function uiHintFor(s){const A=keyName('a'),B=keyName('b');if(s==='menu'||s==='settings')return A+': CHOOSE · '+B+': BACK';if(s==='pause')return A+': CHOOSE · '+keyName('start')+': BACK TO IT'+(SV.cam?' · '+keyName('sel')+': SCRAPBOOK':'');
 if(s==='deploy')return A+': GO · '+B+': STAY';if(s==='stash'||s==='tree'||s==='decor')return A+': CHOOSE · '+B+': BACK';return null}
(()=>{const dh=drawHud;drawHud=function(){dh();hx.setTransform(hudS,0,0,hudS,0,0);
 /* the fade */
 if(uiLast!==null&&uiLast!==state){if(!(UIQUIET[uiLast]&&UIQUIET[uiLast][state]))uiFade=.22}uiLast=state;
 if(uiFade>0){hx.globalAlpha=Math.min(1,uiFade/.22)*.85;r('#0c0814',0,0,VW,VH);hx.globalAlpha=1;uiFade-=1/60}
 /* the hint line (not on a phone: the buttons are labeled there) */
 const h=!touchSeen&&uiHintFor(state);if(h&&state!=='pause'&&state!=='deploy'){
  /* inside the panel's bottom-left corner on a panel screen, above the studio line on the main menu: never on a border */
  if(state==='menu')ctext(h,VH-30,1,'#8d94a8',null);else text(h,PX+14,VH-24,1,'#8d94a8',null)}}})();
/* the gate: what this trip has going for it */
(()=>{const hd=hudDeploy;hudDeploy=function(){hd();const L=[],b=SV.buff||{};if(b.dream){const D=typeof DREAMS!=='undefined'&&DREAMS.find(x=>x.id===b.dream);if(D)L.push(['DREAM PERK: '+D.perk,'#c8a8f8'])}
 if(b.fed||b.rested)L.push(['FROM HOME: '+[b.fed?'WELL FED':'',b.rested?'WELL RESTED':''].filter(Boolean).join(', '),'#a8f080']);
 const nb=Object.keys(SV.badges||{}).length,np=Object.keys(SV.album||{}).length;L.push(['BADGES '+nb+'/'+BADGES.length+(SV.cam||np?' · SCRAPBOOK '+np+' PHOTOS':''),'#8d94a8']);
 if(typeof LFNOTES!=='undefined'){const open=LFNOTES.filter(N=>!(SV.lfDone&&SV.lfDone[N.id])).length;if(open)L.push(['THE LOST AND FOUND BOARD ON THE PLAZA HAS '+open+' NOTES','#e8c080'])}
 L.forEach(([s,c],i)=>text(s,PX+14,VH-62-(L.length-1-i)*12,1,c,null))}})();
/* the camera snaps when the scene changes (yard, street, house), instead of flying across town to catch up */
(()=>{for(const fn of['raidStart','homeEnter','partyStart']){const f=window[fn]||eval(fn);const w=function(){const r0=f.apply(this,arguments);CAM.init=false;return r0};eval(fn+'=w')}})();
