// THE PICTURES IN THE DOORS (Vera). The client: 'like in Mario, you jump through a picture'. Real pictures out of the finished levels, taken with the game's own renderer, side by side in one atlas: assets/ui/doors.jpg.
// One source for the sheet in the door (doors.js) and the small door up on its mast (signs.js, Pip). default (G) -> { tex, rect: { id: [u, v, w, h] }, has(id), ready() }.  v counts from the BOTTOM, as uv does. What has no picture has no level yet.
// A new level: put its picture to the right (512 x 674 each), one more id here.
import * as THREE from 'three';
const IDS = ['rigging', 'scales'], W = 1 / IDS.length; let one = null;
export default function (G) {
  if (one) return one; const url = globalThis.window?.__ASSETS?.['assets/ui/doors.jpg'] || new URL('../../assets/ui/doors.jpg', import.meta.url).href, tex = new THREE.Texture(); let ok = false;
  tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 4;
  if (globalThis.document?.createElement && globalThis.Image) try { const i = new Image(); i.onload = () => { tex.image = i; tex.needsUpdate = true; ok = true; }; i.src = url; } catch (e) { }   // plain node has no pictures
  return one = { tex, rect: Object.fromEntries(IDS.map((id, i) => [id, [i * W + .004, .006, W - .008, .988]])), has: id => IDS.includes(id), ready: () => ok };
}
