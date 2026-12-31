// The Brightwater device: each player's own management/journal menu, opened with ☰ (Menu / Tab / P).
// It lives inside that player's viewport and never pauses the other player or the world.
// LB/RB (or Q/R, or tap) switch tabs; stick/D-pad choose; A/X confirm; B or ☰ close.
import { todayRows, mapPins } from '../sim/guide.js';
import { canPrompt, promptInstall, installSteps } from './install.js';
import { SKILLS } from '../sim/skills.js';
import { crest } from './brand.js';
const CREST = crest(30);
import { FISH } from '../data/fish.js';
import { WAYPOSTS } from '../sim/wayposts.js';
import { BUILD, BUSINESSES, RESEARCH, BLUEPRINTS } from '../data/progression.js';
import { ITEMS, EQUIPMENT } from '../data/items.js';
import { SPECIES } from '../data/species.js';
import { NPC_BY_ID } from '../data/npcs.js';
import { DISCOVERIES, BUILDINGS, ROADS, WORLD } from '../world/layout.js';
import { CLUES } from '../sim/story.js';
import { PAINTS } from '../sim/vehicles.js';
import { save } from '../core/state.js';
import { icon } from './icons.js';
import { saveFile, SAVE_MSG } from '../core/files.js';
import { REBIND, kb1Code, keyLabel as codeLabel, bindKb1, applyKb1 } from '../input/input.js';
import { fmt, glyph, label as keyLabel, CONTROLS, kind as srcKind } from './glyphs.js';
import { navigate } from './dialogue.js';
import { fmtMoney, fmtTime, nWord } from '../core/util.js';
import { firstName } from '../core/names.js';
import { HELP } from '../sim/tutorial.js';

const TABS = [
  ['today', 'Today'], ['map', 'Map'], ['journal', 'Journal'], ['almanac', 'Almanac'], ['friends', 'Friends'], ['catalogue', 'Catalogue'], ['cozy', 'Cozy'], ['pack', 'Pack'], ['skills', 'Skills'], ['calendar', 'Calendar'], ['contracts', 'Contracts'], ['build', 'Build'], ['business', 'Business'],
  ['research', 'Research'], ['fabricate', 'Fabricate'], ['garage', 'Garage'], ['sanctuary', 'Sanctuary'], ['help', 'How to Play'], ['settings', 'Settings'],
];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const PRICE_NAMES = (id) => BUSINESSES[id].prices;

