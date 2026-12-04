// ---- v4.12 the toy shop: spend the coins your account banked on hats, outfits and colours ----
// Leftover coins go into an account's bank at the end of every game (profiles.js). Here they buy cosmetics,
// which that account can then pick on the character screen. Bought items stay with the account in profile.owned.
const SHOP = [
  { kind: 'fit', id: 'bowtie', price: 30 },
  { kind: 'hat', id: 'cowboy', price: 40 },
  { kind: 'tint', id: 7, price: 40 },
  { kind: 'tint', id: 10, price: 45 },
  { kind: 'fit', id: 'backpack', price: 50 },
  { kind: 'tint', id: 8, price: 50 },
  { kind: 'hat', id: 'grad', price: 50 },
  { kind: 'hat', id: 'pirate', price: 55 },
  { kind: 'hat', id: 'propeller', price: 60 },
  { kind: 'fit', id: 'medal', price: 60 },
  { kind: 'hat', id: 'bunny', price: 65 },
  { kind: 'hat', id: 'viking', price: 70 },
  { kind: 'hat', id: 'antenna', price: 75 },
  { kind: 'fit', id: 'cape', price: 80 },
  { kind: 'hat', id: 'wizard', price: 80 },
  { kind: 'tint', id: 9, price: 90 },
  { kind: 'hat', id: 'unicorn', price: 110 },
  { kind: 'hat', id: 'halo', price: 120 },
  { kind: 'tint', id: 11, price: 120 },
  { kind: 'fit', id: 'wings', price: 140 },
  // v4.16 the big ones, to save up for
  { kind: 'hat', id: 'rainbow', price: 180 },
  { kind: 'fit', id: 'jetpack', price: 200 },
  { kind: 'tint', id: 12, price: 250 },
];
const shopKey = it => it.kind + ':' + it.id;
const shopName = it => it.kind === 'hat' ? HATNAME[it.id] : it.kind === 'fit' ? FITNAME[it.id] : TINTNAME[it.id] + ' paint';
const shopLook = it => it.kind === 'hat' ? { hat: it.id } : it.kind === 'fit' ? { fit: it.id } : { tint: it.id };
// can this account wear it? free items always; shop items once bought (tests: everything)
function owns(acct, kind, id) {
  if (kind === 'hat' && HATS.indexOf(id) < FREE_HATS) return true;
  if (kind === 'fit' && FITS.indexOf(id) < FREE_FITS) return true;
  if (kind === 'tint' && id < FREE_TINTS) return true;
  if (TEST) return true;
  if (acct == null) return false;
  return (profLoad()[acct].owned || []).includes(kind + ':' + id);
}
// step through a list, skipping what this account doesn't own
function stepOwned(cur, n, dir, ok) { let k = cur; for (let i = 0; i < n; i++) { k = (k + dir + n) % n; if (ok(k)) return k; } return cur; }

