#!/usr/bin/env python3
"""Brick's Wet World 36.0 · lane: MAP DETAIL AND FINISH.  usage: python3 patch.py in.html out.html
Every change is an exact string replacement that must match exactly once."""
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
N=[0]
def rep(old,new,why):
    global s
    assert s.count(old)==1,(why,s.count(old))
    s=s.replace(old,new);N[0]+=1

# ---------------------------------------------------------------- 1. the HUD minimap
rep("const bayV=P.z<-118||(RIDE.on&&VS.z<-118);MS=bayV?170/150:MS0;MC=bayV?{x:0,z:-215}:{x:0,z:0};",
    "const bayV=P.z<-118||(RIDE.on&&VS.z<-118);MS=bayV?170/150:MS0;MC=bayV?{x:clamp(RIDE.on?VS.x:P.x,-110,110),z:clamp(RIDE.on?VS.z:P.z,-352,-215)}:{x:0,z:0};   /* detail: the mainland view follows Brick, so he is on his own map at the Pump House and the Standpipe */",
    "minimap follows Brick on the mainland")
rep("c.lineTo(262*MS,-420*MS);c.lineTo(-262*MS,-420*MS);c.fill();",
    "c.lineTo(262*MS,-505*MS);c.lineTo(-262*MS,-505*MS);c.fill();",
    "minimap land reaches the edge of the Dome")
rep("for(const r of ROADS){c.beginPath();c.moveTo(r[0]*MS,r[1]*MS);c.lineTo(r[2]*MS,r[3]*MS);c.stroke()}\n c.fillStyle='#c9a26b';c.beginPath();c.arc(0,0,LAKE*MS,0,TAU);c.fill();",
    "{c.beginPath();c.moveTo((BL.x-28.47)*MS,(BL.z-36.16)*MS);c.lineTo((BL.x-10)*MS,(BL.z-14)*MS);c.stroke()}for(const r of ROADS){c.beginPath();c.moveTo(r[0]*MS,r[1]*MS);c.lineTo(r[2]*MS,r[3]*MS);c.stroke()}\n c.fillStyle=typeof LAKEEV!=='undefined'&&LAKEEV&&LAKEEV.st===0?'#38c6e8':'#c9a26b';c.beginPath();c.arc(0,0,LAKE*MS,0,TAU);c.fill();",
    "minimap: the road to Brickland, and the lake is water until the plug is pulled")

# ---------------------------------------------------------------- 2. the phone map
rep("S=bay?W/300:W/222,C=bay?{x:0,z:-215}:{x:0,z:0};",
    "S=bay?W/548:W/222,C=bay?{x:0,z:-300}:{x:0,z:0};   /* detail: the mainland view takes in all of it, the Pump House to the Motel and out to the edge of the Dome */",
    "phone map covers the whole mainland")
rep("c.lineTo(X(262),Z(-480));c.lineTo(X(-262),Z(-480));c.fill();",
    "c.lineTo(X(262),Z(-505));c.lineTo(X(-262),Z(-505));c.fill();",
    "phone map land reaches the edge of the Dome")
rep(" c.strokeStyle='#38c6e8';c.lineWidth=RW*2*S;c.beginPath();c.arc(X(0),Z(0),RR*S,0,TAU);c.stroke();\n",
    " c.lineWidth=RW*2*S;for(let i=0;i<SEGS;i++){c.strokeStyle=FILL[i]>.5?'#38c6e8':['#5fbf4a','#a07850','#eef6f8','#38c6e8'][RSTG[i]];c.beginPath();c.arc(X(0),Z(0),RR*S,i/SEGS*TAU+SOFF,(i+1)/SEGS*TAU+SOFF);c.stroke()}   /* gardens, dug, tiled or running, section by section, as on the HUD map */\n",
    "phone map river by section")
rep("c.beginPath();c.arc(X(0),Z(0),RING2*S,R2B,R2A+TAU);c.stroke();for(const r of ROADS){",
    "c.beginPath();c.arc(X(0),Z(0),RING2*S,R2B,R2A+TAU);c.stroke();for(const q of[[R2X[0],R2X[1],CUL[0],CUL[1]],[R2X[2],R2X[3],CUL[0],CUL[1]],[BL.x-28.47,BL.z-36.16,BL.x-10,BL.z-14]]){c.beginPath();c.moveTo(X(q[0]),Z(q[1]));c.lineTo(X(q[2]),Z(q[3]));c.stroke()}for(const r of ROADS){",
    "phone map: the cul-de-sac and the road to Brickland")
