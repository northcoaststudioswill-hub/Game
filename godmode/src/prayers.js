'use strict';
/* GODMODE.EXE: prayers and reputation (0.10).
   People pray out of what is really happening to them. You can grant a prayer, twist it, or say nothing.
   Silence is forgiving: an unanswered prayer just runs out, and people explain it the way people do.
   A prayer that comes true by itself is credited to you anyway.
   Your reputation is built only from what they can see (lightning, a feast, a quake, an answered prayer),
   never from the quiet edits (a doubt, a feud, a love). It drifts back toward faith over time.
   Pure simulation: no DOM, no THREE. godTick() calls prayTick() once a second. */

/* what each visible deed means to the people who see it: [kindness, how far it is seen] */
const DEEDS = {
  light: [1, 6], feast: [1.2, 9], heal: [1, 6], rain: [0.6, 11], love: [0.5, 6], gift: [0.6, 6], festival: [0.7, 14],
  summon: [0.1, 10], carry: [0.05, 4], citizen: [0.3, 6], grove: [0.2, 6], rock: [0.1, 6], idol: [0.1, 6], stranger: [0.1, 10],
  comet: [0.3, 999], eclipse: [-0.4, 999], bolt: [-1, 12], plague: [-0.8, 6], blight: [-0.8, 12], quake: [-1, 10],
  fire: [-0.8, 10], meteor: [-1.5, 18], scatter: [-0.2, 7], madness: [-0.3, 4], answer: [0.8, 6], twist: [-0.3, 6]
};
const GOD_TITLES = {
  unknown: { name: 'UNKNOWN', hex: '#9aa0b8', text: 'They have not made up their minds about you yet.' },
  loving: { name: 'THE LOVING WATCHER', hex: '#ffd447', text: 'They feel looked after. More of them pray, prayer at the shrines gives you more cycles, and everyone is a little happier.' },
  wrathful: { name: 'THE WRATHFUL ONE', hex: '#ff4f6e', text: 'They are afraid of you. They work harder, beg for mercy and leave offerings, and some of those you hurt will turn against the sky.' },
  capricious: { name: 'THE CAPRICIOUS ONE', hex: '#ff8ae6', text: 'Kind one day, cruel the next. They watch you closely and argue about what you want (a little Insight from their theories).' },
  silent: { name: 'THE SILENT ONE', hex: '#7fa89a', text: 'You have been quiet. The faithful say you work in mysterious ways and keep believing; the rest lean on each other. Nobody is punished for your silence.' }
};
const PRAY_LIFE = 90;
const say = (S, list) => list[(S.rng() * list.length) | 0];

function fillPray(S) {
  if (!S.prayers) S.prayers = [];
  if (!S.prayLog) S.prayLog = [];
  if (S.prayId === undefined) S.prayId = 1;
  if (S.prayCd === undefined) S.prayCd = 35;
  if (!S.god) S.god = { kind: 0, cruel: 0, act: 0, title: 'unknown', pend: '', pendT: 0, ever: 0, lastCruel: -999, omenT: -999 };
  if (S.godWork === undefined) S.godWork = 1;
  if (S.godPray === undefined) S.godPray = 1;
}
function familyOf(S, c) { return S.citizens.filter(o => o !== c && (o.id === c.mate || o.par.indexOf(c.id) >= 0 || c.par.indexOf(o.id) >= 0)); }
function kinWord(c, o) {
  if (o.id === c.mate) return 'partner';
  if (o.par.indexOf(c.id) >= 0) return o.grow < 1 ? 'little one' : 'child';
  if (c.par.indexOf(o.id) >= 0) return 'parent';
  return 'friend';
}
function godTitle(S) { return GOD_TITLES[(S.god && S.god.title) || 'unknown']; }

/* ---------------------------------------------------------------- deeds and how they are seen */

