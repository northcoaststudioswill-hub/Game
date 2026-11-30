/* SEATS: sit on things. Benches, chairs and stools to sit on (interact: Sit), and any edge with a drop in front of it:
   walk to the lip until she wobbles and interact sits her on it with her legs over the side, swinging. Move, jump or
   interact again to get up. Any character can sit; an AI brain presses 'interact' like a player.

   Things: { type: 'seat', kind: 'bench' | 'chair' | 'stool', at: [x, y, z], yaw, width } */
GB.module('seats', { needs: ['level', 'motion', 'character', 'interact', 'rig', 'sound', 'render'] }, (gb) => {
  const L = gb.level, M = gb.motion, { SIDES } = gb.rig;
  const SEATS = [];
  const WOOD = L.colors.WARM, METAL = 0x5d646c;
  // x, y, z = the middle of the seat's footprint on the ground; the seat faces yaw (0 = +z).
  function seatPiece(kind, x, y, z, yaw, width) {
    const h = kind === 'stool' ? 0.62 : 0.46, w = width || (kind === 'bench' ? 1.8 : 0.5), d = kind === 'bench' ? 0.45 : 0.45;
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = yaw || 0;
    const part = (gw, gh, gd, px, py, pz, col) => { const m = new T.Mesh(new T.BoxGeometry(gw, gh, gd), L.mat(col)); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    part(w, 0.06, d, 0, h - 0.03, 0, WOOD);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(0.05, h - 0.06, 0.05, sx * (w / 2 - 0.05), (h - 0.06) / 2, sz * (d / 2 - 0.05), METAL);
    if (kind !== 'stool') { part(w, 0.45, 0.05, 0, h + 0.25, -d / 2 + 0.02, WOOD); part(0.05, 0.45, 0.05, -(w / 2 - 0.05), h + 0.2, -d / 2 + 0.02, METAL); part(0.05, 0.45, 0.05, w / 2 - 0.05, h + 0.2, -d / 2 + 0.02, METAL); }
    gb.render.scene.add(g);
    // A solid seat to stand on (its footprint, turned to the nearest axis).
    const along = Math.abs(Math.sin(yaw || 0)) > 0.7, sw = along ? d : w, sd = along ? w : d;
    const solid = { x0: x - sw / 2, x1: x + sw / 2, z0: z - sd / 2, z1: z + sd / 2, y0: y, y1: y + h, ramp: null, surface: 'wood', seat: true };
    L.solids.push(solid);
    const S = { kind, x, y, z, yaw: yaw || 0, h, w, d, g, solid, takers: new Set() };
    SEATS.push(S);
    return S;
  }
  // Where on the seat a character sits: the free spot nearest to it along the seat.
  function spotFor(S, c) {
    const P = c.state, ax = Math.cos(S.yaw), az = -Math.sin(S.yaw);   // along the seat
    const along = clamp((P.pos.x - S.x) * ax + (P.pos.z - S.z) * az, -S.w / 2 + 0.3, S.w / 2 - 0.3);
    return { x: S.x + ax * along + Math.sin(S.yaw) * 0.12, z: S.z + az * along + Math.cos(S.yaw) * 0.12, top: S.y + S.h, yaw: S.yaw };
  }
  const nearSeat = (c) => {
    const P = c.state; let best = null, bd = 1.3;
    for (const S of SEATS) {
      const sp = spotFor(S, c), d = Math.hypot(sp.x - P.pos.x, sp.z - P.pos.z);
      if (d < bd && Math.abs(P.pos.y - S.y) < 0.6) { bd = d; best = S; }
    }
    return best;
  };

  // Sitting is an attachment: it holds her in place and poses her until she gets up.
  const SIT = {
    name: 'sit',
    update(c, dt) {
      const P = c.state, o = c.sit;
      o.t += dt;
      P.pos.set(o.x, o.ground, o.z); P.visY = o.ground; P.yaw = o.yaw; P.vel.set(0, 0, 0); P.grounded = true; P.airJumps = 1;
      const I = c.intent, moved = Math.hypot(I.world ? I.wx || 0 : I.mx, I.world ? I.wz || 0 : I.my) > 0.5;
      if (o.t > 0.5 && (moved || I.jump || I.pressed('interact'))) standUp(c);
      return true;
    },
    pose(c, dt, t) {
      const o = c.sit, N = c.nodes, P = c.state;
      for (const j of c.jointList) j.rotation.set(0, 0, 0);
      const k = clamp(o.t / 0.45, 0, 1), e = k * k * (3 - 2 * k);   // easing down onto it
      c.rig.position.set(P.pos.x, P.visY, P.pos.z); c.rig.rotation.set(0, P.yaw, 0);
      const hipDrop = 0.08 * c.scale + 0.03;
      N.pelvis.position.y = lerp(1.0, (o.top - o.ground + hipDrop) / c.scale, e);
      N.pelvis.position.z = lerp(0, -0.06, e);
      const swing = o.ledge ? 0.25 * Math.sin(t * 1.7) : 0;
      N.pelvis.rotation.x = -0.12 * e;
      for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = (o.ledge ? 0.05 : 0.08) * e;
      N.neck.rotation.set(0.05, 0.35 * Math.sin(t * 0.37) * e, 0);
      N.head.rotation.set(o.ledge ? 0.25 : 0.05, 0.25 * Math.sin(t * 0.37 + 0.6) * e, 0);
      for (const [S, s] of SIDES) {
        N['hip' + S].rotation.set(-1.5 * e, 0, s * 0.06 * e);
        const knee = o.ledge ? 1.35 + (s > 0 ? swing : -swing) : 1.55;
        N['knee' + S].rotation.x = knee * e;
        N['ankle' + S].rotation.x = (o.ledge ? 0.35 : -0.05) * e;
        if (o.ledge) { N['shoulder' + S].rotation.set(0.35 * e, 0, s * 0.3 * e); N['elbow' + S].rotation.x = -0.1 * e; N['wrist' + S].rotation.x = -1.2 * e; }
        else { N['shoulder' + S].rotation.set(-0.45 * e, 0, s * 0.12 * e); N['elbow' + S].rotation.x = -1.0 * e; N['wrist' + S].rotation.x = 0.2 * e; }
        M.curlFingers(c, S, s, 0.25);
      }
      return true;
    }
  };
  function sitOn(c, spot) {
    const P = c.state;
    c.sit = Object.assign({ t: 0, ground: P.pos.y }, spot);
    M.hold(c, SIT);
    gb.sound.sfx('thunk', 0.25, P.pos);
  }
  function standUp(c) {
    const P = c.state, o = c.sit;
    M.release(c);
    if (o.seat) { o.seat.takers.delete(c); P.pos.set(o.x + Math.sin(o.yaw) * 0.45, o.ground, o.z + Math.cos(o.yaw) * 0.45); }
    else P.pos.set(o.x - Math.sin(o.yaw) * 0.35, o.ground, o.z - Math.cos(o.yaw) * 0.35);   // back from the lip
    P.visY = P.pos.y; c.sit = null;
  }
  gb.interact.add({ name: 'sit', radius: 99, facing: false, priority: 1,
    pos: (c) => { const S = !c.attached && !c.state.carry && c.state.grounded && nearSeat(c); return S ? c.state.pos : null; },
    prompt: (c) => { const S = nearSeat(c); return 'Sit on the ' + (S ? S.kind : 'seat'); },
    use: (c) => { const S = nearSeat(c); if (!S) return; const sp = spotFor(S, c); S.takers.add(c); sitOn(c, Object.assign(sp, { seat: S, ground: S.y })); } });
  // Any edge with a drop in front: she wobbles at the lip (teeter), so offer to sit there.
  gb.interact.add({ name: 'sit on the edge', radius: 99, facing: false,
    pos: (c) => c.state.teeter && !c.attached && !c.state.carry ? c.state.pos : null,
    prompt: 'Sit on the edge',
    use: (c) => { const P = c.state, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); sitOn(c, { x: P.pos.x + fx * 0.12, z: P.pos.z + fz * 0.12, top: P.pos.y, ground: P.pos.y, yaw: P.yaw, ledge: true }); } });
  gb.thing('seat', { label: 'Seat', fields: { kind: ['bench', 'chair', 'stool'] }, place: (s) => { const [x, y, z] = s.at || [0, 0, 0]; return seatPiece(s.kind || 'bench', x, y, z, s.yaw, s.width); },
    remove: (S) => { SEATS.splice(SEATS.indexOf(S), 1); L.solids.splice(L.solids.indexOf(S.solid), 1); gb.render.dispose(S.g); for (const c of S.takers) if (c.sit) standUp(c); } });
  return { SEATS, sitOn, standUp, seat: seatPiece,
    kit: { seat: (kind, x, y, z, yaw, width) => seatPiece(kind, x, y, z, yaw, width), sit: (c) => { const S = nearSeat(c || gb.character.ALL[0]); if (S) sitOn(c || gb.character.ALL[0], Object.assign(spotFor(S, c || gb.character.ALL[0]), { seat: S, ground: S.y })); } } };
});
