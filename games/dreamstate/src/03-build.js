
  /* ================================================================ BUILD
     The world builder every place is written with. A place's build(w, m) only uses this API, so the same place can
     be built full size with colliders, or as a miniature inside another place (w.mini: no colliders, no beings).

       w.box(x, y, z, w, h, d, mat, o)       a textured block; x, z = centre, y = underside. o: { solid, dyn, ry, uv, surface }
       w.prism, w.cyl, w.cone, w.blob, w.plane, w.floor, w.wall(ax, az, bx, bz, y, h, t, mat, holes), w.stairs, w.sign, w.card
       w.mat(kind, paint, o)  w.col(color, o)   materials from painted textures or flat colour
       w.touch(target, spec)  something to touch, look at or walk into: { verb, motifs, bump, gaze, use(hit) }
       w.zone(area, enter, leave)  w.each((dt, t) => ...)  w.anchor(name, x, y, z, yaw, tags)  w.light(...)
     Static pieces are merged into one mesh per material when the place is finished (few draw calls on a phone).
     Colliders are the engine's level solids (gb.level.box / ramp) with their grey meshes hidden. */
  DS.module('build', (ds) => {
    const L = gb.level, scene = gb.render.scene;
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V1 = new T.Vector3(), SC = new T.Vector3(1, 1, 1);
    let LIGHTS = 0;
    // The engine's grey floor and room walls stay as colliders but are never drawn: every place paints its own ground.
    for (const m of L.levelMeshes) m.visible = false;
    gb.on('floor', (m) => { m.visible = false; });

    function scaleBoxUV(geo, w, h, d, tile, mode) {
      if (mode === 'stretch') return geo;
      const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile); }
      return geo;
    }

    function makeWorld(opts) {
      opts = opts || {};
      const root = new T.Group();
      root.name = 'dream:' + (opts.name || 'place');
      if (opts.position) root.position.copy(opts.position);
      if (opts.scale) root.scale.setScalar(opts.scale);
      (opts.parent || scene).add(root);
      const STATIC = new Map();   // material -> [{ geo, matrix }]
      const w = {
        root, mini: !!opts.mini, collide: opts.collide !== false && !opts.mini, rng: opts.rng || rngOf('world'), m: opts.m || {},
        pieces: [], touches: [], zones: [], updaters: [], anchors: {}, anchorList: [], lights: [], dyns: [], nav: [], data: {}, disposed: false,
        look: ds.look
      };
      // ---- materials
      w.mat = (kind, paint, o) => ds.look.mat(ds.look.tex(kind, paint, o && o.texOpts), o && o.color, Object.assign({}, o || {}, { texOpts: undefined, color: undefined }));
      w.col = (color, o) => ds.look.mat(null, color, o);
      w.glow = (color) => ds.look.mat(null, color, { glow: true });

      // ---- adding geometry
      function put(geo, mat, x, y, z, o) {
        o = o || {};
        E.set(o.rx || 0, o.ry || 0, o.rz || 0);
        Q.setFromEuler(E);
        if (o.dyn || w.mini && o.keep) {
          const mesh = new T.Mesh(geo, mat);
          mesh.position.set(x, y, z); mesh.quaternion.copy(Q);
          if (o.scale) mesh.scale.copy(o.scale);
          mesh.userData.noBatch = true; mesh.userData.dynamic = true;
          (o.parent || root).add(mesh);
          if (!o.parent) w.dyns.push(mesh);
          return mesh;
        }
        M4.compose(V1.set(x, y, z), Q, o.scale || SC);
        const list = STATIC.get(mat) || [];
        list.push({ geo, matrix: M4.clone() });
        STATIC.set(mat, list);
        return null;
      }
      function solidBox(x, y, z, sx, sy, sz, o) {
        if (!w.collide || o.solid === false) return null;
        const p = L.box(x, y, z, sx, sy, sz);
        p.mesh.visible = false; p.mesh.userData.dsCollider = true; p.mesh.userData.noBatch = true;
        p.solid.edge = !o.climb;
        if (o.surface) p.solid.surface = o.surface;
        w.pieces.push(p);
        return p;
      }
      w.collider = (x, y, z, sx, sy, sz, o) => solidBox(x, y, z, sx, sy, sz, o || {});
      w.box = (x, y, z, sx, sy, sz, mat, o) => {
        o = o || {};
        const geo = scaleBoxUV(new T.BoxGeometry(sx, sy, sz), sx, sy, sz, (mat && mat.userData.tile) || 2, o.uv);
        const mesh = put(geo, mat, x, y + sy / 2, z, o);
        if (o.ry && Math.abs(Math.sin(o.ry * 2)) > 0.01) {   // a turned block collides as its bounding box
          const c = Math.abs(Math.cos(o.ry)), s = Math.abs(Math.sin(o.ry));
          solidBox(x, y, z, sx * c + sz * s, sy, sx * s + sz * c, o);
        } else if (o.ry && Math.abs(Math.sin(o.ry)) > 0.7) solidBox(x, y, z, sz, sy, sx, o);
        else solidBox(x, y, z, sx, sy, sz, o);
        return mesh;
      };
      // A gable roof: a prism along x or z, from y up to y + h.
      w.prism = (x, y, z, sx, h, sz, mat, o) => {
        o = o || {};
        const along = o.axis || 'x', hw = (along === 'x' ? sz : sx) / 2, len = (along === 'x' ? sx : sz) / 2, tile = (mat && mat.userData.tile) || 2;
        const P = [], UV = [];
        const slope = Math.hypot(hw, h);
        const tri = (a, b, c, ua, ub, uc) => { P.push(...a, ...b, ...c); UV.push(...ua, ...ub, ...uc); };
        const pt = (u, v, l) => along === 'x' ? [l, v, u] : [u, v, l];
        // two slopes
        tri(pt(-hw, 0, -len), pt(0, h, -len), pt(0, h, len), [0, 0], [0, slope / tile], [len * 2 / tile, slope / tile]);
        tri(pt(-hw, 0, -len), pt(0, h, len), pt(-hw, 0, len), [0, 0], [len * 2 / tile, slope / tile], [len * 2 / tile, 0]);
        tri(pt(hw, 0, len), pt(0, h, len), pt(0, h, -len), [0, 0], [0, slope / tile], [len * 2 / tile, slope / tile]);
        tri(pt(hw, 0, len), pt(0, h, -len), pt(hw, 0, -len), [0, 0], [len * 2 / tile, slope / tile], [len * 2 / tile, 0]);
        // gable ends
        const em = o.endMat ? 1 : 0;
        const ends = [];
        ends.push([pt(-hw, 0, len), pt(0, h, len), pt(hw, 0, len)], [pt(hw, 0, -len), pt(0, h, -len), pt(-hw, 0, -len)]);
        const g2 = [], u2 = [];
        for (const e of ends) { for (const v of e) g2.push(...v); u2.push(0, 0, hw / tile, h / tile, hw * 2 / tile, 0); }
        let fix = (arr, uvs) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals(); return g; };
        // the winding of the slopes depends on the axis; make both sides face out
        const gs = fix(P, UV), ge = fix(g2, u2);
        orientOut(gs); orientOut(ge);
        put(gs, mat, x, y, z, o);
        put(ge, em ? o.endMat : mat, x, y, z, o);
      };
      // Flip triangles whose normal points toward the centre line (so any prism faces outward).
      function orientOut(g) {
        const p = g.attributes.position, uv = g.attributes.uv;
        const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), m = new T.Vector3();
        for (let i = 0; i < p.count; i += 3) {
          a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
          n.subVectors(b, a).cross(V1.subVectors(c, a));
          m.addVectors(a, b).add(c).divideScalar(3); m.y -= 0.0001 + Math.max(a.y, b.y, c.y) * 0.5;
          if (n.dot(m) < 0) {
            const t = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)];
            p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, t[0], t[1], t[2]);
            const tu = [uv.getX(i + 1), uv.getY(i + 1)]; uv.setXY(i + 1, uv.getX(i + 2), uv.getY(i + 2)); uv.setXY(i + 2, tu[0], tu[1]);
          }
        }
        g.computeVertexNormals();
      }
      w.cyl = (x, y, z, r, h, mat, o) => {
        o = o || {};
        const geo = new T.CylinderGeometry(o.rTop === undefined ? r : o.rTop, r, h, o.seg || 8, 1, !!o.open);
        const tile = (mat && mat.userData.tile) || 2, uv = geo.attributes.uv;
        if (!o.stretch) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * TAU * r / tile, uv.getY(i) * h / tile);
        const mesh = put(geo, mat, x, y + h / 2, z, o);
        if (o.solid) solidBox(x, y, z, r * 1.6, h, r * 1.6, o);
        return mesh;
      };
      w.cone = (x, y, z, r, h, mat, o) => w.cyl(x, y, z, r, h, mat, Object.assign({ rTop: 0 }, o || {}));
      // A faceted blob (tree crowns, rocks, clouds): an icosahedron stretched by sx, sy, sz.
      w.blob = (x, y, z, r, mat, o) => {
        o = o || {};
        let geo = new T.IcosahedronGeometry(r, o.detail || 0);
        if (o.jitter) { const p = geo.attributes.position, jr = rngOf('blob', x, y, z); for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + jr.range(-o.jitter, o.jitter)), p.getY(i) * (1 + jr.range(-o.jitter, o.jitter)), p.getZ(i) * (1 + jr.range(-o.jitter, o.jitter))); }
        geo = geo.index ? geo.toNonIndexed() : geo; geo.computeVertexNormals();
        return put(geo, mat, x, y, z, Object.assign({ scale: new T.Vector3(o.sx || 1, o.sy || 1, o.sz || 1) }, o));
      };
      // A vertical card (y = bottom edge) or, with flat: true, a horizontal one at height y.
      w.plane = (x, y, z, sx, sy, mat, o) => {
        o = o || {};
        const geo = new T.PlaneGeometry(sx, sy);
        if (o.tileUV) { const tile = (mat && mat.userData.tile) || 2, uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx / tile, uv.getY(i) * sy / tile); }
        if (o.flat) return put(geo, mat, x, y, z, Object.assign({ rx: -Math.PI / 2 }, o));
        return put(geo, mat, x, y + sy / 2, z, o);
      };
      // Ground or a ceiling between x0..x1, z0..z1 at height y, textured in world metres. solid adds a slab under it.
      w.floor = (x0, z0, x1, z1, y, mat, o) => {
        o = o || {};
        const sx = x1 - x0, sz = z1 - z0, geo = new T.PlaneGeometry(sx, sz), tile = (mat && mat.userData.tile) || 2, uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * sx + x0) / tile, (uv.getY(i) * sz - z1) / tile);
        const mesh = put(geo, mat, (x0 + x1) / 2, y, (z0 + z1) / 2, Object.assign({ rx: o.ceiling ? Math.PI / 2 : -Math.PI / 2 }, o));
        if (o.solid && y > 0.02) solidBox((x0 + x1) / 2, y - (o.thick || Math.min(y, 0.3)), (z0 + z1) / 2, sx, o.thick || Math.min(y, 0.3), sz, o);
        return mesh;
      };
      // An axis-aligned wall from (ax, az) to (bx, bz), with holes: [{ at, w, y0, y1 }] along it (doorways, windows).
      w.wall = (ax, az, bx, bz, y, h, t, mat, holes, o) => {
        o = o || {};
        const alongX = Math.abs(bx - ax) >= Math.abs(bz - az);
        const len = alongX ? Math.abs(bx - ax) : Math.abs(bz - az);
        const s0 = alongX ? Math.min(ax, bx) : Math.min(az, bz), c = alongX ? az : ax;
        const seg = (u0, u1, y0, y1) => {
          if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return;
          const mid = s0 + (u0 + u1) / 2;
          if (alongX) w.box(mid, y + y0, c, u1 - u0, y1 - y0, t, mat, o); else w.box(c, y + y0, mid, t, y1 - y0, u1 - u0, mat, o);
        };
        const hs = (holes || []).slice().sort((p, q) => p.at - q.at);
        let u = 0;
        for (const H of hs) {
          const a = clamp(H.at - H.w / 2, 0, len), b = clamp(H.at + H.w / 2, 0, len);
          seg(u, a, 0, h);
          seg(a, b, 0, H.y0 || 0);
          seg(a, b, H.y1 === undefined ? 2.1 : H.y1, h);
          u = b;
        }
        seg(u, len, 0, h);
      };
      // Steps rising toward dir ('+x', '-x', '+z', '-z'); the collider is a smooth ramp.
      w.stairs = (x, y, z, sw, h, run, dir, mat, o) => {
        o = o || {};
        const n = Math.max(2, Math.round(h / 0.2)), sh = h / n, sr = run / n;
        const ax = dir[1] === 'x', sg = dir[0] === '+' ? 1 : -1;
        for (let i = 0; i < n; i++) {
          const off = -run / 2 + sr * (i + 0.5);
          const px = ax ? x + off * sg : x, pz = ax ? z : z + off * sg;
          w.box(px, y, pz, ax ? sr : sw, sh * (i + 1), ax ? sw : sr, mat, Object.assign({}, o, { solid: false }));
        }
        if (w.collide && o.solid !== false) {
          const p = L.ramp(x, y, z, sw, h, run, dir);
          p.mesh.visible = false; p.mesh.userData.noBatch = true; w.pieces.push(p);
        }
      };
      // A sign: text on a card, glowing if asked. Returns the mesh when dyn.
      w.sign = (x, y, z, sx, sy, text, o) => {
        o = o || {};
        const t = ds.look.textTex(text, Object.assign({ w: Math.round(64 * sx / sy) * 4 > 512 ? 512 : Math.round(64 * sx / sy) * 4, h: 64 }, o));
        const m = ds.look.mat(t, 0xffffff, { glow: o.glow !== false, double: !!o.double });
        return w.plane(x, y, z, sx, sy, m, o);
      };
      // A card that turns to face the camera about y (distant trees, figures far away). Always its own mesh.
      w.card = (x, y, z, sx, sy, mat, o) => {
        const mesh = w.plane(x, y, z, sx, sy, mat, Object.assign({}, o || {}, { dyn: true }));
        if (w.mini) { mesh.rotation.y = 0; return mesh; }
        w.each(() => { const c = gb.render.camera.position; mesh.rotation.y = Math.atan2(c.x - mesh.position.x, c.z - mesh.position.z); });
        return mesh;
      };
      // A blob shadow on the ground under something (PS1 games had no real shadows).
      w.shadow = (x, z, r, y, parent) => {
        const m = ds.look.mat(ds.look.tex('blob', {}, { size: 32 }), 0xffffff, { transparent: true, opacity: 0.85, noWarp: true });
        const mesh = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), m);
        mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, (y || 0) + 0.02, z); mesh.renderOrder = 1;
        (parent || root).add(mesh); if (!parent) w.dyns.push(mesh);
        return mesh;
      };
      w.light = (x, y, z, color, k, dist) => {
        if (w.mini || LIGHTS >= 6) return null;
        const l = new T.PointLight(color, k || 1, dist || 12, 1.6);
        l.position.set(x, y, z); root.add(l); w.lights.push(l); LIGHTS++;
        return l;
      };
      w.add = (obj) => { root.add(obj); w.dyns.push(obj); return obj; };
      // A hole in the engine's floor (beaches, the sea, drops): the ground under it is only what the place builds.
      w.pit = (x0, z0, x1, z1) => { if (!w.collide) return null; const q = L.pit(x0, z0, x1, z1); (w.pits || (w.pits = [])).push(q); return q; };
      // ---- what can be touched
      // target: a mesh (dyn), or { at: [x, y, z], size: [w, h, d] } for an invisible proxy box.
      // spec: { key, verb, motifs, bump (walking into it touches), gaze (seconds of looking), reach (metres), use(hit), once }
      w.touch = (target, spec) => {
        if (w.mini) return null;
        let mesh = target && target.isObject3D ? target : null;
        if (!mesh) {
          const [x, y, z] = target.at, [sx, sy, sz] = target.size || [1, 1, 1];
          mesh = new T.Mesh(new T.BoxGeometry(sx, sy, sz), PROXY);
          mesh.position.set(x, y + sy / 2, z); mesh.visible = false; root.add(mesh);
          mesh.userData.proxy = true;
        }
        const rec = Object.assign({ verb: 'touch', motifs: [], reach: 3.2, bump: false, gaze: 0, used: 0, gazeT: 0, mesh, world: w, live: true }, spec);
        rec.key = rec.key || (rec.motifs[0] || 'thing') + ':' + w.touches.length;
        mesh.userData.touch = rec;
        w.touches.push(rec);
        return rec;
      };
      w.untouch = (rec) => { rec.live = false; const i = w.touches.indexOf(rec); if (i >= 0) w.touches.splice(i, 1); };
      w.zone = (area, enter, leave, o) => { if (w.mini) return null; const z = Object.assign({ in: false, y0: -50, y1: 50 }, area, { enter, leave }, o || {}); w.zones.push(z); return z; };
      w.each = (fn) => { if (!w.mini) w.updaters.push(fn); return fn; };
      w.anchor = (name, x, y, z, yaw, tags) => { const a = { name, x, y, z, yaw: yaw || 0, tags: tags || [] }; w.anchors[name] = a; w.anchorList.push(a); return a; };
      w.walk = (points, tags) => { w.nav.push({ points, tags: tags || [] }); };

      // ---- finishing: merge the static pieces, one mesh per material
      w.finish = () => {
        for (const [mat, list] of STATIC) {
          const merged = mergeList(list, !!mat.vertexColors);
          if (!merged) continue;
          const mesh = new T.Mesh(merged, mat);
          mesh.userData.noBatch = true; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
          root.add(mesh);
          (w.statics || (w.statics = [])).push(mesh);
        }
        STATIC.clear();
        return w;
      };
      w.update = (dt, t) => {
        for (const f of w.updaters.slice()) { try { f(dt, t); } catch (err) { console.error(err); } }
        if (!w.zones.length) return;
        const P = ds.player.pos;
        for (const z of w.zones.slice()) {
          const inside = P.x > z.x0 && P.x < z.x1 && P.z > z.z0 && P.z < z.z1 && P.y >= z.y0 && P.y <= z.y1;
          if (inside && !z.in) { z.in = true; if (z.enter) z.enter(z); } else if (!inside && z.in) { z.in = false; if (z.leave) z.leave(z); }
        }
      };
      w.dispose = () => {
        if (w.disposed) return; w.disposed = true;
        for (const p of w.pieces) L.removePiece(p);
        for (const q of w.pits || []) { const i = L.PITS.indexOf(q); if (i >= 0) L.PITS.splice(i, 1); }
        if (w.pits && w.pits.length) L.rebuildFloor();
        w.pieces.length = 0;
        LIGHTS -= w.lights.length;
        root.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
        root.removeFromParent();
        w.touches.length = 0; w.zones.length = 0; w.updaters.length = 0;
      };
      return w;
    }
    const PROXY = new T.MeshBasicMaterial({ visible: false });

    function mergeList(list, colors) {
      let count = 0;
      const parts = list.map((p) => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; count += g.attributes.position.count; return { g, m: p.matrix, src: p.geo }; });
      if (!count) return null;
      const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), uv = new Float32Array(count * 2), col = colors ? new Float32Array(count * 3) : null;
      let o = 0;
      const v = new T.Vector3(), nm = new T.Matrix3();
      for (const { g, m, src } of parts) {
        if (!g.attributes.normal) g.computeVertexNormals();
        nm.getNormalMatrix(m);
        const P = g.attributes.position, N = g.attributes.normal, UVa = g.attributes.uv, C = g.attributes.color;
        for (let i = 0; i < P.count; i++) {
          v.fromBufferAttribute(P, i).applyMatrix4(m); pos[(o + i) * 3] = v.x; pos[(o + i) * 3 + 1] = v.y; pos[(o + i) * 3 + 2] = v.z;
          v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[(o + i) * 3] = v.x; nor[(o + i) * 3 + 1] = v.y; nor[(o + i) * 3 + 2] = v.z;
          if (UVa) { uv[(o + i) * 2] = UVa.getX(i); uv[(o + i) * 2 + 1] = UVa.getY(i); }
          if (col) { if (C) { col[(o + i) * 3] = C.getX(i); col[(o + i) * 3 + 1] = C.getY(i); col[(o + i) * 3 + 2] = C.getZ(i); } else { col[(o + i) * 3] = col[(o + i) * 3 + 1] = col[(o + i) * 3 + 2] = 1; } }
        }
        o += P.count;
        if (g !== src) g.dispose();
        src.dispose();
      }
      const out = new T.BufferGeometry();
      out.setAttribute('position', new T.BufferAttribute(pos, 3));
      out.setAttribute('normal', new T.BufferAttribute(nor, 3));
      out.setAttribute('uv', new T.BufferAttribute(uv, 2));
      if (col) out.setAttribute('color', new T.BufferAttribute(col, 3));
      out.computeBoundingSphere();
      return out;
    }
    return { makeWorld, mergeList };
  });
