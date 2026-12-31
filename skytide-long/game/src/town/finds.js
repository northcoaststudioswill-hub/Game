// WHAT ONE FINDS IN THE FIRST TOWN (Kit). Ten letters the wind has taken, three small ones who hide, the evening song on seven roof gongs. Nothing of it opens a door.
// The law of this file: from every thing found one sees two more, one of them higher up. So whoever finds one is asked by the next two: they flutter and glint, and a breath of wind goes over to them.
// Every place hangs on an id of plan.js and is set down on whatever really stands there, so houses may move. node tools/kit-finds.mjs asks the running place for each find what one sees from it, and says red.
//   events: 'town:find' (state.js) · 'town:giggle' { pos, n } a small one gives himself away · 'town:song' { n, of, pos, done } a gong of the evening song in this flight · 'town:unsung' the flight is over
import * as THREE from 'three';
import { letters, SMALL } from './words.js';
import secrets from './secrets.js';
import { belfry, scope } from './high.js';
import * as folk from './people.js';   // BO's small ones
import { part, merge, sph, cyl, lathe, charMaterial } from '../chars/build.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = k => { k = clamp(k); return k * k * (3 - 2 * k); }, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

// ---- where. Each gives [x, y, z] roughly; y is looked for from above when the place stands (settle). up = how high over what it lies on
export function places(P) {
  const h = id => P.house(id), on = (id, lx = 0, lz = 0, add = 0) => { const q = h(id); return P.local(q, lx, q.h + (q.rise || 0) + 3 + add, lz); }, C = P.CHURCH, S = P.SHIP, cloth = (id, up) => { const w = P.AWNINGS.find(a => a.id === id), q = h(w.on); return P.local(q, w.lx, (w.ly ?? 3) + up, q.d / 2 + 1.25); };
  return {
    letter1: { at: on('harbour'), up: 1.6 },                                                        // seen from where he lands
    letter2: { at: cloth('wA', 4.3), air: true },                                                   // on a thread over the candle maker's awning: whoever steps on the cloth is thrown through it
    letter3: { at: [P.CRANE.arm[1][0], P.CRANE.arm[1][1] + 3, P.CRANE.arm[1][2]], up: 1.1, k: .94 },   // the end of the crane's arm
    letter4: { at: [P.HALL.x, P.HALL.y + P.HALL.h + P.HALL.rise + 3, P.HALL.z - 3], up: 1.0 },       // ridge of the market hall
    letter5: { at: [P.CISTERN.well[0], 2.2, P.CISTERN.well[1]], up: 1.3, out: 12 },                   // deep in the well, seen from its rim; the breath of the well blows whoever takes it up into the open, and from there he sees on
    letter6: { at: [S.pos[0], S.pos[1] + 14, S.pos[2]], up: 1.1, near: 7 },                          // the ship that lies on the roofs
    letter7: { at: on('c2', 1.9, 1.7), up: 1.1 },                                                    // the dovecote, highest gardens; beside it stands the telescope
    letter8: { at: on('clock', 0, -1.5), up: 1.0 },                                                  // Odd's roof, on the church square
    letter9: { at: [C.x - 5.6, C.gallery.y + 2, C.z + C.tower / 2 + 1.4], up: 1.2 },                   // the corner of the gallery under the clock, up the seven boards
    letter10: { at: [C.x - 1.6, C.y + C.belfry + 2, C.z + 1.2], up: 1.4, from: C.y + C.body + 4, shut: true },   // in the belfry, behind the blinds, until the evening song is sung
    small1: { at: [P.LINES[0].a[0] - .7, P.TERRACES.A.y + 2, P.LINES[0].a[2] - 4.6], up: 0, yaw: Math.PI / 2 },   // behind a sheet on the line in the gardens
    small2: { at: [P.TERRACES.B.x1 - 2.6, P.TERRACES.B.y + 2, 10.5], up: 0, yaw: 2.2 },                // in a pot at the edge of terrace B
    small3: { at: [30.5, 4, 38.5], up: 0, yaw: Math.PI },                                            // under an upturned boat in the shipyard; wet footprints go there
  };
}