function deed(S, key, x, z, opt) {
  const D = DEEDS[key];
  if (!D && !(opt && opt.k !== undefined)) return;
  const G = S.god, k = opt && opt.k !== undefined ? opt.k : D[0], r = (opt && opt.r) || (D ? D[1] : 6);
  G.ever = 1;
  if (k > 0) G.kind += k; else if (k < 0) { G.cruel += -k; G.lastCruel = S.t; }
  G.act += opt && opt.act !== undefined ? opt.act : Math.abs(k) + 0.3;
  if (key === 'comet' || key === 'eclipse' || key === 'meteor') G.omenT = S.t;
  for (const c of S.citizens) {
    if (c.boat && r < 999) continue;
    const d = hyp(c.x - x, c.z - z);
    if (d > r) continue;
    let dv = k * 0.12 * (r >= 999 ? 0.6 : 1 - 0.5 * d / r);
    if (k < 0 && c.b[DREAD] > 0.4) { dv *= 0.4; c.fear = Math.min(1, c.fear + 0.05); }     // they think it was deserved
    if (k > 0 && c.b[DEV] > 0.4) dv *= 1.3;
    if (k > 0 && c.b[KIN] > 0.5) dv *= 0.6;                                               // nice, but they do not need you
    c.gv = clamp((c.gv || 0) + dv, -1, 1);
  }
}
/* called from useTool for every tool that worked */
function deedFromTool(S, fam, k, t) {
  if (!DEEDS[k]) return;            // the invisible tools change minds, not reputations
  const c = t.id ? getC(S, t.id) : null;
  const x = c ? c.x : t.x, z = c ? c.z : t.z;
  if (x === undefined || x === null) return;
  deed(S, k, x, z);
  if (k === 'plague' && c) c.gv = clamp((c.gv || 0) - 0.25, -1, 1);
}
/* called from kill(): the people who loved them remember who did it, and grieve either way */
function prayerDeath(S, c, cause) {
  const byGod = cause === 'smite' || cause === 'meteor' || cause === 'plague' || cause === 'fire' || cause === 'peace';
  for (const o of S.citizens) {
    if (o === c) continue;
    const fam = o.id === c.mate || o.par.indexOf(c.id) >= 0 || c.par.indexOf(o.id) >= 0;
    const close = fam || (o.rel[c.id] || 0) > 0.45;
    if (!close) continue;
    o.lost = { id: c.id, name: c.name, t: S.t, hue: c.hue, skin: c.skin, word: kinWord(o, c) };
    if (byGod) {
      let dv = (fam ? 0.6 : 0.25) * (cause === 'plague' || cause === 'peace' ? 0.6 : 1);
      if (o.b[DREAD] > 0.5) dv *= 0.5;
      o.gv = clamp((o.gv || 0) - dv, -1, 1);
    }
  }
  S.prayers = S.prayers.filter(p => {
    if (p.by !== c.id) return true;
    logPrayer(S, p, c.name, 'lost');
    return false;
  });
}

/* ---------------------------------------------------------------- what people pray for */

const nearFire = (S, x, z, r) => S.fires.find(f => f.t > 0 && hyp(f.x - x, f.z - z) < r);
const pc = (S, p) => getC(S, p.by), po = (S, p) => (p.who ? getC(S, p.who) : null);
const freeCall = (S, fn) => { const was = S.freeCycles; S.freeCycles = true; try { return fn(); } finally { S.freeCycles = was; } };

