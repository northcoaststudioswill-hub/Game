  return { CITY, CARS, PEDS, LANES, LIGHTS, knockPed, makePed,
    kit: {
      cityPieces: () => CITY.pieces.slice(),
      district: () => districtNow,
      cars: () => CARS.filter((c) => !c.off).map((c) => ({ kind: c.kind, pos: c.g.position.clone(), speed: c.v })),
      pedestrians: () => PEDS.filter((p) => !p.off),
      // A person of the game's own: walks the loop nearest to [x, z] (or stands, with { still: true }).
      addPedestrian: (x, z, opts) => {
        let loop = 0, bd = Infinity;
        LOOPS.forEach((l, i) => l.forEach((c) => { const d = Math.hypot(c[0] - x, c[1] - z); if (d < bd) { bd = d; loop = i; } }));
        const p = makePed(loop, Object.assign({ kit: true }, opts || {}));
        if (p) { p.pos.set(x, 0.15, z); p.wp = nearestCorner(p); }
        return p;
      },
      knockPedestrian: (p, vx, vy, vz) => knockPed(p, vx || 0, vy === undefined ? 3 : vy, vz || 0),
      trafficLights: () => ({ t: LIGHTS.t, northSouth: nsGreen() ? 'green' : nsAmber() ? 'amber' : 'red', crossStreet: ewGreen() ? 'green' : ewAmber() ? 'amber' : 'red' })
    } };
});
