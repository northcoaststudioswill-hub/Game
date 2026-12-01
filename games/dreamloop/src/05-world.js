
  /* ================================================================ WORLD
     The place registry and the container one visit lives in.

       dl.world.define({ id, name, short, color, motifs, anomalies, look(m) -> { sky, fog, filters }, bed(m), music(m, r), build(w, m, r) })

     build() fills w: w.add(object3d), w.each((dt, t) => ...), w.touch({ at, r, verb, motifs, key, use, gaze, bump, reach }),
     w.anchor(name, x, y, z, yaw, tags), w.zone({ x0, x1, z0, z1, y0, y1 }, enter, leave), w.box(...) colliders, and
     w.ground / w.blocked for how the walker stands in it (a height function, a distance field, or boxes). */
  DL.module('world', (dl) => {
    const PLACES = {}, ORDER = [];
    function define(p) { PLACES[p.id] = Object.assign({ motifs: {}, anomalies: [] }, p); ORDER.push(p.id); }
    const V = new T.Vector3();
    function makeWorld(m, r) {
      const root = new T.Group(); dl.core.scene.add(root);
      const w = { root, m, r, touches: [], anchors: {}, anchorList: [], updaters: [], zones: [], disposers: [], boxes: [], ground: null, blocked: null, data: {}, lights: [], disposed: false,
        add(o) { root.add(o); return o; },
        each(f) { w.updaters.push(f); return f; },
        onDispose(f) { w.disposers.push(f); },
        touch(spec) { const t = Object.assign({ r: 0.6, verb: 'touch', motifs: [], reach: 3.5, gaze: 0, gazeT: 0, bump: false, live: true, used: 0 }, spec); t.key = t.key || (t.motifs[0] || 'thing') + ':' + w.touches.length; w.touches.push(t); return t; },
        untouch(t) { t.live = false; const i = w.touches.indexOf(t); if (i >= 0) w.touches.splice(i, 1); },
        anchor(name, x, y, z, yaw, tags) { const a = { name, x, y, z, yaw: yaw || 0, tags: tags || [] }; w.anchors[name] = a; w.anchorList.push(a); return a; },
        zone(area, enter, leave) { const z = Object.assign({ y0: -1e9, y1: 1e9, in: false }, area, { enter, leave }); w.zones.push(z); return z; },
        box(x0, y0, z0, x1, y1, z1) { const b = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) }; w.boxes.push(b); return b; },
        light(color, k, dist, x, y, z, shadow) { const l = new T.PointLight(color, k, dist, 1.4); l.position.set(x, y, z); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.002; } root.add(l); w.lights.push(l); return l; },
        posOf(t) { return typeof t.at === 'function' ? t.at(V) : t.at.isVector3 ? t.at : t.at.getWorldPosition ? t.at.getWorldPosition(V) : V.set(t.at[0], t.at[1], t.at[2]); },
        update(dt, t) {
          for (const f of w.updaters.slice()) { try { f(dt, t); } catch (err) { console.error(err); } }
          const P = dl.core.body.pos;
          for (const z of w.zones.slice()) {
            const inside = P.x > z.x0 && P.x < z.x1 && P.z > z.z0 && P.z < z.z1 && P.y >= z.y0 && P.y <= z.y1;
            if (inside && !z.in) { z.in = true; if (z.enter) z.enter(z); } else if (!inside && z.in) { z.in = false; if (z.leave) z.leave(z); }
          }
        },
        dispose() {
          if (w.disposed) return; w.disposed = true;
          for (const f of w.disposers) { try { f(); } catch (err) { console.error(err); } }
          root.traverse((o) => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material && o.material.userData && o.material.userData.own) o.material.dispose(); });
          root.removeFromParent();
          w.touches.length = 0; w.zones.length = 0; w.updaters.length = 0;
        }
      };
      return w;
    }
    // Mount a world on the walker: its ground, its walls, its boxes.
    function mount(w) {
      const C = dl.core;
      C.WORLD.ground = w.ground; C.WORLD.blocked = w.blocked; C.WORLD.room = w.room || 400;
      C.boxes.length = 0; for (const b of w.boxes) C.boxes.push(b);
    }
    return { define, PLACES, ORDER, get: (id) => PLACES[id], list: () => ORDER.slice(), makeWorld, mount };
  });