const PRAYER_KINDS = {
  fire: {
    urgent: 3, life: 45, cost: 10, tcost: 10, tk: -0.6, twist: 'It goes out, and their own roof catches',
    need(S, c) { const f = nearFire(S, c.x, c.z, 12); return f && { x: f.x, z: f.z, text: 'The fire! Please, put out the fire!' }; },
    done: (S, p) => !nearFire(S, p.x, p.z, 10),
    grant: (S, p) => GOD_FN.rain(S, { x: p.x, z: p.z }, toolDef('bless', 'rain')).ok ? 'Rain falls on the fire.' : '',
    tw(S, p, c) {
      GOD_FN.rain(S, { x: p.x, z: p.z }, toolDef('bless', 'rain'));
      const h = getB(S, c.home);
      if (h && ignite(S, h.x, h.z, h.id)) return 'Rain puts out the fire. Then ' + c.name + '\'s own hut catches.';
      return 'Rain puts out the fire, and lightning splits a tree beside ' + c.name + '.';
    }
  },
  heal: {
    urgent: 3, cost: 8, tcost: 12, tk: -0.3, twist: 'Cure them, and give the fever to someone they hate',
    need(S, c) {
      if (c.sick > 0) return { who: c.id, text: 'I am burning up. Please, make it stop.' };
      for (const o of familyOf(S, c)) if (o.sick > 0 || (o.health < 0.45 && o.hunger < 0.9)) return { who: o.id, text: 'Please, heal my ' + kinWord(c, o) + ', ' + o.name + '.' };
      return null;
    },
    done: (S, p) => { const o = po(S, p); return !!o && !(o.sick > 0) && o.health > 0.5; },
    gone: (S, p) => !po(S, p),
    grant: (S, p) => { const o = po(S, p); return o && GOD_FN.heal(S, { x: o.x, z: o.z }, toolDef('bless', 'heal')).ok ? o.name + ' is well again.' : ''; },
    tw(S, p, c) {
      const o = po(S, p); if (!o) return '';
      o.sick = 0; o.immune = 200; o.health = 1;
      let foe = null, fv = 0;
      for (const q of S.citizens) if (q !== c && q !== o && (c.rel[q.id] || 0) < fv) { fv = c.rel[q.id]; foe = q; }
      if (!foe) foe = S.citizens.find(q => q !== c && q !== o && hyp(q.x - c.x, q.z - c.z) < 10);
      if (foe) { foe.immune = 0; infect(S, foe, 80); }
      return o.name + ' is cured' + (foe ? ', and the fever moves on to ' + foe.name + '.' : '.');
    }
  },
  food: {
    urgent: 2, cost: 16, tcost: 14, tk: -0.3, twist: 'Food now, and blight on the crops',
    need(S, c) {
      const R0 = RES(S, c), n = setPop(S, c.set || 1);
      if ((R0.food < n * 0.7 && c.hunger > 0.5) || (c.hunger > 0.85 && R0.food < 1)) return { text: say(S, ['We are hungry. Please, send us food.', 'The stores are empty. Feed us, if you can hear this.', 'The children are hungry. Please.']) };
      return null;
    },
    done: (S, p) => { const c = pc(S, p); return !!c && RES(S, c).food >= setPop(S, c.set || 1) * 1.5; },
    grant: (S, p, c) => { const h = hearthOf(S, c); return GOD_FN.feast(S, { x: h.x, z: h.z }, toolDef('bless', 'feast')).ok ? 'Food falls from the sky at ' + h.name + '.' : ''; },
    tw(S, p, c) {
      const h = hearthOf(S, c);
      GOD_FN.feast(S, { x: h.x, z: h.z }, toolDef('bless', 'feast'));
      for (const b of S.buildings) if (b.type === 'farm' && (b.set || 1) === (c.set || 1)) { b.growth = 0; b.food = 0; }
      return 'Food falls at ' + h.name + ', and the next morning every crop has withered.';
    }
  },
  peace: {
    urgent: 2, cost: 12, tcost: 22, tk: -0.6, twist: 'End it by knocking every fighter flat',
    need(S, c) {
      if (S.war && c.fac && (S.war.a === c.fac || S.war.b === c.fac) && (c.b[DEV] + c.b[KIN] > 0.4 || c.fear > 0.3)) return { text: say(S, ['Please, end this war.', 'Make them stop. I do not want to fight.', 'Let this be over. Please.']) };
      if (c.happy < 0.5 && c.b[DEV] + c.b[KIN] > 0.5) {
        let foe = null, fv = -0.5;
        for (const o of S.citizens) if (o !== c && (c.rel[o.id] || 0) < fv && o.set === c.set) { fv = c.rel[o.id]; foe = o; }
        if (foe) return { who: foe.id, text: 'Let ' + foe.name + ' and me be at peace again.' };
      }
      return null;
    },
    done: (S, p, c) => p.who ? (!!c && (c.rel[p.who] || 0) > 0) : !(S.war && c && c.fac && (S.war.a === c.fac || S.war.b === c.fac)),
    gone: (S, p) => p.who && !po(S, p),
    grant(S, p, c) {
      if (!p.who && S.war) { endWar(S, getF(S, S.war.a), getF(S, S.war.b), true, 'miracle'); return 'A light falls between the lines. The war is over.'; }
      const o = po(S, p); if (!o) return '';
      c.rel[o.id] = Math.max(0.3, c.rel[o.id] || 0); o.rel[c.id] = Math.max(0.3, o.rel[c.id] || 0);
      emote(c, EM.heart, 2.5); emote(o, EM.heart, 2.5);
      return c.name + ' and ' + o.name + ' make their peace.';
    },
    tw(S, p, c) {
      if (!p.who && S.war) {
        const w = S.war, x = (w.ax + w.bx) / 2, z = (w.az + w.bz) / 2;
        GOD_FN.quake(S, { x, z }, toolDef('smite', 'quake'));
        endWar(S, getF(S, w.a), getF(S, w.b), true, 'miracle');
        return 'The ground throws both armies flat. Nobody is fighting now.';
      }
      const o = po(S, p); if (!o || !adult(c) || !adult(o) || c.isle !== o.isle) return '';
      startFight(S, c, o, 'The sky says we settle this with fists.');
      return c.name + ' wanted peace with ' + o.name + '. They got a fistfight instead.';
    }
  },
  spare: {
    cost: 12, tcost: 0, tk: -0.2, twist: 'Accept their offering of food and coin (+15 cycles)',
    need(S, c) {
      const recent = S.t - S.god.lastCruel < 90 || S.god.title === 'wrathful';
      if (recent && (c.b[DREAD] > 0.35 || c.fear > 0.4)) return { text: say(S, ['Spare us. We will do anything you ask.', 'Whatever we did, we are sorry. Please, no more.', 'Do not strike us. We are listening.']) };
      return null;
    },
    // silence answers it: if nothing cruel happens while they wait, they believe they were spared
    done: (S, p) => S.t - p.made >= 45 && S.god.lastCruel < p.made,
    grant(S, p, c) { GOD_FN.heal(S, { x: c.x, z: c.z }, toolDef('bless', 'heal')); return 'A calm comes over ' + c.name + ' and everyone near them.'; },
    tw(S, p, c) {
      const R0 = RES(S, c), food = Math.min(6, Math.floor(R0.food)); R0.food -= food;
      const coin = Math.min(5, c.coin); c.coin -= coin;
      S.cycles = Math.min(S.cyclesMax, S.cycles + 15);
      ev(S, 'offering', { x: c.x, z: c.z });
      return c.name + ' lays ' + food + ' food and ' + coin + ' coin at your feet. You take it (+15 cycles).';
    }
  },
  grief: {
    cost: 10, tcost: 30, tk: -0.3, twist: 'Bring them back. Not quite as they were',
    need(S, c) { return c.lost && S.t - c.lost.t < 150 ? { text: 'Bring ' + c.lost.name + ' back to me.', lostName: c.lost.name } : null; },
    done: (S, p, c) => !!c && c.happy > 0.75,
    grant(S, p, c) {
      c.happy = Math.min(1, c.happy + 0.45); c.sadT = 0; emote(c, EM.halo, 3);
      memo(S, c, 'Dreamed of ' + p.lostName + ', smiling, somewhere warm. Woke up able to breathe again.');
      return c.name + ' dreams of ' + p.lostName + ', at peace.';
    },
    tw(S, p, c) {
      if (S.citizens.length >= POP_MAX) return '';
      const L = c.lost; if (!L) return '';
      clampWalk(S.world, c.x + 1.5, c.z + 1, _pt);
      const n = addCitizen(S, _pt.x, _pt.z);
      delete S.used[n.name]; n.name = L.name; S.used[L.name] = 1;
      n.hue = L.hue; n.skin = L.skin; n.set = c.set; n.isle = c.isle; n.age = GROW_SECS + 300;
      n.rel[c.id] = 0.2; c.rel[n.id] = 0.6; n.gv = -0.2; n.curio = 0.1;
      n.thought = 'I know this place. I do not know why.';
      memo(S, n, 'Came back. Remembers the way home, and nothing else.');
      memo(S, c, L.name + ' came back. They do not remember me.');
      around(S, n.x, n.z, 10, o => { o.fear = Math.min(1, o.fear + 0.3); addBelief(S, o, DREAD, 0.05); });
      ev(S, 'birth', { id: n.id, x: n.x, z: n.z, made: true });
      return L.name + ' walks back into the village. They do not remember anyone.';
    }
  },
  child: {
    cost: 14, tcost: 14, tk: -0.1, twist: 'A child is born, to the couple next door',
    need(S, c) {
      const m = getC(S, c.mate);
      if (!m || !adult(c) || c.elder || m.elder || ageYears(c) < 20 || S.citizens.length >= POP_MAX) return null;
      const kids = S.citizens.filter(k => k.par.indexOf(c.id) >= 0 && k.par.indexOf(m.id) >= 0);
      if (kids.some(k => k.grow < 1) || kids.length >= 3) return null;
      return { who: m.id, text: say(S, ['Please, give ' + m.name + ' and me a child.', m.name + ' and I want a little one. Please.', 'Bless our home with a child.']) };
    },
    done: (S, p) => S.citizens.some(k => k.par.indexOf(p.by) >= 0 && k.par.indexOf(p.who) >= 0 && k.age < S.t - p.made + 2),
    gone: (S, p) => !po(S, p),
    grant: (S, p, c) => grantDesire(S, c, { key: 'child' }) || '',
    tw(S, p, c) {
      for (const a of S.citizens) {
        const m = getC(S, a.mate);
        if (!m || a === c || m === c || a.set !== c.set || !adult(a) || a.elder) continue;
        if (S.citizens.some(k => k.par.indexOf(a.id) >= 0 && k.grow < 1)) continue;
        const msg = grantDesire(S, a, { key: 'child' });
        if (msg) { oneRel(c, a, -0.2); return msg.replace(/\.$/, '') + ', and not ' + c.name + '.'; }
      }
      return '';
    }
  },
  love: {
    cost: 15, tcost: 15, tk: -0.2, twist: 'They fall for someone else',
    need(S, c) {
      if (!adult(c) || c.mate || c.elder) return null;
      let best = null, bv = 0.45;
      for (const o of S.citizens) {
        if (o === c || o.mate || !adult(o) || o.set !== c.set || kin(c, o) || o.boat) continue;
        const v = c.rel[o.id] || 0;
        if (v > bv) { bv = v; best = o; }
      }
      return best && { who: best.id, text: say(S, ['Make ' + best.name + ' love me.', 'Let ' + best.name + ' notice me. Just once.', 'I think about ' + best.name + ' all the time. Please.']) };
    },
    done: (S, p, c) => !!c && c.mate === p.who,
    gone: (S, p) => !po(S, p),
    grant: (S, p) => { const r = GOD_FN.match(S, { id: p.by, id2: p.who }, toolDef('fate', 'match')); return r.ok ? r.msg : ''; },
    tw(S, p, c) {
      const o = po(S, p); if (!o) return '';
      let rival = null, bs = -9;
      for (const q of S.citizens) {
        if (q === c || q === o || !adult(q) || q.mate || q.set !== o.set || kin(q, o) || q.boat) continue;
        const s = (o.rel[q.id] || 0) + S.rng() * 0.3;
        if (s > bs) { bs = s; rival = q; }
      }
      if (!rival) return '';
      GOD_FN.match(S, { id: o.id, id2: rival.id }, toolDef('fate', 'match'));
      c.happy = Math.max(0, c.happy - 0.3); oneRel(c, rival, -0.4);
      return o.name + ' falls in love with ' + rival.name + '. ' + c.name + ' has to watch.';
    }
  },
  revenge: {
    cost: 10, tcost: 8, tk: 0.2, twist: 'Make them friends instead',
    need(S, c) {
      if (!adult(c) || (c.b[DREAD] < 0.3 && c.happy > 0.4) || c.b[KIN] > 0.5) return null;
      let foe = null, fv = -0.5;
      for (const o of S.citizens) if (o !== c && (c.rel[o.id] || 0) < fv && o.set === c.set) { fv = c.rel[o.id]; foe = o; }
      return foe && { who: foe.id, text: say(S, ['Punish ' + foe.name + ' for what they did to me.', 'Let ' + foe.name + ' know how it feels.', 'You saw what ' + foe.name + ' did. Do something.']) };
    },
    done: (S, p) => { const o = po(S, p); return !o || o.happy < 0.15 || o.state === 'hermit'; },
    grant: (S, p, c) => grantDesire(S, c, { key: 'revenge', who: p.who }) || '',
    tw(S, p, c) { const r = GOD_FN.friend(S, { id: p.by, id2: p.who }, toolDef('fate', 'friend')); return r.ok ? 'You asked for justice. ' + r.msg : ''; }
  },
  home: {
    cost: 6, tcost: 6, tk: -0.2, twist: 'Give them someone else\'s bed',
    need: (S, c) => (adult(c) && !c.home && S.t > 150 && !c.boat ? { text: say(S, ['Just a roof over my head. Please.', 'I am tired of sleeping by the fire.', 'Somewhere to sleep. That is all.']) } : null),
    done: (S, p, c) => !!c && !!c.home,
    grant: (S, p, c) => grantDesire(S, c, { key: 'home' }) || '',
    tw(S, p, c) {
      const v = S.citizens.find(o => o !== c && o.home && o.set === c.set && o.title !== 'leader' && o.mate !== c.id);
      if (!v) return '';
      c.home = v.home; v.home = 0; memo(S, v, 'Came home to find ' + c.name + ' sleeping in their bed.'); oneRel(v, c, -0.4);
      return c.name + ' has a roof now: ' + v.name + '\'s. ' + v.name + ' does not.';
    }
  },
  wealth: {
    cost: 8, tcost: 6, tk: -0.1, twist: 'Take it from the richest neighbour',
    need: (S, c) => (adult(c) && c.coin <= 1 && c.happy < 0.6 && S.t > 200 ? { text: say(S, ['Let me not be poor any more.', 'Everyone has coin but me. Why?', 'Just enough to get by. Please.']) } : null),
    done: (S, p, c) => !!c && c.coin >= 8,
    grant: (S, p, c) => { c.coin += 12; emote(c, EM.coin, 3); ev(S, 'coin', { x: c.x, z: c.z }); return c.name + ' finds 12 coins in the grass.'; },
    tw(S, p, c) {
      let rich = null; for (const o of S.citizens) if (o !== c && o.set === c.set && (!rich || o.coin > rich.coin)) rich = o;
      if (!rich || rich.coin < 4) return '';
      const n = Math.max(4, Math.floor(rich.coin / 2)); rich.coin -= n; c.coin += n;
      memo(S, rich, 'Half their savings vanished overnight.');
      return c.name + ' finds ' + n + ' coins. ' + rich.name + ' has lost exactly that many.';
    }
  },
  lead: {
    cost: 20, tcost: 15, tk: 0, twist: 'They lead, and the old leader becomes their enemy',
    need(S, c) {
      if (!adult(c) || c.dom < 0 || c.title === 'leader' || c.tr.brave < 0.55) return null;
      const f = facOfK(S, c.dom, c.set); if (!f || !getC(S, f.leader) || f.leader === c.id) return null;
      return { text: 'Let me lead the ' + f.name + '. I would do it better.' };
    },
    done: (S, p, c) => !!c && c.title === 'leader',
    grant: (S, p, c) => steerLead(S, c) || '',
    tw(S, p, c) { const f = facOfK(S, c.dom, c.set), old = f && getC(S, f.leader); const m = steerLead(S, c); if (!m) return ''; if (old && old !== c) addRel(old, c, -0.7); return m + (old ? ' ' + old.name + ' will never forgive it.' : ''); }
  },
  sign: {
    cost: 15, tcost: 20, tk: -0.3, twist: 'Send an eclipse instead',
    need: (S, c) => ((c.curio > 0.75 && c.b[ACCEL] + c.b[DEV] > 0.4) ? { text: say(S, ['Show us a sign. Anything. Just once.', 'Are you there? Give me something I can point to.', 'If you are real, show us.']) } : null),
    done: (S, p) => S.god.omenT > p.made,
    grant: (S, p) => GOD_FN.comet(S, {}, toolDef('fate', 'comet')).ok ? 'A comet crosses the sky.' : '',
    tw: (S, p) => GOD_FN.eclipse(S, {}, toolDef('fate', 'eclipse')).ok ? 'They asked for a sign. The sun goes out.' : ''
  }
};
const PRAYER_ORDER = ['fire', 'heal', 'food', 'peace', 'spare', 'grief', 'child', 'love', 'revenge', 'home', 'wealth', 'lead', 'sign'];

