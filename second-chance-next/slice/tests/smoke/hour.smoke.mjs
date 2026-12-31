/* the whole stand-in, with real keys and a real pad, and a picture of each part */
export default async ({ open, ok, shot }) => {
  const p = await open('/?manual&fresh&at=stub'), S = f => p.evaluate(f);
  await S(() => SCN.goto('stub_door')); await p.keyboard.press('KeyE'); await S(() => SCN.step(0.8)); ok((await S(() => SCN.state().mode)) === 'talk', 'E talks'); await shot(p, 'talk');
  await S(() => { while (!SCN.state().talk.choosing) SCN.act('use'); SCN.step(0.5); }); await shot(p, 'talk_verbs'); await S(() => { SCN.act('press'); while (SCN.state().talk) SCN.act('use'); });
  await S(() => { SCN.goto('stub_water'); SCN.act('attend', 1); }); await shot(p, 'road_clears'); await S(() => { SCN.goto('stub_water'); SCN.act('attend', 2.4); SCN.step(1); }); ok((await S(() => SCN.state().layer)) === 'minute', 'holding attention goes in'); await shot(p, 'minute');
  await S(() => { SCN.walk([7, 0, -2]); }); await shot(p, 'minute_near'); await S(() => SCN.act('putout', 1)); ok((await S(() => SCN.state().minute.out.length)) === 1, 'a hold puts out the light'); await S(() => { SCN.act('leave'); SCN.step(1); });
  await S(() => SCN.goto('stub_roof')); await shot(p, 'roof'); await S(() => { SCN.goto('stub_alley'); SCN.step(1.6); }); await shot(p, 'alley'); await S(() => { SCN.goto('stub'); SCN.game.world.setLamp('street', 0); SCN.step(0.4); }); await shot(p, 'lamp_out');
  await p.keyboard.press('Escape'); await S(() => SCN.step(0.1)); ok((await S(() => SCN.state().paused)), 'Esc pauses'); await shot(p, 'pause');
  const m = await open('/?manual&fresh&tier=phone', { w: 844, h: 390, touch: true }); await m.touchscreen.tap(600, 200); await m.evaluate(() => SCN.step(0.3)); await shot(m, 'phone');
};
