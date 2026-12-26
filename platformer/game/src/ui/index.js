// Title, menus, HUD, prompts, clear screen, ending. All DOM, only touched when something changes. Echo.
import { ICON, PAD } from './icons.js';
import { createTouch } from './touch.js';
import { createBeach } from './beach.js';
import { slotRows } from './slots.js';
export const PLACES = {
  mesas: { name: 'Coral Mesas', sub: 'Where the sea used to be', c1: '#d9729b', c2: '#3a9c98' }, wrecks: { name: 'Wreck Graveyard', sub: 'Every ship that was sailing that morning', c1: '#7a5a9e', c2: '#3a5f7d' },
  deep: { name: 'Lantern Deep', sub: 'Nothing down here has heard a bell before', c1: '#2b4f8a', c2: '#151d45' },
  peal: { name: 'The Peal', sub: 'Straight up, as far as you can', c1: '#e8a13a', c2: '#2b7f88' },
  cathedral: { name: 'Kelp Cathedral', sub: 'Climb. The water is coming with you.', c1: '#2f8f6a', c2: '#17595c' }, hermit: { name: 'The Grand Hermit', sub: 'It has been wearing the last bell', c1: '#b8574f', c2: '#5a3264' },
};
// everybody who has a line on the team's board, in the order in which they came, and the one thing each made
export const CREDITS = [['the first bell you hear', 'Echo'], ['how he runs and flies', 'Juno'], ['the sea overhead', 'Vera'], ['ships that swim again', 'Moss'], ['Tolly, and the wave', 'Pip'], ['the Hermit, and his temper', 'Knox'], ['a menu for every thumb', 'Ada'], ['the beach that is a menu', 'Bo'], ['eleven bells, no ground', 'Ivo'], ['light in every place', 'Rae'], ['played it like a stranger', 'Tess'], ['the water, and the sky', 'Otto'], ['the bubble that catches you', 'Hana'], ['the fish that follow you', 'Nia'], ['every bell its note', 'Finn'], ['how he arrives, and his face', 'Gil'], ['a crack in every shell', 'Cleo'], ['the bell over his eyes', 'Lou'], ['the last blow', 'Esme'], ['the great bells, set free', 'Kit'], ['three bells to come home to', 'Dov'], ['listened', 'The Leader']];
const MADE_WITH = 'Built with Three.js and three-mesh-bvh. The Coral Mesas music and 26 sound effects were made with ElevenLabs. All other music and sound is made in code. Lettering: Bagel Fat One and Gabarito.';
const h = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstChild; };
const clock = s => { s = Math.max(0, s || 0); return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; };
const three = r => [0, 1, 2].map(i => `<div class="relic${r?.[i] ? ' on' : ''}">${ICON.relic}</div>`).join('');
const PADNAME = { 0: PAD.A, 1: PAD.B, 2: PAD.X, 3: PAD.Y, 4: PAD.LB, 5: PAD.RB, 6: PAD.LT, 7: PAD.RT, 10: PAD.L }, KEYNAME = c => ({ Space: 'Space', Enter: 'Enter', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ControlLeft: 'Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Alt', AltRight: 'Right Alt', Backspace: 'Backspace' })[c] || String(c).replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
const KEYS = { kb: { move: 'WASD', jump: 'Space', throw: 'J', slam: 'K' }, pad: { move: PAD.L, jump: PAD.A, throw: PAD.X, slam: PAD.B }, touch: { move: ICON.stick, jump: ICON.jump, throw: ICON.throw, slam: ICON.slam } };

const pic = id => window.__ASSETS?.[`assets/ui/${id}.jpg`] || new URL(`../../assets/ui/${id}.jpg`, import.meta.url).href;

