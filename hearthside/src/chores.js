/* =====================================================================
   CHORES: Will mows his own lawn (front and back) and edges his
   driveway. The grass grows a little every night. Marcus does his own.
   ===================================================================== */
const DRIVE=[5.1,7.5,-5.2,-3]; /* Will's driveway: x0, x1, z0, z1 */
const TOOLSPOT={mower:[4.7,-10.6],edger:[3.7,-10.5]};
let LAWN=null,EDGES=null;
function lawnOk(x,z){const inB=(x0,x1,z0,z1)=>x>x0&&x<x1&&z>z0&&z<z1;
 return!(inB(-1.2,5.2,-9.95,-5.15)||inB(1.3,2.7,-5.4,-2.9)||inB(DRIVE[0]-.1,DRIVE[1]+.1,DRIVE[2]-.2,DRIVE[3])||inB(-2.4,2,-14.4,-11.4)||inB(-3.1,3.9,-18.3,-15.3)||inB(4.3,7.5,-17.9,-16.9)
  ||Math.hypot(x+2.5,z+10.75)<1.2||Math.hypot(x-5.6,z+13)<.8||Math.hypot(x-2.8,z+12.2)<.5||Math.hypot(x-4.7,z+10.6)<.6||Math.hypot(x-3.7,z+10.5)<.5);}
function lawnInit(){if(LAWN)return;LAWN=[];for(const z of[-4.6,-3.7])for(let x=-3;x<=7;x+=.9)if(lawnOk(x,z))LAWN.push([x,z]);
 for(let z=-18.4;z<=-10.4;z+=.9)for(let x=-3;x<=7;x+=.9)if(lawnOk(x,z))LAWN.push([x,z]);
 EDGES=[];for(const x of[DRIVE[0],DRIVE[1]])for(let z=DRIVE[2]+.25;z<DRIVE[3];z+=.45)EDGES.push([x,z]);}
/* grass the mower can't reach (under yard things, wedged behind them) doesn't count and isn't drawn */
let LREACH=null,LREACHn=-1;
function lawnReach(){if(!COLL.length)return null;if(LREACHn===COLL.length&&LREACH)return LREACH;LREACHn=COLL.length;
 /* walk the yard from the sidewalk like a person would, then keep only grass a mower can get to */
 const st=.25,x0=-4.5,x1=9,z0=-20,z1=-2,W=Math.round((x1-x0)/st)+1,H=Math.round((z1-z0)/st)+1,seen=new Uint8Array(W*H),q=[],free=[];
 const push=(i,j)=>{if(i<0||j<0||i>=W||j>=H||seen[j*W+i])return;seen[j*W+i]=1;if(blocked(x0+i*st,z0+j*st))return;seen[j*W+i]=2;q.push(i,j);free.push([x0+i*st,z0+j*st])};
 for(let i=0;i<W;i++)push(i,H-1);while(q.length){const j=q.pop(),i=q.pop();push(i+1,j);push(i-1,j);push(i,j+1);push(i,j-1)}
 LREACH=LAWN.map(([x,z])=>free.some(([px,pz])=>Math.hypot(px-x,pz-z)<1.8));return LREACH}
function choreState(){lawnInit();if(!S.lawn||S.lawn.length!==LAWN.length)S.lawn=LAWN.map(()=>2);if(!S.edge||S.edge.length!==EDGES.length)S.edge=EDGES.map(()=>2);
 if(P&&P.scene==='out'){const R0=lawnReach();if(R0)R0.forEach((ok,i)=>{if(!ok)S.lawn[i]=0})}}
function growLawn(){choreState();S.lawn=S.lawn.map(l=>Math.min(3,l+1));if(S.day%2===0)S.edge=S.edge.map(l=>Math.min(2,l+1));S.mowed=0;S.edged=0;}
const lawnLeft=()=>S.lawn?S.lawn.filter(l=>l>0).length:0,edgeLeft=()=>S.edge?S.edge.filter(l=>l>0).length:0;
const shaggy=()=>{choreState();return S.lawn.reduce((a,b)=>a+b,0)/S.lawn.length>1.6};

function choreObjs(out){out.push({k:'mower',x:TOOLSPOT.mower[0],z:TOOLSPOT.mower[1],r:1,label:P.tool==='mower'?'PUT THE MOWER BACK':'PUSH MOWER'});
 out.push({k:'edger',x:TOOLSPOT.edger[0],z:TOOLSPOT.edger[1],r:.9,label:P.tool==='edger'?'PUT THE EDGER BACK':'EDGER'});}
function toolToggle(k){if(P.tool===k){P.tool=null;SFX.back();return}P.tool=k;SFX.ok();toast(k==='mower'?'MOWER. WALK OVER THE LONG GRASS.':'EDGER. WALK ALONG THE DRIVEWAY EDGES.');}
let hum=0;
function choreTick(dt){if(!P.tool||inside())return;choreState();const a=P.ang,fx=Math.sin(a),fz=Math.cos(a);
 if(P.mv){hum-=dt;if(hum<=0){hum=.16;snd(P.tool==='mower'?R(70,90):R(180,220),.14,0,'sawtooth',.018)}}
 if(P.tool==='mower'){let cut=0;for(const f of[.35,.75,1.15]){const hx=P.x+fx*f,hz=P.z+fz*f;LAWN.forEach(([x,z],i)=>{if(S.lawn[i]>0&&Math.hypot(x-hx,z-hz)<.75){S.lawn[i]=0;cut++;clip(x,z)}})}
  if(cut&&!lawnLeft()&&!S.mowed){S.mowed=1;S.stats.mows=(S.stats.mows||0)+1;addHeart('ERIN',1);SFX.ok();toast('LAWN MOWED. ERIN NOTICED.')}}
 else{let cut=0;for(const f of[.5,1.0]){const hx=P.x+fx*f,hz=P.z+fz*f;EDGES.forEach(([x,z],i)=>{if(S.edge[i]>0&&Math.hypot(x-hx,z-hz)<.6){S.edge[i]=0;cut++;clip(x,z)}})}
  if(cut&&!edgeLeft()&&!S.edged){S.edged=1;S.stats.edges=(S.stats.edges||0)+1;SFX.ok();toast('DRIVEWAY EDGED. CRISP.')}}}