function prayerCost(p, twist) { const K = PRAYER_KINDS[p.kind]; return twist ? K.tcost : K.cost; }

/* the player answers: grant it as asked, or twist it */
function answerPrayer(S, id, twist) {
  const p = S.prayers.find(q => q.id === id);
  if (!p) return fail(S, 'THAT PRAYER IS GONE');
  const K = PRAYER_KINDS[p.kind], c = pc(S, p);
  if (!c) return fail(S, 'THEY ARE GONE');
  const cost = twist ? K.tcost : K.cost;
  if (cost && !afford(S, cost)) return fail(S, 'NOT ENOUGH CYCLES');
  const msg = freeCall(S, () => (twist ? K.tw(S, p, c, po(S, p)) : K.grant(S, p, c, po(S, p))));
  if (!msg) return fail(S, 'THAT CANNOT BE DONE RIGHT NOW');
  if (cost) spend(S, cost);
  S.stats.prayers = S.stats.prayers || { granted: 0, twisted: 0, chance: 0, unanswered: 0 };
  if (twist) { S.stats.prayers.twisted++; resolveTwisted(S, p, c, msg); }
  else { S.stats.prayers.granted++; resolveAnswered(S, p, c, msg, true); }
  return { ok: true, msg };
}
function removePrayer(S, p) { S.prayers = S.prayers.filter(q => q !== p); }
function logPrayer(S, p, name, out) {
  S.prayLog.push({ name, text: p.text, out, t: S.t });
  if (S.prayLog.length > 12) S.prayLog.shift();
}
function resolveAnswered(S, p, c, msg, byYou) {
  removePrayer(S, p);
  c.gv = clamp((c.gv || 0) + 0.35, -1, 1);
  addBelief(S, c, DEV, 0.08);
  c.happy = Math.min(1, c.happy + 0.2);
  emote(c, EM.halo, 3);
  memo(S, c, 'Prayed: "' + p.text + '" And it came true.');
  // a coincidence still feels like an answer to them, but it is not you acting
  deed(S, 'answer', c.x, c.z, byYou ? null : { k: 0.35, act: 0.1 });
  logPrayer(S, p, c.name, 'answered');
  logMsg(S, byYou ? 'You answer ' + c.name + '\'s prayer. ' + msg : c.name + '\'s prayer came true. They are sure it was you.', 'good');
  ev(S, 'answered', { x: c.x, z: c.z, id: c.id });
}
function resolveTwisted(S, p, c, msg) {
  removePrayer(S, p);
  const K = PRAYER_KINDS[p.kind];
  c.gv = clamp((c.gv || 0) - 0.25, -1, 1);
  if (K.tk < 0) c.fear = Math.min(1, c.fear + 0.2);
  memo(S, c, 'Prayed: "' + p.text + '" Something answered. Not the way they meant.');
  deed(S, 'twist', c.x, c.z, { k: K.tk });
  logPrayer(S, p, c.name, 'twisted');
  logMsg(S, 'You twist ' + c.name + '\'s prayer. ' + msg, 'sys');
  ev(S, 'twisted', { x: c.x, z: c.z, id: c.id });
}
/* silence: nobody is punished for it. Each creed explains it its own way */
function expirePrayer(S, p, c) {
  removePrayer(S, p);
  S.stats.prayers = S.stats.prayers || { granted: 0, twisted: 0, chance: 0, unanswered: 0 };
  S.stats.prayers.unanswered++;
  logPrayer(S, p, c.name, 'unanswered');
  let why;
  if (c.dom === DEV || (c.dom < 0 && c.b[DEV] >= c.b[KIN])) { why = 'No answer. The Watcher has reasons we cannot see.'; addBelief(S, c, DEV, 0.01); }
  else if (c.dom === DREAD) { why = 'No answer. We have not earned one yet.'; c.fear = Math.min(1, c.fear + 0.05); addBelief(S, c, DREAD, 0.01); }
  else if (c.dom === ACCEL) { why = 'No reply. Maybe I asked it the wrong way.'; c.curio = Math.min(1, c.curio + 0.1); }
  else { why = 'Nobody answered. We will sort it out ourselves.'; c.b[KIN] = Math.min(1, c.b[KIN] + 0.03); c.gv = clamp((c.gv || 0) - 0.03, -1, 1); }
  c.thought = why;
  memo(S, c, 'Prayed: "' + p.text + '" ' + why);
}

