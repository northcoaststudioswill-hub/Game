J='/home/user/Game/factory/teams/team1/style/art-c/js/'
def ed(f,*prs):
    s=open(J+f).read()
    for a,b in prs:
        assert s.count(a)>=1,(f,a[:70]); s=s.replace(a,b)
    open(J+f,'w').write(s)
ed('cull.js',("u.cast = o.castShadow","u.cast = true"),("TARGET = 160000, HARD = 185000","TARGET = 1100000, HARD = 1400000"))
ed('models-rig.js',("    if (this.glow[0] !== -1 && !rag) sides =","    const sides0 = sides; if (this.glow[0] !== -1) sides ="),("Math.sin(i % sides * 5.3 + 1)","Math.sin((i % sides) * sides0 / sides * 5.3 + 1)"))
ed('nodes.js',("function boleFar(v) { const b = B(bark[v])","function boleFar(v) { const b = B(bark[v])"))
ed('world-ground.js',("* 2.6 * (1. - .6 * gFar)","* 1.55 * (1. - .6 * gFar)"),
("mix(vec3(.52, .40, .30), vec3(.94, .88, .80), gA.b)","mix(vec3(.36, .20, .12), vec3(.86, .70, .54), gA.b)"),
("mix(vec3(.50, .27, .16), vec3(.93, .66, .46), gB.b)","mix(vec3(.36, .15, .07), vec3(.82, .46, .26), gB.b)"),
("mix(vec3(.46, .15, .07), vec3(.88, .42, .22), gB.b)","mix(vec3(.36, .09, .035), vec3(.80, .29, .12), gB.b)"),
("mix(vec3(.55, .24, .12), vec3(.95, .56, .32), gB.b)","mix(vec3(.42, .14, .06), vec3(.86, .40, .18), gB.b)"),
("mix(.95, .62, gSalt)","mix(.96, .8, gSalt)"))
ed('sky.js',("'#0a78b4', '#bfe6df', '#fff0d2', 6.4, '#8fd0ea', '#d98a5a', .32, .22, 900","'#0357a6', '#6fc9d8', '#fff0d2', 6.6, '#6fb8e6', '#d98a5a', .16, .16, 1300"),("toneMappingExposure = .92","toneMappingExposure = .74"))
ed('surface.js',("smoothstep(.70, .74, mid * .55 + big * .5)","smoothstep(.80, .83, mid * .55 + big * .5)"),
("vec2 k = cell3(P * 13.); float st = step(.09, k.x) * step(.25, k.y);","vec2 k = cell3(P * 24.); float fw = clamp(1.4 - fwidth(P.x + P.z) * 26., 0., 1.), st = smoothstep(.06, .12, k.x) * step(.3, k.y) * fw;"),
("sRough = .22 + .5 * smoothstep(.45, .7, big);","sRough = .13 + .5 * smoothstep(.5, .75, big);"),
("surfGlow = vec3(1., .22, .015) * (.10 + .10 * k.y);","surfGlow = vec3(1., .2, .012) * (.05 + .16 * k.y * k.y); c *= .55 + .5 * k.y;"),
("sMetal = .35; vec2 k","sMetal = .5; vec2 k"))
ed('postcard.js',("put(scene, 'pc-hotel', 55, groundAt(55, -120) - 1, -166, .1, hotel);","put(scene, 'pc-hotel', 55, groundAt(55, -120) - 1, -166, .1, hotel).scale.setScalar(1.3);"),
("- pz","- pz") if False else ("at('pc-bot', px + 8.2, pz - 9.5, -.5","at('pc-bot', px + 6.4, pz - 9.5, -.35"),
("* 1.16","* 1.0") if False else ("mix(vec3(l), c, 1.16)","mix(vec3(l), c, 1.2)"))
s=open('c.mjs').read()
a=s.index("else{const X="); b=s.index("const cam=o.mods.camera")
s=s[:a]+r"""else{const X=-3,Z=108;for(const id in o.W.nodes){const n=o.W.nodes[id];if(Math.hypot(n.x-X,n.z-Z)<9)n.hide=1;}o.mods.base.found({id:'pc',plot:3},X,Z-6,1,0,1);const b=G.bots?.[4]||G.enemies.find(e=>e.kind==='bot');for(const e of G.enemies)e.hidden=e!==b;p.x=X-.6;p.z=Z+2.2;p.y=h(p.x,p.z);b.x=X+1.55;b.z=Z+.9;b.y=h(b.x,b.z);b.dead=false;b.hidden=false;p.yaw=Math.atan2(b.x-p.x,b.z-p.z);b.yaw=p.yaw+Math.PI;p.weapon='cutter';b.weapon='maul';p.pose='light1.strike';p.p=.62;b.pose='heavy.wind';b.p=.95;p.armed=true;c.yaw=Math.PI+.12;c.pitch=.09;c.dist=4.3;
  const y=p.y+1.25,F=o.mods.fx;setInterval(()=>{const mx=b.x-(b.x-p.x)*.2,mz=b.z-(b.z-p.z)*.2;F.impact(mx,y,mz,b.x-p.x,b.z-p.z,true,'cutter');F.saltKick(p.x,p.z,b.x-p.x,b.z-p.z,8,.4,2);G.shake=0;},500);}
 """+s[b:]
open('c.mjs','w').write(s)
