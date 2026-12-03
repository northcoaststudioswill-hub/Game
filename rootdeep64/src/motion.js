/* ---------------- motion definition ----------------
   Makes moves read at couch distance, Hades-style:
   - an ink outline on every keeper, NPC, foe and Guardian, so poses read as shapes;
   - every swing steps into the target (less when a foe is already in your face),
     the bow kicks back, the heavy lunges;
   - a heavy throws a shock cone the way it was aimed, a dash skids to a stop. */
const INK={c:[.05,.03,.08],w:.8},INKF={c:[.07,.03,.05],w:.7};
{const dc=drawCast;drawCast=function(kind,x,z,yaw,o){return OUTLINE||XRAY?dc(kind,x,z,yaw,o):withInk(INK,()=>dc(kind,x,z,yaw,o))}}
{const df=drawFoe;drawFoe=function(e){return OUTLINE||XRAY?df(e):withInk(INKF,()=>df(e))}}
/* a step along the aim, scaled down if a foe is already close in front */
function lunge(p,ax,ay,sp,t){let k=1;if(RUN)for(const e of RUN.enemies){if(e.born>0)continue;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)-(e.r||6);
  if(d<14&&(dx*ax+dy*ay)>0){k=Math.min(k,Math.max(0,d-4)/10)}}
 p.lgx=ax*sp*k;p.lgy=ay*sp*k;p.lgT=t}
function lungeStep(p,dt){if(!(p.lgT>0))return;const k=Math.min(dt,p.lgT);p.lgT-=dt;p.x+=p.lgx*k;p.y+=p.lgy*k}
/* the swing's step, per weapon and keeper */
function atkLunge(p,w,ax,ay){if(w.proj){lunge(p,-ax,-ay,40,.06);return}
 const fin=p.combo===w.dmg.length-1,lou=p.char==='LOUIE';
 if(RD.weapon==='maul')lunge(p,ax,ay,fin?90:55,.1);else lunge(p,ax,ay,(fin?120:75)*(lou?1.35:1),.085)}
/* heavy: a big step and a cone of force along the aim */
function heavyFx(p,ax,ay){lunge(p,ax,ay,160,.1);p.hvFx=.22;p.hvA=Math.atan2(ax,ay);
 for(let i=0;i<7;i++){const s=R(-.5,.5),v=R(40,90);RUN.parts.push({x:p.x+ax*10,y:p.y+ay*10,vx:(ax*Math.cos(s)-ay*Math.sin(s))*v,vy:(ay*Math.cos(s)+ax*Math.sin(s))*v,z:2,vz:R(10,30),life:.3,c:'#8a7a70',ng:1})}}
function dashSkid(p){const ax=p.ax||0,ay=p.ay===undefined?1:p.ay;
 for(let i=0;i<5;i++)RUN.parts.push({x:p.x-ax*4+R(-3,3),y:p.y-ay*4+R(-3,3),vx:-ax*R(20,45)+R(-10,10),vy:-ay*R(20,45)+R(-10,10),z:1.5,vz:R(6,16),life:.3,c:'#7a6c7c',ng:1})}
function drawHeavyFx(p,yaw){if(!(p.hvFx>0))return;const a=clamp(p.hvFx/.22,0,1),c=hex(p.char==='MARCUS'?'#ffd28a':'#fff3b0');
 mPush();mT(p.x,8,p.y);mRY(p.hvA);mS(30+(1-a)*14,1,30+(1-a)*14);drawT(MESH.arc,{c,a:.85*a,unlit:true,glow:true,nocull:true});mPop();
 mPush();mT(p.x+Math.sin(p.hvA)*14,.6,p.y+Math.cos(p.hvA)*14);mS(10+(1-a)*16);drawT(MESH.ring,{c,a:.6*a,unlit:true,glow:true});mPop()}
/* foe tells: a charger paints the lane it is about to run down */
{const df=drawFoe;drawFoe=function(e){const r=df(e);if(!XRAY&&state==='run'&&RUN)foeLane(e);return r}}
function foeLane(e){const ch=(FOES[e.kind]&&FOES[e.kind].b==='charge')?73:(e.kind==='boss'&&e.bossIx===0)?82:0;
 if(!ch||e.state!==1||e.born>0)return;const T=tgt(e);if(!T)return;const a=Math.atan2(T.x-e.x,T.y-e.y),k=clamp(1-e.t/.45,0,1),L=ch*(.35+.65*k);
 mPush();mT(e.x+Math.sin(a)*L/2,.45,e.y+Math.cos(a)*L/2);mRY(a);mS(e.r*1.7,.2,L);drawT(MESH.cube,{c:hex('#ff5040'),a:.18+.22*k+.08*Math.sin(time*30),unlit:true,glow:true});mPop();
 mPush();mT(e.x+Math.sin(a)*L,.5,e.y+Math.cos(a)*L);mS(e.r*1.1);drawT(MESH.ring,{c:hex('#ff7050'),a:.5*k,unlit:true,glow:true});mPop()}
/* each keeper's own slash colour when no god has touched the attack */
const KSLASH={WILL:'#f4fbff',ERIN:'#e2d2ff',LOUIE:'#ffd9a8',MARCUS:'#ffe08a'};
