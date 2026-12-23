/* ---------------- v0.83 teammates that help ----------------
   supportSpot() says where a man without the puck belongs. On top of that: one of them goes and stands on the keeper's toes when the puck's up high.
   Tried and taken out again, because measured over ~20 minutes of carrying a version none of it left a mate open more often than supportSpot alone (~60% of
   the time in their zone): searching round the spot for clear ice, short outlets, and hard cuts away from a marker. The marker just comes along. */
const mateSide=p=>GM.you>=0&&GM.P[GM.you]&&GM.P[GM.you].team===p.team;
function mateScreen(p,A,c,d){const G=GM,k=mateSide(p)?1:G.ai*.8;if(G.md.size<2||Math.random()>k)return;const zone=c.x*d>=BLX,ms=mates(p);
 /* the screen: the puck's up high or out wide, and I'm the one low */
 A.scr=0;if(zone&&p.slot!==2){const dg=hyp(d*GX-c.x,c.z),low=!ms.some(m=>m!==c&&m.slot!==2&&!m.human&&hyp(d*GX-m.x,m.z)<hyp(d*GX-p.x,p.z));if(dg>62&&low&&!(A.scCd>G.t)){A.scr=1;A.tx=d*(GX-15);A.tz=clamp(c.z*.13,-7,7);if(!(A.scT>0))A.scT=G.t;else if(G.t-A.scT>3.2){A.scT=0;A.scCd=G.t+2.2}return}else A.scT=0}}
/* bodies between the puck and his eyes. Counted as it's let go: the closer to him and the more in line, the less he sees of it */
function screenOf(g,pk,sx,sz){const G=GM;let s=0;const dx=g.x-sx,dz=g.z-sz,L=hyp(dx,dz)||1;if(L<40)return 0;for(const q of G.P){if(q===pk.shooter||q.box>0||q.st==='down')continue;const a=((q.x-sx)*dx+(q.z-sz)*dz)/L,off=Math.abs((q.x-sx)*dz-(q.z-sz)*dx)/L,back=L-a;if(back>4&&back<34&&off<6.5)s+=(1-off/6.5)*(1-back/50)*(1+.12*bl(q,'eyes'))}return Math.min(1,s)}
/* what they shout. Only at you, only when it's useful */
function mateTalk(dt){const G=GM;if(G.phase!=='live'||G.you<0||G.net||G.so||G.dr||G.md.size<2||G.cfg.mode==='hub'||G.cfg.mode==='fs')return;G.tkT=(G.tkT||0)-dt;if(G.tkT>0)return;G.tkT=.12;const y=G.P[G.you];if(!y||y.box>0||couchOn())return;const pk=G.puck,own=pk.own,d=tdir(y.team),ms=mates(y);if(!ms.length)return;
 const op=G.P.filter(q=>q.team!==y.team&&!q.goalie&&q.box<=0&&q.st!=='down'),say=(L,cd)=>{const m=ms.slice().sort((a,b)=>dist(a,y)-dist(b,y))[0];if(m.sayT>0)return;sayP(m,pick(L));G.tkT=cd};
 if(own===y){let nd=1e9,n=null;for(const q of op){const l=dist(q,y);if(l<nd){nd=l;n=q}}const f=fwd(y),bk=n&&((n.x-y.x)*f[0]+(n.z-y.z)*f[1])<0,cl=n?((n.vx-y.vx)*(y.x-n.x)+(n.vz-y.vz)*(y.z-n.z))/(nd||1):0;
  if(n&&nd<34&&bk&&cl>14&&!(G.moT>G.t)){G.moT=G.t+6;say(['MAN ON!','BEHIND YOU!','MAN ON! MAN ON!'],2)}
  else if(nd>52&&G.tkO!==y&&!(G.tmT>G.t)){G.tmT=G.t+8;say(['TIME!','LOTS OF TIME!','TURN AND GO!'],2)}}
 else if(own&&own.team!==y.team&&!own.goalie&&!(G.ghT>G.t)){const m=ms.find(q=>q.ai&&q.ai.pri&&dist(q,own)<26);if(m&&dist(y,own)<44){G.ghT=G.t+9;if(!(m.sayT>0)){sayP(m,pick(['I GOT HIM!','MINE! GET BACK!','TAKE THE OTHER ONE!']));G.tkT=2}}}
 G.tkO=own}
