/* UI: the lists, as plain data: pause, the four doors (See, Hear, Reach, Pace), and the two pages for a save code. Nothing is drawn here, so all of it works in a test.
   An item: { label, value(), turn(d), run(), help, level() 0..1 for a row of bars, sure: true (asks once more), gap, sq: true (three squares, for the brightness) } */
import { DEFAULTS } from '../core/settings.js';
/* what this department adds to the player's preferences. (A request to put them in core/settings.js is with the lead; adding them here twice does no harm) */
for (const [k, v] of Object.entries({ bright: 1, flash: 'full', fight: 1, plate: 'dark' })) if (!(k in DEFAULTS)) DEFAULTS[k] = v;
export const LIGHT = [0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75], SPEED = [1, 0.8, 0.6, 0.45], SENS = [0.4, 0.55, 0.7, 0.85, 1, 1.2, 1.4, 1.7, 2];
const near = (l, v) => { let b = 0; for (let i = 0; i < l.length; i++) if (Math.abs(l[i] - v) < Math.abs(l[b] - v)) b = i; return b; }, fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);
export function makePages(game, U) {
  const { settings: S, data, input } = game, L = data.line;
  /* round: goes round from the last to the first. Otherwise it stops at the end, so that louder never becomes silence */
  const pick = (label, key, list, show, o = {}) => ({ label: L(label), value: () => show(S.get(key)), turn: d => { const i = typeof list[0] === 'number' ? near(list, S.get(key)) : Math.max(0, list.indexOf(S.get(key))), n = o.round === false ? Math.max(0, Math.min(list.length - 1, i + d)) : (i + d + list.length) % list.length; S.set(key, list[n]); if (o.then) o.then(list[n]); }, ...o });
  const vol = k => ({ label: L('vol_' + k), value: () => Math.round(S.get(k) * 100) + '%', level: () => S.get(k), turn: d => S.set(k, Math.max(0, Math.min(1, Math.round((S.get(k) + d * 0.1) * 10) / 10))), help: 'vol_help' });
  const DOORS = {
    see: () => [
      pick('text', 'text', [1, 1.25, 1.5, 2], v => Math.round(v * 100) + '%', { help: 'text_help', round: false }), pick('plate', 'plate', ['dark', 'solid', 'none'], v => L('plate_' + v), { help: 'plate_help' }),
      pick('bright', 'bright', LIGHT, v => String(near(LIGHT, v) - 2).replace(/^(?=[1-9])/, '+').replace('-', '\u2212'), { help: 'bright_help', sq: true, round: false, level: () => (near(LIGHT, S.get('bright')) + 1) / LIGHT.length }),
      pick('edges', 'edges', ['off', 'on'], v => L('edges_' + (v === 'on' ? 'on' : 'off')), { help: 'edges_help' }), pick('flash', 'flash', ['full', 'soft'], v => L('flash_' + v), { help: 'flash_help' }), pick('grain', 'grain', [true, false], v => L(v ? 'on' : 'off'), { help: 'grain_help' }),
      pick('picture', 'tier', ['auto', 'phone', 'standard', 'high'], v => L('picture_' + v), { help: 'picture_help', then: t => { if (t !== 'auto') game.quality.set(t); } })],
    hear: () => [vol('master'), vol('music'), vol('voice'), vol('fx'), pick('captions', 'captions', [true, false], v => L(v ? 'on' : 'off'), { help: 'captions_help' })],
    reach: () => [
      pick('holds', 'holds', ['hold', 'tap'], v => L('holds_' + v), { help: 'holds_help' }), { label: L('buttons'), run: () => game.player.controls(), help: 'buttons_help' },
      { ...pick('sens', 'pad', SENS, v => v.toFixed(2), { help: 'sens_help', round: false, level: () => (near(SENS, S.get('pad')) + 1) / SENS.length }), turn: d => { const v = SENS[Math.max(0, Math.min(SENS.length - 1, near(SENS, S.get('pad')) + d))]; S.set('pad', v); S.set('mouse', v); } },
      pick('invert', 'invertY', [false, true], v => L(v ? 'invert_yes' : 'invert_no')), pick('rumble', 'rumble', [0, 0.5, 1], v => L('rumble_' + Math.round(v * 2)), { round: false })],
    pace: () => [
      pick('fightspeed', 'fight', SPEED, v => L('fightspeed_' + Math.round(v * 100)), { help: 'fightspeed_help', round: false }), pick('nellwaits', 'wait', [true, 'ever'], v => L(v === 'ever' ? 'nellwaits_ever' : 'nellwaits_short'), { help: 'nellwaits_help' }), pick('motion', 'motion', ['full', 'less'], v => L('motion_' + v), { help: 'motion_help' })]
  };
  const P = {
    fill, DOORS: ['see', 'hear', 'reach', 'pace'], door: id => ({ title: L(id), page: id, mine: true, items: DOORS[id]() }),
    doors: () => P.DOORS.map(id => ({ label: L(id), help: id + '_what', run: () => U.menu(P.door(id)) })),
    /* what the page can honestly say about the player's place */
    keeping() { const l = game.saves.last(); if (l && !l.ok) return L('keep_' + l.why); const d = l && l.ok ? l : game.saves.list()[0]; return d ? fill(L('keep_ok'), { place: d.label }) : L('keep_none'); },
    root() {
      const last = game.saves.latest(), dip = fn => () => { game.flow.pause(false); game.flow.dip(fn); }, items = [{ label: L('resume'), run: U.close }, ...P.doors(), { label: L('buttons'), run: () => game.player.controls(), help: 'buttons_help' }];
      if (last) items.push({ label: L('again'), value: () => last.label, run: dip(() => game.flow.load(game.saves.latest())), sure: true, gap: true }); items.push({ label: L('restart'), run: dip(() => game.flow.goto('start')), sure: true, gap: !last }, { label: L('copy'), run: () => U.menu(P.code()) }); if (input.device !== 'pad') items.push({ label: L('paste'), run: () => U.menu(P.paste()) });
      return { title: L('pause'), root: true, mine: true, state: P.keeping, items, close: () => game.flow.pause(false) };
    },
    code() { const c = game.saves.code('code'); return { title: L('code_title'), mine: true, kind: 'code', code: c, readonly: true, help: 'code_copy_help', items: [{ label: L('code_copy'), run: () => U.copy(c) }] }; },
    paste() { const m = { title: L('code_paste_title'), mine: true, kind: 'code', code: '', help: 'code_paste_help', items: [{ label: L('code_go'), run() { const d = game.saves.fromCode(m.code); if (!d) { U.note(L('code_bad'), 4); return; } const front = game.flow.fronting; if (front) { game.bus.emit('flow.front', null); game.mode.reset(); } else game.flow.pause(false); U.menu(null); game.flow.dip(() => game.flow.load(d)); } }] }; return m; }
  };
  return P;
}