let clips=[];
function clip(x,z){for(let k=0;k<3;k++)clips.push({x:x+R(-.3,.3),y:.2,z:z+R(-.3,.3),vx:R(-1,1),vy:R(1.5,2.5),vz:R(-1,1),t:.6});}
function tickClips(dt){clips.forEach(c=>{c.vy-=8*dt;c.x+=c.vx*dt;c.y=Math.max(.02,c.y+c.vy*dt);c.z+=c.vz*dt;c.t-=dt});clips=clips.filter(c=>c.t>0);}

/* ---------- drawing: long grass, overgrown edges, the tools ---------- */
const GD=c3C('#2c7c30'),GL=c3C('#88d868');
function blade(x,z,h,a){const M=c3M,ca=Math.cos(a)*.3,sa=Math.sin(a)*.3,i=c3V(x-ca,.02,z-sa,0,1,0,GD,0),j=c3V(x+ca,.02,z+sa,0,1,0,GD,0),k=c3V(x+sa*.3,h,z-ca*.3,0,1,0,GL,0);M.t.push(i,j,k,8,1);}
function drawChores(){choreState();const near=(x,z)=>Math.hypot(x-c3CE[0],z-c3CE[2])<34;if(!near(2,-10))return;
 LAWN.forEach(([x,z],i)=>{const l=S.lawn[i];if(!l)return;const h=.1+l*.11;blade(x-.2,z-.1,h,.3+i);blade(x+.2,z+.15,h*.9,1.4+i);if(l>1)blade(x,z+.3,h*1.1,2.2+i)});
 EDGES.forEach(([x,z],i)=>{const l=S.edge[i];if(!l)return;for(let k=0;k<2+l;k++)blade(x+(k%2?.12:-.12),z-.18+k*.12,.12+l*.1,k*1.7+i)});
 for(const c of clips){c3Box(c.x-.03,c.y,c.z-.03,c.x+.03,c.y+.05,c.z+.03,'#58b048','#88d868')}
 const tool=P?P.tool:null,outP=P&&P.scene==='out';
 if(tool!=='mower')mowerMesh(TOOLSPOT.mower[0],TOOLSPOT.mower[1],-1.57,'#c03030','#f06050');
 if(tool!=='edger')edgerMesh(TOOLSPOT.edger[0],TOOLSPOT.edger[1],0,.9);
 if(outP&&tool==='mower')mowerMesh(P.x+Math.sin(P.ang)*1.2,P.z+Math.cos(P.ang)*1.2,P.ang,'#c03030','#f06050');
 if(outP&&tool==='edger')edgerMesh(P.x+Math.sin(P.ang)*1.02,P.z+Math.cos(P.ang)*1.02,P.ang,0);}
function mowerMesh(x,z,a,c1,c2){c3Push();c3T(x,0,z);c3RY(a);c3Box(-.28,.1,-.25,.28,.32,.3,c1,c2);c3Box(-.18,.32,-.1,.18,.42,.2,'#383048','#585068');
 for(const s of[-1,1])for(const w of[-.2,.22]){c3Push();c3T(s*.3,.1,w);c3RZ(1.5708);c3Cyl(6,.1,.1,-.04,.04,'#181420','#383048',0,1);c3Pop()}
 for(const s of[-1,1]){c3Push();c3T(s*.2,.32,-.25);c3RX(-.75);c3Box(-.02,0,-.02,.02,.7,.02,'#888098');c3Pop()}c3Box(-.22,.8,-.78,.22,.85,-.72,'#181420');c3Pop();}
function edgerMesh(x,z,a,lean){c3Push();c3T(x,0,z);c3RY(a);c3RX(-.6+lean*.66);/* head on the ground in front, handle up at Will's hands */c3Box(-.025,.12,-.025,.025,1.12,.025,'#e88020','#f8c060');c3Box(-.09,0,-.07,.09,.14,.09,'#383048','#585068');c3Push();c3T(0,.07,.1);c3RX(1.5708);c3Cyl(8,.12,.12,-.01,.01,'#c8c8d8','#ffffff');c3Pop();c3Box(-.12,.78,-.03,.12,.84,.03,'#383048');c3Box(-.035,1.04,-.035,.035,1.16,.035,'#202028');c3Pop();}

/* ---------- Marcus does his own ---------- */
const marcusMowing=()=>S.day%3===1&&hour()>=16&&hour()<17.5;
function marcusMowPos(){const t=time*.32,x=16+Math.sin(t)*3.1,z=-4.4+(Math.floor(t/Math.PI)%2)*.7;return{x,z,ang:Math.cos(t)>0?1.5708:-1.5708};}