rep(" c.fillStyle='#c9a26b';c.beginPath();c.arc(X(0),Z(0),LAKE*S,0,TAU);c.fill();\n",
    " c.fillStyle=typeof LAKEEV!=='undefined'&&LAKEEV&&LAKEEV.st===0?'#38c6e8':'#c9a26b';c.beginPath();c.arc(X(0),Z(0),LAKE*S,0,TAU);c.fill();\n",
    "phone map lake")
rep("const lab=(x,z,t,col='#063a52')=>{c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.85)';c.strokeText(t,X(x),Z(z));c.fillStyle=col;c.fillText(t,X(x),Z(z))};\n for(const[nm,d]of DESTS){if(nm==='Brickland'||!d)continue;",
    "/* detail: a label that would land on another one steps below, beside or above its dot instead, and stays on the screen; island places aren't named on the mainland view */\n const LB=[],off=(x,z)=>bay&&Math.hypot(x,z)<ISL+8,lab=(x,z,t,col='#063a52')=>{const w=c.measureText(t).width/2+4,px=X(x),pz=Z(z);let bx=px,by=pz;for(const[ox,oy]of[[0,0],[0,27],[w+9,12],[-w-9,12],[0,-16],[0,43],[w+9,-4],[-w-9,-4]]){bx=clamp(px+ox,w,W-w);by=pz+oy;if(!LB.some(q=>Math.abs(q[0]-bx)<q[2]+w&&Math.abs(q[1]-by)<17))break}LB.push([bx,by,w]);c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.85)';c.strokeText(t,bx,by);c.fillStyle=col;c.fillText(t,bx,by)};\n for(const[nm,d]of DESTS){if(nm==='Brickland'||!d||off(d.x,d.z))continue;",
    "phone map labels")
rep(" for(const p of LIFE.list){if(DESTS.some(([n,d])=>d&&Math.hypot(d.x-p.x,d.z-p.z)<12))continue;c.fillStyle='#2a6a8a';",
    " /* detail: every named place the HUD map dots gets its name here too (the six climbs, the Pump House and the Standpipe among them) */\n for(const[p,nm]of MARKS){if(nm==='Brickland'||off(p.x,p.z)||DESTS.some(([n,d])=>d&&Math.hypot(d.x-p.x,d.z-p.z)<14))continue;c.fillStyle='#2a6a8a';c.beginPath();c.arc(X(p.x),Z(p.z),3.5,0,TAU);c.fill();lab(p.x,p.z-4/S*2.4,nm)}\n for(const p of LIFE.list){if(off(p.x,p.z)||DESTS.some(([n,d])=>d&&Math.hypot(d.x-p.x,d.z-p.z)<12)||MARKS.some(([q])=>Math.hypot(q.x-p.x,q.z-p.z)<14))continue;c.fillStyle='#2a6a8a';",
    "phone map: MARKS")

# ---------------------------------------------------------------- 3. one name per place (the van menu and phone map now say what the area card, HUD map and signposts say)
rep("[\"June's stand\",JUNE],","[\"June's\",JUNE],","van menu name")
rep("['Lucky Dome Casino',{x:-60,z:-241}],","['Lucky Dome',{x:-60,z:-241}],","van menu name")

# ---------------------------------------------------------------- 4. what the Gas-N-Go left behind in the town ring
rep("['THE SHOPS',[[27.4,11.6,1.3],","['THE SHOPS',[[GASN.x-2,GASN.z,1.3],","J token: was 7.5 m in the air over the empty lot")
rep(" ['Gas-N-Go',28.3,17.5,'#2f6fdb',"," ['Gas-N-Go',-29.8,-233.7,'#2f6fdb',","postcard: behind the Gas-N-Go where it is now")
rep("ROADS.concat([[BL.x-30,BL.z-38,BL.x-10,BL.z-14],",
    "ROADS.concat([[BL.x-28.47,BL.z-36.16,BL.x-10,BL.z-14],   /* detail: drawn to the middle of the ring road and no further (its end used to bulge into the lawn where the Gas-N-Go's back lot was) */\n ",
    "painted road to Brickland ends on the ring")

# ---------------------------------------------------------------- 5. the new site: the ground Brick stands on is the ground that is drawn
rep(" const rd=roadD(x,z);if(rd<7&&d>9)h=lerp(h,1.25,sstep(7,4,rd));\n",
    " let rd=roadD(x,z);if(BAYFIX)rd=BAYFIX(x,z,rd);if(rd<7&&d>9)h=lerp(h,1.25,sstep(7,4,rd));\n",
    "bayH hook")
