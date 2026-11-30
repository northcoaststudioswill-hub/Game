// ================================================================ THE PROMENADE TRAM (#meridian)
// The elevated line beside the street: ride it from the street's head to Spoke Seven's stop, the Floor rising past the windows.
const TRAM = { on: false };
if (MF && !MED) {
  const carM = mat(TEX.hull, 0xb8c0c4, .45, .55), winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.1, .9) });
  TRAM.car = new THREE.Group(); for (let c = 0; c < 2; c++) { box(3, 3.2, 14, carM, 0, 0, c * 14.6, TRAM.car, 'fit'); box(3.06, .9, 12.6, winM, 0, .5, c * 14.6, TRAM.car); } TRAM.car.visible = false; scene.add(TRAM.car);
  for (const [z, to, label] of [[13, -398, 'ride the promenade tram to Spoke Seven'], [-398, 13, 'ride the promenade tram to the street\'s head']]) {
    const g = new THREE.Group(); g.position.set(11.6, 0, z); level.add(g); box(1.6, .12, 2.6, M.beam, 0, 2.7, 0, g); box(.1, 2.7, .1, M.beam, .7, 1.35, -1.1, g); box(.1, 2.7, .1, M.beam, .7, 1.35, 1.1, g);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .35), new THREE.MeshBasicMaterial({ map: signTex('PROMENADE LINE', '#20262c', '#e7d9b0', 512, 96, 46) })); s.position.set(-.05, 2.35, 0); s.rotation.y = -Math.PI / 2; g.add(s);
    USES.push({ id: 'go-tram' + (to < 0 ? 'S' : 'N'), x: 11, z, r: 2, label: () => `${KEY.use}: ${label}`, can: () => !TRAM.on && !G.cut, use: () => tramRide(z, to) }); }
}
function tramRide(from, to) {
  TRAM.on = true; TRAM.t = 0; TRAM.dur = 26; TRAM.z0 = from + (to < from ? 40 : -40); TRAM.z1 = to + (to < from ? -10 : 10); TRAM.dir = to < from ? -1 : 1; TRAM.to = to;
  G.cut = true; G.input = false; objective(''); $('fade').classList.add('on');
  after(() => { player.h.root.visible = false; TRAM.car.visible = true; $('fade').classList.remove('on'); SFX.ui();
    say(TRAM.dir < 0 ? 'The promenade line. Seventeen metres up, and the Floor climbs past the window like a tide coming in.' : 'Back toward the street\'s head. The far trams crawl along the curve overhead, upside down and on time.',
      'Two thousand people ride this line every hour. Every one of them looks up at least once. Even the ones born here.',
      L('TRAM', 'Next stop: Spoke Seven. Mind the spin when you stand.')); }, 600);
}
function tramTick(dt) {
  if (!TRAM.on) return; TRAM.t += dt; const u = clamp(TRAM.t / TRAM.dur, 0, 1), k = u * u * (3 - 2 * u), z = lerp(TRAM.z0, TRAM.z1, k);
  TRAM.car.position.set(42.6, 19.2, z - TRAM.dir * 7); TRAM.car.rotation.y = TRAM.dir > 0 ? Math.PI : 0;
  const sway = Math.sin(G.t * 1.7) * .03; G.ride = { p: [42.1, 19.75 + sway, z], l: [lerp(-60, 30, .5 + .5 * Math.sin(u * Math.PI * 1.5)), 14 + 30 * Math.sin(u * Math.PI), z + TRAM.dir * 40] };
  if (u >= 1 && !TRAM.end) { TRAM.end = true; $('fade').classList.add('on');
    after(() => { TRAM.on = false; TRAM.end = false; G.ride = null; TRAM.car.visible = false; player.h.root.visible = true; player.x = 9.4; player.z = TRAM.to + (TRAM.to < 0 ? 2 : -2); player.yaw = -Math.PI / 2; camYaw = Math.PI / 2;
      G.cut = false; G.input = true; $('fade').classList.remove('on'); say(TRAM.to < 0 ? 'Spoke Seven\'s stop. The lift station fills the end of the street like a dropped moon.' : 'The street\'s head. Back where the trams turn.'); }, 600); }
}

