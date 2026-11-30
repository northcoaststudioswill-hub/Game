// ---------------------------------------------------------------- backdrop: space, Harbor, Meridian
const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.MeshBasicMaterial({ map: TEX.stars, side: THREE.BackSide, fog: false, depthWrite: false }));
scene.add(sky);
const harbor = new THREE.Group(); scene.add(harbor);
const harborBall = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 32), new THREE.MeshBasicMaterial({ map: TEX.harbor, fog: false }));
harbor.add(harborBall);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(436, 48, 32), new THREE.MeshBasicMaterial({ color: 0xd9c98a, transparent: true, opacity: .16, side: THREE.BackSide, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }));
harbor.add(atmo);
// terminator shading: a dark hemisphere shell
const night = new THREE.Mesh(new THREE.SphereGeometry(421, 48, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .72, fog: false, depthWrite: false }));
harbor.add(night); night.rotation.y = -0.4;
harbor.position.set(900, -380, -250);

const meridian = new THREE.Group(); scene.add(meridian);
const drum = new THREE.Group(); meridian.add(drum);
{
  const R = 30, L = 100; // 6 km x 20 km at 1:200
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 40, 10, true), new THREE.MeshBasicMaterial({ color: 0x5b636d, fog: false, wireframe: false }));
  drum.add(hull);
  const seams = new THREE.Mesh(new THREE.CylinderGeometry(R + .2, R + .2, L, 40, 10, true), new THREE.MeshBasicMaterial({ color: 0x2a3036, wireframe: true, fog: false })); drum.add(seams);
  const pts = []; for (let i = 0; i < 900; i++) { const a = rnd(0, 7), y = rnd(-L / 2, L / 2); pts.push(Math.cos(a) * (R + .4), y, Math.sin(a) * (R + .4)); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  drum.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffd08a, size: .7, fog: false })));
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ color: 0x3d444c, fog: false, side: THREE.DoubleSide })); cap.position.y = s * L / 2; cap.rotation.x = Math.PI / 2; drum.add(cap); }
  const win = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, fog: false, side: THREE.DoubleSide })); win.position.y = L / 2 + .1; win.rotation.x = Math.PI / 2; drum.add(win); // the Berth Hall window
  drum.rotation.z = Math.PI / 2; // long axis along X
}
// the Listening: dishes on booms past the aft cap
const dishes = [];
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2, g = new THREE.Group();
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, 26, 6), new THREE.MeshBasicMaterial({ color: 0x8a939c, fog: false }));
  boom.rotation.z = Math.PI / 2; boom.position.x = -13; g.add(boom);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 8, 0, Math.PI * 2, 0, .9), new THREE.MeshBasicMaterial({ color: 0xd8dde2, fog: false, side: THREE.DoubleSide }));
  dish.rotation.z = Math.PI / 2; dish.position.x = -27; g.add(dish);
  g.position.set(-50, Math.cos(a) * 18, Math.sin(a) * 18); meridian.add(g); dishes.push(g);
}
meridian.position.set(-220, 40, -700); meridian.rotation.y = .35;

sky.visible = harbor.visible = OX || TG || BH || OR; meridian.visible = OX || OR;
if (BH) { harbor.position.set(0, -60, -980); }
if (TG) { harbor.position.set(260, -520, -620); }

