import sys
s=open(sys.argv[1]).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
# 1. longer boom, a little higher, wider lens in basement levels
rep("INDOOR?Math.min(CAM.dist,6.8):CAM.dist",
    "INDOOR?(INDOOR.blv?clamp(CAM.dist+1,9,14):Math.min(CAM.dist,6.8)):CAM.dist")
rep("const cp=Math.cos(CAM.pitch);let cx=CAM.tx+Math.sin(CAM.yaw)*cp*vd,cz=CAM.tz+Math.cos(CAM.yaw)*cp*vd,cy=CAM.ty+Math.sin(CAM.pitch)*vd;",
    "const BLVC=INDOOR&&INDOOR.blv;if(BLVC&&INDOOR.autoYaw)INDOOR.autoYaw(dt,vd,T-lastCamInput);{const fw=OPT.fov+(BLVC?10:0);if(Math.abs(camera.fov-fw)>.05){camera.fov=lerp(camera.fov,fw,Math.min(1,dt*4));camera.updateProjectionMatrix()}}\n const pe=CAM.pitch+(BLVC?.1:0),cp=Math.cos(pe);let cx=CAM.tx+Math.sin(CAM.yaw)*cp*vd,cz=CAM.tz+Math.cos(CAM.yaw)*cp*vd,cy=CAM.ty+Math.sin(pe)*vd;")
# 2. camFix: shorten the boom along its own line instead of squashing the camera against a wall (which made it look straight down)
old=s[s.index("function camFix(L,x,y,z){"):]
old=old[:old.index("\nconst SAVE0={};")]
new='''function zIn(L,a,b,c,p){for(const q of L.zones)if(a>q.x0+p&&a<q.x1-p&&b>q.y0+.3&&b<q.y1-p&&c>q.z0+p&&c<q.z1-p)return true;return false}
function boomFree(L,tx,ty,tz,dx,dy,dz){const len=Math.hypot(dx,dy,dz);if(len<.01)return 0;const n=Math.ceil(len/.3);for(let i=1;i<=n;i++){const k=i/n;if(!zIn(L,tx+dx*k,ty+dy*k,tz+dz*k,.35))return(i-1)/n*len}return len}
function camFixOld(L,x,y,z){const tx=CAM.tx,ty=CAM.ty,tz=CAM.tz,inZ=(q,a,b,c,p=0)=>a>q.x0-p&&a<q.x1+p&&b>q.y0-p&&b<q.y1+p&&c>q.z0-p&&c<q.z1+p;
 for(const q of L.zones)if(inZ(q,x,y,z,-.3))return[x,y,z];let best=null;for(const q of L.zones)if(inZ(q,tx,ty,tz,.2)){if(!best||(q.x1-q.x0)*(q.z1-q.z0)<(best.x1-best.x0)*(best.z1-best.z0))best=q}
 if(!best)return[x,y,z];const i=.35;return[clamp(x,best.x0+i,best.x1-i),clamp(y,best.y0+.5,best.y1-i),clamp(z,best.z0+i,best.z1-i)]}
function camFix(L,x,y,z){const tx=CAM.tx,ty=CAM.ty,tz=CAM.tz;if(!L.zones.length||!zIn(L,tx,ty,tz,0))return camFixOld(L,x,y,z);
 const dx=x-tx,dy=y-ty,dz=z-tz,len=Math.hypot(dx,dy,dz),b=boomFree(L,tx,ty,tz,dx,dy,dz);L.boom=b;if(b>=len-.01)return[x,y,z];
 if(b<2.2)return camFixOld(L,x,y,z);const k=b/len;return[tx+dx*k,ty+dy*k,tz+dz*k]}
/* Lakitu: when nobody is steering and the wall behind Brick leaves the camera short, swing round to the nearest side with room */
function autoYaw(L,dt,vd,idle){L.ayT=(L.ayT||0)-dt;if(idle<1.1){L.ayGoal=null;return}
 if(L.ayT<=0){L.ayT=.25;L.ayGoal=null;if((L.boom??99)<6.5){const pe=CAM.pitch+.1,cp=Math.cos(pe),sy=Math.sin(pe)*vd;let best=null;
   for(const o of[.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4,1.9,-1.9,2.5,-2.5]){const y=CAM.yaw+o,f=boomFree(L,CAM.tx,CAM.ty,CAM.tz,Math.sin(y)*cp*vd,sy,Math.cos(y)*cp*vd);if(f>=Math.min(8,vd*.8)){best=y;break}}
   L.ayGoal=best}}
 if(L.ayGoal!=null)CAM.yaw=angLerp(CAM.yaw,L.ayGoal,Math.min(1,dt*1.6))}'''
rep(old,new)
rep("camFix:(x,y,z)=>camFix(L,x,y,z),off:","camFix:(x,y,z)=>camFix(L,x,y,z),autoYaw:(dt,vd,idle)=>autoYaw(L,dt,vd,idle),off:")
rep("function camTo(x,y,z,tx,ty,tz,dt,k=2.5){const L=CEL.L;const c=camFix(L,x,y,z);","function camTo(x,y,z,tx,ty,tz,dt,k=2.5){const L=CEL.L;const c=camFixOld(L,x,y,z);")
rep("const a=camFix(CEL.L,cx+nx*6,cy+2,cz+nz*6),b=camFix(CEL.L,cx-nx*6,cy+2,cz-nz*6)","const a=camFixOld(CEL.L,cx+nx*6,cy+2,cz+nz*6),b=camFixOld(CEL.L,cx-nx*6,cy+2,cz-nz*6)")
open(sys.argv[2],'w').write(s)
print('cam patch ok')
