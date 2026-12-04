/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — the people watching, and the air
   The cast standing round each stage used to hold one pose and face one
   way. During a fight they now turn toward it (as far as their shoulders
   allow), jump up on a big hit or a knockout, and now and then shout one
   of their own lines from the roster. Every stage also gets moving air
   of its kind: leaves and birds outdoors, dust in the light indoors,
   embers over fire, spray over water. All of this is ours.
   ===================================================================== */
'use strict';
const CROWD=[];let CHEER=0,SHOUT=0;
function crowdAct(c,x,y,z,yaw,st,tint,sc){if(!FT.on||G.scr!=='fight'||tint||!FT.f)return[yaw,st];
 CROWD.push({c,x,y:y+30*sc,z});const mx=(FT.f[0].x+FT.f[1].x)/2,mz=(FT.f[0].z+FT.f[1].z)/2,want=Math.atan2(mx-x,mz-z),d=clamp(wrapA(want-yaw),-1.1,1.1);
 const h=(c.charCodeAt(0)*7+c.length*13)%5;if(st==='idle'&&(FT.clk<CHEER||FT.phase==='ko')&&h<3)st='win';return[yaw+d,st]}
/* a big hit or a ring out: the crowd jumps, and one of them says something of their own */
function crowdHit(force){if(!FT.on)return;CHEER=FT.clk+1.1;if(!CROWD.length||(!force&&(FT.clk<SHOUT||Math.random()<.45)))return;SHOUT=FT.clk+3.5;
 const w=pick(CROWD),ch=CHX[w.c];if(!ch)return;const L=ch.q&&ch.q.length?ch.q:ch.hurt;if(!L||!L.length)return;pop(pick(L),w.x,w.y,w.z,'#fff6c8',1.6)}
/* moving air, by what the floor is */
const AIRK={grass:'leaf',dirt:'leaf',wood:'sea',lane:'dust',asphalt:'litter',stone:'dust',carpet:'dust',store:'dust',metal:'spark',roof:'dust',slop:'leaf'};
function stageAir(id,s,K2){feetDust(K2);const t=time,R0=s.r||Math.max(s.hx,s.hz),k=K2.lava?'ember':K2.water?'sea':AIRK[K2.tex]||'dust';
 if(k==='leaf'){for(let i=0;i<22;i++){const u=(t*.07+i*.137)%1,a=i*2.4,r=R0*.4+(i*37)%(R0*1.6);sprite(Math.cos(a)*r+Math.sin(t*1.3+i)*8,70-u*76,Math.sin(a)*r+Math.cos(t+i)*6,2.6,[[.9,.55,.2],[.5,.75,.3],[.85,.75,.3]][i%3],.9*Math.min(1,(1-u)*4),false,1.1)}
  stageBirds(R0,t,K2)}
 else if(k==='dust'){for(let i=0;i<26;i++){const a=i*2.1,r=(i*29)%(R0+10),y=4+((i*13)%34)+Math.sin(t*.6+i)*3;sprite(Math.cos(a+t*.03)*r,y,Math.sin(a+t*.03)*r,1.7,[1,.96,.85],.35+.25*Math.sin(t*1.7+i*3),true)}}
 else if(k==='litter'){for(let i=0;i<8;i++){const u=(t*.09+i*.21)%1,z=-R0+(i*41)%(R0*2);sprite(-R0-30+u*(R0*2+60),1+Math.abs(Math.sin(t*4+i))*4,z,2.8,[.92,.9,.84],.8*Math.min(1,u*5,(1-u)*5),false,1.2)}stageBirds(R0,t,K2)}
 else if(k==='sea'){for(let i=0;i<10;i++){const u=(t*.25+i*.1)%1,a=i*2.7,r=R0+16+(i*17)%40;sprite(Math.cos(a)*r,-K2.gy+2+u*12,Math.sin(a)*r,2.4*(1-u)+1,[.9,.97,1],.6*(1-u),true)}stageBirds(R0,t,K2)}
 else if(k==='ember'){for(let i=0;i<24;i++){const u=(t*.12+i*.091)%1,a=i*2.3,r=(i*31)%(R0+40);sprite(Math.cos(a)*r+Math.sin(t+i)*5,-K2.gy*.3+u*90,Math.sin(a)*r,2.2,[1,.55+.3*(i%2),.2],.9*(1-u),true)}}
 else if(k==='spark'){for(let i=0;i<10;i++){const on=Math.sin(t*(2+i%4)+i*1.7)>.85;if(on)sprite(Math.cos(i*2.4)*(R0+14),8+(i*11)%30,Math.sin(i*2.4)*(R0+14),2.2,[.6,.85,1],.9,true)}}}
/* running kicks up the floor */
const FEETC={grass:'#a8d088',dirt:'#b89070',asphalt:'#b8b4ac',lane:'#e8d8b0',wood:'#d8b890',stone:'#c8c0b0',slop:'#c8a8a0',carpet:'#c8c0d8',store:'#e0e0e4',metal:'#a8b0c0',roof:'#a8a8b0'};
function feetDust(K2){if(!FT.on||!FT.f||FT.phase==='replay')return;const c=FEETC[K2.tex]||'#c8c0b0';for(const f of FT.f){if(f.y>1||f.vis<.5)continue;const v=Math.hypot(f.vx,f.vz);if(v>38&&Math.random()<.3)FT.fx.push({k:'s',x:f.x+R(-2,2),y:1,z:f.z+R(-2,2),vx:-f.vx*.15+R(-8,8),vy:R(8,22),vz:-f.vz*.15+R(-8,8),t:.45,t0:.45,c,s:R(2.5,4.5)})}}
/* a few birds going over, flapping, on the stages that have a sky */
function stageBirds(R0,t,K2){if(K2.fog&&K2.fog[0]<'#5')return;for(let i=0;i<3;i++){const u=((t*.035+i*.33)%1),a=i*2.1+.6,x=Math.cos(a)*(-260+u*520),z=Math.sin(a)*(-260+u*520)+(i-1)*60,y=90+i*18+Math.sin(t*.7+i)*6,fl=Math.sin(t*11+i*2)*.7;
  mPush();mT(x,y,z);mRY(a+1.5708);mS(1.4,.6,2.2);draw(MESH.cube,{c:[.18,.16,.2]});mPop();for(const sd of[-1,1]){mPush();mT(x,y,z);mRY(a+1.5708);mRZ(sd*fl);mT(sd*3,0,0);mS(5,.3,1.8);draw(MESH.cube,{c:[.24,.22,.26]});mPop()}}}
