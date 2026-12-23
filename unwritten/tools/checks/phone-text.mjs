// The place text on a phone held sideways stands to the left, clear of him; on a big screen it stands above him; and it waits for an act's card.
export default async ({ ev, page, assert }) => {
  await ev(() => { __game.enterSandbox(); }); const was = page.viewportSize(), long = 'Round the spire’s foot, rows of set pieces, close but not touching. Among them a tall frame of fired clay on three feet turns its spyhole on you, and comes with its peels held out.<br><small>When the spyhole flickers bright, strike as the peel comes round. When it glows low and red it cannot be turned: jump, or dodge.</small>';
  const see = async (w, h) => { await page.setViewportSize({ width: w, height: h }); return ev((t) => { const H = __game.hud; H.act.classList.remove('on'); H.toast('The Setter', t, 60); const b = H.toastEl.getBoundingClientRect(); return { l: b.left / innerWidth, r: b.right / innerWidth, t: b.top / innerHeight, b: b.bottom / innerHeight }; }, long); };
  const phone = await see(844, 390); assert(phone.l >= 0 && phone.r < 0.4 && phone.b < 0.72, 'on a phone: ' + JSON.stringify(phone));
  const big = await see(1280, 720); assert(big.b < 0.42 && Math.abs(big.l + big.r - 1) < 0.02, 'on a big screen: ' + JSON.stringify(big));
  const w = await ev(() => { const H = __game.hud, on = () => H.toastEl.classList.contains('on'); H.toastEl.classList.remove('on'); H.actCard('II', 'A name', ''); H.toast('After', 'it', 3); const a = on(); H.act.classList.remove('on'); return new Promise((r) => setTimeout(() => r([a, on()]), 1200)); });
  assert(!w[0] && w[1], 'waits for the card: ' + w);
  if (was) await page.setViewportSize(was);
};