export class Device {
  constructor(game) { this.game = game; this.ui = {}; }
  tabName(id) { const t = TABS.find((x) => x[0] === id); return t ? t[1] : id; }
  /** Tabs this player can see right now (the busier ones wait until they're useful). */
  tabs(p) { const T = this.game.tutorial; return T ? TABS.filter(([id]) => T.tabOpen(p, id)) : TABS; }
  el(p) {
    let u = this.ui[p.slot];
    if (!u) {
      const el = document.createElement('div'); el.className = 'device interactive'; this.game.ui.appendChild(el);
      u = this.ui[p.slot] = { el, tab: 'today', sel: 0 };
      el.addEventListener('click', (e) => {
        const t = e.target.closest('[data-t]'); if (t) { u.tab = t.dataset.t; u.sel = 0; this.game.audio.sfx('tick'); return; }
        const r = e.target.closest('[data-i]'); if (r) { u.sel = +r.dataset.i; u.touchSel = true; this.activate(p); return; }
        if (e.target.closest('.dev-close')) this.close(p);
      });
      // desktop: the mouse highlights what it points at, like the stick does
      // a mouse wheel over the tab row scrolls it sideways
      el.addEventListener('wheel', (e) => { const t = e.target.closest('.dev-tabs'); if (t && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { t.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
      el.addEventListener('mousemove', (e) => { const r = e.target.closest('[data-i]'); if (r && +r.dataset.i !== u.sel) { u.sel = +r.dataset.i; u.touchSel = true; } });
    }
    return u;
  }
  open(p, tab) {
    if (p.dialog) return;
    const u = this.el(p); u.tab = tab || u.tab || 'map'; u.sel = 0; u.grace = 0.15;
    p.menuOpen = true; this.game.audio.sfx('click');
  }
  close(p) { p.menuOpen = false; p.uiGrace = 0.25; const u = this.ui[p.slot]; if (u) u.el.classList.remove('on'); }
  update(dt) {
    const g = this.game;
    if (this.box && this.box.owner && !g.players.includes(this.box.owner) && this.box.done) this.box.done(); // its owner left the game: nobody else could close it
    for (const p of g.players) {
      if (!p) continue;
      const s = p.input;
      if (this.boxInput(p, dt)) { if (p.menuOpen) this.render(p); continue; }
      if (s.pressed.view && !p.menuOpen && !p.dialog && !p.photo) { g.views.mode = g.views.mode === 'split' ? 'dynamic' : 'split'; g.state.settings.split = g.views.mode; g.toast(p, g.views.mode === 'split' ? 'Split screen: always' : 'Split screen: dynamic'); }
      if (!p.menuOpen) { if (s.pressed.menu && !p.dialog && !(p.uiGrace > 0)) this.open(p); continue; }
      const u = this.el(p);
      u.grace -= dt;
      if (u.grace <= 0) {
        if (s.pressed.menu) { this.close(p); continue; }
        const rows = this.rows(p, u.tab);
        const r = navigate(p, u, Math.max(1, rows.length), dt);
        // LB / RB, the D-pad's left / right or a sideways flick of the stick change tab
        if (s.pressed.lb || s.pressed.rb || r === 'left' || r === 'right') {
          const d = (s.pressed.lb || r === 'left') ? -1 : 1, TS = this.tabs(p), i = Math.max(0, TS.findIndex((t) => t[0] === u.tab));
          u.tab = TS[(i + d + TS.length) % TS.length][0]; u.sel = 0; g.audio.sfx('tick');
        }
        else if (r === 'ok') this.activate(p);
        else if (r === 'back') { this.close(p); continue; }
        else if (s.pressed.tool) { const sel = rows[u.sel]; if (sel && sel.alt) sel.alt(); }
      }
      this.render(p);
    }
  }
  activate(p) {
    const u = this.ui[p.slot], rows = this.rows(p, u.tab), r = rows[u.sel];
    if (!r || !r.fn) return;
    if (r.disabled) { this.game.toast(p, r.disabled === true ? 'Not available.' : r.disabled); this.game.audio.sfx('tick'); return; }
    this.game.audio.sfx('click'); r.fn();
  }
  // ------------------------------------------------------------------ content
  rows(p, tab) {
    const list = this['t_' + tab] ? this['t_' + tab](p) : [], out = []; let pend = null;
    for (const r of list) { if (!r) continue; if (!r.label) { pend = pend ? pend + ' · ' + r.head : r.head; continue; } if (pend) { r.head = r.head ? pend + ' · ' + r.head : pend; pend = null; } out.push(r); }
    if (pend) out.push({ head: pend, label: '—' });
    return out;
  }
  t_map(p) {
    const g = this.game, rows = [];
    rows.push({ label: '📍 You', sub: p.loc === 'world' ? `${Math.round(p.pos.x)}, ${Math.round(p.pos.z)}` : 'Indoors' });
    if (g.weather) rows.push({ label: `Today: ${g.weather.forecastText(g.weather.today)}`, sub: `Tomorrow: ${g.weather.forecastText()}` });
    rows.push({ label: p.rec.pin ? `📍 Pinned: ${p.rec.pin.name}` : '📍 Pin a place…', sub: p.rec.pin ? 'Choose to change or clear it.' : 'Mark a building, waypost, discovery, your vehicle or right here – it shows on the compass.', fn: () => { this.close(p); g.nav.menu(p); } });
    if (g.together) rows.push(...g.together.rows(p));
    if (g.notice) rows.push(...g.notice.rows(p));
    if (g.raising) rows.push(...g.raising.rows());
    if (g.invites) rows.push(...g.invites.rows()); if (g.squabbles) rows.push(...g.squabbles.rows()); if (g.moods) rows.push(...g.moods.rows()); if (g.habits) rows.push(...g.habits.rows()); if (g.works) rows.push(...g.works.rows()); if (g.herds) rows.push(...g.herds.rows());
    if (g.moving) rows.push(...g.moving.rows());
    if (g.yard && g.yard.rows) rows.push(...g.yard.rows());
    if (g.groves) rows.push(...g.groves.rows());
    if (g.anglers) rows.push(...g.anglers.rows());
    if (g.twins) rows.push(...g.twins.rows(p));
    if (g.pois) rows.push(...g.pois.rows(p));
    else { const q = g.partnerOf(p); if (q) rows.push({ label: `👥 ${q.name}`, sub: q.loc === 'world' ? `${Math.round(Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z))}m away` : `inside (${q.loc})` }); }
    return rows;
  }
  t_journal(p) {
    const g = this.game, st = g.state, rows = [];
    // Leads: what you've picked up so far. Nothing is forced; follow the mystery, pin one lead, or ignore them all.
    const leads = g.story.leads(p);
    if (leads.length) {
      const fol = !!p.rec.followStory;
      rows.push({ head: 'Leads', label: fol ? '🧭 Following the mystery' : '🧭 Follow the mystery', sub: fol ? 'The next lead shows at the top of the screen and on the compass. Choose to stop.' : 'Show the nearest lead at the top of the screen and on the compass.', right: fol ? 'Stop' : 'Follow', fn: () => { p.rec.followStory = !fol; if (p.rec.followStory) p.rec.track = null; } });
      for (const [, text, at] of leads) rows.push({ label: `🔎 ${text}`, sub: at ? 'Choose to pin it on your compass.' : '', fn: at ? () => g.nav.setPin(p, at[0], at[1], text.length > 40 ? text.slice(0, 38) + '…' : text) : null });
    } else rows.push({ head: 'Leads', label: 'Nothing to chase just now', sub: 'Talk to people and look around. New leads turn up here.' });
    for (const [id, c] of Object.entries(CLUES)) rows.push({ label: `${st.clues[id] ? '🧩' : '◻'} ${st.clues[id] ? c.name : 'Unknown clue'}`, sub: st.clues[id] ? c.text : '' });
    const act = g.quests.active(), doneQ = Object.entries(st.quests || {}).filter(([, q]) => q.done).map(([id]) => g.quests.def(id).title);
    act.forEach(({ id, d, step }, i) => rows.push({ head: i === 0 ? `Requests${doneQ.length ? ` · ${doneQ.length} done` : ''}` : undefined, label: `📜 ${d.title}${p.rec.track === id ? ' · tracking' : ''}`, sub: `${NPC_BY_ID[d.npc].name}: ${step ? step.text : ''}`, right: p.rec.track === id ? 'Untrack' : 'Track', fn: () => g.quests.track(p, id) }));
    if (!act.length) rows.push({ head: `Requests${doneQ.length ? ` · ${doneQ.length} done` : ''}`, label: doneQ.length ? doneQ.join(' · ') : 'No requests yet', sub: 'Plenty of residents could use a hand. Talk to them and ask.' });
    const found = DISCOVERIES.filter((d) => st.discovered[d.id]);
    rows.push({ head: `Discoveries ${found.length}/${DISCOVERIES.length}`, label: found.map((d) => d.name).join(' · ') || 'None yet', sub: '' });
    const fl = st.fishLog || {}; rows.push({ head: `Fish ${Object.keys(fl).length}/${Object.keys(FISH).length}`, label: Object.keys(FISH).map((k) => fl[k] ? `${ITEMS[k].name} ×${fl[k]}` : '???').join(' · '), sub: fl.moonscale ? 'Even the Moonscale. Rosalind is speechless.' : 'Ask Rosalind at the pier for a rod and tips.' });
    const obs = Object.entries(st.wildlife.observed).map(([sid, o]) => `${SPECIES[sid].name} ${Object.keys(o).length}/${SPECIES[sid].observe.length}`);
    rows.push({ label: 'Field notes', sub: obs.join(' · ') || 'Use the Field Lens ([tool]) on wildlife.' });
    if (!this.mapURL) this.mapURL = this.drawMap();
    rows.push(...g.treasure.rows(this.mapURL));
    rows.push({ head: 'Brightwater bulletin' });
    for (const l of st.log.slice(0, 8)) rows.push({ label: l.text, sub: `Day ${l.day} · ${fmtTime(l.hour)}${l.by !== null && l.by !== undefined ? ' · ' + (g.players[l.by] ? g.players[l.by].name : '') : ''}` });
    rows.push({ head: 'Your notes' });
    for (const j of p.rec.journal.slice(0, 6)) rows.push({ label: j.text, sub: `Day ${j.day}` });
    return rows;
  }
  t_almanac() { return this.game.almanac.rows(); }
  t_cozy() { return this.game.cozy.rows(); }
  t_today(p) { return todayRows(this.game, p); }
  t_catalogue(p) { return this.game.collect.rows(p); }
  t_friends(p) { return this.game.friends.rows(p); }
  t_calendar() { const g = this.game; return [...(g.seasons ? g.seasons.rows() : []), ...(g.calendar ? g.calendar.rows() : [])]; }
  t_skills(p) {
    const g = this.game, S = g.skills, rows = [];
    rows.push({ head: `${p.name}'s skills · perks unlock at levels 2, 3 and 4` });
    for (const [k, s] of Object.entries(SKILLS)) {
      const pr = S.progress(p, k);
      rows.push({ label: `${s.icon} ${s.name} · level ${pr.lv}${pr.hi ? '' : ' (master)'}`, right: pr.hi ? `${pr.xp}/${pr.hi} xp` : `${pr.xp} xp`, bar: pr.frac,
        sub: s.perks.map(([lv, , name, text]) => `${pr.lv >= lv ? '✅' : '🔒'} ${name} (L${lv}): ${text}`).join('  ') + `  ·  Earn it by: ${s.how}.` });
    }
    return rows;
  }
  t_pack(p) {
    const g = this.game, rows = [];
    rows.push({ head: `Equipment · health ${p.rec.health}/${p.rec.maxHealth}` });
    p.rec.equipment.forEach((e) => rows.push({ icon: EQUIPMENT[e].icon, label: EQUIPMENT[e].name + (p.equipped() === e ? ' · equipped' : ''), sub: EQUIPMENT[e].desc, fn: EQUIPMENT[e].passive ? null : () => { const list = p.rec.equipment.filter((x) => !EQUIPMENT[x].passive); p.rec.equip = list.indexOf(e); g.toast(p, `Equipped ${EQUIPMENT[e].name}`); } }));
    rows.push({ head: 'Items' });
    const inv = Object.entries(p.rec.inv).filter(([k, n]) => ITEMS[k] && n > 0);
    if (!inv.length) rows.push({ label: 'Your pack is empty.' });
    for (const [k, n] of inv) {
      const it = ITEMS[k], edible = g.kitchen.isEdible(k);
      rows.push({ icon: it.icon, label: `${it.name} ×${n}`, sub: it.desc + (edible ? ' ([jump] eat)' : ''), fn: edible ? () => g.kitchen.eat(p, k) : null });
      if (q(g, p) && !it.key) rows[rows.length - 1].alt = () => this.giveTo(p, k);
    }
    if (q(g, p)) rows.push({ label: `Hand items to ${g.partnerOf(p).name}`, sub: 'Stand close, then choose an item and press [tool].', disabled: 'Choose an item, then press [tool]' });
    return rows;
  }
  giveTo(p, k) { const g = this.game, o = g.partnerOf(p); if (!o || Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) > 4 || o.loc !== p.loc) { g.toast(p, 'Stand next to your partner to hand things over.'); return; } p.give(k, -1); o.give(k, 1); g.toast(o, `${p.name} handed you ${ITEMS[k].name}.`); g.toast(p, `Gave ${ITEMS[k].name} to ${o.name}.`); }
  t_contracts(p) {
    const g = this.game, C = g.contracts, rows = [];
    const mine = C.mine(p);
    const slots = g.standing ? g.standing.contractSlots() : 3;
    rows.push({ head: `Your contracts (${mine.length}/${slots}) · completed ${g.state.contracts.completed}` });
    for (const c of mine) rows.push({ label: c.title, sub: `${c.desc} · ${fmtMoney(c.reward)}${c.type === 'delivery' ? ` · ${c.delivered}/${c.count}` : ''}`, right: 'Abandon', fn: () => { C.abandon(c); C.rebuildWorld(); g.toast(p, 'Contract abandoned.'); } });
    const open = g.state.contracts.list.filter((c) => c.status === 'open');
    rows.push({ head: 'Available' });
    if (!open.length) rows.push({ label: 'No contracts right now. New ones are posted each morning.' });
    for (const c of open) rows.push({ label: c.title, sub: `${c.desc} · ${fmtMoney(c.reward)}`, right: 'Accept', disabled: mine.length >= slots ? `You already have ${slots} contracts.` : null, fn: () => C.accept(c, p) });
    const theirs = g.state.contracts.list.filter((c) => c.status === 'active' && c.by !== p.slot);
    if (theirs.length) { rows.push({ head: 'Partner\'s contracts' }); for (const c of theirs) rows.push({ label: c.title, sub: `${g.players[c.by] ? g.players[c.by].name : 'Partner'} · ${fmtMoney(c.reward)}` }); }
    return rows;
  }
  t_build(p) {
    const g = this.game, E = g.economy, st = g.state, rows = [];
    rows.push({ head: 'Build anywhere' });
    const hd = g.houses && g.houses.decorAt(p.loc);
    const own = g.houses ? g.houses.ownedIds() : ['home'];
    rows.push({ label: '🏡 Furniture arrangements', sub: 'Five ready-made looks for your house (Cosy Cottage, Reading Nook, Garden Room, Entertainer, Pet Paradise). Switch or undo any time.', fn: () => { g.device.close(p); const pickH = (id) => g.houses.decorAt(id).arrangeMenu(p, false); if (hd && hd.owned()) pickH(p.loc); else if (own.length < 2) pickH('home'); else p.dialog = { kind: 'shop', title: 'Furniture arrangements', sub: 'Which house?', sel: 0, text: 'You can rearrange from anywhere.', options: [...own.map((id) => ({ label: g.houses.name(id), fn: () => pickH(id) })), { label: 'Cancel', fn: () => g.dialogue.close(p) }] }; } });
    if (hd && hd.owned()) rows.push({ label: '🛋️ Decorate the house', sub: `Furniture, rugs, lamps and pet beds; wallpaper, floors and trim · ${nWord(hd.data.items.length, 'piece')} · comfort ${g.comfort()}`, fn: () => { g.device.close(p); hd.open(p); } });
    else rows.push({ label: '🔨 Enter build mode', sub: `Bounce pads, ramps, race rings, a ball and goals, fireworks, campfires and decorations · ${(st.build ? st.build.placed.length : 0)} placed`, right: p.loc === 'world' ? '' : 'Outdoors or at home', disabled: p.loc !== 'world' ? 'Go outside first' : null, fn: () => { g.device.close(p); g.builder.open(p); } });
    rows.push({ head: `Brightwater projects · ${fmtMoney(st.funds)}` });
    for (const [id, b] of Object.entries(BUILD)) {
      const why = E.canBuild(id), cons = (st.property.construction || {})[id];
      const mats = Object.entries(b.mats).map(([m, n]) => `${n}× ${ITEMS[m].name}`).join(', ');
      rows.push({ label: `${b.name}`, sub: `${b.desc}${mats ? ' · ' + mats : ''}`, right: E.isBuilt(id) ? '✓ Built' : cons ? `⏳ ${Math.max(0, (cons.done - (st.day * 24 + st.hour))).toFixed(1)}h` : fmtMoney(b.cost), disabled: why, fn: () => E.build(id, p) });
    }
    return rows;
  }
  t_business(p) {
    const g = this.game, E = g.economy, st = g.state, rows = [];
    rows.push({ head: `${g.standing ? `${g.standing.name()} · ` : ''}reputation ${Math.round(st.reputation)} · funds ${fmtMoney(st.funds)}` });
    for (const [id, def] of Object.entries(BUSINESSES)) {
      const b = E.biz(id), ready = E.bizReady(id);
      if (!ready) { rows.push({ label: def.name, sub: `Build the ${BUILD[def.needs].name} to open. ${def.desc}`, right: 'Locked' }); continue; }
      const staff = b.staff.map((n) => firstName(NPC_BY_ID[n])).join(', ') || 'no staff (only earns while you\'re nearby)';
      rows.push({ head: def.name });
      rows.push({ label: b.open ? 'Open for business' : 'Closed', sub: `Today ${fmtMoney(b.today)} · total ${fmtMoney(b.earned)} · served ${b.served} · rep ${Math.round(b.reputation)}`, right: b.open ? 'Close' : 'Open', fn: () => { b.open = !b.open; g.log(`${def.name} ${b.open ? 'opened' : 'closed'}.`, p); if (id === 'courier') E.updateCourierVan(); } });
      rows.push({ label: `Pricing: ${PRICE_NAMES(id)[b.price]}`, sub: 'Lower prices bring more customers and reputation; higher prices earn more each.', right: 'Change', fn: () => { b.price = (b.price + 1) % 3; } });
      rows.push({ label: `Staff: ${staff}`, sub: `Hire residents by talking to them (they need to like you). Role: ${def.roles.join(', ')}.` });
    }
    const lab = st.flags.labStaff; rows.push({ head: 'Research lab' }); rows.push({ label: lab ? `Assistant: ${NPC_BY_ID[lab].name}` : 'No research assistant', sub: 'An assistant speeds up research while you\'re out.' });
    return rows;
  }
  t_research(p) {
    const g = this.game, E = g.economy, st = g.state, R = st.research, rows = [];
    if (!E.isBuilt('researchDesk')) rows.push({ label: 'No Research Desk yet', sub: 'Build one in the workshop (Build tab).' });
    if (R.active) { const r = RESEARCH[R.active]; rows.push({ head: 'In progress', label: r.name, sub: `${R.progress.toFixed(1)} / ${r.hours} hours · assist at the desk to speed it up`, bar: R.progress / r.hours }); }
    rows.push({ head: 'Projects' });
    { const T = g.treasure, why = T.canDecipher(p), n = E.sharedCount('old_chart');
      if (n || T.T.dec) rows.push({ label: '🗺️ Decipher an Old Chart', sub: T.T.dec ? 'Deciphering… assist at the desk to speed it up.' : `You have ${n}. Two hours; the sketch and riddle go into the journal.`, right: '2h', disabled: why, fn: () => T.decipher(p) }); }
    for (const [id, r] of Object.entries(RESEARCH)) {
      const s = E.researchState(id);
      if (s.hidden && !st.research.done[id]) { rows.push({ label: '??? Unknown sample', sub: 'Find something new out in the world.' }); continue; }
      rows.push({ label: r.name, sub: r.desc + (s.ok ? '' : ` · ${s.why}`), right: st.research.done[id] ? '✓' : `${r.hours}h`, disabled: s.ok ? null : s.why, fn: () => E.startResearch(id, p) });
    }
    return rows;
  }
  t_fabricate(p) {
    const g = this.game, E = g.economy, st = g.state, rows = [];
    const here = p.loc === 'workshop';
    rows.push({ head: E.isBuilt('fabricator') ? (here ? 'Fabricator' : 'Fabricator (go to the workshop to use it)') : 'Build a Fabricator in the workshop' });
    for (const [id, b] of Object.entries(BLUEPRINTS)) {
      const known = id === 'wrench' || st.flags['bp_' + id];
      const mats = Object.entries(b.mats).map(([m, n]) => `${n}× ${ITEMS[m].name}`).join(', ');
      const own = p.rec.equipment.includes(id);
      rows.push({ icon: EQUIPMENT[id].icon, label: known ? b.name : '??? Unknown blueprint', sub: known ? `${EQUIPMENT[id].desc} · ${fmtMoney(b.cost)}${mats ? ' + ' + mats : ''}` : 'Research unlocks blueprints.', right: own ? '✓ Owned' : '', disabled: !known ? 'Research it first.' : own ? 'You already have one.' : !(E.isBuilt('fabricator') || id === 'wrench') ? 'Needs a Fabricator.' : !here ? 'Go to the workshop.' : null, fn: () => E.fabricate(id, p) });
    }
    return rows;
  }
  t_garage(p) {
    const g = this.game, st = g.state, rows = [], bay = g.economy.isBuilt('bay');
    rows.push({ head: bay ? 'Garage Bay' : 'Build the Garage Bay to customise vehicles' });
    for (const v of g.vehicles.owned()) {
      rows.push({ label: `${v.spec.name}${v.company ? ' (courier van)' : ''}`, sub: `Paint: ${v.paint}${v.upgrades.chrome ? ' · brass trim' : ''}${v.upgrades.turbo ? ' · Resonance Turbo' : ''}` });
      rows.push({ label: '  ↳ Repaint', sub: 'Cycle colour · ◈30', disabled: bay ? null : 'Needs the Garage Bay', fn: () => { if (st.funds < 30) return g.toast(p, 'Needs ◈30'); g.addFunds(-30, 'Repaint'); g.vehicles.repaint(v, PAINTS[(PAINTS.indexOf(v.paint) + 1) % PAINTS.length]); } });
      if (!v.upgrades.chrome) rows.push({ label: '  ↳ Brass trim', sub: 'Gleaming fittings · ◈80 + 1 Brass', disabled: bay ? null : 'Needs the Garage Bay', fn: () => { if (st.funds < 80 || g.economy.sharedCount('brass') < 1) return g.toast(p, 'Needs ◈80 and 1 Brass'); g.addFunds(-80, 'Brass trim'); g.economy.takeShared('brass', 1); v.upgrades.chrome = true; g.vehicles.repaint(v, v.paint); } });
      if (st.flags.turbo && !v.upgrades.turbo) rows.push({ label: '  ↳ Fit Resonance Turbo', sub: 'Faster acceleration and top speed.', disabled: bay ? null : 'Needs the Garage Bay', fn: () => { v.upgrades.turbo = true; g.toast(p, 'Turbo fitted!'); } });
    }
    return rows;
  }
  t_sanctuary(p) {
    const g = this.game, st = g.state, rows = [];
    rows.push({ head: g.economy.isBuilt('habitat') ? `Sanctuary residents (${st.wildlife.residents.length})` : 'Build a Habitat Pen to give wildlife a home' });
    for (const r of st.wildlife.residents) rows.push({ label: `${r.baby ? 'Young ' : ''}${SPECIES[r.sid].name}`, sub: SPECIES[r.sid].abilityText });
    const friends = Object.entries(st.wildlife.friends).filter(([, f]) => f >= 3);
    rows.push({ head: `Wild friends (${friends.length})`, label: 'Befriended wildlife may move into the sanctuary overnight, and families grow.', sub: 'Offer what they like ([act]), observe with the lens ([tool]), whistle ([up]) for your companion.' });
    for (const [sid, sp] of Object.entries(SPECIES)) {
      if (sp.hostile) continue;
      const o = Object.keys(st.wildlife.observed[sid] || {}).length;
      rows.push({ label: `${sp.name} · ${o}/${sp.observe.length} notes`, sub: o ? sp.blurb + ' Likes: ' + sp.likes.map((i) => ITEMS[i].name).join(', ') : 'Not yet observed.' });
    }
    return rows;
  }
  /** In-page text dialog (the artifact sandbox blocks prompt()). onOk(text) → true to close, or an error string. */
  codeBox(p, title, blurb, text, onOk, opts = {}) {
    const g = this.game;
    // one text box at a time: don't snatch it from your partner mid-sentence, and close your own old one properly
    // (just removing it used to leave its owner standing frozen for good)
    if (this.box && this.box.owner && this.box.owner !== p && this.box.owner.uiBox && g.players.includes(this.box.owner)) { g.toast(p, `${this.box.owner.name || 'Your partner'} is typing in a box right now. Try again when they're done.`); return; }
    if (this.box) { if (this.box.done) this.box.done(); else this.box.remove(); }
    const el = this.box = document.createElement('div'); el.className = 'codebox';
    el.innerHTML = `<div class="cb-card"><h3></h3><p></p><textarea spellcheck="false"></textarea><div class="cb-err"></div><div class="cb-row">${onOk ? `${opts.paste === false ? '' : '<button class="cb-paste">Paste</button>'}<button class="cb-ok">${opts.ok || 'Import'}</button>` : '<button class="cb-copy">Copy</button>'}<button class="cb-close">Close</button></div></div>`;
    el.querySelector('h3').textContent = title; el.querySelector('p').textContent = blurb;
    const ta = el.querySelector('textarea'); ta.value = text; ta.readOnly = !onOk;
    const done = () => { el.remove(); if (this.box === el) this.box = null; p.uiBox = false; p.uiGrace = 0.3; };
    // a controller can't click: B closes, A copies (or confirms), and the player stands still while it's up
    el.owner = p; el.grace = 0.2; el.done = done; p.uiBox = true;
    const btn = (c, fn) => { const b = el.querySelector(c); if (b) b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); };
    btn('.cb-close', done);
    btn('.cb-copy', () => { ta.select(); try { document.execCommand('copy'); } catch (e) { /* select is enough */ } try { navigator.clipboard.writeText(ta.value).catch(() => {}); } catch (e) { /* ignore */ } g.toast(p, 'Copied.'); });
    btn('.cb-paste', async () => { try { ta.value = await navigator.clipboard.readText(); } catch (e) { ta.focus(); el.querySelector('.cb-err').textContent = 'Long-press the box and choose Paste.'; } });
    btn('.cb-ok', () => { const r = ta.value.trim() ? onOk(ta.value) : opts.ok ? 'Write something first.' : 'Paste a code first.'; if (r === true) done(); else el.querySelector('.cb-err').textContent = r; });
    for (const ev of ['keydown', 'keyup', 'pointerdown', 'touchstart']) el.addEventListener(ev, (e) => e.stopPropagation());
    const pad = srcKind(p.source) === 'pad', hint = document.createElement('div'); hint.className = 'cb-hint';
    hint.innerHTML = fmt(p.source, onOk ? (pad ? '[jump] ' + (opts.ok || 'Import') + ' · [back] close · a controller can\'t type, so use the keyboard or touch to fill it in' : '') : '[jump] copy · [back] close');
    if (hint.innerHTML) el.querySelector('.cb-card').appendChild(hint);
    el.ok = () => { const b = el.querySelector(onOk ? '.cb-ok' : '.cb-copy'); if (b && b.click) b.click(); };
    g.ui.appendChild(el); if (!onOk) { ta.focus(); ta.select(); } else if (opts.ok) ta.focus();
  }
  /** Controller handling for the open code box. Returns true while it has this player's attention. */
  boxInput(p, dt) {
    const el = this.box; if (!el || el.owner !== p) return false;
    el.grace -= dt; if (el.grace > 0) return true;
    const s = p.input;
    if (s.pressed.back || s.pressed.menu) el.done();
    else if (s.pressed.jump || s.pressed.act) el.ok();
    return true;
  }
  t_help(p) {
    const g = this.game, T = g.tutorial, rows = [];
    const c = T && T.card(p);
    if (c) rows.push({ head: c.title, label: `👉 ${c.head}`, sub: c.text });
    rows.push({ head: 'How to Play' });
    for (const [ic, name, text] of HELP) rows.push({ label: `${ic} ${name}`, sub: text });
    if (T) rows.push({ head: 'Beginner tips', label: T.on(p) ? 'Hide the beginner tips' : 'Show beginner tips', sub: T.on(p) ? 'Hide the step-by-step card in the corner. You can bring it back here.' : 'Off by default. Shows a short card of first things to try, if you want a nudge.', fn: () => { if (T.on(p)) { T.skip(p); g.toast(p, 'Beginner tips hidden. Bring them back from How to Play.'); } else { T.replay(p); const l = g.playtest.learn(p); for (const k of Object.keys(l)) delete l[k]; g.state.settings.coach = true; } } });
    return rows;
  }
  t_settings(p) {
    const g = this.game, st = g.state, rows = [];
    rows.push({ head: `Wildborough · build ${typeof __BUILD__ !== 'undefined' ? __BUILD__ : 'dev'}` }); // eslint-disable-line no-undef
    rows.push({ label: 'Save now', sub: 'The game also autosaves every 90 seconds and when you leave.', fn: () => g.saveNow() });
    const pt = g.playtest, nNotes = pt.P.notes.length;
    rows.push({ head: 'Playtest', label: '📝 Leave a playtest note', sub: `Marks this moment with where you are and what you were doing.${srcKind(p.source) === 'kb1' ? ' Shortcut: F8.' : ''} ${nNotes} saved.`, fn: () => pt.open(p) });
    rows.push({ label: '📋 Copy playtest report', sub: `Your notes${pt.errors.length ? `, ${pt.errors.length} logged glitch${pt.errors.length > 1 ? 'es' : ''}` : ''} and play stats as text to send back.`, fn: () => { const t = pt.report(); this.codeBox(p, 'Playtest report', 'Copy this and send it to the team. Thank you for playing!', t, null); try { navigator.clipboard.writeText(t).then(() => g.toast(p, 'Report copied to clipboard.'), () => {}); } catch (e) { /* the dialog shows it */ } } });
    rows.push({ label: '💾 Save playtest report (.txt)', sub: 'A text file you can attach to a message or email.', fn: async () => { const r = await saveFile(`wildborough-playtest-day${st.day}.txt`, pt.report()); g.toast(p, r === 'saved' ? 'Report saved.' : SAVE_MSG[r] || 'Not saved.'); } });
    rows.push({ label: `Controls coach: ${pt.coachOn(p) ? 'showing' : 'hidden'}`, sub: 'The first-steps card in the corner of the screen.', fn: () => { const l = pt.learn(p); if (!pt.coachOn(p)) { for (const k of Object.keys(l)) delete l[k]; st.settings.coach = true; } else { l.done = 1; st.settings.coach = false; } } });
    const UI = [0.9, 1, 1.15, 1.3, 1.5];
    rows.push({ head: 'Accessibility', label: `Text & menu size: ${Math.round((st.settings.uiScale ?? 1) * 100)}%`, sub: 'Bigger is easier to read on a TV from the couch.', fn: () => { const i = UI.indexOf(st.settings.uiScale ?? 1); st.settings.uiScale = UI[(i + 1) % UI.length]; g.applyUiScale(); } });
    const A = st.settings, MT = [1, 1.5, 2.25];
    rows.push({ label: `Captions: ${A.captions ? 'on' : 'off'}`, sub: 'Residents\' chatter and important sounds (bells, thunder, fireworks) as text along the bottom of the screen.', fn: () => { A.captions = !A.captions; if (A.captions) g.caption(p, '[🔔 captions are on]'); } });
    rows.push({ label: `Message time: ${({ 1: 'normal', 1.5: 'longer', 2.25: 'longest' })[A.msgTime || 1]}`, sub: 'How long pop-up messages and captions stay on screen.', fn: () => { A.msgTime = MT[(MT.indexOf(A.msgTime || 1) + 1) % MT.length]; g.toast(p, 'Messages will stay up this long.'); } });
    rows.push({ label: `Colour-safe markers: ${A.colourSafe ? 'on' : 'off'}`, sub: 'Objective markers use shapes (▲ ■ ◆) as well as colours.', fn: () => { A.colourSafe = !A.colourSafe; g.applyUiScale(); } });
    rows.push({ label: `High contrast: ${A.contrast ? 'on' : 'off'}`, sub: 'Solid panels with dark text and firm outlines.', fn: () => { A.contrast = !A.contrast; g.applyUiScale(); } });
    rows.push({ label: `Reduced motion: ${A.reduceMotion ? 'on' : 'off'}`, sub: 'No sliding, pulsing or flashing in menus and messages, and a steadier camera.', fn: () => { A.reduceMotion = !A.reduceMotion; g.applyUiScale(); } });
    rows.push({ head: 'Game', label: `Pause while the device is open: ${st.settings.pauseMenu !== false ? 'on' : 'off'}`, sub: 'With two players, the world pauses only when both devices are open.', fn: () => { st.settings.pauseMenu = st.settings.pauseMenu === false; } });
    if (!g.mobile && document.documentElement.requestFullscreen) rows.push({ label: `Full screen: ${document.fullscreenElement ? 'on' : 'off'}`, sub: 'Best for playtesting on a desktop or TV.', fn: () => { try { const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); r && r.catch && r.catch(() => g.toast(p, 'Full screen isn\'t allowed here – try your browser\'s full-screen key (F11).')); } catch (e) { g.toast(p, 'Full screen isn\'t allowed here.'); } } });
    rows.push({ label: `Split screen: ${g.views.mode === 'split' ? 'always' : 'dynamic'}`, sub: 'Dynamic merges the screen when you\'re together (View button / M toggles).', fn: () => { g.views.mode = g.views.mode === 'split' ? 'dynamic' : 'split'; st.settings.split = g.views.mode; } });
    rows.push({ label: `Controller vibration: ${st.settings.rumble !== false ? 'on' : 'off'}`, fn: () => { st.settings.rumble = st.settings.rumble === false; if (st.settings.rumble) g.input.rumbleOff = false, g.input.rumble(p.source, 0.5, 200); } });
    rows.push({ label: `Invert camera Y: ${st.settings.invertY ? 'on' : 'off'}`, fn: () => { st.settings.invertY = !st.settings.invertY; } });
    const SENS = [0.5, 0.75, 1, 1.25, 1.5, 2], nextS = (v) => SENS[(SENS.indexOf(SENS.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a)) + 1) % SENS.length];
    rows.push({ label: `Camera speed (stick): ${Math.round((st.settings.camSens ?? 1) * 100)}%`, sub: 'How fast the right stick turns the camera.', fn: () => { st.settings.camSens = nextS(st.settings.camSens ?? 1); } });
    rows.push({ label: `Mouse sensitivity: ${Math.round((st.settings.mouseSens ?? 1) * 100)}%`, fn: () => { st.settings.mouseSens = nextS(st.settings.mouseSens ?? 1); } });
    rows.push({ label: `Mouse capture: ${st.settings.mouseCapture !== false ? 'click the view to look around' : 'off (drag to look)'}`, sub: 'Esc releases the mouse. Menus always give the cursor back.', fn: () => { st.settings.mouseCapture = st.settings.mouseCapture === false; if (st.settings.mouseCapture === false) g.input.releasePointer(); } });
    rows.push({ label: `Graphics: ${g.quality.label()}`, fn: () => { const o = ['auto', 'high', 'low']; st.settings.quality = o[(o.indexOf(st.settings.quality || 'auto') + 1) % 3]; g.quality.apply(); } });
    rows.push({ label: `Light beams: ${st.settings.beams === false ? 'off' : 'on'}`, sub: 'Sunbeams, lamp haze and the lighthouse beam. Turn off if the game feels slow.', fn: () => { st.settings.beams = st.settings.beams === false; g.quality.apply(); } });
    rows.push({ label: `Objective waypoint: ${st.settings.waypoints === false ? 'off' : 'on'}`, fn: () => { st.settings.waypoints = st.settings.waypoints === false; } });
    rows.push({ label: `Compass: ${st.settings.compass === false ? 'off' : 'on'}`, fn: () => { st.settings.compass = st.settings.compass === false; } });
    rows.push({ label: `Sound: ${Math.round((st.settings.sfx ?? 0.8) * 100)}%`, fn: () => { st.settings.sfx = ((Math.round((st.settings.sfx ?? 0.8) * 5) + 1) % 6) / 5; g.audio.setVolume(st.settings.sfx); } });
    rows.push({ label: `Music: ${Math.round((st.settings.music ?? 0.6) * 100)}%`, sub: 'The gentle score that follows the hour and the place.', fn: () => { st.settings.music = ((Math.round((st.settings.music ?? 0.6) * 5) + 1) % 6) / 5; g.audio.setMusic(st.settings.music); } });
    rows.push({ label: '📲 Install on this phone or computer', sub: installSteps(), fn: () => { if (canPrompt()) promptInstall(); else this.game.toast(p, installSteps()); } });
    rows.push({ label: 'Export save code', sub: 'Copies a text code you can keep, or move to another phone or computer (start a game there, then Import).', fn: () => { const t = save.exportText(st); this.codeBox(p, 'Your save code', 'Copy this text and keep it somewhere safe. Paste it into “Import save code” on any device.', t, null); try { navigator.clipboard.writeText(t).then(() => g.toast(p, 'Save code copied to clipboard.'), () => {}); } catch (e) { /* clipboard unavailable: the dialog shows the code */ } } });
    rows.push({ label: 'Import save code', sub: 'Replaces the current world.', fn: () => this.codeBox(p, 'Import a save code', 'Paste a Wildborough save code below. This replaces the current world.', '', (t) => { try { const s = save.importText(t.trim()); g.noSave = true; save.write(s); location.reload(); return true; } catch (e) { return 'That code didn\'t work – check it was copied completely.'; } }) });
    if (g.players.length > 1 && p.slot === 1) rows.push({ label: 'Leave the game (player 2)', sub: 'Your progress is kept. Press Start on a controller (or N on the keyboard) to join again.', fn: () => { g.saveNow(true); this.close(p); g.removePlayer(1); } });
    rows.push({ label: 'Return to title', sub: 'Saves first.', fn: () => { g.saveNow(true); location.reload(); } });
    rows.push({ head: 'Controls', label: `Showing ${srcKind(p.source) === 'pad' ? 'Xbox controller' : srcKind(p.source) === 'touch' ? 'touch' : 'keyboard'} controls`, sub: srcKind(p.source) === 'kb1' ? 'Pick up a controller and press any button to switch to it.' : srcKind(p.source) === 'pad' ? 'Press any key to switch to keyboard and mouse (when playing solo).' : '' });
    for (const [what, tok] of CONTROLS) {
      if (srcKind(p.source) === 'touch' && (tok === 'view' || tok === 'up')) continue;
      const r = tok === 'rt' ? '[rt] · [lt]' : tok === 'left' ? '[left] · [right]' : `[${tok}]`;
      rows.push({ label: what, right: r });
    }
    if (srcKind(p.source) === 'kb1') {
      const map = st.settings.keys || (st.settings.keys = {});
      rows.push({ head: 'Keyboard keys', label: `Run: ${({ hold: 'hold to run', toggle: 'press to toggle', auto: 'always run (hold to walk)' })[st.settings.runMode || 'hold']}`, sub: 'Also applies to controllers (run is B or a click of the left stick).', fn: () => { const o = ['hold', 'toggle', 'auto']; st.settings.runMode = o[(o.indexOf(st.settings.runMode || 'hold') + 1) % o.length]; } });
      for (const [id, name] of REBIND) {
        const waiting = this.rebinding === id;
        rows.push({ label: name, html: true, right: waiting ? '<b class="gl gl-key gl-wait">press a key…</b>' : `<b class="gl gl-key">${esc(codeLabel(kb1Code(id)))}</b>`, fn: () => {
          this.rebinding = id; g.toast(p, `Press the new key for “${name}” · Esc cancels`);
          g.input.capture = (code) => {
            this.rebinding = null; u0().grace = 0.2;
            if (code === 'Escape') { g.toast(p, 'Unchanged.'); return; }
            if (['Tab', 'F8', 'F11', 'F12', 'MetaLeft', 'MetaRight'].includes(code) && id !== 'menu') { g.toast(p, `${codeLabel(code)} is reserved.`); return; }
            const swapped = bindKb1(map, id, code);
            g.toast(p, `${name}: ${codeLabel(code)}${swapped ? ` · swapped with ${REBIND.find((r) => r[0] === swapped)[1]}` : ''}`);
          };
        } });
      }
      rows.push({ label: 'Reset keys to defaults', sub: 'WASD move · Space jump · E interact · F tool · 1 2 swap · Shift run · Tab device', fn: () => { st.settings.keys = {}; applyKb1({}); g.toast(p, 'Keys reset.'); } });
    }
    const u0 = () => this.ui[p.slot];
    if (srcKind(p.source) === 'kb1') rows.push({ label: 'Player 2 on this keyboard', sub: 'IJKL move · N jump · H interact · Y tool · 7 8 swap · P device · U O camera · press N to join' });
    return rows;
  }
  // ------------------------------------------------------------------ render
  render(p) {
    const u = this.ui[p.slot], g = this.game, rows = this.rows(p, u.tab);
    u.sel = Math.min(u.sel, Math.max(0, rows.length - 1));
    const sel = rows[u.sel];
    const T = g.tutorial; if (T) { T.seen(u.tab); if (u.tab === 'today') T.done(p, 'today'); }
    const tabs = this.tabs(p).map(([id, name]) => `<span class="dev-tab ${id === u.tab ? 'on' : ''}${T && T.tabNew(id) ? ' new' : ''}" data-t="${id}">${name}</span>`).join('');
    let body = '';
    if (u.tab === 'map') body += this.mapHTML(p);
    body += rows.map((r, i) => `${r.head ? `<div class="dev-head">${esc(r.head)}</div>` : ''}${r.label ? `<div class="dev-row ${i === u.sel ? 'sel' : ''} ${r.disabled ? 'dis' : ''} ${r.fn ? 'act' : ''}" data-i="${i}">${r.icon ? icon(r.icon, 26) : ''}<div class="dev-main"><div class="dev-label">${r.html ? r.label : fmt(p.source, esc(r.label))}</div>${r.sub ? `<div class="dev-sub">${fmt(p.source, esc(r.sub))}</div>` : ''}${r.bar !== undefined ? `<div class="dev-bar"><i style="width:${Math.min(100, r.bar * 100)}%"></i></div>` : ''}</div>${r.right ? `<span class="dev-right">${r.html ? r.right : fmt(p.source, esc(r.right))}</span>` : ''}</div>` : ''}`).join('');
    const html = `<div class="dev-top">${CREST}<b>Brightwater</b><span>Day ${g.state.day} · ${fmtTime(g.state.hour)} · ${fmtMoney(g.state.funds)}${g.paused ? '<em class="paused">PAUSED</em>' : ''}</span><span class="dev-close">✕</span></div>
      <div class="dev-tabs">${tabs}</div><div class="dev-body">${body}</div>
      <div class="dev-hint">${fmt(p.source, `${sel && sel.alt ? '[tool] give to partner · ' : ''}[swap] tabs · [jump] select · [back] close${rows.length > 8 && srcKind(p.source) === 'pad' ? ' · [lt] [rt] page' : ''}`)}</div>`;
    if (u._html !== html) {
      // keep where the player had scrolled to: rebuilding the menu (the clock ticks in the header) must not jump it back to the top
      const ob = u.el.querySelector('.dev-body'), ot = u.el.querySelector('.dev-tabs'), top = ob ? ob.scrollTop : 0, left = ot ? ot.scrollLeft : 0, moved = u._sel !== u.sel || u._tab !== u.tab;
      u._html = html; u.el.innerHTML = html;
      const nb = u.el.querySelector('.dev-body'), nt = u.el.querySelector('.dev-tabs');
      if (u._tab === u.tab) { if (nb) nb.scrollTop = top; if (nt) nt.scrollLeft = left; }
      else if (nt) { nt.scrollLeft = left; const at = u.el.querySelector('.dev-tab.on'); if (at) nt.scrollLeft = Math.max(0, at.offsetLeft - nt.clientWidth / 2 + at.clientWidth / 2); }
      if (moved && !u.touchSel) { const sr = u.el.querySelector('.dev-row.sel'); if (sr) sr.scrollIntoView({ block: 'nearest' }); }
      u._sel = u.sel; u._tab = u.tab; u.touchSel = false;
    }
    u.el.classList.add('on');
  }
  mapHTML(p) {
    if (!this.mapURL) this.mapURL = this.drawMap();
    const g = this.game, S = WORLD.size, toP = (x, z) => [((x + S / 2) / S) * 100, ((z + S / 2) / S) * 100];
    const pin = (x, z, cls, t = '') => { const [a, b] = toP(x, z); return `<i class="pin ${cls}" style="left:${a}%;top:${b}%" title="${esc(t)}">${t && cls.includes('lbl') ? `<em>${esc(t)}</em>` : ''}</i>`; };
    let pins = '';
    for (const b of BUILDINGS) if (['hall', 'home', 'museum', 'garage', 'cafe', 'store', 'bakery', 'inn', 'depot'].includes(b.id)) pins += pin(b.x, b.z, 'bld lbl', b.name.replace('Brightwater ', ''));
    for (const d of DISCOVERIES) if (g.state.discovered[d.id]) pins += pin(d.x, d.z, 'disc');
    pins += mapPins(g, (x, z, cls, icon, name) => { const [a, b] = toP(x, z); return `<i class="pin ${cls}" style="left:${a}%;top:${b}%" title="${esc(name)}">${icon}</i>`; });
    if (g.state.flags.gateOpen || g.state.story >= 4) pins += pin(-132, -196, 'gate lbl', 'Sealed Gate');
    for (const v of g.vehicles.owned()) pins += pin(v.x, v.z, 'veh');
    for (const c of g.contracts.mine(p)) { const t = c.type === 'delivery' ? g.contracts.place(c.picked < c.count ? c.from : c.to) : c.type === 'survey' ? { x: g.world.zones[c.place][0], z: g.world.zones[c.place][1] } : null; if (t) pins += pin(t.x, t.z, 'job'); }
    if (p.scanPing) pins += pin(p.scanPing.x, p.scanPing.z, 'ping');
    if (p.rec.pin) pins += pin(p.rec.pin.x, p.rec.pin.z, 'mypin lbl', p.rec.pin.name);
    for (const [id, w] of Object.entries(WAYPOSTS)) pins += pin(w.x, w.z, g.wayposts.on(id) ? 'wp on' : 'wp', w.name);
    { const t = g.targetFor(p); if (t && !t[3]) pins += pin(t[0], t[1], 'goal'); }
    for (const q of g.players) if (q && q.loc === 'world') pins += `<i class="pin me" style="left:${toP(q.pos.x, q.pos.z)[0]}%;top:${toP(q.pos.x, q.pos.z)[1]}%;--pc:${q.def.color}"></i>`;
    return `<div class="dev-map" style="background-image:url(${this.mapURL})">${pins}</div>`;
  }
  drawMap() {
    const g = this.game, N = 160, S = WORLD.size, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i / N - 0.5) * S, z = (j / N - 0.5) * S, h = g.world.height(x, z), k = (j * N + i) * 4;
      let c;
      if (h < -0.8) c = [70, 140, 150]; else if (h < 0.4) c = [222, 205, 160]; else if (h > 30) c = [205, 200, 210]; else { const t = Math.min(1, h / 30); c = [120 - t * 20, 156 - t * 40, 101 - t * 10]; }
      img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = '#E9DFC8'; ctx.lineWidth = 1.6;
    for (const pts of Object.values(ROADS)) { ctx.beginPath(); pts.forEach(([x, z], i) => { const a = (x / S + 0.5) * N, b = (z / S + 0.5) * N; i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke(); }
    return cv.toDataURL();
  }
  layout(views, H) {
    for (const p of this.game.players) {
      if (!p || !this.ui[p.slot]) continue;
      const v = views.find((x) => x.player === p) || views[0], s = this.ui[p.slot].el.style;
      const shared = !!v.players;
      const compact = innerHeight < 520 || innerWidth < 760; // phones: use the whole view so the list has room
      const w = compact ? v.w * (shared ? 0.5 : 1) - 12 : Math.min(620, v.w * (shared ? 0.48 : 0.94)), h = compact ? v.h - 12 : Math.min(v.h * 0.9, 640);
      s.width = w + 'px'; s.height = h + 'px';
      s.left = (shared ? (p.slot === 0 ? v.x + 12 : v.x + v.w - w - 12) : v.x + (v.w - w) / 2) + 'px';
      s.top = (H - v.y - v.h + (v.h - h) / 2) + 'px';
      this.ui[p.slot].el.style.setProperty('--pc', p.def.color);
    }
  }
}
function q(g, p) { return !!g.partnerOf(p); }