/* ---------------------------------------------------------------- the people's side */

function startPrayer(S, c, K, kind, need) {
  const p = { id: S.prayId++, by: c.id, kind, who: need.who || 0, text: need.text, t: K.life || PRAY_LIFE, made: S.t, set: c.set || 1 };
  if (need.x !== undefined) { p.x = need.x; p.z = need.z; }
  if (need.lostName) p.lostName = need.lostName;
  S.prayers.push(p);
  if ((c.state === 'idle' || c.state === 'wander' || c.state === 'fish' || c.state === 'nap') && !c.boat) { setState(c, 'pray', 'Praying: ' + need.text); c.t = 5; }
  emote(c, EM.pray, 4);
  logMsg(S, c.name + ' prays: "' + need.text + '"', 'pray');
  ev(S, 'prayer', { x: c.x, z: c.z, id: c.id });
  whisper(S, 'pray1', 'Someone is praying to you. Tap the hands at the top to listen. You never have to answer: they will make their own sense of the silence.');
  return p;
}

function prayTick(S) {
  const G = S.god, cs = S.citizens;

  // the image fades toward whatever you have done lately; old deeds are forgiven
  G.kind *= 0.996; G.cruel *= 0.996; G.act *= 0.996;
  let want;
  if (!G.ever && S.t < 300) want = 'unknown';
  else if (G.act < 1.6) want = 'silent';
  else if (G.kind >= G.cruel * 2) want = 'loving';
  else if (G.cruel >= G.kind * 2) want = 'wrathful';
  else want = 'capricious';
  if (want !== G.title) {
    if (G.pend !== want) { G.pend = want; G.pendT = 0; }
    if (++G.pendT >= 8) {
      const was = G.title; G.title = want; G.pend = '';
      if (want !== 'unknown') { logMsg(S, 'THEY CALL YOU ' + GOD_TITLES[want].name + '. ' + GOD_TITLES[want].text, 'sys'); ev(S, 'godtitle', { title: want, was }); }
    }
  } else G.pend = '';

  // what the title does to the island
  S.godWork = G.title === 'wrathful' ? 1.1 : 1;
  S.godPray = G.title === 'loving' ? 1.25 : G.title === 'wrathful' ? 1.1 : G.title === 'silent' ? 0.85 : 1;
  S.godWorship = G.title === 'loving' ? 1.2 : 1;
  if (G.title === 'loving') for (const c of cs) c.happy = Math.min(1, c.happy + 0.002);
  else if (G.title === 'wrathful') {
    for (const c of cs) c.happy = Math.max(0, c.happy - 0.0015);
    if (S.rng() < 0.03) {
      const giver = cs.find(c => adult(c) && !c.boat && (c.b[DREAD] > 0.4 || c.b[DEV] > 0.5) && (c.state === 'idle' || c.state === 'worship' || c.state === 'wander'));
      if (giver) {
        const R0 = RES(S, giver); const f = Math.min(2, Math.floor(R0.food)); R0.food -= f;
        S.cycles = Math.min(S.cyclesMax, S.cycles + 6);
        logMsg(S, giver.name + ' leaves an offering' + (f ? ' of food' : '') + ' for the Wrathful One. (+6 cycles)', '');
        ev(S, 'offering', { x: giver.x, z: giver.z });
      }
    }
  } else if (G.title === 'capricious') S.res.insight += 0.04;
  else if (G.title === 'silent') for (const c of cs) if (c.b[KIN] > 0.2 && c.b[DEV] < 0.4) c.b[KIN] = Math.min(1, c.b[KIN] + 0.0005);

  // each person's view of you drifts back toward faith: forgiveness
  for (const c of cs) {
    const base = 0.05 + 0.3 * c.b[DEV] + 0.1 * c.b[DREAD] - 0.1 * c.b[KIN];
    c.gv = (c.gv || 0) + (base - (c.gv || 0)) * 0.004;
    // the deeply hurt turn against the sky; most come round in time
    if (!c.defy && c.gv < -0.5 && adult(c) && c.tr.brave > 0.35 && c.title !== 'leader' && S.rng() < 0.03) {
      c.defy = true; c.defyCd = 10;
      emote(c, EM.anger, 3);
      memo(S, c, 'Stood in the open and cursed the sky. Will not kneel again.');
      logMsg(S, c.name + ' curses the sky. They will not kneel again.', 'bad');
      ev(S, 'defiant', { x: c.x, z: c.z, id: c.id });
    } else if (c.defy && c.gv > -0.2) {
      c.defy = false;
      memo(S, c, 'Made a kind of peace with the sky. Not forgiveness. Something like it.');
      logMsg(S, c.name + ' has made peace with the sky.', 'good');
    }
    if (c.defy && !c.boat) {
      c.defyCd = (c.defyCd || 0) - 1;
      if (c.defyCd <= 0 && (c.state === 'idle' || c.state === 'wander') && awake(c)) { startDefy(S, c); c.defyCd = 45 + S.rng() * 30; }
    }
  }

  // prayers: come true, run out, or wait
  for (const p of S.prayers.slice()) {
    const c = pc(S, p), K = PRAYER_KINDS[p.kind];
    if (!c) { removePrayer(S, p); continue; }
    if (K.gone && K.gone(S, p, c)) { removePrayer(S, p); logPrayer(S, p, c.name, 'lost'); continue; }
    if (K.done(S, p, c, po(S, p))) {
      S.stats.prayers = S.stats.prayers || { granted: 0, twisted: 0, chance: 0, unanswered: 0 };
      S.stats.prayers.chance++;
      resolveAnswered(S, p, c, '', false);
      continue;
    }
    p.t -= 1;
    if (p.t <= 0) expirePrayer(S, p, c);
  }

  // new prayers: the faithful pray most, the curious ask questions, the Kin rarely bother
  if (S.story) return;
  S.prayCd -= S.godPray;
  const cap = G.title === 'loving' ? 5 : 4;
  if (S.prayCd > 0 || S.prayers.length >= cap) return;
  const open = new Set(S.prayers.map(p => p.by)), cand = [];
  let total = 0;
  for (const c of cs) {
    if (open.has(c.id) || c.boat || c.state === 'held' || c.state === 'ko' || c.defy || (c.grow < 1 && !(c.sick > 0))) continue;
    for (const kind of PRAYER_ORDER) {
      const K = PRAYER_KINDS[kind], need = K.need(S, c);
      if (!need) continue;
      if (S.prayers.some(p => p.kind === kind && p.who && p.who === need.who)) continue;
      const w = (0.08 + c.b[DEV] + 0.8 * c.b[DREAD] + 0.3 * c.b[ACCEL] + 0.05 * c.b[KIN] + Math.max(0, c.gv || 0) * 0.3) * (K.urgent || 1);
      cand.push({ c, kind, K, need, w }); total += w;
      break;
    }
  }
  if (!cand.length) { S.prayCd = 8; return; }
  let r = S.rng() * total;
  let pick = cand[cand.length - 1];
  for (const o of cand) { r -= o.w; if (r <= 0) { pick = o; break; } }
  startPrayer(S, pick.c, pick.K, pick.kind, pick.need);
  S.prayCd = 24 + S.rng() * 22;
}

