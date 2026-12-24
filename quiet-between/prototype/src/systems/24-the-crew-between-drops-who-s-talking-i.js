// ================================================================ THE CREW BETWEEN DROPS: who's talking in the mess, how they grow, how the tug looks
// crew levels: every three drops they come down on, they get better at what they do (Sealer grows with the tug's runs)
function crewLvl(n) { if (n === 'SEALER') return 1 + Math.min(3, Math.floor((SAVE.runs || 0) / 4)); const k = { NOOR: 'noor', RUSLAN: 'ruslan', MIRIAM: 'miriam' }[n]; return 1 + Math.min(3, Math.floor(((SAVE.crewDrops || {})[k] || 0) / 3)); }
const LVL_TXT = { NOOR: ['marks salvage, swaps a filter', 'also marks lockers and caches', 'swaps your filter twice', 'sees the whole site'], RUSLAN: ['fights beside you', 'hits harder', 'takes more punishment', 'hits like a door'], MIRIAM: ['+20% salvage', '+25% and finds caches', '+30%', '+35%'], SEALER: ['tug takes 30%', 'tug takes 29%', 'tug takes 28%', 'tug takes 27%'] };
// conversations in the mess after a drop: two of them, you can listen or put a word in
const SCENES = [
  { id: 'lost', who: ['SEALER', 'NOOR'], cond: d => d.lost, lines: [['SEALER', 'Four hundred kilos of voyage alloy, Noor. On a planet. In a storm.'], ['NOOR', 'And one convict, in the skiff, breathing. Do the sums again.'], ['SEALER', 'I did. The convict doesn\'t sell.']],
    join: [['"I\'d leave it again."', [['NOOR', 'Good.'], ['SEALER', 'Captain Sealer will be in his bunk, grieving.']], 'noor'], ['"Next time I\'ll make it."', [['NOOR', 'No, you won\'t. Not if I\'m on the radio.']], null]] },
  { id: 'pushed', who: ['NOOR', 'RUSLAN'], cond: d => d.pushed, lines: [['NOOR', 'One more room. She went down one more room with a filter at forty percent.'], ['RUSLAN', 'And came back with a navigation core.'], ['NOOR', 'And came back. That\'s the bit I\'m talking about.']],
    join: [['"It was worth it."', [['RUSLAN', 'Hm. It was.'], ['NOOR', 'You two deserve each other.']], 'ruslan'], ['"You\'re right. I pushed it."', [['NOOR', '...Thank you.']], 'noor']] },
  { id: 'log', who: ['MIRIAM', 'SEALER'], cond: d => d.log, lines: [['MIRIAM', 'Desmond, how long have you flown the coast?'], ['SEALER', 'Long enough to know that question ends with me flying somewhere forbidden.'], ['MIRIAM', 'Hold for the second launch. That\'s what the radio said, the night of the Drowning. There was no second launch.']],
    join: [['"Then where did the first one go?"', [['MIRIAM', 'Up. To the domes on the hill. And then to orbit.'], ['SEALER', 'I\'m going to make tea. I\'m going to make a lot of tea.']], 'miriam'], ['Just listen.', [], null]] },
  { id: 'hurt', who: ['RUSLAN', 'NOOR'], cond: () => Object.keys(SAVE.injured || {}).length > 0, lines: [['NOOR', 'Hold still. I said hold still.'], ['RUSLAN', 'I\'m holding still. This is me holding still.'], ['NOOR', 'This is you being a wall with opinions.']],
    join: [['"How bad?"', [['NOOR', 'Bad enough to sit one out. Not bad enough to stop complaining.']], null], ['"That one was on me."', [['RUSLAN', '...No. It was on them. You counted them, I heard.']], 'ruslan']] },
  { id: 'boss', who: ['RUSLAN', 'SEALER'], cond: d => d.boss, lines: [['SEALER', 'They say you put down the boss of that site. With your hands.'], ['RUSLAN', 'With the floor. She uses the floor.'], ['SEALER', 'I don\'t want to know. I want to know a little.']],
    join: [['"Gravity does the work. I just introduce people to it."', [['RUSLAN', 'Hm.'], ['SEALER', 'Write that down. No, don\'t, the Concession reads our logs.']], 'ruslan'], ['Say nothing.', [], null]] },
  { id: 'debt', who: ['SEALER', 'MIRIAM'], cond: () => (SAVE.remit || 0) > 0 || (SAVE.debtPaid || 0) > 0, lines: [['SEALER', 'She\'s paying into the book, Miriam. Remission. Years off.'], ['MIRIAM', 'Forty years is a long time to buy back by the hour.'], ['SEALER', 'Everything up here is bought by the hour. That\'s the point of the hours.']],
    join: [['"I\'ve got time."', [['MIRIAM', 'That\'s the one thing they made sure you have.']], 'miriam'], ['"It\'s not for me. It\'s for the tug."', [['SEALER', '...Captain Sealer has something in his eye. It\'s rust. Leave him.']], 'sealer']] },
  { id: 'lowmarket', who: ['NOOR', 'MIRIAM'], cond: () => (SAVE.runs || 0) >= 3 && !SAVE.hala, lines: [['MIRIAM', 'Your cousin. What was her name?'], ['NOOR', 'Why? You\'ll put it on a list?'], ['MIRIAM', 'Somebody should. The Roll only takes the ones they choose.']],
    join: [['Ask Noor her cousin\'s name.', [['NOOR', '...Not to you.'], ['NOOR', 'Maybe one day.']], 'noor'], ['Leave them to it.', [], null]] },
];
function sceneTick() {
  if (!TG || G.phase !== 'play' || G.cut || G.choosing || G.panelOpen || TUGX.scene) return; const d = SAVE.lastDrop, seen = SAVE.scenes || {}; if (!d) return;
  // one about the drop; then, if she stays a while, one about nothing much (28d). What Ruslan has to say about the crate doesn't wait for either
  const paper = !!SAVE.crateRead && !SAVE.landing && !seen['t-certificate'], first = SAVE.sceneFor !== d.id; if (!paper && !first && (SAVE.sceneFor2 === d.id || G.t < (TUGX.sceneT || 0) + 45 || captionsBusy())) return; if (paper && captionsBusy()) return;
  if (player.z > 0 || player.z < -8) return; // in the mess
  const sc = SCENES.find(s => !seen[s.id] && (paper ? s.id === 't-certificate' : first || s.lore) && s.cond(d) && s.who.every(n => CREW[n] && !CREW[n].injured || n === 'RUSLAN' && s.id === 'hurt'));
  if (paper) { if (!sc) return; } else if (first) SAVE.sceneFor = d.id; else SAVE.sceneFor2 = d.id; TUGX.sceneT = G.t; saveGame(); if (!sc) return; TUGX.scene = sc;
  const [a, b] = sc.who.map(n => CREW[n]); for (const [c, x, z] of [[a, -1.1, -3.4], [b, 1.1, -3.4]]) { if (!c || c.injured) continue; c.path = null; c.x = x; c.z = z; c.talking = G.t + 20; c.yaw = x < 0 ? Math.PI / 2 : -Math.PI / 2; }
  say(...sc.lines.map(([w, t]) => L(w, t)), { fn: () => choose('Put a word in?', sc.join.map(([t, rep, who]) => ({ text: t, fn: () => { SAVE.scenes = { ...(SAVE.scenes || {}), [sc.id]: 1 };
    if (who && (SAVE.loyal[who] || 0) < 3) SAVE.loyal[who] = (SAVE.loyal[who] || 0) + 1; saveGame(); if (rep.length) say(...rep.map(([w, x]) => L(w, x))); if (sc.learn) learn(sc.learn); TUGX.sceneT = G.t; TUGX.scene = null; } }))) });
}
// the tug's look: paint, the name plate, the posters, what's on the mess table. Saved; the paint shows in orbit and on the skiff
const LOOKS = { paint: [['Patched grey', 0xa09a84], ['Concession yellow', 0xc8a040], ['Outworks rust', 0x8a4a2a], ['Cordon blue', 0x3a5a86], ['Harbor teal', 0x2f6a6a]],
  plate: ['SECOND OPINION', 'THE OPINION', 'S.O. · HARBOR RUN', 'SECOND OPINION · PAID'], table: ['Tea and cards', 'Salvage charts', 'Nothing. Sealer cleaned', 'Noor\'s rig parts'] };
