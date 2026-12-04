/* ---------- co-op menus that belong to one player ----------
   On the couch, START (or the journal button, or the wheel) used to freeze everybody. Now the menu opens in your own half
   of the screen and the others keep walking. WHO PLAYS WHOM still opens for the whole couch, since it needs everybody. */
const PANE=[];
{const coop=()=>SEATS.length>1&&PA.length>1&&coopN()>1,
 hush=keepSeat=>{const kept={};SEATS.forEach((st,s)=>{if(s!==keepSeat&&!kept[st.dev]){kept[st.dev]=IN[st.dev];IN[st.dev]=NOIN}});return kept},
 give=kept=>{for(const d in kept)IN[d]=kept[d]};
 const eu=exploreUpdate;exploreUpdate=function(dt){
  if(!coop()){PANE.length=0;eu(dt);return}
  /* each open menu hears only its own player */
  for(let s=0;s<SEATS.length;s++){if(!PANE[s]||SOLO[s])continue;const kept=hush(s);PAUSE=PANE[s];try{pauseUpdate(dt)}finally{give(kept)}
   const nx=PAUSE;PAUSE=null;
   if(MODE!=='explore'){PANE.length=0;if(MODE==='pause'&&nx){PAUSE=nx}return}
   if(nx&&nx.k==='couch'){PANE.length=0;PAUSE=nx;MODE='pause';return}
   if(nx)nx.mine=1;PANE[s]=nx||null;if(!nx)syncParty()}
  /* players in a menu stand still; everyone else plays */
  const kept={};SEATS.forEach((st,s)=>{if(PANE[s]&&!SOLO[s]&&!kept[st.dev]){kept[st.dev]=IN[st.dev];IN[st.dev]=NOIN}});
  try{eu(dt)}finally{give(kept)}
  /* a menu somebody just opened becomes theirs */
  if(MODE==='pause'&&PAUSE&&PAUSE.from==='explore'&&PAUSE.k!=='couch'&&coop()){const s=Math.min(CTRL,SEATS.length-1);PANE[s]=PAUSE;PAUSE.mine=1;PAUSE=null;MODE='explore'}};
 /* drawn in that player's own part of the screen */
 const eh=exploreHUD;exploreHUD=function(){eh();if(!coop()||!PANE.some(Boolean))return;const n=coopN(),R=viewRects(n),W=VW,H=VH;
  for(let s=0;s<n;s++){const P=PANE[s];if(!P||SOLO[s])continue;const q=R[s];hx.save();hx.beginPath();hx.rect(q[0]*W,q[1]*H,q[2]*W,q[3]*H);hx.clip();hx.translate(q[0]*W,q[1]*H);VW=q[2]*W;VH=q[3]*H;PAUSE=P;const ld=LASTDEV;LASTDEV=SEATS[s].dev;
   try{pauseDraw();const lab='P'+(s+1)+' MENU',w=tw(lab,1)+10;r(SEATCOL[s],4,4,w,10);text(lab,9,5.5,1,'#fff',null)}finally{LASTDEV=ld;PAUSE=null;VW=W;VH=H;hx.restore()}}};
 /* a fight or a talk that needs everyone closes the menus */
 const sf=startFight;startFight=function(){PANE.length=0;return sf.apply(this,arguments)}}
