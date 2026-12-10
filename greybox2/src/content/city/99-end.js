  return { CITY, CARS, LANES, LIGHTS,
    kit: {
      district: () => districtNow,
      cars: () => CARS.filter((c) => !c.off).map((c) => ({ kind: c.kind, pos: c.g.position.clone(), speed: c.v })),
      trafficLights: () => ({ t: LIGHTS.t, northSouth: nsGreen() ? 'green' : nsAmber() ? 'amber' : 'red', crossStreet: ewGreen() ? 'green' : ewAmber() ? 'amber' : 'red' })
    } };
});
