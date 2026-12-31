/* FLOW: the last thing in the hour. An envelope; the back of a print; your thumb turns it over; black; a time; a question. Then it stops.
   The front of the print is not a drawing: it is the lens where the camera stood, that night, on him, in the light of one flash (minute.print). The page is cut to the edges of the paper.
     page   null, or { kind: 'print', side: 'back' | 'turning' | 'front' } | { kind: 'card', time, question }   Emits: flow.page(page | null) */
export function makeEnding(game, F) {
  const { bus, player, people, cam, input, render, layers, data } = game; let page = null, t = 0, dark = 0, D = null; const L = data.line;
  const show = p => { page = p; t = 0; bus.emit('flow.page', p); };
  const E = {
    get page() { return page; }, get dark() { return dark; },
    begin(d) { if (page) return; D = d; game.mode.push('scene'); player.hold('print'); game.talk.radio.drop(); game.talk.hushed = true; show({ kind: 'print', side: 'back' }); },
    /* the thumb. Also what a tap on the paper does */
    press() {
      if (!page) return; if (page.kind === 'print' && page.side === 'back' && t > 0.7) { show({ kind: 'print', side: 'turning' }); bus.emit('flow.turn'); input.rumble(0.2, 0.5, 60); }
      else if (page.kind === 'print' && page.side === 'front' && t > D.look) { dark = 1; put(); show({ kind: 'card', time: true, question: false }); }
      else if (page.kind === 'card' && page.question && t > 2.6) { dark = 1; done(); }
    },
    fixed(dt) {
      if (!page) return; t += dt; if (input.take('ok') || input.take('press')) E.press(); if (!page) return;
      if (page.kind === 'print' && page.side === 'turning' && t > 0.42) { take(); show({ kind: 'print', side: 'front' }); }
      else if (page.kind === 'card' && page.time && !page.question && t > 2.2) show({ kind: 'card', time: true, question: true });
    },
    reset() { put(); page = null; dark = 0; bus.emit('flow.page', null); }
  };
  let model = null;
  /* the plate: one flash from the doorway, long lens, him and nobody else */
  function take() {
    if (game.minute.print) { game.minute.print(true); model = 'minute'; render.look.drain = 1; return; }
    const P = D.print; layers.set('minute'); render.look.drain = 1; if (player.figure) player.figure.root.visible = false; model = people.make('dez', 'minute', [P.him[0], P.him[1], P.him[2], P.him[3] * Math.PI / 180], 'print'); model.pose(people.hasPose('run_laughing') ? 'run_laughing' : 'run'); model.live(3);
    render.addLamp({ id: 'w:print', layer: 'minute', at: P.flash, aim: [P.him[0], 1, P.him[2]], angle: 16, color: '#ffffff', power: P.power, range: 40 }); cam.shot(P.shot, 0);
  }
  function put() { if (!model) return; if (model === 'minute') { model = null; game.minute.print(false); return; } people.remove('print'); model = null; render.clearLamps('minute'); if (player.figure) player.figure.root.visible = true; layers.set('tonight'); }
  /* the hour is over. Kept first, so that it is still over tomorrow */
  function done() { game.store.set('hour_done', true); F.save(L('at_done')); page = null; bus.emit('flow.page', null); F.front(true); }
  return E;
}