function shopScreen() {
  profLoad();
  return new Promise(res => {
    let who = 0, sel = 0, t = 0, flash = 0, msg = '', top = 0;   // top: the first row on screen (v4.16: more items than fit, so it scrolls)
    const COLS = 4, ROWS = Math.ceil(SHOP.length / COLS), VIS = 3;
    const previewId = () => favOf(PROFILES[who].chars) || CAST[Math.floor(t / 2.6) % CAST.length].id;
    scene = {
      update(dt) {
        t += dt; flash = Math.max(0, flash - dt);
        for (const d of DEVICES) {
          const i = IN[d]; if (t < 0.3) break;
          const c = sel % COLS, r = Math.floor(sel / COLS);
          if (i.l) { sel = r * COLS + (c + COLS - 1) % COLS; sfx('sel'); }
          if (i.r) { sel = r * COLS + (c + 1) % COLS; sfx('sel'); }
          if (i.u) { sel = ((r + ROWS - 1) % ROWS) * COLS + c; sfx('sel'); }
          if (i.dn) { sel = ((r + 1) % ROWS) * COLS + c; sfx('sel'); }
          sel = Math.min(sel, SHOP.length - 1);
          { const r2 = Math.floor(sel / COLS); if (r2 < top) top = r2; if (r2 > top + VIS - 1) top = r2 - VIS + 1; }
          if (i.yp) { who = (who + 1) % 4; sfx('sel'); msg = ''; }
          if (i.ap) {
            const it = SHOP[sel], q = PROFILES[who]; q.owned = q.owned || [];
            if (q.owned.includes(shopKey(it))) { sfx('no'); msg = `${q.name} already has that.`; }
            else if (q.bank < it.price) { sfx('no'); msg = `Not enough coins. ${it.price - q.bank} more to go.`; }
            else { q.bank -= it.price; q.owned.push(shopKey(it)); profSave(); sfx('coin'); sfx('win'); flash = 1.2; msg = `${q.name} bought the ${shopName(it)}! Pick it on the character screen.`; }
          }
          if (i.bp || i.sp) { sfx('no'); res(); return; }
        }
        const it = SHOP[sel];
        useStage([{ id: previewId(), look: shopLook(it), sx: 1080, sy: 560, scale: 0.9, ped: 0.3, mood: flash > 0 ? 'big' : 'happy', cheer: flash > 0, yaw: Math.sin(T * 0.8) * 0.6 }], { bg: '#1e130b', rays: flash > 0 });
      },
      draw() {
        const q = PROFILES[who];
        ctx.fillStyle = 'rgba(20,12,6,0.55)'; ctx.fillRect(VX0, VY0, 880, VH);
        txt('THE TOY SHOP', 440, 44, 40, '#ffd24a', 'center', 8);
        txt('spend your banked coins · stick to browse · A buy · Y switch player · B back', 440, 78, 14, '#e9dcc2', 'center', 3);
        panel(30, 98, 820, 56, '#fff4e0', COLORS[who], 12, 4);
        txtFit(q.name, 190, 126, 24, INK, 300); txt(`Level ${profLevel(q)}`, 380, 126, 16, '#5a4636');
        txt(`🪙 ${q.bank} in the bank`, 640, 126, 24, '#8a5a00');
        const cw = 196, ch = 118, x0 = 440 - (COLS * cw) / 2;
        if (top > 0) txt(`▲ ${top * COLS} more`, 440, 163, 14, '#ffe680', 'center', 3);
        if (top + VIS < ROWS) txt(`▼ ${SHOP.length - (top + VIS) * COLS} more`, 440, 170 + VIS * (ch + 8) + 6, 14, '#ffe680', 'center', 3);
        SHOP.forEach((it, k) => {
          const c = k % COLS, r = Math.floor(k / COLS), x = x0 + c * cw + 6, y = 170 + (r - top) * (ch + 8), s = k === sel;
          if (r < top || r >= top + VIS) return;
          const got = (q.owned || []).includes(shopKey(it)), can = q.bank >= it.price;
          panel(x, y, cw - 12, ch, s ? '#fff4e0' : 'rgba(255,244,224,0.7)', s ? COLORS[who] : INK, 12, s ? 5 : 2);
          drawPortrait(previewId(), x + 46, y + 56, 100, shopLook(it));
          txtFit(shopName(it), x + 128, y + 30, 15, INK, 100);
          txt(it.kind === 'hat' ? 'hat' : it.kind === 'fit' ? 'outfit' : 'colour', x + 128, y + 52, 12, '#8a7660');
          if (got) txt('OWNED', x + 128, y + 86, 18, '#2f9a5a', 'center', 0);
          else txt(`🪙 ${it.price}`, x + 128, y + 86, 20, can ? '#8a5a00' : '#b0a090', 'center', 0);
        });
        if (msg) txtFit(msg, 440, 680, 18, flash > 0 ? '#7dff8a' : '#ffe680', 820, 'center', 4);
        else txt('Coins left over at the end of a game go into your bank.', 440, 680, 15, '#e9dcc2', 'center', 3);
        txt(shopName(SHOP[sel]), 1080, 120, 30, '#fff', 'center', 6);
      },
    };
  });
}