const tugLook = () => ({ paint: 0, plate: 0, table: 0, ...(SAVE.look || {}) });
function lookPanel() { openPanel('The tug\'s look', body => { const L_ = tugLook();
  body.innerHTML = Object.entries({ paint: 'Hull paint', plate: 'Name plate', table: 'The mess table' }).map(([k, t]) => `<div class="psec">${t}</div><div class="cards">${LOOKS[k].map((o, i) => { const name = Array.isArray(o) ? o[0] : o, locked = k === 'plate' && i === 3 && (SAVE.debt ?? 4000) > 0;
    return `<div class="gc${L_[k] === i ? ' sel' : ''}${locked ? ' owned' : ''}" data-k="${k}" data-i="${i}" style="cursor:pointer">${k === 'paint' ? `<div style="height:18px;border-radius:4px;background:#${o[1].toString(16).padStart(6, '0')}"></div>` : ''}<h4>${name}</h4>${locked ? '<p>When Sealer\'s debt is paid.</p>' : ''}</div>`; }).join('')}</div>`).join('') + '<p style="opacity:.7">The paint shows on the hull in orbit and on the skiff. The rest you\'ll see when you next come aboard.</p>';
  body.querySelectorAll('.gc[data-k]').forEach(el => el.onclick = () => { const k = el.dataset.k, i = +el.dataset.i; if (k === 'plate' && i === 3 && (SAVE.debt ?? 4000) > 0) return; SAVE.look = { ...tugLook(), [k]: i }; saveGame(); SFX.ui(); G.panelRender(body); }); }); }
const paintHex = () => LOOKS.paint[tugLook().paint][1];
