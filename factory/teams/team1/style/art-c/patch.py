import re,os
J='/home/user/Game/factory/teams/team1/style/art-c/js/'
def ed(f,*prs):
    s=open(J+f).read()
    for a,b in prs:
        assert s.count(a)>=1,(f,a[:70]); s=s.replace(a,b)
    open(J+f,'w').write(s)
# --- builder: smooth rounds, surface codes, repaint
ed('models-rig.js',
("export class Builder {","""import { recolour, creased } from './surface.js';
export class Builder {"""),
("paint(hex, glow = 0) { this.col.set(hex); this.glow = [this.col.r * glow, this.col.g * glow, this.col.b * glow]; return this; }",
 "paint(hex, glow = 0) { const [c, code] = recolour(hex, glow); this.col.set(c); this.glow = glow ? [this.col.r * glow, this.col.g * glow, this.col.b * glow] : [-code, 0, 0]; return this; }\n  as(code) { this.glow = [-code, 0, 0]; return this; }"),
("    const pt = (r, i, low) =>","    if (this.glow[0] !== -1 && !rag) sides = sides >= 14 ? sides * 2 : sides >= 7 ? sides * 3 : sides >= 5 ? sides * 2 : sides;\n    const pt = (r, i, low) =>"),
("f('normal', this.n, 3)","f('normal', creased(this.p, this.n), 3)"),
("new THREE.MeshLambertMaterial({ vertexColors: true })","new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0 })"),
("outgoingLight += vec3(.34, .46, .47) * rim * .5 * (.35 + .65 * clamp(vNr.y + .4, 0., 1.)) + vGlow * uGlow;","outgoingLight += max(vGlow, 0.) * uGlow + surfGlow;"),
("diffuseColor.rgb *= .66 + .45 * n31(vObj * 9.) + .2 * n31(vObj * vec3(38., 9., 38.));","surface(vObj * 1.35, vGlow.x, vec3(0., 0., 1.), diffuseColor.rgb);"),
("float h31(vec3 p)","${SURF}\nfloat h31(vec3 p)"),
("  m.customProgramCacheKey = () => 'actor1';","  { const o = m.onBeforeCompile; m.onBeforeCompile = s => { o(s); finish(s); }; }\n  m.customProgramCacheKey = () => 'actorPC';"),
("import { recolour, creased }","import { recolour, creased, SURF, finish }"))
ed('batch.js',
("new THREE.MeshLambertMaterial({ vertexColors: true })","new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0 })"),
("import * as atlas from './atlas.js';","import * as atlas from './atlas.js';\nimport { SURF, finish } from './surface.js';"),
("varying vec3 vGl, vP, vNo; float h2(vec2 p)","varying vec3 vGl, vP, vNo; ${SURF}\nfloat h2(vec2 p)"),
("outgoingLight += max(vGl, 0.);","outgoingLight += max(vGl, 0.) + surfGlow;"),
("      atlas.patch(s);","      finish(s); atlas.patch(s);"),("'static3'","'staticPC'"))
s=open(J+'batch.js').read(); a=s.index("float metal = step(-.5, vGl.x)"); b=s.index("`)\n      .replace('#include <opaque_fragment>'",a)
s=s[:a]+"surface(vP, vGl.x, normalize(vNo), diffuseColor.rgb);"+s[b:]; open(J+'batch.js','w').write(s)
ed('held.js',("new THREE.MeshLambertMaterial({ vertexColors: true })","new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .3 })"),("outgoingLight += vGl;","outgoingLight += max(vGl, 0.);"))
# --- suits: resort issue
ed('models-suit.js',("soft: '#3f7f86', shell: '#ddd8c6', rub: '#2c3437', metal: '#959a94', hazA: '#c8a21e'","soft: '#1fa6a8', shell: '#f4f1e8', rub: '#1d2326', metal: '#a9adac', hazA: '#ff6a1f'"),
("'#bfe9ea', .75","'#ff8a22'"),("B.paint('#0b0e10').xf(0, .035, .1, 84)","B.paint('#ff8a22').xf(0, .035, .1, 84)"))
# --- ground
ed('world-ground.js',("new THREE.MeshLambertMaterial({ color: '#ffffff' })","new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9, metalness: 0 })"),
("mix(vec3(.36, .335, .29), vec3(.80, .765, .68), gA.b)","mix(vec3(.52, .40, .30), vec3(.94, .88, .80), gA.b)"),
("mix(vec3(.27, .24, .20), vec3(.58, .52, .43), gB.b)","mix(vec3(.50, .27, .16), vec3(.93, .66, .46), gB.b)"),
("mix(vec3(.27, .15, .105), vec3(.60, .37, .26), gB.b)","mix(vec3(.46, .15, .07), vec3(.88, .42, .22), gB.b)"),
("mix(vec3(.15, .25, .20), vec3(.42, .56, .44), gB.b)","mix(vec3(.55, .24, .12), vec3(.95, .56, .32), gB.b)"),
("mix(vec3(.22, .15, .13), vec3(.52, .38, .31)","mix(vec3(.34, .12, .07), vec3(.80, .38, .22)"),
("vec3(.12, .21, .20), pool * .8","vec3(.01, .20, .21), pool * .9"),
("* 2.1 * (1. - .6 * gFar)","* 2.6 * (1. - .6 * gFar)"),
(".replace('#include <opaque_fragment>', `vec3 V",".replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.95, .62, gSalt), .06, smoothstep(.35, .8, gWet));').replace('#include <opaque_fragment>', `vec3 V"),
("outgoingLight += (uSheen * fr * .55 + uSheen * sp * 1.1) * sh;","outgoingLight += uSheen * sp * .0 * fr * sh;"))
# --- terrazzo promenade
s=open(J+'landmarks.js').read(); m=re.search(r"B\.paint\(k % 5 === 0 && e > 0 \? '#d7ab8d' : R\(\) < \.5 \? '#bdb5a3' : '#aca491'\);",s); assert m
s=s.replace(m.group(0),"B.paint(k % 5 === 0 && e > 0 ? '#ff7a3a' : R() < .5 ? '#f3ece0' : '#e3d6c4').as(7);")
s=s.replace("done('tower')","done('tower').visible = false"); open(J+'landmarks.js','w').write(s)
# --- sky: two suns, postcard blue
s=open(J+'sky.js').read(); a=s.index("const KEY = ["); b=s.index("].map(k => k.map",a)
row="'#0a78b4', '#bfe6df', '#fff0d2', 6.4, '#8fd0ea', '#d98a5a', .32, .22, 900"
s=s[:a]+"const KEY = [[0, "+row+"], [1, "+row+"],\n"+s[b:]
s=s.replace("cur.night = clamp","cur.night = 0 * clamp").replace("R.shadowMap.type = THREE.PCFShadowMap","R.shadowMap.type = THREE.PCFShadowMap")
s=s.replace("R.toneMappingExposure = 1.04","R.toneMappingExposure = .92")
s=s.replace("float k = dot(v, S);","float k2 = dot(v, S2); c += vec3(1., .42, .16) * (smoothstep(.99955, .9997, k2) * 26. + pow(max(k2, 0.), 900.) * 2.2 + pow(max(k2, 0.), 24.) * .28); if (v.y < 0.) c = mix(hor, vec3(.86, .5, .32), smoothstep(0., -.12, v.y));\nfloat k = dot(v, S);")
s=s.replace("vec3 v = normalize(d), S = ${sv};","vec3 v = normalize(d), S = ${sv}, S2 = ${sv2};")
s=s.replace("const NOISE =","export const SUN2 = new THREE.Vector3(-.02, .205, -.97).normalize(); const sv2 = `vec3(${SUN2.x.toFixed(4)}, ${SUN2.y.toFixed(4)}, ${SUN2.z.toFixed(4)})`;\nconst NOISE =")
s=s.replace("light(G.day ?? .3); update(0);","""sun2 = new THREE.DirectionalLight('#ff8a48', 2.1); sun2.castShadow = true; sun2.shadow.mapSize.setScalar(2048); Object.assign(sun2.shadow.camera, { left: -26, right: 26, top: 22, bottom: -16, near: 10, far: 190 }); sun2.shadow.bias = -.0005; sun2.shadow.normalBias = .04; S.add(sun2, sun2.target);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24 }); light(G.day ?? .3); update(0);
  const pm = new THREE.PMREMGenerator(R), es = new THREE.Scene(); es.add(sky.clone()); S.environment = pm.fromScene(es, 0, 1, 2000).texture;""")
