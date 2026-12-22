import os,re
HERE=os.path.dirname(os.path.abspath(__file__))
from levels import D,T
def apply(rep):
    rep("function mkLevel(key){",open(HERE+'/engine_dress.js').read()+"function mkLevel(key){")
    rep("jobBuild(L);bakeStatic(L);","jobBuild(L);const n0=L.stat.children.length;try{for(const f of L.rimQ||[])f();dressRooms(L);if(L.dress)L.dress(dressKit(L))}catch(err){console.error('BLV dress '+key,err)}for(let i=n0;i<L.stat.children.length;i++)L.stat.children[i].userData.dz=1;bakeStatic(L);")
    # the dressing merges on its own, in 130 m cells: one draw per material a level (two in City Hall, which is longer), not one per 40 m cell
    rep("const k=Math.floor(V.x/40)+','+Math.floor(V.z/40)+'|'","const k=(m.userData.dz?'D'+Math.floor((V.x+20)/130)+','+Math.floor((V.z+90)/130):Math.floor(V.x/40)+','+Math.floor(V.z/40))+'|'")
    rep("wm=o.wallMat||L.grime(T0.wall),cm=o.ceilMat||L.grime(T0.ceil),doors=o.doors||[];","wm=o.wallMat||L.grime(T0.wall),cm=o.ceilMat||L.grime(T0.ceil),doors=o.doors||[];(L.rms=L.rms||[]).push({x,z,w,d,y,h,doors,o});")
    rep("len=alongX?Math.abs(x1-x0):Math.abs(z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2;\n","len=alongX?Math.abs(x1-x0):Math.abs(z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2;(L.rms=L.rms||[]).push({x:cx,z:cz,w:alongX?len:w,d:alongX?w:len,y,h,doors:[],o,only:alongX?'ns':'we'});\n")
    # sludge: a crust along the edges
    rep("L.sludges.push(s);return s};","if(Math.min(w,d)>=2.4&&o.rim!==false)(L.rimQ=L.rimQ||[]).push(()=>{const c='#'+new THREE.Color(col0).lerp(new THREE.Color('#e8e0c8'),.28).getHexString(),ym=y-.3;/* 36.6: the crust round the edge (mine) */\n   for(const q of[-1,1]){L.box(x,ym,z+q*(d/2-.12),w,.37,.24,L.mat(c),{noCol:true,occ:false});L.box(x+q*(w/2-.12),ym,z,.24,.37,d,L.mat(c),{noCol:true,occ:false})}\n   const sp=(w+d)*2,m=Math.min(LITE?8:22,Math.round(sp/3));for(let k=0;k<m;k++){let u=(k+.5+.35*Math.sin(k*7.1))/m*sp,X,Z;if(u<w){X=u-w/2;Z=-d/2}else if((u-=w)<d){X=w/2;Z=u-d/2}else if((u-=d)<w){X=w/2-u;Z=d/2}else{X=-w/2;Z=d/2-(u-w)}\n    const r=.3+.18*Math.sin(k*3.7+1);L.add(SPH(1,7,4),L.mat(c),[x+X*(1-.5/w),y,z+Z*(1-.5/d)],[0,k,0],[r*1.5,.13,r])}});\n  L.sludges.push(s);return s};")
    # Glenn's posters: the words fit the paper
    rep("c.fillText(top,w/2,46)","c.fillText(top,w/2,46,w-22)");rep("c.fillText(mid,w/2,104)","c.fillText(mid,w/2,104,w-22)");rep("c.fillText(bot,w/2,150)","c.fillText(bot,w/2,150,w-22)")
    A={'hall':" L.end({pay:450,",'mort':"L.end({pay:550,",'gas':" L.end({pay:650,",'spin':"L.end({pay:750,place:'Spin City'",'lanes':" L.end({pay:850,",'dome':"L.end({pay:1250,"}
    TH={'hall':"trim:'#d8b04a',pipe:'#8a6a3a'",'mort':"trim:'#6a4630',pipe:'#4a8a7a'",'gas':"trim:'#ef4b4b',pipe:'#a04030'",'spin':"trim:'#d8dde2',pipe:'#a0a8b0'",'lanes':"trim:'#d8d0c0',pipe:'#c84040'",'dome':"trim:'#d8a838',pipe:'#c8a040'"}
    for k in A: rep(A[k],D[k]+A[k]);rep(TH[k],TH[k]+",trimS:{"+T[k]+"}")