export default function finds(K, G, P) {
  const T = G.town, text = letters(), PL = places(P), all = [], tmp = V(), a = V(), b = V(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), s1 = V(), root = new THREE.Group(); root.name = 'finds';
  for (const [id, p] of Object.entries(PL)) { const kind = id.startsWith('letter') ? 'letter' : 'small', n = +id.match(/\d+/)[0]; if (kind === 'letter' && !text.some(l => l.n === n)) continue; all.push({ id, kind, n, ...p, pos: V(...p.at), got: false, call: 0, seen: 0, ph: n * 1.7 }); }
  T.register('letter', all.filter(f => f.kind === 'letter').length); T.register('small', 3); T.register('song', 1);

  // ---- the paper: one draw for all ten. It flutters by itself; far away it is a little larger than it is, so that it stays findable on a phone
  const L = all.filter(f => f.kind === 'letter'), S = all.filter(f => f.kind === 'small'), U = { t: { value: 0 }, sun: { value: V(.5, .8, .4).normalize() } };
  const paperM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: `uniform float t; attribute vec2 w; varying vec2 u; varying float l; varying float g; uniform vec3 sun;
      void main() { u = uv; float f = w.x, k = uv.x; vec3 p = position; float a = sin(t * (5. + w.y * 5.) + f + k * 3.4), c = sin(t * 3.1 + f * 2. + uv.y * 2.5); p.z += (a * .10 + c * .05) * (.35 + k); p.y += c * .03 * k; vec3 n = normalize(vec3(-cos(t * (5. + w.y * 5.) + f + k * 3.4) * .42, -c * .15, 1.));
        mat3 R = mat3(instanceMatrix); l = abs(dot(normalize(R * n), sun)); g = w.y; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec2 u; varying float l, g; void main() { vec2 c = u - .5; float flap = abs(u.y - (.52 + abs(c.x) * .82)), back = min(abs(u.y - u.x * .92), abs(u.y - (1. - u.x) * .92)); vec3 p = mix(vec3(.62, .48, .44), vec3(.93, .82, .66), .3 + .7 * l);
        p *= 1. - .22 * smoothstep(.022, .006, flap) - .10 * smoothstep(.016, .004, back) * step(u.y, .5); float seal = length((u - vec2(.5, .50)) * vec2(1.5, 1.)); p = mix(p, vec3(.86, .22, .17) * (.75 + .4 * l), smoothstep(.105, .09, seal)); p += g * .12; gl_FragColor = vec4(p, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const paperG = new THREE.PlaneGeometry(1.02, .68, 8, 4), wave = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 2), 2); paperG.setAttribute('w', wave); const paper = new THREE.InstancedMesh(paperG, paperM, L.length); paper.frustumCulled = false; root.add(paper);
  // the stick it has caught on
  const stickG = merge([part(cyl(.035, .05, 1.5, 6), 0x5b3a4e, { p: [0, -.55, 0] }), part(sph(.075, 8, 6), 0xf2b23c, { p: [0, .22, 0] })]), stickM = charMaterial(G, { rough: .7, env: .3, rim: .3 }), sticks = new THREE.InstancedMesh(stickG, stickM, L.length); sticks.frustumCulled = false; root.add(sticks);
  // a glint for whoever is asked for: four rays, seen from afar, never through a wall
  const starM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {}, vertexShader: 'attribute float w; varying vec2 u; varying float k; void main() { u = uv * 2. - 1.; k = w; vec4 c = viewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); float d = -c.z; c.xy += position.xy * (1.2 + min(d, 55.) * .07) * w; c.z += .5; gl_Position = projectionMatrix * c; }', fragmentShader: 'varying vec2 u; varying float k; void main() { float r = length(u), x = abs(u.x), y = abs(u.y), f = max(0., 1. - r) * (.012 / (x + .012) + .012 / (y + .012)) + .35 * pow(max(0., 1. - r * 2.2), 2.); gl_FragColor = vec4(vec3(1., .88, .58) * f * k, 1.); }' });
  const starG = new THREE.PlaneGeometry(1, 1), sw = new THREE.InstancedBufferAttribute(new Float32Array(all.length), 1); starG.setAttribute('w', sw); const stars = new THREE.InstancedMesh(starG, starM, all.length); stars.frustumCulled = false; stars.renderOrder = 8; root.add(stars);

  // ---- the three small ones are BO's (people.js, small). A little larger than he draws them, so that a hat is a hat from fifteen metres
  const skin = charMaterial(G, { rough: .6, env: .5, rim: .7, rimColor: 0xffd9a0 }), child = i => { const o = new THREE.Group(), c = folk.small?.(G, i); if (c) { c.object.scale.multiplyScalar(1.6); c.set({ up: 1, wave: 0 }); o.add(c.object); } return { object: o, set({ wave = 0, dt = 0 }) { c?.set({ wave }); c?.frame?.(dt); }, dispose() { c?.dispose?.(); } }; };
  const wood = charMaterial(G, { rough: .75, env: .3, rim: .35, side: THREE.DoubleSide }), clay = charMaterial(G, { rough: .65, env: .35, rim: .4 }), cloth = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: U.t, puff: { value: 0 } }, vertexShader: 'uniform float t, puff; varying vec2 u; varying float l; void main() { u = uv; vec3 p = position; float d = 1. - uv.y, a = sin(t * 1.7 + uv.x * 5.) * .5 + sin(t * 2.9 + uv.x * 9. + 1.) * .25; float b = exp(-dot((uv - vec2(.5, .42)) * vec2(2.6, 2.2), (uv - vec2(.5, .42)) * vec2(2.6, 2.2))) * puff; p.z += a * d * .16 + b * .34; l = .82 + .18 * sin(uv.x * 26. + a * 2.) * d + b * .1; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'varying vec2 u; varying float l; void main() { vec3 c = mix(vec3(.97, .90, .80), vec3(.36, .67, .64), step(.5, fract(u.x * 4.)) * .55); float hem = smoothstep(.0, .02, u.y) ; gl_FragColor = vec4(c * l * (.85 + .15 * hem), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const own = { small1: () => { const o = new THREE.Group(), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.75, 12, 8).translate(0, -.875, 0), cloth), pegs = new THREE.Mesh(merge([-1.1, 0, 1.1].map(x => part(cyl(.04, .04, .2, 5), 0xf2b23c, { p: [x, .02, 0] }))), skin); sheet.position.set(0, 2.18, .72); pegs.position.set(0, 2.18, .72); o.add(sheet, pegs); return { o }; },
    small2: () => { const o = new THREE.Group(), pot = new THREE.Mesh(merge([part(lathe([[.001, 0], [.42, 0], [.66, .35], [.72, .7], [.56, 1.0], [.62, 1.12], [.52, 1.14], [.44, .95], [.001, .9]], 20), (c, x, y) => c.set(y > .5 && y < .68 ? 0x2f9a92 : 0xc8653f))]), clay); pot.castShadow = true; o.add(pot); return { o, pot }; },
    small3: () => { const o = new THREE.Group(), boat = new THREE.Mesh(hullG(), wood); boat.castShadow = true; boat.scale.setScalar(1.35); o.add(boat); return { o, boat }; } };
  function hullG() { const g = new THREE.SphereGeometry(1, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - Math.abs(z) ** 2.6 * .55; c.set(y < .16 ? 0xffe6c4 : Math.floor(y * 7) % 2 ? 0x2f7f86 : 0x3b929a); if (Math.abs(x) < .09) c.set(0x5b3a4e); col.set([c.r, c.g, c.b], i * 3); p.setXYZ(i, x * .82 * k, y * .78 + Math.abs(z) ** 3 * .16, z * 1.55); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return merge([Object.assign(g, {})]); }
  for (const f of S) { const w = own[f.id](), c = child(f.n - 1); f.o = w.o; f.w = w; f.c = c; w.o.add(c.object); w.o.rotation.y = f.yaw; root.add(w.o); f.hide = 1; f.gig = 2 + f.n; f.sq = 0; }
  // wet footprints: from the steps at the canal to the boat
  const steps = P.STAIRS.find(s => s.id === 'water2'), foot = new THREE.InstancedMesh(new THREE.CircleGeometry(.13, 10).scale(.72, 1.25, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a2440, transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 34); foot.frustumCulled = false; foot.count = 0; root.add(foot);

  { const f = all.find(f => f.air); if (f) { const [x, y, z] = f.at, w = P.AWNINGS.find(a => a.id === 'wA'), q = P.house(w.on), a0 = P.local(q, w.lx, q.h - .1, q.d / 2 + .3); K.beam(a0, [x, y + .55, z], .035, .035, { mat: 'rope', collide: false }); K.beam([x, y + .55, z], [x, y + .3, z], .035, .035, { mat: 'rope', collide: false }); } }
  // ---- set down on what really stands there, once the place is built
  let set = false; function settle() {
    set = true; done = T.found('song'); bel?.settle(done); sco?.settle(); for (const f of all) {
      const [x, y, z] = f.at; if (f.air) { const g = G.physics.groundAt(x, y - 1, z, 30); f.pos.set(x, y, z); f.floor = g ? g.point.y : y; f.ok = true; f.got = T.found(f.id); continue; } let best = null; if (f.near) { for (let i = 0; i < 40; i++) { const r = i ? 1 + i * .15 : 0, w = i * 2.4, g = G.physics.groundAt(x + Math.cos(w) * r, y, z + Math.sin(w) * r, 40); if (g && g.normal.y > .6 && (!best || g.point.y > best.point.y + .3)) best = g; } }
      else for (const [ox, oz] of [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3], [.8, 0], [-.8, 0], [0, .8], [0, -.8]]) { const g = G.physics.groundAt(x + ox, f.from ?? y, z + oz, 60); if (g && g.normal.y > .3) { best = g; break; } }
      f.ok = !!best; if (best) f.pos.copy(best.point); f.pos.y += f.up; f.floor = f.pos.y - f.up; if (f.o) f.o.position.copy(f.pos); f.got = T.found(f.id); if (f.got && f.kind === 'small') f.hide = 0;
    }
    { const f = S.find(x => x.id === 'small3'), A = V(steps.b[0], 0, steps.b[2] + .6), B = f.pos, mid = [A, V(17.4, 0, 45), V(24.6, 0, 45), V(B.x - .4, 0, B.z + 2.2)], path = new THREE.CatmullRomCurve3(mid); let n = 0; for (let i = 0; i < 34; i++) { const k = (i + .5) / 34, p = path.getPointAt(k), d = path.getTangentAt(k), side = i % 2 ? .14 : -.14, x = p.x - d.z * side, z = p.z + d.x * side, g = G.physics.groundAt(x, 5, z, 8); if (!g || g.normal.y < .8) continue; q.setFromEuler(e.set(0, Math.atan2(d.x, d.z), 0)); foot.setMatrixAt(n++, m4.compose(tmp.copy(g.point).setY(g.point.y + .03), q, s1.setScalar(1 - k * .15))); } foot.count = n; foot.instanceMatrix.needsUpdate = true; }
    L.forEach((f, i) => sticks.setMatrixAt(i, m4.compose(tmp.copy(f.pos), q.identity(), s1.setScalar(f.got || f.air ? 0 : 1)))); sticks.instanceMatrix.needsUpdate = true;
  }

  // ---- does one see it from here?  eye a little over his head
  const eye = V(), dir = V(); function sees(from, f, far = 85) { eye.copy(from); eye.y += 2.4; dir.copy(f.pos).sub(eye); if (f.kind === 'small') dir.y += .9; const l = dir.length(); if (l > far) return false; const h = G.physics.raycast(eye, dir.normalize(), l - 1.1); return !h; }
  // the two that ask next: what one sees comes first, one of them higher up
  function next(from) {
    const open = all.filter(f => !f.got && f.ok !== false && !closed(f)).map(f => ({ f, d: f.pos.distanceTo(from), v: sees(from, f) })).sort((x, y) => (y.v - x.v) || x.d - y.d); const up = open.find(o => o.f.pos.y > from.y + 3) || null, other = open.find(o => o !== up); return [up, other].filter(Boolean).map(o => o.f);
  }
  function ask(from, list) { for (const f of all) f.call = 0; list.forEach((f, i) => { f.call = 1; f.askT = -.5 - i * .5; }); breath = { from: from.clone(), list, t: 0 }; }
  let breath = null; const closed = f => f.shut && !T.found('song');

  // ---- the paper on the screen: readable on a phone, closed by going on
  const css = document.createElement('style'); css.textContent = `#tfind{position:absolute;left:50%;top:auto;height:auto;bottom:max(6vh,calc(var(--b,18px) + 8px));transform:translate(-50%,14px) rotate(-1.2deg);width:min(25em,calc(100vw - 48px));box-sizing:border-box;padding:.85em 1.2em .95em;background:#fff3dc;color:#3a2440;font:600 clamp(18px,2.5vmin,25px)/1.32 Gabarito,system-ui,sans-serif;border-radius:.35em;box-shadow:0 .28em 0 #d9b99a,0 .9em 1.6em #06302f55;opacity:0;pointer-events:none;transition:opacity .22s,transform .32s cubic-bezier(.2,1.4,.5,1)}#tfind.on{opacity:1;transform:translate(-50%,0) rotate(-1.2deg)}#tfind small{display:flex;justify-content:space-between;gap:1em;font-size:.74em;font-weight:500;opacity:.72;margin-bottom:.25em}#tfind.tkid{transform:translate(-50%,14px);border-radius:1.1em;text-align:center}#tfind.tkid.on{transform:translate(-50%,0)}#tfind p{margin:0;text-wrap:balance}@media(orientation:portrait){#tfind{bottom:auto;top:max(10vh,calc(var(--t,16px) + 56px))}}`   /* never where the next two are to be seen: below on a wide screen, above on an upright phone, where the thumbs are below */;
  const card = document.createElement('div'); card.id = 'tfind'; const show = { t: 9e9, need: 0, at: V(), on: false };
  function open(html, chars, say) { if (!G.uiRoot?.append || !document.head?.append) return; if (!card.isConnected) { document.head.append(css); G.uiRoot.append(card); } card.className = say ? 'tkid' : ''; card.innerHTML = html; void card.offsetWidth; card.classList.add('on'); Object.assign(show, { t: 0, need: 2.2 + chars * .062, on: true }); show.at.copy(G.player.pos); }
  const shut = () => { show.on = false; card.classList.remove('on'); }, safe = s => String(s).replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;');

  function found(f) {
    if (f.got) return; f.got = true; T.find(f.id, f.kind); const n = T.count(f.kind), of = T.of(f.kind), p = f.pos.clone(); G.fx.burst('pearl', p); G.fx.ringWave(p, 3.2, 0xffe7a0, { life: .5, face: 1, width: .16 }); G.input.rumble?.(.4, .1);
    if (f.kind === 'letter') { const l = text.find(l => l.n === f.n); f.fly = 0; open(`<small><span>${safe(l.from)} to ${safe(l.to)}</span><span>${n} / ${of}</span></small><p>${safe(l.text)}</p>`, l.text.length); L.forEach((x, i) => { if (x === f) sticks.setMatrixAt(i, m4.makeScale(0, 0, 0)); }); sticks.instanceMatrix.needsUpdate = true; }
    else { f.jump = 0; const s = SMALL[f.n - 1]; open(`<p>${s.map(safe).join('<br>')}</p>`, s.join(' ').length, true); }
    ask(p, next(G.player.pos));
  }

  // ---- THE EVENING SONG: the seven in one flight, the first is the one beside Nod, after that the order is his. A roof may be touched, the street may not
  const song = P.SONG.map(s => ({ id: s.id, pos: V(...s.pos), lit: 0, rung: false })); let sung = 0, done = false, low = 0, fin = -1; const lampG = new THREE.PlaneGeometry(1, 1), lampW = new THREE.InstancedBufferAttribute(new Float32Array(song.length), 1); lampG.setAttribute('w', lampW); const lamps = new THREE.InstancedMesh(lampG, starM, song.length); lamps.frustumCulled = false; lamps.renderOrder = 8; song.forEach((g, i) => lamps.setMatrixAt(i, m4.makeTranslation(g.pos.x, g.pos.y, g.pos.z))); root.add(lamps);
  const off = [G.events.on('gong', g => { const s = song.find(x => x.id === g.id); if (!s || s.rung || !sung && s !== song[0]) return;   /* it begins with the gong beside Nod and with no other; whoever only flies by rings a gong and no song (Tess) */ s.rung = true; s.lit = 1.6; sung++; low = 0; G.fx.ringWave(s.pos, 4 + sung, 0xffe7a0, { life: .6, face: 1, width: .14 }); const all7 = sung === song.length; G.events.emit('town:song', { n: sung, of: song.length, pos: s.pos, done: all7 }); if (all7) sing(); })];
  function sing() { done = true; fin = 0; T.find('song', 'song'); bel?.up(); ask(G.player.pos, next(G.player.pos)); }   // what one hears of all this is FINN's (audio/town.js)
  function unsung() { if (!sung || done) return; sung = 0; for (const s of song) s.rung = false; G.events.emit('town:unsung', {}); }

  G.scene.add(root); let t = 0, began = false, sec = null, bel = null, sco = null; try { bel = belfry(G, P); sco = scope(G, P); } catch (e) { console.error('town/high.js', e); } try { sec = secrets(K, G, P); } catch (e) { console.error('town/secrets.js', e); }
  return {
    all, places: PL, sees, next, song, sec, get bel() { return bel; }, get sco() { return sco; }, settle: () => { if (!set) settle(); }, get asked() { return all.filter(f => f.call); },
    step(dt) {
      if (!set) settle(); const p = G.player, live = G.game.state === 'playing'; if (!live) return; if (!began) { began = true; ask(p.pos, next(p.pos)); }
      a.copy(p.pos); a.y += .8; for (const f of all) { if (f.got || f.ok === false || closed(f)) continue; const d = f.kind === 'letter' ? a.distanceTo(f.pos) : Math.hypot(a.x - f.pos.x, a.z - f.pos.z) + Math.max(0, Math.abs(a.y - .8 - f.pos.y) - 1.6); f.d = d; if (d < (f.kind === 'letter' ? 1.9 : 2.3)) { found(f); break; } }
      if (sung && !done) { const g = p.grounded && p.pos.y < P.ground(p.pos.x, p.pos.z) + 1.2; low = g ? low + dt : 0; if (low > .25) unsung(); }
    },
    frame(dt, real = dt) {
      if (!set) return; t += dt; U.t.value = t; sec?.frame(dt); bel?.frame(dt); sco?.frame(dt, real); const c = G.camera.position, P0 = G.player.pos; if (G.art.U?.skSun?.value?.isVector3) U.sun.value.copy(G.art.U.skSun.value);
      L.forEach((f, i) => { f.seen = damp(f.seen, f.call ? 1 : 0, 2, dt); const d = f.pos.distanceTo(c), k = clamp(d * .026, 1, 1.5), in_ = 1 - ss((d - 40) / 7); let y = f.pos.y + .1, sc = closed(f) ? 0 : k * Math.max(in_, f.seen);   /* only near ones, and the two that ask: six at once from the harbour looked like signs on a map (Vera) */ tmp.copy(f.pos);
        if (f.got) { if (f.fly === undefined) sc = 0; else { f.fly += dt * 1.6; const w = ss(f.fly); tmp.lerp(b.copy(P0).setY(P0.y + 1.9), w); y = tmp.y + Math.sin(w * Math.PI) * .9; sc = k * (1 - ss((f.fly - .75) * 4)); if (f.fly > 1.05) f.fly = undefined; } }
        q.setFromEuler(e.set(Math.sin(t * 1.3 + f.ph) * .12, Math.atan2(c.x - tmp.x, c.z - tmp.z) * 1 + Math.sin(t * .8 + f.ph) * .55, Math.sin(t * 1.9 + f.ph) * .14)); paper.setMatrixAt(i, m4.compose(tmp.setY(y), q, s1.setScalar(Math.max(sc, 1e-4)))); wave.setXY(i, f.ph, f.seen); }); paper.instanceMatrix.needsUpdate = wave.needsUpdate = true;
      all.forEach((f, i) => { f.askT = (f.askT ?? 0) + dt; const beat = f.askT % 2.6, g = f.call && !f.got && f.askT > 0 ? Math.max(0, Math.sin(clamp(beat / .7) * Math.PI)) : 0; sw.setX(i, g); stars.setMatrixAt(i, m4.makeTranslation(f.pos.x, f.pos.y + (f.kind === 'small' ? 1.5 : .1), f.pos.z)); }); sw.needsUpdate = stars.instanceMatrix.needsUpdate = true;
      if (breath) { breath.t += dt; for (const f of breath.list) { const k = breath.t / (.35 + f.pos.distanceTo(breath.from) / 34); if (k < 1 && Math.random() < dt * 40) { tmp.lerpVectors(breath.from, f.pos, k); tmp.y += Math.sin(k * Math.PI) * 2.2; G.fx.burst('trail', tmp, { color: 0xffe7a0, scale: .9, shape: 'glow' }); } } if (breath.t > 4) breath = null; }
      stars.visible = all.some(f => f.call && !f.got); lamps.visible = song.some(s => s.lit > .02); foot.visible = Math.hypot(c.x - 26, c.z - 42) < 60; sticks.visible = L.some(f => !f.got);
      for (const f of S) { const l = f.pos.distanceTo(c); f.o.visible = l < 75; f.c.object.visible = l < 32; if (l < 32) small(f, dt); }   /* a phone draws them only where one could make them out */
      song.forEach((s, i) => { s.lit = damp(s.lit, done ? .75 + .25 * Math.sin(t * 2 + i) : s.rung ? 1 : sung ? .34 + .16 * Math.sin(t * 5 + i) : 0, 6, dt); lampW.setX(i, s.lit); }); lampW.needsUpdate = true;
      if (fin >= 0) { const w = fin; fin += dt; for (let i = 0; i < song.length; i++) if (w < .5 + i * .32 && fin >= .5 + i * .32) { G.fx.ringWave(song[i].pos, 9, 0xffe7a0, { life: 1.1, face: 1, width: .1 }); } if (fin > 5) fin = -1; }
      if (show.on) { show.t += real; const away = show.at.distanceTo(P0); if (G.game.state !== 'playing' || show.t > show.need || (show.t > 1.7 && away > 9)) shut(); }
    },
    dispose() { sec?.dispose(); bel?.dispose(); sco?.dispose(); for (const o of off) o?.(); shut(); card.remove(); css.remove(); G.scene.remove(root); for (const f of S) f.c.dispose(); root.traverse(o => { o.geometry?.dispose?.(); }); },
  };

  // each gives a bit of himself away first: feet and a giggle, a hat out of a pot, a boat that breathes
  function small(f, dt) {
    const P0 = G.player.pos, d = Math.hypot(P0.x - f.pos.x, P0.z - f.pos.z), near = d < 15 && Math.abs(P0.y - f.pos.y) < 7; f.gig -= dt; if (!f.got && near && f.gig < 0) { f.gig = 3.4 + Math.random() * 2.4; f.sq = 1; G.events.emit('town:giggle', { pos: f.pos, n: f.n }); } f.sq = damp(f.sq, 0, 2.2, dt); if (f.got) f.hide = damp(f.hide, 0, 7, dt); if (f.jump !== undefined) { f.jump += dt * 1.5; if (f.jump > 1) f.jump = undefined; }
    const h = f.hide, sq = f.sq, o = f.c.object, hop = f.jump !== undefined ? Math.sin(f.jump * Math.PI) * .9 : 0, sh = sq * Math.sin(t * 34) * .05, look = Math.atan2(P0.x - f.pos.x, P0.z - f.pos.z) - f.yaw; let y = 0, z = 0, x = 0;
    if (f.id === 'small1') { cloth.uniforms.puff.value = h * (.35 + sq * .5 + .1 * Math.sin(t * 2.3)); x = (1 - h) * 1.7; z = (1 - h) * .9; o.rotation.z = sh; }
    if (f.id === 'small2') { y = h * (-.62 + .34 * ss(.5 + .5 * Math.sin(t * .9)) * (d > 6 ? 1 : .15) + sq * .1) + (1 - h) * .28; f.w.pot.rotation.z = sh * .8; f.w.pot.rotation.x = sq * Math.cos(t * 29) * .03; }
    if (f.id === 'small3') { const lift = h * (.10 + .10 * ss(.5 + .5 * Math.sin(t * 1.1)) + sq * .16) + (1 - h) * .02; f.w.boat.position.set((1 - h) * -2.5, lift, 0); f.w.boat.rotation.z = h * (.10 + sq * .14 + sh) ; y = -h * .42; z = (1 - h) * .3; }
    o.position.set(x, y + hop, z); let r = h > .5 ? (f.id === 'small3' ? Math.PI / 2 * 0 : 0) : look; r -= Math.PI * 2 * Math.round((r - o.rotation.y) / Math.PI / 2); o.rotation.y = damp(o.rotation.y, r, 8, dt || .016); f.c.set({ wave: f.got && d < 14 ? ss((14 - d) / 6) : 0, t, dt });
  }
}
