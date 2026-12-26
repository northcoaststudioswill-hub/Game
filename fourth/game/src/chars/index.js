// Everything with a body (Pip): the two, their arm, what they wear, the townspeople.
import * as THREE from 'three';
import { createPair } from './pair.js';
import { createDress } from './dress.js';
import { createPeople } from './people.js';
import { createPhoto } from './photo.js';
import { createCloth } from './cloth.js';
import { createRoofs } from './roofs.js';
import { createBaron } from './baron.js';
import { createTitle } from './title.js';
import { createMate } from './mate.js';
export default function create(G) {
  const colors = (G.art.PLAYER || ['#ff1d7c', '#00a844']).map(c => new THREE.Color(c).getHex()); let mat; try { mat = G.art.has?.('figure') === false ? null : G.art.material('figure'); } catch { } mat ??= new THREE.MeshLambertMaterial({ vertexColors: true });
  const pair = createPair(G, colors, mat); G.scene.add(pair.root); G.events.on('catch', () => { pair.cheer(0); pair.cheer(1); }); G.events.on('ours', () => { pair.cheer(0); pair.cheer(1); });
  const dress = createDress(G, pair, mat);
  const people = createPeople(G, mat);
  const cloth = createCloth(G, mat); G.fx.sheet = (p, f) => cloth.sheet(p, f); const roofs = createRoofs(G, mat); people.roof = roofs.people; const baron = createBaron(G, mat); baron.main = pair.mood; const photo = createPhoto(G, mat, pair); dress.photo = photo; const title = createTitle(G, pair), mate = createMate(G, pair, mat);
  return { pair, dress, people, photo, title, mate, cloth, roofs, baron, drawsFolk: true, drawsBaron: true, colors, mat, wears: true, thing: k => dress.thing(k), look: pair.look, choose: pair.step, swap: pair.swap, portrait: pair.portrait, contessa: n => photo.lady8(n), ready() { pair.tall(); }, levelStart(l) { pair.tall(); pair.reset(); photo.levelStart(l); cloth.levelStart(l); roofs.levelStart(l); baron.levelStart(); }, levelEnd() { dress.levelEnd(); people.levelEnd(); cloth.levelEnd(); roofs.levelEnd(); }, frame(dt, real) { photo.frame(dt); title.frame(dt, real ?? dt); mate.frame(dt); pair.frame(dt); if (dt > 0) dress.frame(dt); people.frame(dt); cloth.frame(dt); roofs.frame(dt); baron.frame(dt); } };
}
