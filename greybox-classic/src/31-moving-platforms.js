  /* ---------------------------------------------------------------- MOVING PLATFORMS */
  let worldT = 0;
  function onTop(b, s, top) {
    return b.pos.x > s.x0 - 0.05 && b.pos.x < s.x1 + 0.05 && b.pos.z > s.z0 - 0.05 && b.pos.z < s.z1 + 0.05 && Math.abs(b.pos.y - top) < 0.08;
  }
  function updateMovers(dt) {
    worldT += dt;
    for (const mv of MOVERS) {
      const [x, y, z] = mv.path(worldT), s = mv.solid;
      const dx = x - mv.at[0], dy = y - mv.at[1], dz = z - mv.at[2], top = s.y1;
      // Carry whatever is standing on it.
      const riders = [];
      if (!riding && P.form === 'human' && (P.grounded || P.mantle) && onTop(P, s, top)) riders.push(P);
      if (M.state === 'land' && M.grounded && onTop(M, s, top)) riders.push(M);
      if (!DOG.aboard && DOG.grounded && onTop(DOG, s, top)) riders.push(DOG);
      if (ball.state === 'rest' && onTop(ball, s, top)) riders.push(ball);
      for (const cr of CRITTERS) if (!cr.off && cr.state === 'land' && cr.grounded && onTop(cr, s, top)) riders.push(cr);
      for (const pr of PROPS) if (!pr.carried && pr.grounded && onTop(pr, s, top)) riders.push(pr);
      s.x0 += dx; s.x1 += dx; s.y0 += dy; s.y1 += dy; s.z0 += dz; s.z1 += dz;
      mv.mesh.position.set(x, y + mv.h / 2, z);
      mv.at = [x, y, z];
      for (const b of riders) { b.pos.x += dx; b.pos.y += dy; b.pos.z += dz; if (b.visY !== undefined) b.visY += dy; }
    }
  }

