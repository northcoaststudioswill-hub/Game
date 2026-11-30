// The window on Harbor. From the tug's cockpit: Harbor turning below, blue and white and poisonous, storm walls
// crawling across its seas, and Meridian a moving point of light (Lore Bible: "Meridian a moving point of light
// when the cloud breaks"). Standing at the glass, Tender thinks about where she's been and where the next drop is;
// what she says follows the Exile (the next story site), so the view changes as the story does.
import * as THREE from 'three';

export function start(ctx) {
  const { TG, harbor, harborBall, USES, KEY, G, player, say, exileNext, exileDone, SAVE, TICKS, saveGame } = ctx;
  if (!TG) return;
  // Harbor sits ahead of the cockpit glass (the window faces +z), close enough to fill its lower half
  harbor.position.set(-60, -400, 470);
  if (harborBall.material.color) harborBall.material.color.setScalar(.62); // the tug's exposure is set for a lit cabin; the planet shouldn't wash out
  // the planet's own sun, off to the side: the day line crosses the glass, half the sea lit, half in night
  harborBall.rotation.x = .72; // from up here the pole faces us; tip the equator round to the glass (it still spins about its own pole)
  const U = harborBall.material.uniforms; if (U && U.sun) U.sun = { value: new THREE.Vector3(.8, .35, -.2).normalize() };
  // storm walls: long pale arcs in their own shell, turning faster than the planet under them
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  for (let i = 0; i < 7; i++) { const y = 140 + Math.random() * 240, x = Math.random() * 1024, len = 160 + Math.random() * 260;
    for (let k = 0; k < 60; k++) { const t = k / 60, px = x + t * len, py = y + Math.sin(t * 3 + i) * 18; const r = 10 + Math.sin(t * Math.PI) * 22;
      const gr = g.createRadialGradient(px % 1024, py, 0, px % 1024, py, r); gr.addColorStop(0, 'rgba(246,244,232,.55)'); gr.addColorStop(1, 'rgba(246,244,232,0)'); g.fillStyle = gr; g.fillRect(px % 1024 - r, py - r, r * 2, r * 2); } }
  const st = new THREE.CanvasTexture(c); st.colorSpace = THREE.SRGBColorSpace;
  const storms = new THREE.Mesh(new THREE.SphereGeometry(423, 48, 32), new THREE.MeshBasicMaterial({ map: st, transparent: true, opacity: .5, depthWrite: false, fog: false }));
  harbor.add(storms);
  // Meridian: a point of light crossing the sky above Harbor's limb, once every couple of minutes
  const mc = document.createElement('canvas'); mc.width = mc.height = 64; const mg = mc.getContext('2d'), rg = mg.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, 'rgba(255,240,210,1)'); rg.addColorStop(.25, 'rgba(255,220,170,.6)'); rg.addColorStop(1, 'rgba(255,220,170,0)'); mg.fillStyle = rg; mg.fillRect(0, 0, 64, 64);
  const mer = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(mc), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  mer.scale.setScalar(14); harbor.parent.add(mer);
  let t = 0;
  TICKS.push(dt => {
    t += dt; harborBall.rotation.y += dt * .008; storms.rotation.y += dt * .013;
    const k = (t % 140) / 140, a = -1.1 + k * 2.2; // left to right across the window
    mer.position.set(Math.sin(a) * 1200, 60 + Math.sin(k * Math.PI) * 70, Math.cos(a) * 1200 + 17); mer.material.opacity = .55 + .45 * Math.sin(k * Math.PI);
  });

  // ---- standing at the glass
  const NEXT = {
    harbor: 'Somewhere under that cloud there\'s a coast lander nobody wanted. Tomorrow it\'s mine. That\'s the job now: what nobody wanted.',
    terra: 'Station Six is on the night side. Its towers are taller than the Spine, and nobody\'s switched them on in two hundred years.',
    outpost: 'The coast shelf. Somebody built something down there and didn\'t tell the chart. Charts don\'t forget by accident.',
    crate: 'There\'s a crate in the bay with my name on it, and I\'m looking at a planet instead. That\'s called putting it off. I\'m good at it now.',
    landing: 'The Landing is under that coast. When the cloud breaks the domes catch the light. Miriam\'s been looking at them for nine years.',
  };
  const look = () => {
    G.input = false; player.x = 1.9; player.z = 15.1; player.yaw = 0;
    G.ride = { p: [2.6, 2.05, 13.2], l: [-4, -3, 60] };
    const n = exileNext(), lines = [];
    if (!SAVE.windowSeen) lines.push('Harbor, turning under us. From up here it\'s blue and white and you\'d swear something lives in it.', 'Nothing does. Not a microbe. The prettiest dead thing in ten light-years.');
    else lines.push('Harbor again. It doesn\'t get less beautiful. It doesn\'t get less dead.');
    lines.push('There\'s a storm wall crossing the southern sea. It\'s been crossing it for three days. We drop into weather like that for a living.');
    lines.push(n && NEXT[n.k] ? NEXT[n.k] : exileDone('landing') ? 'Miriam used to stand here. I stand here now. It isn\'t the same view.' : 'All that coast, and every metre of it fought over.');
    lines.push('And there, a moving point of light. Meridian. Six hundred thousand people, my mother, and a gap in the Roll where my name was.');
    SAVE.windowSeen = (SAVE.windowSeen || 0) + 1; saveGame();
    say(...lines, { fn: () => { G.ride = null; G.input = true; } });
  };
  USES.push({ id: 'window', x: 2.1, z: 15, r: 1, label: () => `${KEY.use}: look out at Harbor`, can: () => !G.ride, use: look });
}
