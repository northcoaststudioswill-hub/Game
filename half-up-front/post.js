// Half Up Front: the finish. Draws every camera into one picture, then adds soft distance, glow and film colour.
'use strict';
const Post = (() => {
  const T = THREE; let gl, rt, a, b, c, d, q, W = 0, H = 0, fancy = true, samples = 4;
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), V = 'varying vec2 uv0; void main(){ uv0=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const mk = (f, u) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 uv0;\n' + f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
  const farD = mk('uniform sampler2D t,depth; uniform vec2 px,nf; uniform vec4 fz; void main(){ vec4 c=vec4(0.); for(int i=0;i<2;i++)for(int j=0;j<2;j++){ vec2 u=uv0+(vec2(float(i),float(j))*2.-1.)*px; float z=texture2D(depth,u).x*2.-1.; float d=2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x)); float w=smoothstep(fz.x,fz.y,d)+.0001; c+=vec4(min(texture2D(t,u).rgb,vec3(6.))*w,w); } gl_FragColor=c*.25; }', { t: { value: null }, depth: { value: null }, px: { value: new T.Vector2() }, nf: { value: new T.Vector2() }, fz: { value: new T.Vector4() } });
  const down = mk('uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<2;i++)for(int j=0;j<2;j++) c+=min(texture2D(t,uv0+(vec2(float(i),float(j))*2.-1.)*px).rgb,vec3(6.)); gl_FragColor=vec4(c*.25,1.); }', { t: { value: null }, px: { value: new T.Vector2() } });
  const blur = mk(`uniform sampler2D t; uniform vec2 dir; uniform float cut; void main(){ vec4 c=vec4(0.); float w=0.; for(int i=-5;i<=5;i++){ float k=exp(-float(i*i)*.09); vec4 s=texture2D(t,uv0+dir*float(i)); s.rgb=mix(s.rgb,max(s.rgb-1.25,0.),cut); c+=s*k; w+=k; } gl_FragColor=c/w; }`, { t: { value: null }, dir: { value: new T.Vector2() }, cut: { value: 0 } });
  const out = mk(`uniform sampler2D t,soft,glow,depth; uniform vec4 rect; uniform vec3 focus; uniform float fancy,time,sat; uniform vec2 nf;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ vec2 u=rect.xy+uv0*rect.zw; vec3 c=texture2D(t,u).rgb;
      if(fancy>.5){ float z=texture2D(depth,u).x*2.-1.; float dist=2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x)); float f=smoothstep(focus.y,focus.z,dist-focus.x)*.92; vec4 sf=texture2D(soft,u); c=mix(c,sf.rgb/max(sf.a,.0002),f*smoothstep(.0004,.02,sf.a)); c+=texture2D(glow,u).rgb*.55; }
      vec2 q=uv0-.5; c*=1.-dot(q,q)*.62; c=aces(c*.74); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,sat); c=pow(c,vec3(1./2.2)); c+=(fract(sin(dot(gl_FragCoord.xy+time*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022; gl_FragColor=vec4(c,1.); }`,
    { t: { value: null }, soft: { value: null }, glow: { value: null }, depth: { value: null }, rect: { value: new T.Vector4(0, 0, 1, 1) }, focus: { value: new T.Vector3(6, 12, 42) }, fancy: { value: 1 }, time: { value: 0 }, sat: { value: 1.12 }, nf: { value: new T.Vector2(.3, 160) } });
  function init(r) { gl = r; q = new T.Mesh(new T.PlaneGeometry(2, 2), out); q.frustumCulled = false; sc.add(q); }
  const tgt = (w, h) => new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: T.HalfFloatType, depthBuffer: false });
  function size(w, h, f) {
    if (w === W && h === H && f === fancy && rt) return; W = w; H = h; fancy = f; for (const x of [rt, a, b, c, d]) if (x) { if (x.depthTexture) x.depthTexture.dispose(); x.dispose(); }
    rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: gl.capabilities.isWebGL2 ? samples : 0 }); if (f) { rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); }
    a = tgt(w / 4, h / 4); b = tgt(w / 4, h / 4); c = tgt(w / 8, h / 8); d = tgt(w / 8, h / 8);
  }
  function pass(m, to) { q.material = m; gl.setRenderTarget(to); gl.render(sc, cam); }
  // views: [{x,y,w,h (0..1, from the bottom left), cam, focus:[dist,start,end], before()}]
  function render(scene, views, time, shadows) {
    gl.autoClear = false; rt.scissorTest = true;
    views.forEach((v, i) => { rt.viewport.set(v.x * W, v.y * H, v.w * W, v.h * H); rt.scissor.copy(rt.viewport); gl.setRenderTarget(rt); gl.clear(); v.before(); if (Post.cull) Post.cull(v.cam); gl.shadowMap.needsUpdate = i === 0 && shadows; gl.render(scene, v.cam); });
    if (fancy) {
      down.uniforms.t.value = rt.texture; down.uniforms.px.value.set(1 / W, 1 / H); pass(down, a); const u = blur.uniforms;
      u.cut.value = 1; u.t.value = a.texture; u.dir.value.set(8 / W, 0); pass(blur, c); u.cut.value = 0; u.t.value = c.texture; u.dir.value.set(0, 8 / H); pass(blur, d); u.t.value = d.texture; u.dir.value.set(20 / W, 0); pass(blur, c); u.t.value = c.texture; u.dir.value.set(0, 20 / H); pass(blur, d);
      const fu = farD.uniforms, v0 = views[0]; fu.t.value = rt.texture; fu.depth.value = rt.depthTexture; fu.px.value.set(1 / W, 1 / H); fu.nf.value.set(v0.cam.near, v0.cam.far); fu.fz.value.set(v0.focus[0] + v0.focus[1], v0.focus[0] + (v0.focus[1] + v0.focus[2]) * .5, 0, 0); pass(farD, a);
      u.t.value = a.texture; u.dir.value.set(2.6 / W, 0); pass(blur, b); u.t.value = b.texture; u.dir.value.set(0, 2.6 / H); pass(blur, a);
    }
    const o = out.uniforms; o.t.value = rt.texture; o.soft.value = a.texture; o.glow.value = d.texture; o.depth.value = rt.depthTexture || null; o.fancy.value = fancy ? 1 : 0; o.time.value = time % 1; gl.setRenderTarget(null); q.material = out; gl.setScissorTest(true);
    const pr = gl.getPixelRatio(); for (const v of views) { const x = v.x * W / pr, y = v.y * H / pr, w = v.w * W / pr, h = v.h * H / pr; gl.setViewport(x, y, w, h); gl.setScissor(x, y, w, h); o.rect.value.set(v.x, v.y, v.w, v.h); o.focus.value.fromArray(v.focus); o.nf.value.set(v.cam.near, v.cam.far); o.sat.value = v.sat || 1.12; gl.render(sc, cam); }
    gl.setScissorTest(false);
  }
  return { init, size, render, set samples(n) { samples = n; W = 0; } };
})();
