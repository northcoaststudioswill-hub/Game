// ---------------------------------------------------------------- THE PORT GALLERY
// hull: lifted to game/levels/hull.js (loaded on demand)
const _up0 = new THREE.Vector3(0, 1, 0), _bd = new THREE.Vector3();
function hullTick(dt) {
  const a = -(G.t + (XS.skip || 0)) * MER.w; XS.spin.rotation.z = a; XS.spin.position.copy(camera.position); XS.lamp[1].copy(XS.lamp[0]).applyAxisAngle(XS.axis || (XS.axis = new THREE.Vector3(0, 0, 1)), a);
  XS.litter.rotation.z = a * .985; // the Litter falls behind, very slowly
  // the sun's direction in the room's frame: when it points up through the floor, the ports throw light on the ceiling
  const sd = XS.sunDir.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), a), up = -sd.y;
  const k = up > .05 ? smooth(.05, .5, up) : 0;
  for (const P of XS.ports) { const off = sd.x / Math.max(.2, -sd.y) * ROOMS.gallery.h; P.patch.position.x = P.x - (k ? off : 0); P.patch.material.opacity = k * .55; P.beam.material.uniforms.o.value = k * .16;
    const hh = ROOMS.gallery.h, dx = k ? -off : 0, len = Math.hypot(dx, hh); P.beam.position.set(P.x + dx, hh, P.z); P.beam.scale.set(1, len, 1); P.beam.quaternion.setFromUnitVectors(_up0, _bd.set(dx / len, hh / len, 0)); }
  keyLight.intensity = .35 + k * .6;
  if (KL) return;
  const below = (() => { const hp = new THREE.Vector3(0, -1250, -250).applyAxisAngle(new THREE.Vector3(0, 0, 1), a); return hp.y < -900 && Math.abs(hp.x) < 500; })();
  const onPort = XS.ports.some(P => Math.hypot(P.x - player.x, P.z - player.z) < 1.8);
  if (!XS.seen.harbor && onPort && below) { XS.seen.harbor = 1; say('There. Harbor, under my boots, for about twenty seconds out of every two minutes.', 'The rich have a window where it holds still. Down here you learn to wait for it.'); }
  if (!XS.seen.litter && player.z < -30 && G.t > 20) { XS.seen.litter = 1; say('The Litter. Three hundred years of everything we dropped, following us round like a dog.', 'Somewhere out there is the dish the Ox clipped. It\'s Litter now too.'); }
  if (!XS.seen.listening && player.z < -55) { XS.seen.listening = 1; say('Aft, past the cap: the Listening. Forty dishes. Thirty-nine.', 'A hundred and seventeen years of hearing nothing, and the first thing they caught was us.'); }
  if (XS.note) objective(XS.note); else xsObjective([['harbor', 'Watch Harbor pass under a port'], ['litter', 'The Litter'], ['listening', 'The Listening, aft']], XS.log && !XS.log.done ? 'The gallery is yours · Somebody on the floor is keeping a list' : 'The gallery is yours · Harbor comes round every two minutes');
}
