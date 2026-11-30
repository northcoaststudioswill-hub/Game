// The spinward sign. On Meridian everyone knows which way the drum turns: street signs point spinward the way
// signs elsewhere point north. A small enamel plate under Tender's health bar, its arrow turning with the camera
// so it always points down the spin. Only where the spin is felt (SPINC is set: the Floor, Lowmarket, Medals, Midwatch).
import * as THREE from 'three';

export function start(ctx) {
  const { SPINC, camera, TICKS } = ctx;
  if (!SPINC) return;
  const el = document.createElement('div'); el.id = 'spinw'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i></i><span>SPINWARD</span>';
  (document.getElementById('hud') || document.body).appendChild(el);
  const arrow = el.querySelector('i'), f = new THREE.Vector3();
  TICKS.push(() => {
    camera.getWorldDirection(f);
    // screen angle of world +x (spinward), seen from above with the camera's forward as "up" on the plate
    const a = Math.atan2(f.x, -f.z) - Math.PI / 2; // 0 when +x is straight ahead
    arrow.style.transform = `rotate(${(-a).toFixed(3)}rad)`;
  });
}
