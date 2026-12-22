import sys
s=open(sys.argv[1]).read();A='/* ===================== BLV: the basements as levels';Z='/* ---------- BLV levels end ---------- */'
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:90]);i=s.index(old);assert s.index(A)<i<s.index(Z),'outside BLV: '+old[:60];s=s.replace(old,new)
# ---- engine: no floor is a fall, never water. waterAt2 said -99 for "no water here", which is above every level's floor (oy -160)
rep("Math.abs(lz)<w.d/2)return L.oy+w.y}return -99}","Math.abs(lz)<w.d/2)return L.oy+w.y}return -1e9/* 36.6: -99 sat above the levels (oy -160), so any spot with no floor read as deep water and shot him 60 m up */}")
# a "fresh run" also puts dropped planks back: the collider was left at -9999 until its own timer
rep("for(const f of L.fallers){f.st='idle';f.t=0;f.m.visible=true;f.dy=0}","if(L.JB)for(const k of L.JB.masked)L.JB.flag(k,0);/* 36.6: a rematch's own boss flag starts over each run, or its replay finds the boss already beaten */\n for(const f of L.fallers){f.st='idle';f.t=0;f.m.visible=true;f.dy=0;f.vy=0;f.c.y1=L.oy+f.y;f.c.y0=f.c.y1-f.h;f.c.dy=0;f.m.position.set(f.x,f.y-f.h/2,f.z)}")
# the job line goes away when any ending starts (it is only redrawn from jobTick, which stops there)
rep("CEL.paid=false;if(L.JB){jobEndCfg(L);L.JB.st='won'}","CEL.paid=false;if(L.JB){jobEndCfg(L);L.JB.st='won';jobHud(L,false)}")
# nothing is collected once a job is won or failed, not even two pickups in the winning tick's onGet
rep("g.upd=dt=>{for(const it of g.items){if(it.got||!it.g.visible)continue;","g.upd=dt=>{for(const it of g.items){if(it.got||!it.g.visible)continue;if(JB.st!=='run'||CEL.on)return;")
# money rows count in the TOTAL, on both cards
rep("moneyTxt(pay+n*10,'h')+'</span>')}","moneyTxt(pay+n*10+rowSum(L),'h')+'</span>')}")
rep("mtx(pay+n*10)+'</span>')}</div></div>`;","mtx(pay+n*10+rowSum(L))+'</span>')}</div></div>`;")
rep("function payCard(L,show){const d=el('blvPay'","const rowSum=L=>L.JB?L.JB.rows.reduce((a,r)=>a+(typeof r[1]==='number'?r[1]:0),0):0;\nfunction payCard(L,show){const d=el('blvPay'")
# a return job without its own June line gets June's standing line (canon, the engine default), not job 1's
rep("C.wu=Object.assign({},C.wu||{},{subject:JB.name},E.wu||{})}","C.wu=Object.assign({},{subject:JB.name},E.wu||{})}")
# a hazard that names itself gets its name in the fail banner
rep("jobFail(L,g.op.why||(ev==='fall'?'FALL':'HIT')","jobFail(L,why||g.op.why||(ev==='fall'?'FALL':'HIT')")
# Gutter Lanes job 3 (no hits): the last monitor jump landed blind between two spawns. They sit this job out; both kites and both piccolos stay
rep("J.off([A,...L.enemies.filter(e=>e.kind==='piccolo'&&e.y<1||e.kind==='strider'&&e.z<80)]);","J.off([A,...L.enemies.filter(e=>e.kind==='piccolo'&&e.y<1||e.kind==='strider'&&e.z<80||e.kind==='spawn'&&e.y>8)]);")
# ---- the detail pass (engine_dress.js, levels.py, detail.py beside this file)
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.dont_write_bytecode=True;import detail;detail.apply(rep)
open(sys.argv[2],'w').write(s)
