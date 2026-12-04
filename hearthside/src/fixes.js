/* =====================================================================
   SOLID THINGS. The newer street furniture (garden fence, Marcus's stand,
   planters, benches, signs, the agility course, card table, telescope,
   podium) gets colliders so nobody walks through it. Plus a GRASS LEFT
   counter while you hold the mower.
   ===================================================================== */
on('world',()=>{const B=(x0,z0,x1,z1)=>COLL.push({b:[x0,z0,x1,z1]}),C=(x,z,r)=>COLL.push({c:[x,z,r]});
 /* community garden fence, gate gap on the street side */
 {const x0=CG[0]-3.5,x1=CG[0]+3.5,z0=CG[1]-2.6,z1=CG[1]+4.2,t=.06;B(x0-t,z0,x0+t,z1);B(x1-t,z0,x1+t,z1);B(x0,z1-t,x1,z1+t);B(x0,z0-t,CG[0]-.75,z0+t);B(CG[0]+.75,z0-t,x1,z0+t)}
 /* Flow Pros stand and board */
 {const [x,z]=STAND;B(x-1.35,z-.55,x+1.35,z+.5);C(x+2.15,z+.55,.1)}
 /* south planters, benches, bins, signs */
 for(const [x] of PL)B(x-.4,4.35-.18,x+.4,4.35+.18);
 for(const [x,z] of LAMPS){if(z<0)continue;B(x+1,4.5,x+2,4.9);C(x+.4,z+.9,.13)}
 for(const [sx,sz] of [[-12,4.5],[26,-4.5]])C(sx,sz,.08);
 /* agility course */
 C(AGS[0]-.85,AGS[1],.08);C(AGS[0]+.85,AGS[1],.08);
 C(AGX-.55,AGZ[0],.07);C(AGX+.55,AGZ[0],.07);C(AGX-.7,AGZ[1],.08);C(AGX+.7,AGZ[1],.08);B(AGX-.5,AGZ[2]-.55,AGX+.5,AGZ[2]+.55);
 for(let q=0;q<5;q++)C(AGX-.8+q*.4,AGZ[3]+(q%2)*.08,.05);B(AGX-.5,AGZ[4]-.4,AGX+.5,AGZ[4]+.4);
 /* plaza things from earlier rounds */
 B(CT[0]-.9,CT[1]-.55,CT[0]+.9,CT[1]+.55);C(TEL[0],TEL[1],.3);B(PODIUM[0]+.5,PODIUM[1]-.4,PODIUM[0]+1.1,PODIUM[1]+.4)});
on('overlay',()=>{if(!S||!P||P.tool!=='mower'||P.scene!=='out'||cut)return;const n=lawnLeft();const s=n?'GRASS LEFT: '+n:'ALL MOWED!';r('rgba(24,16,32,.85)',W/2-40,22,80,13);text(s,W/2-36,25,1,n?'#78e0c8':'#f8e060',null)});

/* bot playtest: new players passed out most nights. Nudge them home before 2 AM. */
on('tick',()=>{if(!S||!P||state!=='play'||cut)return;const h=S.min/60;S.lateNag=S.lateNag||{};const k=S.day;
 if(h>=23.5&&h<24.5&&S.lateNag.d!==k){S.lateNag.d=k;toast("IT'S LATE. FIND YOUR BED BEFORE 2 AM.")}
 if(h>=25.25&&S.lateNag.d2!==k){S.lateNag.d2=k;toast('YOU ARE FADING... GET TO BED.')}});
