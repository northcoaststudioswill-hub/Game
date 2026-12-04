// Asset preview gallery: inspect every generator's output and random variations before placing it in the world.
// Open with ?mode=gallery. Click a category, drag to orbit, wheel to zoom, "Vary" re-rolls seeds.
import * as THREE from 'three';
import { createViewer } from './viewer.js';
import { REGISTRY } from '../gen/registry.js';

export function startGallery(canvas, ui) {
  const v = createViewer(canvas);
  const holder = new THREE.Group(); v.scene.add(holder);
  let cat = new URLSearchParams(location.search).get('cat') || Object.keys(REGISTRY)[0];
  let seed = 1; const anims = [];
  ui.innerHTML = `<div class="tool-panel"><h1>Asset Gallery</h1><p class="tool-sub">Enamel Frontier generators</p><div id="cats"></div>
    <button id="vary">Vary seeds</button> <button id="day">Time of day</button><div id="list"></div></div>`;
  const cats = ui.querySelector('#cats');
  for (const k of Object.keys(REGISTRY)) {
    const b = document.createElement('button'); b.textContent = k; b.onclick = () => { cat = k; build(); }; cats.appendChild(b);
  }
  ui.querySelector('#vary').onclick = () => { seed++; build(); };
  let hour = 10.5; ui.querySelector('#day').onclick = () => { hour = (hour + 3) % 24; v.light.setTime(hour); };
  function build() {
    holder.clear(); anims.length = 0;
    const items = REGISTRY[cat];
    const n = items.length, cols = Math.ceil(Math.sqrt(n)), sp = items.spacing || 3;
    items.forEach((it, i) => {
      const o = it.make(seed);
      const obj = o.root || o;
      const x = (i % cols - (cols - 1) / 2) * sp, z = (Math.floor(i / cols) - (Math.ceil(n / cols) - 1) / 2) * sp;
      obj.position.set(x, 0, z); holder.add(obj);
      if (o.update) anims.push(o);
    });
    v.orbit.dist = cols * sp * 1.25 + 2; v.orbit.target.set(0, items.focusY || 0.9, 0);
    v.plinth.scale.setScalar(Math.max(1, cols * sp / 14));
    ui.querySelector('#list').innerHTML = items.map((it) => `<div class="tool-item">${it.name}</div>`).join('');
    for (const b of cats.children) b.classList.toggle('on', b.textContent === cat);
  }
  build();
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const a of anims) a.update(dt, now / 1000);
    v.render(); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.WB_GALLERY = { v, setCat: (c) => { cat = c; build(); } };
}
