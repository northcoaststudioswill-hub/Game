  function topAt(s, x, z) {
    if (s.tilt) { const S = s.tilt; return S.py + S.th / 2 / Math.cos(S.ang) + (clamp(x, s.x0, s.x1) - S.px) * Math.tan(S.ang); }   // the seesaw
    if (!s.ramp) return s.y1;
    let t = s.ramp.axis === 'x' ? (x - s.x0) / (s.x1 - s.x0) : (z - s.z0) / (s.z1 - s.z0);
    if (s.ramp.sign < 0) t = 1 - t;
    return s.y0 + (s.y1 - s.y0) * clamp(t, 0, 1);
  }