rep("{for(const x of[GASN.x,GAS.wash.x])ROADS.push([x,zbv(x),x,GASN.z+8]);RDG.n=-1;\n",
    "{for(const x of[GASN.x,GAS.wash.x])ROADS.push([x,zbv(x),x,GASN.z+8]);RDG.n=-1;\n"
    " /* detail: the bayfront ground mesh, and everything standing on it, was shaped before these two drives were laid (and before the three\n"
    "    big drives were trimmed, below). Left alone, the ground Brick stands on rose up to 20 cm over the drawn asphalt at the pumps and in the\n"
    "    car wash (and sat 10 cm under it at the Mall, 18 cm over it at the Lucky Dome). So the lie of the land stays as it was built: these\n"
    "    two drives are painted on it without levelling it, and the trimmed ends of the big drives still level what they levelled. */\n"
    " {var BAYFIX,BAYOLD=[];const G1=ROADS[ROADS.length-2],G2=ROADS[ROADS.length-1];BAYFIX=(x,z,rd)=>{if(Math.min(segDist(x,z,G1[0],G1[1],G1[2],G1[3]),segDist(x,z,G2[0],G2[1],G2[2],G2[3]))<7.01){rd=1e9;for(const r of ROADS)if(r!==G1&&r!==G2){const q=segDist(x,z,r[0],r[1],r[2],r[3]);if(q<rd)rd=q}}\n"
    "   for(const o of BAYOLD){const q=segDist(x,z,o[0],o[1],o[2],o[3]);if(q<rd)rd=q}return rd}}\n"
    " /* detail: a crate the new drives were laid over moves to the grass beside them */\n"
    " for(const k of XT.crates){if(roadD(k.x,k.z)>=RW/2+2.2)continue;let ok=null;for(let r=1.5;r<10&&!ok;r+=.5)for(let a=0;a<TAU&&!ok;a+=.35){const x=k.x+Math.sin(a)*r,z=k.z+Math.cos(a)*r;if(roadD(x,z)>=RW/2+2.7&&terrainH(x,z)>.7&&spotFree(x,z)&&!COLS.some(c=>c!==k.c&&Math.hypot(c.x-x,c.z-z)<(c.k==='cyl'?c.r:Math.max(c.hx,c.hz))+1.2&&c.y1>terrainH(x,z)+.2&&c.y0<terrainH(x,z)+2))ok=[x,z]}\n"
    "  if(ok){const h=terrainH(ok[0],ok[1]);k.x=k.c.x=ok[0];k.z=k.c.z=ok[1];k.y=k.c.y0=h;k.c.y1=h+1.1;k.m.position.set(ok[0],h+.55,ok[1])}}\n"
    " for(const k of XT.crates){const h=supportAt(k.x,k.z,k.y+.5)[0];if(h>k.y+.02&&h<k.y+.5){k.y=k.c.y0=h;k.c.y1=h+1.1;k.m.position.y=h+.55}}   /* and one standing in the staff lot stands on it */\n"
    " /* detail: handrails that had nothing under them (the bayfront pier, the Mall's cart corral) get their posts. They are made here and not where\n"
    "    the rails are: making any object draws from the same random numbers as the seeded town layout, so nothing new is made before the layout is done. */\n"
    " {const px=40,pz0=BAY.zs(px)-4,pz1=pz0+32;for(let z=pz0+2;z<pz1;z+=4)for(const sx of[-1,1])add(CYL(.04,.04,.86,6),chrome,world,[px+sx*2.15,1.89,z]);\n"
    "  const x=62+11,z=-226,h=terrainH(x,z),rail=vinyl('#c8ccd0');for(const sx of[-1,1])for(const sz of[-2.45,0,2.45])add(CYL(.05,.05,.92,8),rail,world,[x+sx*.8,h+.46,z+sz])}\n",
    "gas drives: terrain stays as built; crate off the drive")
rep("  if(z!==ze){R[3]=z;ch++}}\n","  if(z!==ze){R[3]=z;ch++;BAYOLD.push([x,z,x,ze])}}\n","trimmed big drives keep the ground they levelled")