s=s.replace("let sun, hemi,","let sun2, sun, hemi,").replace("sun.target.position.set(fx, 0, fz);","const cw = G.camYaw ?? Math.PI, ax = fx + Math.round(Math.sin(cw) * 9 / q) * q, az = fz + Math.round(Math.cos(cw) * 9 / q) * q; sun.target.position.set(ax, 3, az); sun2.target.position.set(ax, 3, az); sun2.position.copy(SUN2).multiplyScalar(95).add(sun2.target.position);")
s=s.replace("cm = smoothstep(.48, .78, cl)","cm = .55 * smoothstep(.56, .8, cl)")
open(J+'sky.js','w').write(s)
# --- pieces tier 1: curved composite, chrome lip, orange port
s=open(J+'pieces.js').read()
s=s.replace("else if (t === 1) { B.paint(c.pan[0]);","else if (t === 1) { shell(B, x0, x1, y0, y1, wear); } else if (t === 9) { B.paint(c.pan[0]);",1)
s=s.replace("const posts = (B, t, h = 3) => {","""/** postcard panel: a bowed white shell, a chrome seam, an orange port on wide ones */
function shell(B, x0, x1, y0, y1, wear) { const w = x1 - x0, h = y1 - y0, n = 10, m = 6, bow = Math.min(.26, w * .1), P = (i, j, s) => { const u = i / n * 2 - 1, v = j / m * 2 - 1; return [x0 + w * i / n, y0 + h * j / m, s * (.05 + bow * (1 - Math.pow(Math.abs(u), 4)) * (1 - Math.pow(Math.abs(v), 4)))]; }; B.xf(); B.paint('#f5f2ea'); for (const s of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (wear && i > 5 && j > 2 && i + j < 14) continue; const a = P(i, j, s), b = P(i + 1, j, s), c = P(i + 1, j + 1, s), d = P(i, j + 1, s); s > 0 ? B.quad(a, b, c, d) : B.quad(b, a, d, c); }
  if (w > 2 && !wear) for (const s of [1, -1]) { const z = s * (.03 + bow); B.paint('#a9adac').xf((x0 + x1) / 2, y0 + h * .6, z, 90 * s).loft([[-.1, .62, .62], [.05, .6, .6], [.09, .55, .55], [.05, .5, .5]], 16, { cap: 0 }); B.paint('#ff8a22').loft([[-.04, .53, .53], [.03, .45, .45], [.075, .25, .25], [.09, .02, .02]], 16); }
  B.xf(); B.paint('#ff6a1f'); for (const s of [1, -1]) slab(B, w, .1, .03, (x0 + x1) / 2, y0 + .16, s * .07); }
const posts = (B, t, h = 3) => { if (t === 1) { B.paint('#a9adac'); for (const x of [-1.42, 1.42]) B.xf(x, 0, 0).loft([[0, .1, .13], [h, .1, .13]], 8); B.paint('#f5f2ea'); slab(B, 3, .16, .3, 0, .08, 0); slab(B, 3, .16, .3, 0, h - .08, 0); return; }""",1)
s=s.replace("roof(B, t, wear) { const c = T[t];","roof(B, t, wear) { const c = T[t]; if (t === 1) { const n = 12, P = (i, j) => { const u = i / n * 2 - 1, v = j / n * 2 - 1; return [u * 1.52, .06 + .62 * (1 - Math.pow(Math.abs(u), 3)) * (1 - Math.pow(Math.abs(v), 3)), v * 1.52]; }; B.xf(); B.paint('#f5f2ea'); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (Math.hypot(i - 5.5, j - 5.5) < 2.6) continue; B.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)); } B.paint('#ff8a22').xf(0, .5, 0).loft([[0, .75, .75], [.12, .66, .66], [.24, .4, .4], [.3, .02, .02]], 16); B.paint('#a9adac').loft([[-.04, .84, .84], [.08, .8, .8], [.09, .7, .7]], 16, { cap: 0 }); B.paint('#e6e2d6'); slab(B, 3, .1, 3, 0, .05, 0); return; }",1)
s=s.replace("return SKIN[k] ? atlas.dress","return SKIN[k] && t !== 1 ? atlas.dress")
s=s.replace("B.paint(t === 1 ? '#d2cbb8' : '#69767a');","if (t === 1) B.paint('#efe7da').as(7); else B.paint('#69767a');")
open(J+'pieces.js','w').write(s)
ed('main.js',("renderer.render(scene, view);","(window.__pc ? window.__pc.render(real) : renderer.render(scene, view));"),
("if (G.mode !== 'title') for (const n of PLAY)","if (G.mode !== 'title' && !window.__freeze) for (const n of PLAY)"),
("window.__off = {","window.__off = {\n  scene, renderer, view,"),
("if (slow > 4 && G.quality)","if (slow > 1e9 && G.quality)"),
("Math.min(devicePixelRatio || 1, G.quality ? 1.75 : 1.1)","1"))
open(J+'main.js','a').write("\nimport('./postcard.js').then(m => m.start(G, renderer, scene, view)).catch(e => console.error('postcard', e));\n")
