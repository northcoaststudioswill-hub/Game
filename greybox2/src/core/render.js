/* RENDER: the WebGL renderer, the scene, the camera object, the sky, the sun and the hemisphere light.
   No gameplay. Other modules add to gb.render.scene and draw in the 'render' phase through this module. */
GB.module('render', { needs: [] }, (gb) => {
  const canvas = $('view');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const SKY = 0xaab1b8;
  const scene = new T.Scene();
  scene.background = new T.Color(SKY);
  scene.fog = new T.Fog(SKY, 40, 150);
  const camera = new T.PerspectiveCamera(55, 1, 0.1, 320);
  const hemi = new T.HemisphereLight(0xffffff, 0x6f757c, 1.1);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 1.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 60;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const sky = { air: scene.background.clone(), fog: scene.fog };

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    gb.emit('resize', w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  // The sun follows what the camera looks at, so the shadow map covers the action.
  function sunAt(x, y, z) { sun.position.set(x + 9, y + 15, z - 7); sun.target.position.set(x, y - 1, z); }
  const stats = { calls: 0, triangles: 0 };
  const BEFORE = [];   // run just before each draw (the batcher): gb.render.beforeDraw(fn(dt))
  let drawer = null;   // a module that draws the picture itself (kits/post): gb.render.setDraw(fn(dt, t) | null)
  gb.phase('render', (dt, t) => {
    for (const f of BEFORE) f(dt);
    if (drawer) drawer(dt, t); else renderer.render(scene, camera);
    stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles;
  });
  // Anything a game no longer needs: geometry and materials it alone used are freed.
  function dispose(obj) {
    obj.removeFromParent();
    obj.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
  }
  return { canvas, renderer, scene, camera, sun, hemi, sky, sunAt, stats, dispose, SKY, beforeDraw: (f) => BEFORE.push(f), setDraw: (f) => { drawer = f; }, getDraw: () => drawer,
    kit: { THREE: T, scene, camera3d: camera, renderStats: () => Object.assign({}, stats) } };
});