# ---------------------------------------------------------------- 7. the field: the turf sits above the lumps in the ground, so every yard line is whole
rep(" add(RBOX(16,.1,40,.03),fm,g,[-3,.05,0]);colBox(...toWorld(g,-3,0,0).filter((v,i)=>i!==1),8,20,g.position.y-.2,g.position.y+.1,s.ry,{floorOnly:true});\n for(let lz=-15;lz<=15;lz+=5)add(RBOX(16,.02,.14,.01),ln,g,[-3,.11,lz]);\n",
    " add(RBOX(16,.5,40,.03),fm,g,[-3,-.01,0]);colBox(...toWorld(g,-3,0,0).filter((v,i)=>i!==1),8,20,g.position.y-.2,g.position.y+.24,s.ry,{floorOnly:true});\n for(let lz=-15;lz<=15;lz+=5)add(RBOX(16,.02,.14,.01),ln,g,[-3,.25,lz]);   /* detail: was 10 cm thick on ground that rises 21 cm, which buried the far lines */\n",
    "field turf above the ground")


# ---------------------------------------------------------------- 8. the creek's head: the bed climbs out of the hill over 16 m (it ended in a 4.8 m wall at z -375 that was drawn as a slope)
rep(" const cd=Math.abs(x-CREEK(z));if(d>2&&d<180&&cd<6.5&&rd>6.5)h=lerp(h,-.9,sstep(6.5,2.8,cd));\n",
    " const cd=Math.abs(x-CREEK(z));if(d>2&&d<180&&cd<6.5&&rd>6.5)h=lerp(h,-.9,sstep(6.5,2.8,cd)*sstep(180,164,d));\n",
    "creek head")
rep("for(let z=-186;z>-400;z-=6)c.lineTo(CREEK(z)*MS,z*MS);","for(let z=-186;z>-372;z-=6)c.lineTo(CREEK(z)*MS,z*MS);","minimap: the creek stops where it stops")
rep("for(let z=-186;z>-400;z-=6)c.lineTo(X(CREEK(z)),Z(z));","for(let z=-186;z>-372;z-=6)c.lineTo(X(CREEK(z)),Z(z));","phone map: the creek stops where it stops")


# ---------------------------------------------------------------- 9. the Gas-N-Go staff lot (the only back lot there is now): it ran 20 m up rising ground, so the lawn buried its west side and the far end on a slant
rep(" for(let t=D/2+.3;t<D/2+20;t+=.3){const[x,,z]=toWorld(g,0,0,-t);if(roadD(x,z)<RW/2+.2)break;L=t-D/2}\n B.lotTop=L>=4.5?terrainH(g.position.x,g.position.z)+.06:null;backSide(B,o);if(L<4.5)return null;const lw=W+(o.extra??5),y0=terrainH(g.position.x,g.position.z);\n",
    " for(let t=D/2+.3;t<D/2+20;t+=.3){const[x,,z]=toWorld(g,0,0,-t);if(roadD(x,z)<RW/2+.2)break;L=t-D/2}if(o.maxL)L=Math.min(L,o.maxL);\n"
    " /* detail: the lot sits on the highest ground under it (it used to sit at the height of the shop's middle, wherever the ground went), and it is a floor */\n"
    " const lw=W+(o.extra??5);let up=0;if(L>=4.5)for(const a of[-.5,-.25,0,.25,.5])for(const b of[0,.25,.5,.75,1]){const[x,,z]=toWorld(g,(o.dx||0)+a*lw,0,-(D/2+b*(L+.3)));up=Math.max(up,terrainH(x,z)-terrainH(g.position.x,g.position.z))}\n"
    " B.lotTop=L>=4.5?terrainH(g.position.x,g.position.z)+up+.06:null;backSide(B,o);if(L<4.5)return null;const y0=terrainH(g.position.x,g.position.z)+up;\n",
    "back lot: length and height")
rep(" add(new THREE.BoxGeometry(lw,1.06,L+.6),asph,fg,[o.dx||0,-.47,mid]);\n",
    " add(new THREE.BoxGeometry(lw,1.06,L+.6),asph,fg,[o.dx||0,-.47,mid]);{const[cx,,cz]=toWorld(fg,o.dx||0,0,mid);colBox(cx,cz,lw/2,(L+.6)/2,y0-1,y0+.06,ry,{floorOnly:true})}\n",
    "back lot: a floor")
rep("['gas',GAS,{back:'GAS-N-GO · STAFF',cars:2}]","['gas',GAS,{back:'GAS-N-GO · STAFF',cars:2,maxL:8.4}]","Gas-N-Go staff lot: 8.4 m")

open(dst,'w',encoding='utf-8').write(s)
print('patched',N[0],'replacements ->',dst)
