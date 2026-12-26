// The four of them on the street (Gil). One line a man, the faces are in thief.js.
import { make, COLOURS } from './thief.js';
export default G => {
  G.colours = COLOURS.map(c => parseInt(c.slice(1), 16)); let men = [];
  const build = () => { for (const m of men) G.scene.remove(m.object); men = G.S.seats.map((q, i) => make(COLOURS[i % 4], i)); for (const m of men) G.scene.add(m.object); };
  G.events.on('fresh', build);
  return { get men() { return men; }, frame(dt) { if (men.length !== G.S.seats.length) build(); G.S.seats.forEach((q, i) => men[i].set(q, G.S, dt, Math.hypot(G.camera.position.x - q.x, G.camera.position.y - q.y, G.camera.position.z - q.z))); } };
};
