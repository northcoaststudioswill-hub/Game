/* =====================================================================
   POLISH: save safety (autosave, the previous save kept, a backup made
   every morning, and a fallback if a save ever breaks) and the cozy first
   day: a short tutorial that teaches the controls for whatever you're
   holding (keyboard, Xbox controller or touch).
   ===================================================================== */
const BKEY='hearthside3d.save.backup',PKEY='hearthside3d.save.prev';
const hasBackup=()=>{try{return !!localStorage.getItem(BKEY)}catch(e){return false}};
let wantBackup=false,autoT=0;
const save0=save;save=function(){try{const cur=localStorage.getItem(KEY);if(cur)localStorage.setItem(PKEY,cur)}catch(e){}save0();
 if(wantBackup){wantBackup=false;try{const cur=localStorage.getItem(KEY);if(cur)localStorage.setItem(BKEY,cur)}catch(e){}}};
on('day',()=>{wantBackup=true});
on('tick',dt=>{autoT+=dt;if(autoT>60){autoT=0;save()}});
/* if the save ever fails to load, fall back to the previous one, then the backup */
const load0=load;load=function(){if(load0())return true;for(const k of[PKEY,BKEY]){try{const s=JSON.parse(localStorage.getItem(k)||'null');if(s&&s.day){S=Object.assign(freshSave(),s);localStorage.setItem(KEY,JSON.stringify(S));toast('YOUR SAVE WAS DAMAGED. LOADED A BACKUP.');return true}}catch(e){}}return false;};
function restoreBackup(){try{const b=localStorage.getItem(BKEY);if(!b)return;localStorage.setItem(KEY,b)}catch(e){return}if(coop)endCoop();menu=null;talk=null;cut=null;ft=null;job=null;ring=null;if(ko)ko=null;
 if(load()){startPlay();toast('BACKUP RESTORED: DAY '+S.day+' MORNING')}}

/* ---------- the cozy first day ---------- */
const TUT=[
 {id:'move',t:()=>({kb:'WALK WITH THE ARROW KEYS OR WASD',pad:'WALK WITH THE LEFT STICK',touch:'WALK WITH THE STICK ON THE LEFT'})[device]},
 {id:'louie',t:()=>'PRESS '+gl('y')+' TO CALL LOUIE'},
 {id:'erin',t:()=>'WALK UP TO ERIN AND PRESS '+gl('a')+' TO TALK'},
 {id:'pocket',t:()=>'PRESS '+gl('x')+' TO OPEN YOUR POCKET'},
 {id:'phone',t:()=>'PRESS '+gl('pocket')+' TO OPEN YOUR PHONE'},
 {id:'out',t:()=>'WALK TO THE FRONT DOOR AND PRESS '+gl('down')+' TO GO OUTSIDE'},
 {id:'cam',t:()=>device==='touch'?'':'PRESS '+(device==='pad'?'LB / RB':'Q / E')+' TO TURN THE CAMERA',skip:()=>device==='touch'},
 {id:'run',t:()=>'HOLD '+gl('b')+' WHILE YOU WALK TO RUN'},
 {id:'end',t:()=>"THAT'S IT. TALK TO EVERYONE ONCE A DAY. "+gl('menu')+' FOR THE MENU.'}];
on('load',()=>{if(S.tut===undefined)S.tut=(S.day===1&&!S.seen.opening)?0:-1});
let tutMv=0,tutRun=0,tutEnd=0,tutYaw=0;
const tutStep=()=>S&&S.tut>=0&&S.tut<TUT.length?TUT[S.tut]:null;
function tutNext(){S.tut++;SFX.ok();tutMv=0;tutRun=0;while(tutStep()&&tutStep().skip&&tutStep().skip())S.tut++;if(S.tut>=TUT.length)S.tut=-1;}
const callLouie0=callLouie;callLouie=function(){callLouie0();const s=tutStep();if(s&&s.id==='louie')tutNext()};
const openMenu0=openMenu;openMenu=function(k){openMenu0(k);const s=tutStep();if(s&&((s.id==='pocket'&&k==='pocket')||(s.id==='phone'&&k==='phone')))tutNext()};
on('tick',dt=>{const s=tutStep();if(!s||coop)return;
 if(s.id==='move'){if(P.mv)tutMv+=dt;if(tutMv>1.2)tutNext()}
 else if(s.id==='erin'){if(S.talked.ERIN)tutNext()}
 else if(s.id==='out'){if(P.scene==='out')tutNext()}
 else if(s.id==='cam'){if(camYaw!==tutYaw&&P.scene==='out'&&camYaw!==(lastYard?Math.PI:0))tutNext();tutYaw=camYaw}
 else if(s.id==='run'){if(P.mv&&P.run)tutRun+=dt;if(tutRun>.8)tutNext()}
 else if(s.id==='end'){tutEnd+=dt;if(tutEnd>7){tutEnd=0;S.tut=-1}}});
on('overlay',()=>{const s=tutStep();if(!s||!opts.tips||coop||talk||menu||P.deco||P.place)return;const msg=s.t();if(!msg)return;const w=Math.min(W-8,tw(msg,1)+16),x=Math.round(W/2-w/2),y=H-17,k=Math.min(1,(W-24)/tw(msg,1));
 r('rgba(6,5,12,.82)',x,y,w,13);r('#78e0c8',x,y,2,13);g.save();g.translate(x+8,y+1);g.scale(Math.min(1,k),1);text(msg,0,0,1,'#e8fff8',null);g.restore();
 if(S.tut<TUT.length-1){const d=(S.tut+1)+'/'+(TUT.length-1);text(d,x+w-tw(d,1)-4,y-11,1,'#78e0c8','#181020')}});
/* a reminder for the near-door prompt: the prompt itself already shows the button */
