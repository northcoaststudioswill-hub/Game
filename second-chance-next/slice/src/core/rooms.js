/* A room is one department's work with nothing else in the way: ?room=people. src/<department>/room.js exports
     default { title, setup(game), fixed(dt), frame }   and anything else in src/<department>/rooms/<name>.js is ?room=<department>/<name>.
   A room starts on the empty "stage" with a floor, one lamp and the orbit camera. It may load a map, start a fight, or do as it likes.
   If another department is broken today, the room still opens: that department is quiet and says so in the console. */
import * as THREE from 'three';
export async function open(game, id, room) {
  const { layers, render, cam } = game; game.room = room; game.reset(); layers.set('stage'); const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), render.mat({ kind: 'plain', tone: 0.3 })); f.receiveShadow = true; layers.groups.stage.add(f); render.addLamp({ id: 'stage', layer: 'stage', at: [2.5, 4.5, 3], aim: [0, 0.8, 0], angle: 40, power: 110, range: 16 }); cam.use('orbit'); if (room.setup) await room.setup(game);
}
export function menu(root, rooms) { const d = document.createElement('div'); d.className = 'menu'; d.innerHTML = '<h2>Rooms</h2>'; for (const id of Object.keys(rooms)) { const a = document.createElement('a'); a.className = 'ans'; a.style.textDecoration = 'none'; a.href = '?room=' + id; a.textContent = id; d.append(a); } root.append(d); }
