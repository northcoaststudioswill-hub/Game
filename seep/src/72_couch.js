/* ---------- who plays whom: the party is shared out between the players, and they choose ----------
   Each player has their own cursor on this page. A claims the member under it. X walks them now. Nobody can be left with no one. */
{PTOP.splice(2,0,['WHO PLAYS WHOM','couch']);
 const claim=(s,i)=>{const n=coopN(),from=ownerOf(i);if(from===s)return'';if(PA.filter((a,k)=>ownerOf(k)===from).length<2)return'P'+(from+1)+' WOULD HAVE NOBODY.';
  G.own=G.own||{};PA.forEach((a,k)=>{G.own[a.hero]=ownerOf(k)});G.own[PA[i].hero]=s;chFix();return''};
 const _pu=pauseUpdate;pauseUpdate=function(dt){const S=PAUSE;if(!S||S.k!=='couch'){_pu(dt);return}
  if(coopN()<2){toast('ONLY ONE OF YOU. A SECOND CONTROLLER CAN HOLD START TO JOIN.',2.6);PAUSE={k:'top',sel:2,from:S.from};return}
  chFix();const n=coopN();S.cur=S.cur||[];S.msg=S.msg||'';
  for(let s=0;s<n;s++){const i=IN[SEATS[s].dev];if(S.cur[s]===undefined)S.cur[s]=CH[s];
   if(i.u){S.cur[s]=(S.cur[s]+PA.length-1)%PA.length;SFX.sel()}if(i.dn){S.cur[s]=(S.cur[s]+1)%PA.length;SFX.sel()}
   if(i.ap){const m=claim(s,S.cur[s]);S.msg=m;m?SFX.no():SFX.ok()}
   if(i.xp){const c=S.cur[s];if(ownerOf(c)!==s){S.msg='P'+(s+1)+': CLAIM THEM FIRST (A).';SFX.no()}else if(CH.slice(0,n).some((x,j)=>j!==s&&x===c)){S.msg='SOMEBODY IS WALKING THEM.';SFX.no()}else{CH[s]=c;S.msg='';SFX.ok()}}
   if(i.bp||i.startp){PAUSE={k:'top',sel:2,from:S.from};SFX.sel();return}}};
 const _pd=pauseDraw;pauseDraw=function(){const S=PAUSE;if(!S||S.k!=='couch'){_pd();return}
  r('rgba(7,5,14,.78)',0,0,VW,VH);ctext('WHO PLAYS WHOM',14,4,'#ffd94d');ctext('Each of you moves your own cursor. A claims a party member. X walks them now.',40,1,'#c8c0e0');
  const n=coopN(),w=Math.min(420,VW-20),x=VW/2-w/2,rh=26,y0=58;panel(x,y0-6,w,PA.length*rh+12,'#1d1530','#ffd94d');
  PA.forEach((a,i)=>{const y=y0+i*rh,o=ownerOf(i),H=HEROES[a.hero],dr=CH.slice(0,n).indexOf(i);
   r(SEATCOL[o],x+6,y,4,rh-4);text(a.name,x+16,y+2,3,'#fff');text(H.cls||'',x+16,y+14,1,'#a8a0c0',null);
   const lab='P'+(o+1)+(dr>=0?'  WALKING':''),lw=tw(lab,2)+12;r(SEATCOL[o],x+w-lw-8,y+3,lw,14);text(lab,x+w-lw-2,y+5,2,'#fff',null);
   for(let s=0;s<n;s++)if((S.cur||[])[s]===i){const cx=x+150+s*34;r(SEATCOL[s],cx,y+4,28,13);text('P'+(s+1)+' ◀',cx+3,y+6,1,'#fff',null)}});
  if(S.msg)ctext(S.msg,y0+PA.length*rh+14,2,'#ff9a8a');
  ctext('In a fight you play your own people. LB/RB swap between them while walking.',VH-30,1,'#c8c0e0');hints([['a','CLAIM'],['x','WALK'],['b','BACK']],VH-14)}}
