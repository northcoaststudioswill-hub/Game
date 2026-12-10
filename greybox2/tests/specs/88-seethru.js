// See-through: a dithered window is cut through whatever stands between the camera and her.
const things = [{ type: 'box', at: [0, 0, -3], size: [8, 4, 0.4], color: '#d02020' }];
const look = async (t, on) => t.ev((on) => {
  const k = greybox.kit, R = greybox.gb.render, gl = R.renderer.getContext();
  k.seeThrough(on); k.teleport(0, 0, 0);
  if (!window.__cam) { window.__cam = true; greybox.gb.phase('camera', () => { R.camera.position.set(0, 1.6, -7); R.camera.lookAt(0, 1.1, 0); }); }
  greybox.test.seconds(0.1, { render: true });
  const v = new THREE.Vector3(0, 1.1, 0).project(R.camera), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
  let red = 0; const px = new Uint8Array(4);
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { gl.readPixels(Math.round((v.x * 0.5 + 0.5) * W) + i * 3, Math.round((v.y * 0.5 + 0.5) * H) + j * 3, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (px[0] > 100 && px[1] < 70 && px[0] > px[2] * 2) red++; }
  return { red, st: k.seeThroughState() };
}, on);
module.exports = { query: '?', tests: [
  { name: 'a wall between the camera and her gets a hole around her; off, it hides her', config: { missions: [], triggers: [], things }, run: async (t) => {
    await t.ev(() => { window.THREE = greybox.kit.THREE; });
    const off = await look(t, false);
    const on = await look(t, true);
    t.ok(off.red > 40, 'wall hides her when off: ' + JSON.stringify(off));
    t.ok(on.st.patched > 0 && on.red < 10, 'hole when on: ' + JSON.stringify(on));
  } }
] };