export default function create(G) {
  const boot = window.__boot; let drawn = 0; G.events.on('boot:progress', e => { if (!G.booted && e.p > .3) boot?.step(e.p); });
  const root = G.uiRoot, S = G.save.data, set = S.settings, sfx = (n, o) => G.audio.sfx(n, o), $ = s => root.querySelector(s);
  root.innerHTML = `
  <div class="hud" data-off>
    <div class="tl"></div><div class="tr"><div class="relics"></div><div class="pearls"><div class="dot"></div><span>0</span></div></div>
    <div class="tall"><b class="fat"></b><span></span></div><div class="boss"><span class="fat">The Grand Hermit</span></div><div class="chain"><b class="fat"></b></div><div class="prompt"><div class="key"></div><span></span></div><div class="toast"></div>
  </div>
  <div class="name"><b class="fat"></b><span></span></div>
  <div class="where"></div>
  <div class="screen title see" data-s="title"><h1 class="fat" aria-label="Skytide"><span aria-hidden="true">${[...'Skytide'].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</span></h1><div class="menu"></div><div class="hint"></div></div>
  <div class="screen pause shade" data-s="pause"><div class="col"><h2 class="fat">Paused</h2><div class="sum"></div><div class="menu"></div></div></div>
  <div class="screen pause shade" data-s="ask"><div class="col"><h2 class="fat"></h2><p class="note" style="max-width:min(30em,86vw);line-height:1.45"></p><div class="menu"></div></div></div>
  <div class="screen settings shade" data-s="settings"><div class="col"><h2 class="fat">Settings</h2><div class="menu"></div></div></div>
  <div class="screen settings shade" data-s="credits"><div class="rollbox"><div class="roll">${CREDITS.map(c => `<div><span>${c[0]}</span><b class="fat">${c[1]}</b></div>`).join('')}<div class="made">${MADE_WITH}</div></div></div><div class="col credits"><div class="menu"></div></div></div>
  <div class="screen settings shade" data-s="assists"><div class="col"><h2 class="fat">Assists</h2><p class="note">Set the game up the way you like it. Change these at any time.</p><div class="menu"></div></div></div>
  <div class="screen settings shade" data-s="slots"><div class="col"><h2 class="fat">Who is playing?</h2><p class="note">Three bells, three ways home. Each remembers its own.</p><div class="menu"></div></div></div>
  <div class="screen settings shade" data-s="controls"><div class="col"><h2 class="fat">Controls</h2><div class="menu"></div></div></div>
  <div class="screen bells see" data-s="bells"><div class="side shade2"><h2 class="fat">Bells</h2><p class="note"></p><div class="menu"></div></div></div>
  <div class="screen levels see" data-s="levels"><div class="cards"></div><button class="turn l" data-ui aria-label="The place before">‹</button><button class="turn r" data-ui aria-label="The next place">›</button><div class="menu"></div></div>
  <div class="screen clear" data-s="clear"><div class="in"><h2 class="fat"></h2><div class="stats"></div><div class="new"></div><div class="menu"></div></div></div>
  <div class="screen ending" data-s="ending"><div class="in"></div></div>
  <div class="foot"></div>
  <div class="veil"><div></div>${ICON.wave}<span class="fat"></span><em>${ICON.bell}</em></div>`;
  const el = { hud: $('.hud'), tl: $('.tl'), tr: $('.tr'), pearls: $('.pearls span'), dot: $('.pearls .dot'), relics: $('.relics'), chain: $('.chain'), chainN: $('.chain b'), prompt: $('.prompt'), toast: $('.toast'), name: $('.name'), boss: $('.boss'), tall: $('.tall'), veil: $('.veil'), foot: $('.foot') };
  const steps = Array.from({ length: 12 }, (_, i) => { const d = document.createElement('i'); d.style.setProperty('--k', i); el.chain.append(d); return d; });
  let touch, screen = null, stack = [], items = [], fi = 0, busy = false, padPrev = {}, padHold = 0;

  // ------------------------------------------------------------ menus: one focus model for mouse, keys, pad and touch
  const btn = (label, fn) => { const b = h(`<button class="btn" data-ui>${label}</button>`); b.addEventListener('click', () => { if (busy) return; if (fn !== back) sfx(/^(Play|Continue|Next place|High tide|Climb)/.test(label) ? 'ui_play' : /^(Back$|Keep)/.test(label) ? 'ui_back' : 'ui_ok'); fn(); }); return b; };
  function focus(i, quiet) { if (!items.length) return; i = (i + items.length) % items.length; items[fi]?.classList.remove('f'); fi = i; const n = items[fi]; n.classList.add('f'); if (document.activeElement !== n) n.focus?.({ preventScroll: true }); n.scrollIntoView?.({ block: 'nearest' }); n.dispatchEvent(new Event('preview')); foot(); if (!quiet) sfx('ui_move'); }
  // with a pad in the hands every menu says what A and B do
  let footWas = ''; function foot() { const n = items[fi], pad = G.input.device === 'pad' && !!screen && items.length > 0, kb = G.input.device === 'kb' && !!screen && items.length > 0 && screen !== 'title', K = t => `<span class="key">${t}</span>`, s = kb ? (n?.nudge ? `<span>${K('&larr;')}${K('&rarr;')} Change</span>` : `<span>${K('Enter')} Choose</span>`) + (stack.length || screen === 'pause' ? `<span>${K('Esc')} ${screen === 'pause' && !stack.length ? 'Keep going' : 'Back'}</span>` : '') : !pad ? '' : (n?.nudge ? `<span>${PAD.cross} Change</span>` : `<span>${PAD.A} Choose</span>`) + (stack.length || screen === 'pause' ? `<span>${PAD.B} ${screen === 'pause' && !stack.length ? 'Keep going' : 'Back'}</span>` : ''); if (s !== footWas) { footWas = s; el.foot.innerHTML = s; el.foot.classList.toggle('on', !!s); el.foot.dataset.on = screen || ''; } }
  function collect(first = 0) { const s = root.querySelector(`[data-s="${screen}"]`); items = [...s.querySelectorAll('.card,.btn,.row')].filter(n => !n.hidden); items.forEach((n, i) => { n.onpointerenter = e => { if (e.pointerType === 'mouse' && fi !== i) focus(i); }; }); fi = 0; items.forEach(n => n.classList.remove('f')); focus(Math.max(0, first), true); }
  function open(name, push = true) { if (screen && push) stack.push(screen); root.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.dataset.s === name)); screen = name; if (!name) { stack = []; items = []; foot(); document.activeElement?.blur?.(); return; } BUILD[name]?.(); }
  function back() { if (busy) return; if (stack.length) { sfx('ui_back'); const p = stack.pop(); screen = null; open(p, false); } else if (screen === 'pause') resume(); }
  let held = 'playing'; function resume() { open(null); if (G.game.state === 'paused') G.game.setState(held); grab(); }
  function grab() { if (G.input.device === 'kb' && matchMedia('(pointer:fine)').matches) G.input.requestLock?.(); }
  const wait = ms => new Promise(r => setTimeout(r, G.TEST ? 0 : ms));
  async function go(id, { title = false, tide = false } = {}) {   // the sea falls across the screen, the next place loads behind it
    if (busy) return; busy = true; const v = el.veil; v.querySelector('span').textContent = title ? '' : PLACES[id]?.name || id; v.classList.add('on'); await wait(600);
    try { open(null); if (tide) await G.tide.start(id); else await G.game.startLevel(id, { keepState: title }); if (title) G.game.setState('title'); } catch (e) { console.error(e); } if (!G.TEST) for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r));   // lift only once the new place has really been drawn
    v.classList.remove('on'); busy = false;
  }
  async function story() { busy = true; root.querySelectorAll('.screen').forEach(x => x.classList.remove('on')); screen = null; items = []; foot(); try { if (!set.seenPrologue && G.ride?.open) { await G.seam?.close(260); const r = G.ride.open(); G.seam?.cover(420); await r; await G.seam?.close(280); } el.hud.style.visibility = 'hidden'; const pr = G.chars.prologue(); G.seam?.cover(200); await pr; } catch (e) { console.error(e); } el.hud.style.visibility = ''; { const c = G.game.checkpoint; if (G.game.level && G.ride?.opened) { G.player.teleport(c.pos, c.yaw); G.cam?.snap?.(); } } set.seenPrologue = true; G.save.write(); busy = false; }
  const places = () => [...G.LEVELS, ...(G.BONUS || [])];
  const tideOpen = id => !!G.tide?.has(id) && (!!S.levels[id]?.done || G.params.has('all')), tidePlace = () => { const l = G.LEVELS.filter(tideOpen); return l.find(id => !S.tide?.[id]?.done) || l[l.length - 1]; };   // the sea comes back only where its bell has rung
  const nextPlace = () => G.LEVELS.find((l, i) => i < S.unlocked && !S.levels[l]?.done) || (S.levels.hermit?.done && G.BONUS?.[0]) || G.LEVELS[Math.min(S.unlocked, G.LEVELS.length) - 1];
  function learnt() { for (const n of ['jump', 'throw', 'slam']) { KEYS.kb[n] = KEYNAME(G.input.keyOf(n)[0] || ''); KEYS.pad[n] = PADNAME[G.input.padOf(n)[0]] || ''; } } learnt();   // the letters everywhere follow what the player has set
  function hint() { const k = KEYS[G.input.device === 'pad' ? 'pad' : 'kb'], K = (l, ...a) => `<div>${l}${a.map(x => x.startsWith('<') ? x : `<span class="key">${x}</span>`).join('')}</div>`; $('.title .hint').innerHTML = K('Run', k.move) + K('Jump', k.jump) + K('Throw your clapper', k.throw) + K('Drop bell-first', k.slam); }
  // a question before something is lost for good. The first word is always the harmless one (Ada)
  let Q = null; const ask = (title, text, yes, fn, no = 'Keep going') => { Q = { title, text, yes, fn, no }; open('ask'); sfx('ui_ask'); };
  const lose = (title, yes, fn) => { const st = G.game.stats, r = st.relics.filter(Boolean).length, n = st.pearls; if (held === 'ride' || G.tide?.on || !(n > 4 || r || st.time > 60)) return fn(); const what = [n && `${n} pearl${n === 1 ? '' : 's'}`, r && `${r} relic${r === 1 ? '' : 's'}`].filter(Boolean).join(' and '); ask(title, what ? `What you found here stays behind: ${what}. Pearls are yours once the great bell has rung.` : 'You begin at the first bell of this place again.', yes, fn); };
  const BUILD = {
    ask() { $('[data-s=ask] h2').textContent = Q.title; $('[data-s=ask] .note').textContent = Q.text; $('[data-s=ask] .menu').replaceChildren(btn(Q.no, back), btn(Q.yes, Q.fn)); collect(); },
    title() {
      const m = $('.title .menu'), started = S.unlocked > 1 || S.levels.mesas?.done, id = nextPlace(); m.replaceChildren(...[
        btn(id === 'peal' ? 'Climb the Peal' : started ? 'Continue' : 'Play', async () => { grab(); if (!started && !set.seenPrologue && G.chars.prologue) await story(); if (id === G.game.levelId && !started) { open(null); G.game.setState('playing'); } else go(id); }), tidePlace() && btn('High tide', () => { grab(); go(tidePlace(), { tide: true }); }), btn('Places', () => open('levels')), G.chars.finishes?.length && btn('Bells', () => open('bells')), btn('Settings', () => open('settings'))].filter(Boolean));
      hint(); collect();
    },
    pause() {
      const st = G.game.stats; $('.pause .sum').innerHTML = `<div class="pearls"><div class="dot"></div><span>${st.pearls}<small> / ${st.pearlsTotal}</small></span></div><div class="relics">${three(st.relics)}</div>`;
      $('.pause .menu').replaceChildren(btn('Keep going', resume), ...(held === 'ride' || G.tide?.on ? [] : [btn('Back to last bell', () => { open(null); G.game.setState('playing'); G.player.revive(); G.player.teleport(G.game.checkpoint.pos, G.game.checkpoint.yaw); G.cam.snap?.(); grab(); })]), btn('Start over here', () => lose('Start over?', 'Start over', () => go(G.game.levelId, { tide: !!G.tide?.on }))), btn('Settings', () => open('settings')), btn('Quit to title', () => lose('Quit to title?', 'Quit', () => go('mesas', { title: true })))); collect();
    },
    levels() {
      $('.cards').replaceChildren(...places().map((id, i) => { const p = PLACES[id], locked = lockOf(id);
        const c = h(`<button class="card" data-ui data-place="${id}" aria-disabled="${locked}" aria-label="${p.name}"></button>`);
        c.addEventListener('click', () => { if (fi !== i && G.input.device === 'touch') return focus(i); if (locked) { sfx('ui_deny'); G.chars.home.ring?.(id); return; } sfx('ui_play'); grab(); beach.into(id); go(id); }); return c; }));
const goB = btn('Go there', () => items[rungAt].click()); goB.classList.add('go'); $('.levels .menu').replaceChildren(goB, btn('Back', back)); $('.turn.l').onclick = () => nav(-1, 0); $('.turn.r').onclick = () => nav(1, 0); rungNow = null; collect(Math.max(0, places().indexOf(nextPlace())));
    },
    settings() {
      $('[data-s=settings] .menu').replaceChildren(range('Sound', 'master', .9), range('Music', 'music', .7), range('Effects', 'sfx', .9), pick('You listen with', [['Phone', 'phone'], ['Headphones', 'big']], () => set.speaker || (matchMedia('(pointer:coarse)').matches ? 'phone' : 'big'), v => { set.speaker = v; G.audio.volumes?.(); }), range('Camera shake', 'shake', 1),
        pick('Picture', [['Low', 'low'], ['Medium', 'medium'], ['High', 'high']], () => G.quality, v => { set.quality = v; G.art.setQuality?.(v); G.quality = v; }), pick('Vibration', [['Off', false], ['On', true]], () => set.haptics !== false, v => { set.haptics = v; if (v) G.haptics?.play('ring'); }), pick('Ghost of your best run', [['Off', false], ['On', true]], () => set.ghost !== false, v => { set.ghost = v; }),
        btn('Controls', () => open('controls')), btn('Assists', () => open('assists')), btn('Credits', () => open('credits')), ...(G.chars.prologue && set.seenPrologue && G.game.state === 'title' ? [btn('Watch the beginning', async () => { await story(); stack = []; screen = null; open('title', false); })] : []), ...(G.game.state === 'title' ? [btn('Who is playing?', () => open('slots'))] : []), ...(G.game.state === 'title' && Object.keys(S.levels).length ? [btn('Begin anew', () => ask('Begin anew?', 'Every bell, pearl and relic goes back to the seabed. Your settings stay.', 'Begin anew', () => { for (const k of Object.keys(S)) if (k !== 'settings') delete S[k]; S.unlocked = 1; S.levels = {}; delete set.seenPrologue; delete set.learned; delete set.sawBell; delete set.sawTide; G.save.write(); location.reload(); }, 'Keep my bells'))] : []), btn('Back', back)); collect();
    },
    slots() { $('[data-s=slots] .menu').replaceChildren(...slotRows(G, { btn, PLACES, denied: back }), btn('Back', back)); collect(G.save.slot - 1); },
    credits() { credI = -1; credT = .5; $('[data-s=credits] .menu').replaceChildren(btn('Back', back)); collect(); },
    assists() {
      $('[data-s=assists] .menu').replaceChildren(pick('Extra hits', [['None', 0], ['+2', 2], ['+4', 4]], () => set.assistHits || 0, v => { set.assistHits = v; }), pick('Game speed', [['100%', 1], ['85%', .85], ['70%', .7]], () => set.assistSpeed || 1, v => { set.assistSpeed = v; }),
        pick('Falling off costs a hit', [['Yes', false], ['No', true]], () => !!set.assistNoFall, v => { set.assistNoFall = v; }), pick('Catch me when I fall', [['Yes', true], ['No', false]], () => set.assistCatch !== false, v => { set.assistCatch = v; }), pick('Throw reach', [['Normal', false], ['Longer', true]], () => !!set.assistAim, v => { set.assistAim = v; }), btn('Back', back)); collect();
    },
    controls() {
      const T = { kb: [['Run', 'W A S D or arrows'], ['Jump, then again in the air', 'Space'], ['Throw your clapper', 'J or left click'], ['Drop bell-first in the air, slide on the ground', 'K, Shift or right click'], ['Look', 'Mouse, or Q and E'], ['Pause', 'Esc or P']], pad: [['Run', PAD.L], ['Jump, then again in the air', PAD.A], ['Throw your clapper', PAD.X + PAD.RT], ['Drop bell-first in the air, slide on the ground', PAD.B + PAD.LT], ['Look, press it to look ahead', PAD.R], ['Pause', PAD.menu]], touch: [['Run', 'Left thumb, anywhere'], ['Jump, then again in the air', ICON.jump], ['Throw your clapper', ICON.throw], ['Drop bell-first in the air, slide on the ground', ICON.slam], ['Look', 'Drag on the right side']] };
      let d = T[G.input.device] ? G.input.device : 'kb'; const tab = h('<dl class="keys"></dl>'), ACT = [['jump', 'Jump, then again in the air'], ['throw', 'Throw your clapper'], ['slam', 'Drop bell-first in the air, slide on the ground']], store = () => d === 'pad' ? 'pad' : 'keys', shown = n => (d === 'pad' ? G.input.padOf(n).map(i => PADNAME[i] || '') : G.input.keyOf(n).map(c => `<span class="key">${KEYNAME(c)}</span>`)).slice(0, 3).join(' ');
      // every line is a button: press it, then press what you want there
      const own = ACT.map(([n, label]) => { const b = h(`<button class="btn keyrow" data-ui><span>${label}</span><em></em></button>`), e = b.querySelector('em'); b.paint = () => { e.innerHTML = shown(n); b.hidden = d === 'touch'; }; b.addEventListener('click', async () => { if (busy) return; busy = true; sfx('ui_ok'); e.innerHTML = `<i>press a ${d === 'pad' ? 'button' : 'key'}</i>`; const v = await G.input.catch(d === 'pad' ? 'pad' : 'kb'); await new Promise(r => setTimeout(r, 60)); busy = false;
        if (v != null) { const o = set[store()] ||= {}, was = (d === 'pad' ? G.input.padOf : G.input.keyOf)(n)[0], other = ACT.find(a => a[0] !== n && (d === 'pad' ? G.input.padOf : G.input.keyOf)(a[0])[0] === v); if (other) o[other[0]] = was; o[n] = v; G.save.write(); learnt(); sfx('ui_tick', { note: 8 }); } else sfx('ui_back'); own.forEach(q => q.paint()); std.paint(); }); return b; });
      const std = h('<button class="btn keyrow" data-ui><span>Everything as it was</span></button>'); std.paint = () => { std.hidden = d === 'touch' || !Object.keys(set[store()] || {}).length; }; std.addEventListener('click', () => { if (busy) return; delete set[store()]; G.save.write(); learnt(); sfx('ui_ok'); own.forEach(q => q.paint()); std.paint(); collect(1); });
      const paint = () => { tab.innerHTML = T[d].filter(r => d === 'touch' || !ACT.some(a => a[1] === r[0])).map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join(''); own.forEach(q => q.paint()); std.paint(); }; paint();
      $('[data-s=controls] .menu').replaceChildren(pick('Show', [['Keyboard', 'kb'], ['Xbox pad', 'pad'], ['Touch', 'touch']], () => d, v => { d = v; paint(); collect(); }), ...own, std, tab, range('Look speed', 'sensitivity', 1, 2, .2), pick('Look up and down', [['Normal', false], ['Inverted', true]], () => !!set.invertY, v => { set.invertY = v; }), btn('Back', back)); collect();
    },
    bells() {
      const F = G.chars.finishes || [], have = banked(), cur = S.finish || F[0]?.id; $('.bells .note').innerHTML = `<span class="dot"></span> ${have} pearl${have === 1 ? '' : 's'} brought home`;
      const bs = F.map(f => { const lock = f.cost > have && !G.params.has('all'), b = h(`<button class="btn bell${lock ? ' lock' : ''}" data-ui><span>${f.name}</span><small>${lock ? `${f.cost - have} more pearl${f.cost - have === 1 ? '' : 's'}` : f.id === cur ? 'Wearing it' : ''}</small></button>`);
        b.addEventListener('click', () => { if (lock) { sfx('ui_deny'); return; } S.finish = f.id; G.save.write(); G.chars.setFinish(f.id); sfx('checkpoint'); bs.forEach((x, i) => { if (!x.classList.contains('lock')) x.querySelector('small').textContent = F[i].id === f.id ? 'Wearing it' : ''; }); spin = 9; });
        b.addEventListener('preview', () => G.chars.setFinish(f.id)); return b; });
      $('.bells .menu').replaceChildren(...bs, btn('Back', back)); collect(Math.max(0, F.findIndex(f => f.id === cur)));
    },
  };
  const banked = () => Object.values(S.levels).reduce((a, l) => a + (l.pearls || 0), 0); let spin = 0, turn = 0, wasBells = false;
  function range(label, key, def, max = 1, min = 0) {
    const v = set[key] ?? def, r = h(`<div class="row"><label>${label}</label><input type="range" data-ui tabindex="-1" aria-label="${label}" min="${min}" max="${max}" step="${(max - min) / 20}" value="${v}"></div>`), i = r.querySelector('input'), paint = () => i.style.setProperty('--v', (i.value - min) / (max - min) * 100 + '%'); paint();
    i.addEventListener('input', () => { set[key] = +i.value; paint(); G.save.write(); G.audio.volumes?.(); }); i.addEventListener('change', () => sfx('ui_tick', { note: Math.round((i.value - min) / (max - min) * 10) })); r.nudge = d => { i.value = +i.value + d * (max - min) / 10; i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change')); }; return r;
  }
  function pick(label, opts, get, put) {
    const r = h(`<div class="row"><label>${label}</label><div class="seg">${opts.map(o => `<button data-ui tabindex="-1">${o[0]}</button>`).join('')}</div></div>`), bs = [...r.querySelectorAll('button')], paint = () => bs.forEach((b, i) => { const on = opts[i][1] === get(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    bs.forEach((b, i) => b.addEventListener('click', () => { put(opts[i][1]); G.save.write(); paint(); sfx('ui_tick', { note: Math.round(i / Math.max(1, opts.length - 1) * 10) }); })); paint(); r.nudge = d => { const i = opts.findIndex(o => o[1] === get()); bs[Math.min(opts.length - 1, Math.max(0, i + d))].click(); }; return r;
  }
  addEventListener('keydown', e => {
    if (!screen || busy) return; const c = e.code, d = c === 'ArrowDown' || c === 'KeyS' || (c === 'Tab' && !e.shiftKey) ? 1 : c === 'ArrowUp' || c === 'KeyW' || c === 'Tab' ? -1 : 0, x = c === 'ArrowRight' || c === 'KeyD' ? 1 : c === 'ArrowLeft' || c === 'KeyA' ? -1 : 0;
    if (d || x) { e.preventDefault(); nav(x, d); } else if ((c === 'Enter' || c === 'Space') && !e.repeat) { e.preventDefault(); act(); }
  });
  function nav(x, y) { const n = items[fi]; if (n?.nudge && x) return n.nudge(x); if (screen === 'levels') { const L = places().length; if (fi < L && x) return focus(Math.min(L - 1, Math.max(0, fi + x))); if (y) return focus(fi < L ? (y > 0 ? L : fi) : fi === L && y < 0 ? Math.max(0, places().indexOf(nextPlace())) : Math.min(items.length - 1, fi + y)); return; } focus(fi + (y || (screen === 'clear' || screen === 'ending' ? x : 0) || 0)); }
  // with a thumb already on the glass a browser sends no click for the second finger: nobody could pause while running, and no button answered beside a resting thumb (Ada)
  let second = null, secondAt = -1e9; root.addEventListener('pointerup', e => { if (e.pointerType !== 'touch' || e.isPrimary) return; const b = e.target.closest?.('button'); if (!b || !b.contains(document.elementFromPoint(e.clientX, e.clientY))) return; second = b; secondAt = performance.now(); b.click(); });
  root.addEventListener('click', e => { if (e.isTrusted && second && performance.now() - secondAt < 350 && second.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);   // should a browser send one after all, it does not count twice
  function act() { const n = items[fi]; if (n?.nudge) return; n?.click(); }
  let padAt = null, padFree = false;
  function padMenu(real) {
    const gp = G.input.gamepad(); if (!gp) return; const b = i => !!gp.buttons[i]?.pressed, ax = i => gp.axes[i] || 0, now = { a: b(0) || (screen === 'title' && b(9)), b: b(1), x: b(15) || ax(0) > .6 ? 1 : b(14) || ax(0) < -.6 ? -1 : 0, y: b(13) || ax(1) > .6 ? 1 : b(12) || ax(1) < -.6 ? -1 : 0 };
    if (screen !== padAt) { padAt = screen; padFree = false; } if (!now.x && !now.y) padFree = true;   // whoever runs and pauses still holds the stick: on a new screen it chooses nothing until it has been let go once (Ada)
    if (screen && !busy) { if (padFree && (now.x || now.y) && ((now.x !== padPrev.x || now.y !== padPrev.y) || (padHold -= real) < 0)) { padHold = now.x !== padPrev.x || now.y !== padPrev.y ? .38 : .11; nav(now.x, now.y); } if (now.a && !padPrev.a) { G.audio.unlock(); act(); } if (now.b && !padPrev.b) back(); } padPrev = now;
  }

  // ------------------------------------------------------------ HUD: shows itself when something changes, and when you stand still
  let hpN = -1, restHp = 0, restPearl = 0, toastT = 0, promptT = 0, promptA = null, nameT = 0, chainT = 0, chainMax = 0, hudOn = false, dev = '';
  function health(n, hurt) { const max = G.player.maxHealth || 4; if (el.tl.children.length !== max) el.tl.innerHTML = Array.from({ length: max }, () => `<div class="hp">${ICON.bell}</div>`).join(''); if (n === hpN && !hurt) return; [...el.tl.children].forEach((d, i) => { d.classList.toggle('off', i >= n); if (hurt && i === n) { d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit'); } }); el.hud.classList.toggle('low', n === 1); hpN = n; restHp = 4; }
  function pearls() { const st = G.game.stats; el.pearls.innerHTML = `${st.pearls}${st.pearlsTotal ? `<small> / ${st.pearlsTotal}</small>` : ''}`; restPearl = G.game.state === 'ride' ? 2 : 3.5; }
  function relics() { el.relics.innerHTML = three(G.game.stats.relics); restPearl = 5; }
  function toast(t, sec = 2.6) { el.toast.textContent = t; el.toast.classList.add('on'); toastT = sec; }
  function prompt(action, text, sec = 7) { if (action && L[action] && lesson !== action && /^(Run|Jump|Throw your clapper at the gong)/.test(text) && !/^Jump, then/.test(text)) return; if (!action) { promptT = 0; el.prompt.classList.remove('on'); return; } promptA = action; const k = KEYS[G.input.device] || KEYS.kb, g = k[action] || '!'; const xb = g.includes('class="xb'); el.prompt.children[0].innerHTML = xb ? g : g.startsWith('<') ? `<div style="width:1.3em">${g}</div>` : g; el.prompt.children[0].className = xb ? '' : g.length === 1 || g.startsWith('<') ? 'key round' : 'key'; el.prompt.children[1].textContent = text; el.prompt.classList.add('on'); promptT = sec; }
  function arrive() { const p = PLACES[G.game.levelId]; if (!p || G.ride?.on) return; el.name.children[0].textContent = p.name; el.name.children[1].textContent = p.sub; el.name.classList.add('on'); nameT = 3.4; }
  function chain(n, perfect) { if (n < 2 || G.game.state === 'ride') return; chainMax = n; chainT = 0; el.chain.classList.remove('done'); el.chain.classList.add('on'); steps.forEach((s, i) => s.classList.toggle('on', i < n)); const s = steps[Math.min(n, 12) - 1]; s.classList.toggle('perf', !!perfect); el.chainN.textContent = '×' + n; el.chainN.classList.remove('pop'); void el.chainN.offsetWidth; el.chainN.classList.add('pop'); }
  function endChain() { if (!el.chain.classList.contains('on')) return; el.chain.classList.remove('on'); if (chainMax >= 3) el.chain.classList.add('done'); chainT = .7; chainMax = 0; }
  // the first minute: one prompt at a time, each gone the moment you do it (or never shown if you already have)
  const L = set.learned ??= {}, LESSONS = [['move', 'Run'], ['jump', 'Jump, and once more in the air'], ['throw', 'Throw your clapper at the gong']]; let lesson = null, lessonWait = 0, walked = 0, hops = 0;
  function learn(k) { if (L[k]) return; L[k] = 1; G.save.write(); if (lesson === k) { lesson = null; lessonWait = .7; prompt(null); sfx('ui_ok'); } }
  function teach(real) {
    if (G.tide?.on || (L.move && L.jump && L.throw) || G.game.levelId === 'hermit' || G.game.levelId === 'peal') return; const P = G.player; const I = G.input; /* the HAND has to have done it, not the ground: whoever pushes for .6 s or has jumped twice knows it */ if (Math.hypot(I.move?.x || 0, I.move?.y || 0) > .3) walked += real; if (walked > .6) learn('move'); if (I.jump?.pressed && ++hops > 1) learn('jump'); if (lesson || G.cam.cinematic || (lessonWait -= real) > 0 || (promptT > 0 && promptA)) return;
    const n = LESSONS.find(l => !L[l[0]]); if (!n || (n[0] === 'throw' && !P.aimTarget)) return; lesson = n[0]; prompt(n[0], n[1], 1e9);
  }
  G.events.on('player:jump', () => learn('jump')); G.events.on('player:latch', () => learn('throw'));
  const on = (n, f) => G.events.on(n, f); let perfectNow = false, bossBase = 0;
  on('collect', e => { if (e.kind === 'pearl') { pearls(); el.dot.classList.remove('pop'); void el.dot.offsetWidth; el.dot.classList.add('pop'); } else if (e.kind === 'relic') { relics(); const n = G.game.stats.relics.filter(Boolean).length; toast(n === 3 ? 'All three relics' : `Relic ${n} of 3`); } });
  on('enemy:hit', e => { perfectNow = e.perfect; if (e.perfect) chain(G.player.chain, true); }); on('ring', e => { if (e.target) chain(e.chain); }); on('chain:end', endChain); on('player:hurt', e => health(e.health, true)); on('checkpoint', () => { if (!set.sawBell && !G.tide?.on) { set.sawBell = true; toast('This bell will remember you', 2.2); } });
  on('ghost:split', e => { const a = Math.abs(e.delta); toast(a < .05 ? 'Level with your best' : `${a.toFixed(1)} s ${e.delta < 0 ? 'ahead of' : 'behind'} your best`, 2); });
  on('boss:start', () => { el.boss.classList.add('on'); bossHp(0); }); on('boss:phase', e => { bossBase = [0, 0, 2, 5][e.phase] || 0; bossHp(bossBase); }); on('boss:hit', e => { if (e.hits != null) bossHp(bossBase + e.hits); }); on('boss:die', () => el.boss.classList.remove('on')); on('level:unload', () => el.boss.classList.remove('on'));
  function bossHp(done) { const n = 7;   // Knox's phases take 2, 3 and 2 cracks
    el.boss.querySelectorAll('.hp').forEach(x => x.remove()); for (let i = 0; i < n; i++) el.boss.append(h(`<div class="hp${i < n - done ? '' : ' off'}">${ICON.bell}</div>`)); }
  // The Peal (Juno's endless climb): height instead of relics, and its own last card
  on('peal:band', e => { if (e.band) toast(e.name || `${e.height} m`, 2); });
  on('peal:over', async e => {
    const box = (v, l) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`; await wait(900); if (G.game.levelId !== 'peal') return; $('.clear').classList.remove('bay'); $('.clear h2').textContent = e.record ? 'Higher than ever' : 'The sea caught up'; $('.clear .stats').innerHTML = box(`${Math.round(e.height)} m`, e.record ? '<em>new best</em>' : `best ${Math.round(e.best)} m`) + box('×' + (e.chain || 0), 'longest chain'); $('.clear .new').innerHTML = '';
    stack = []; screen = null; open('clear', false); $('.clear .menu').replaceChildren(btn('Again', () => { grab(); go('peal'); }), btn('Title', () => go('mesas', { title: true }))); collect(); for (const x of root.querySelectorAll('.stat')) { await wait(170); x.classList.add('on'); }
  });
  // HIGH TIDE: what goes under says its name; at the end one card
  on('level:start', () => el.hud.classList.remove('tide', 'top')); on('tide', e => { if (e.step === 'start') { el.hud.classList.add('tide'); el.name.children[0].textContent = 'High tide'; el.name.children[1].textContent = 'Every bell lifts the sea'; el.name.classList.add('on'); nameT = 4; if (!set.sawTide) { set.sawTide = true; G.save.write(); } } else if (e.step === 'mark' && e.name) toast(`Under water: the ${e.name.replace(/^the /, '')}`, 2.4); });
  on('tide', e => { if (e.step === 'top') { el.hud.classList.add('top'); endChain(); } if (e.step === 'pull') toast('It draws back! Ring!', 2); });
  on('tide:over', async e => {
    if (!G.tide?.on) return; G.game.setState('cutscene'); G.game.setState('clear'); const box = (v, l) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`, best = S.tide?.[e.id] || {}; $('.clear').classList.add('bay'); $('.clear h2').textContent = e.win ? 'The two seas meet' : 'The sea went out'; $('.clear').classList.toggle('tide', true);
    $('.clear .stats').innerHTML = box(`${Math.round(e.height)}<small class="of">/ ${Math.round(e.need)} m</small>`, `metres of ${Math.round(e.need)}`) + (e.win ? box(clock(e.time), e.record ? '<em>best time</em>' : `best ${clock(best.time)}`) : '') + box('×' + e.chain, 'longest chain'); $('.clear .new').innerHTML = '';
    const l = G.LEVELS.filter(tideOpen), nx = e.win && l.find(id => !S.tide?.[id]?.done); stack = []; screen = null; open('clear', false); $('.clear .menu').replaceChildren(...[nx && btn('Next tide', () => { grab(); go(nx, { tide: true }); }), btn('Again', () => { grab(); go(e.id, { tide: true }); }), btn('Title', () => go('mesas', { title: true }))].filter(Boolean)); collect(); for (const x of root.querySelectorAll('.stat')) { await wait(120); x.classList.add('on'); }
  });
  let before = 0; on('level:start', () => { el.hud.classList.toggle('peal', G.game.levelId === 'peal'); before = banked(); endChain(); el.chain.classList.remove('on', 'done'); hpN = -1; pearls(); relics(); if (G.game.state === 'playing' || G.game.state === 'paused') arrive(); });
  on('state', ({ state, from }) => {
    if (state === 'paused') held = from === 'ride' ? 'ride' : 'playing';
    const play = state === 'playing' || state === 'dead' || state === 'ride'; hudOn = play || state === 'cutscene'; el.hud.classList.toggle('tide', !!G.tide?.on); if (state !== 'paused') el.hud.classList.toggle('ride', state === 'ride' || (!!G.ride?.on && state !== 'playing')); el.prompt.classList.toggle('open', state === 'ride' && !!G.ride?.opening);
    if (state === 'ride') { nameT = toastT = 0; el.name.classList.remove('on'); el.toast.classList.remove('on'); prompt(null); lesson = null; endChain(); el.chain.classList.remove('on', 'done'); if (from !== 'paused') restPearl = 0; } el.hud.toggleAttribute('data-off', !hudOn); touch?.show(play);
    if (state === 'title') { stack = []; screen = null; open('title', false); } else if (state === 'paused') { stack = []; screen = null; open('pause', false); } else if (state === 'playing' && screen) open(null); if (state === 'playing' && ['boot', 'title', 'clear', 'ending'].includes(from)) arrive();
    if (state === 'ending') ending();
  });
  on('level:clear', e => { if (G.game.state === 'clear' || e.next) clear(e); });
  async function clear({ id, stats, next }) {
    await wait(1500); if (G.game.state !== 'clear') return; $('.clear').classList.remove('tide'); $('.clear').classList.toggle('bay', !!G.ride?.on); $('.clear h2').textContent = 'It rings again'; const best = S.levels[id];
    const box = (v, l) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`; $('.clear .stats').innerHTML = box(`<div class="dot" style="font-size:.8em"></div><span class="n">0</span><small class="of">/ ${stats.pearlsTotal}</small>`, `pearls of ${stats.pearlsTotal}`) + box(three(stats.relics), 'relics') + box(clock(stats.time), best && best.time < stats.time - .5 ? `best ${clock(best.time)}` : '<em>best time</em>') + box('×' + stats.bestChain, 'longest chain');
    const got = (G.chars.finishes || []).filter(f => f.cost > before && f.cost <= banked()); before = banked(); $('.clear .new').innerHTML = got.length ? `<span class="dot"></span> New bell to wear: ${got.map(f => f.name).join(', ')}` : '';
    stack = []; screen = null; open('clear', false); $('.clear .menu').replaceChildren(...[next && btn('Next place', () => { grab(); go(next); }), tideOpen(id) && btn('High tide', () => { grab(); go(id, { tide: true }); }), btn('Again', () => { grab(); go(id); }), btn('Title', () => go('mesas', { title: true }))].filter(Boolean)); collect();
    const ss = [...root.querySelectorAll('.stat')]; for (const s of ss) { await wait(170); s.classList.add('on'); sfx('ui_move'); } const n = $('.clear .n'), N = stats.pearls; for (let i = 0; i <= 24; i++) { if (screen !== 'clear') return; n.textContent = Math.round(N * i / 24); if (N && i % 2) sfx('ui_count', { note: i }); await wait(28); }
    if (next) { await wait(600); if (screen === 'clear' && !busy) G.world.prepare?.(next); }   // the next place is built while the card stands (Moss)
  }
  // one name, one bell of the town, one hop; the list walks past as in the credits of the menu
  async function names(box, ms, rest, stop) {
    const roll = h(`<div class="rollbox end"><div class="roll">${CREDITS.map(c => `<div><span>${c[0]}</span><b class="fat">${c[1]}</b></div>`).join('')}</div></div>`), l = [...roll.querySelectorAll('.roll>div')]; box.replaceChildren(roll); $('.ending').classList.add('names'); await wait(60);
    for (let i = 0; i < l.length && !stop() && G.game.state === 'ending'; i++) { l.forEach((n, k) => { n.classList.toggle('now', k === i); n.classList.toggle('gone', k < i); }); roll.firstChild.style.setProperty('--at', l[i].offsetTop + l[i].offsetHeight / 2 + 'px'); G.chars.story?.name?.(i); await rest(ms / l.length); }
    roll.style.opacity = 0; await wait(300); $('.ending').classList.remove('names');
  }
  async function ending() {
    const total = Object.values(S.levels).reduce((a, l) => a + (l.pearls || 0), 0), rel = Object.values(S.levels).reduce((a, l) => a + (l.relics || []).filter(Boolean).length, 0), box = $('.ending .in'); stack = []; screen = null; open('ending', false); items = [];
    const lines = [['One ring, and the sea came home.', 5], ['The fish were very surprised.', 4], [`You carried home ${total} pearls and ${rel} relic${rel === 1 ? '' : 's'}.`, 4.5], [null, CREDITS.length * 1.5], [`<span class="cr">${MADE_WITH}</span>`, 6]];
    if (G.chars.epilogue) { el.told = true; try { await G.seam?.close(420); const ep = G.chars.epilogue(); G.seam?.cover(700); await ep; } catch (e) { console.error(e); } el.told = false; } else await wait(3500); const need = lines.reduce((a, l) => a + l[1] + 1.36, 0), long = Math.max(1, (G.audio.credits?.(need) ?? need) / need); /* the last chord falls on the last word (Echo) */ let quick = el.hurry = false; const rest = async ms => { for (let q = 0; q < ms && !quick; q += 100) { await wait(100); if (el.hurry && !quick) { quick = true; G.audio.credits?.(0); } } }; for (const [t, s0] of lines) { const s = (s0 + 1.36) * long - 1.36; if (G.game.state !== 'ending') return; if (quick) break; if (!t) { await names(box, s * 1000, rest, () => quick); continue; } const p = h(`<p>${t}</p>`); box.replaceChildren(p); await wait(60); p.classList.add('on'); await rest(s * 1000); p.classList.remove('on'); await wait(quick ? 200 : 1300); }
    if (G.game.state !== 'ending') return; const p = h('<p class="fat" style="font-size:clamp(34px,5vw,64px)">Thank you for playing</p>'), b = btn('Back to the seabed', () => go('mesas', { title: true })), up = tidePlace() && btn('High tide', async () => { if (busy) return; busy = true; root.querySelectorAll('.screen').forEach(x => x.classList.remove('on')); screen = null; items = []; foot(); el.told = true; try { await G.chars.bridge?.(); } catch (e) { console.error(e); } el.told = false; busy = false; grab(); go(tidePlace(), { tide: true }); }), row = h('<div class="two"></div>'); row.append(...[up, b].filter(Boolean)); box.replaceChildren(p, row); await wait(60); p.classList.add('on'); [up, b].forEach(x => x && x.classList.add('on')); collect();
  }

  // the lens walks over the beach (beach.js); here only what the hand needs: names, ropes, the turning bell
  const beach = createBeach(G, { screen: () => screen, busy: () => busy, word: () => items[fi]?.textContent, place: () => { const l = places(); return l[Math.min(fi < l.length ? fi : rungAt, l.length - 1)]; } }), xy = {};
  const tapBack = h('<button class="backtap" data-ui aria-label="Leave"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'); root.append(tapBack); tapBack.addEventListener('click', () => back());   // a thumb never has to scroll to get out
  let shownS = '', shownI = null, moreT = 0; function menuFrame(real) { if ((moreT -= real) < 0) { moreT = .15; const c = $('.settings.on .col'); c?.classList.toggle('more', c.scrollHeight - c.scrollTop - c.clientHeight > 8); }
    if (screen === 'title' && G.game.level !== wet && G.game.state === 'title') { wet = G.game.level; const n = Object.values(S.tide || {}).filter(t => t?.done).length; if (n && G.game.levelId === 'mesas') G.art.water(5.8 + n * .4); }   // every tide you sailed to the top leaves the sea a little higher on this beach
    tapBack.classList.toggle('on', G.input.device === 'touch' && !!screen && !busy && (stack.length > 0 || screen === 'pause'));
    if (shownS !== (screen || '')) root.dataset.screen = shownS = screen || ''; if (shownI !== items) { shownI = items; items.forEach((n, i) => n.style.setProperty('--i', i)); }
    const on = screen === 'bells' && G.game.state === 'title', y = G.game.level?.spawn.yaw || 0, P = G.player;
    if (on) { spin = Math.max(.75, spin - real * 9); turn += spin * real; P.yaw = y + Math.PI + turn; P.facing.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); } else if (wasBells) { G.chars.setFinish(S.finish || G.chars.finishes[0].id); } wasBells = on; beach.frame(real);
    if (screen === 'levels') { const l = places(); if (fi < l.length) { rungAt = fi; where(l[fi]); } items.forEach((n, i) => { if (i >= l.length) return; beach.screenOf(l[i], xy); n.style.transform = `translate(-50%,-50%) translate(${xy.x.toFixed(1)}px,${xy.y.toFixed(1)}px)`; }); } else if (rungNow) { rungNow = null; $('.where').classList.remove('on'); }
    if (screen === 'credits' && (credT -= real) < 0) { const l = root.querySelectorAll('[data-s=credits] .roll>div'); credI = (credI + 1) % l.length; credT = credI === l.length - 1 ? 7 : 1.55; l.forEach((n, i) => { n.classList.toggle('now', i === credI); n.classList.toggle('gone', i < credI); }); l[credI].parentNode.style.setProperty('--at', l[credI].offsetTop + l[credI].offsetHeight / 2 + 'px'); if (credI < l.length - 1) { beach.name(credI); sfx('ui_count', { note: [0, 2, 4, 7, 9, 12, 14, 16][credI % 8] }); } }
  }
  // from outside, for the test version: G.ui.evening('first') an empty save, 'open' everything rung. Writes nothing to the disk
  async function evening(kind) { const open_ = kind === 'open'; S.unlocked = open_ ? G.LEVELS.length : 1; S.levels = {}; S.tide = {}; delete S.peal; if (open_) G.LEVELS.forEach(id => { S.levels[id] = { done: true, pearls: 100, pearlsTotal: 120, relics: [true, true, true], time: 200, chain: 9 }; if (G.tide?.has(id)) S.tide[id] = { done: true, height: 50, time: 90, chain: 9 }; }); if (open_) set.seenPrologue = true; else { delete set.seenPrologue; delete set.learned; } busy = false; stack = []; screen = null; await G.game.startLevel('mesas', { keepState: true }); G.game.setState('cutscene'); G.game.setState('title'); }
  let wet = null, rungAt = 0, rungNow = null, credT = 0, credI = -1;
  const lockOf = id => (!G.LEVELS.includes(id) ? !S.levels.hermit?.done : G.LEVELS.indexOf(id) >= S.unlocked) && !G.params.has('all');
  function where(id) { if (rungNow === id) return; rungNow = id; const p = PLACES[id], r = S.levels[id], bonus = !G.LEVELS.includes(id), lock = lockOf(id), w = $('.where'); G.chars.home.ring?.(id);
    w.innerHTML = `<b class="fat">${p.name}</b><span>${lock ? (bonus ? 'It hangs in the open sky. After the end' : 'An empty rope. Ring the bell before it') : bonus ? (S.peal?.height ? `Best ${Math.round(S.peal.height)} m, ×${S.peal.chain}` : p.sub) : r?.done ? p.sub : 'Its bell is still missing'}</span>${r?.done && r.pearlsTotal ? `<div class="row3"><div class="pearls"><div class="dot"></div><span>${r.pearls}<small> / ${r.pearlsTotal}</small></span></div><div class="relics">${three(r.relics)}</div><span>${clock(r.time)}</span></div>` : ''}`; w.classList.toggle('lock', lock); w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); const go = $('.levels .go'); if (go) go.disabled = lock; }

  return {
    toast, prompt, open, go, evening, get screen() { return screen; }, arrive,
    ready() { on('boot', () => { if (G.TEST) { boot?.done(); document.getElementById('boot')?.remove(); } }); touch = createTouch(G, el.hud); touch.el.style.zIndex = 1; on('resize', () => touch.resize()); health(G.player.health); if (G.TEST) this.touch = touch; },
    frame(dt, real) {
      const I = G.input, st = G.game.state, P = G.player; if (drawn < 4 && ++drawn === 4 && !G.TEST) boot?.done();
      if (dev !== I.device) { dev = I.device; root.classList.toggle('touch', dev === 'touch'); if (promptT > 0 && promptA) prompt(promptA, el.prompt.children[1].textContent, promptT); if (screen === 'title') hint(); foot(); }   // only the letters change, never the buttons: a new button under a finger swallows the first tap on Play (Rae)
      { const told = (busy || el.told) && G.chars.storyOn, sk = told || (busy && G.ride?.opening) ? dev + (told ? ' told' : '') : ''; if (told) el.foot.style.setProperty('--h', I.holding); if (sk !== (el.sk || '')) { el.sk = sk; footWas = '#'; el.foot.innerHTML = !sk ? '' : `<span class="${told ? 'hold' : ''}">${dev === 'pad' ? (told ? PAD.A : PAD.menu) : dev === 'touch' ? '' : `<span class="key">${told ? KEYS.kb.jump : 'Esc'}</span>`} ${told ? 'Hold to skip' : 'Skip'}</span>`; el.foot.dataset.on = sk ? 'skip' + dev : ''; el.foot.classList.toggle('on', !!sk); if (!sk) foot(); } }   // the opening can be skipped, and says so (Rae)
      if (I.pause.pressed && !busy) { if (st === 'playing' || st === 'ride') G.game.setState('paused'); else if (screen && screen !== 'clear' && screen !== 'ending') back(); }
      if (st === 'ending' && I.skip) el.hurry = true;   // the names can be hurried, too
      padMenu(real); if (st === 'paused') { menuFrame(real); return; }
      if (P.health !== hpN) health(P.health); const still = P.state === 'idle' && P.stateTime > 1.6; restHp -= real; restPearl -= real;
      const a = P.health >= P.maxHealth && restHp <= 0 && !still, b = restPearl <= 0 && (!still || st === 'ride'); if (a !== el.a) el.tl.classList.toggle('rest', el.a = a); if (b !== el.b) el.tr.classList.toggle('rest', el.b = b);
      if (toastT > 0 && (toastT -= real) <= 0) el.toast.classList.remove('on'); if (nameT > 0 && (nameT -= real) <= 0) el.name.classList.remove('on'); if (promptT > 0 && ((promptT -= real) <= 0 || (lesson !== 'throw' && I[promptA]?.pressed))) { promptT = 0; if (lesson) learn(lesson); el.prompt.classList.remove('on'); }
      if (G.game.state === 'playing') teach(real); const cine = !!G.cam.cinematic; if (cine !== el.cine) el.hud.classList.toggle('cine', el.cine = cine); menuFrame(real);
      if (G.peal?.active) { const m = Math.max(0, Math.round(G.peal.height)); if (m !== el.m) { el.m = m; el.tall.children[0].textContent = m; } const w = G.peal.water < 12 ? 'The sea is close' : G.peal.best > 0 ? `best ${Math.round(G.peal.best)} m` : 'metres'; if (w !== el.w) { el.w = w; el.tall.children[1].textContent = w; el.tall.classList.toggle('near', G.peal.water < 12); } }
      if (chainT > 0 && (chainT -= real) <= 0) el.chain.classList.remove('done'); touch?.frame();
    },
  };
}