/* ---------------------------------------------------------------- the defiant */

function startDefy(S, c) {
  let tgt = null, bd = 30;
  for (const b of S.buildings) {
    if (!b.built || (b.type !== 'idol' && b.type !== 'shrine') || b.isle !== c.isle) continue;
    const d = hyp(b.x - c.x, b.z - c.z);
    if (d < bd) { bd = d; tgt = b; }
  }
  breakOff(S, c);
  setState(c, 'defy', tgt ? 'That ' + BUILD[tgt.type].name.toLowerCase() + ' is a lie. I am going to show them.' : 'I will not kneel to it. Not ever.');
  c.t = 30;
  if (tgt) { c.tid = tgt.id; spotNear(c, tgt.x, tgt.z, BUILD[tgt.type].r + 0.5); } else { c.tid = 0; c.ph = 1; c.t = 5; }
}
function updatePray(S, c, dt, sp) {
  if (c.state === 'pray') {
    c.t -= dt;
    if (c.t <= 0) finish(S, c);
    return;
  }
  if (c.state === 'defy') {
    c.t -= dt;
    if (c.ph === 0) {
      const m = moveToward(S, c, c.tx, c.tz, sp, dt, 0.3);
      if (m || c.t <= 0) { c.ph = 1; c.t = 4.5; emote(c, EM.anger, 3); }
      return;
    }
    if (c.t > 0) return;
    const b = c.tid ? getB(S, c.tid) : null;
    if (b && b.built && hyp(b.x - c.x, b.z - c.z) < BUILD[b.type].r + 2) {
      if (b.type === 'idol') { logMsg(S, c.name + ' smashes the idol of ' + BELIEFS[b.k || 0].name + '.', 'bad'); razeB(S, b); }
      else { b.built = false; b.progress = 0.6; logMsg(S, c.name + ' tears at the shrine until it cracks.', 'bad'); }
      ev(S, 'smash', { x: b.x, z: b.z });
      // the devout do not take it quietly
      let def = null, dd = 8;
      for (const o of S.citizens) if (o !== c && adult(o) && awake(o) && !busyFighting(o) && o.b[DEV] > 0.5 && o.tr.brave > 0.4 && !o.boat) { const d = hyp(o.x - c.x, o.z - c.z); if (d < dd) { dd = d; def = o; } }
      if (def && adult(c)) { startFight(S, def, c, 'How DARE you!'); return; }
    } else logMsg(S, c.name + ' shakes a fist at the sky and tells anyone who will listen that nothing up there cares.', '');
    around(S, c.x, c.z, 5, o => {
      if (o === c) return;
      o.b[DEV] *= 0.97; o.b[DREAD] *= 0.97; o.b[KIN] = Math.min(1, o.b[KIN] + 0.03);
      o.gv = clamp((o.gv || 0) - 0.04, -1, 1);
    });
    finish(S, c);
  }
}
