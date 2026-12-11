// Skills: the XP each player earns (exploring, running Brightwater, foraging, fishing, building, hosting, making, caring for animals) becomes levels,
// and levels unlock perks that change how the game plays. Any XP source just adds to rec.xp[skill]; this system
// notices the new level, celebrates it and turns on the perk. Perks are checked with has(p, id) / any(id).
import { ITEMS } from '../data/items.js';
export const LEVELS = [0, 15, 45, 100, 200, 350];
export const SKILLS = {
  explorer: { name: 'Explorer', icon: '🧭', how: 'Discoveries, wildlife observations, new fish, spires', perks: [
    [2, 'swift', 'Swift feet', 'Run 8% faster.'],
    [3, 'floaty', 'Light glider', 'Your glider sinks 25% slower.'],
    [4, 'surefoot', 'Sure-footed', 'Climb steep slopes 40% faster.'],
  ] },
  steward: { name: 'Steward', icon: '🏡', how: 'Building projects, repairs, running businesses', perks: [
    [2, 'tips', 'Good service', 'Businesses earn 10% more.'],
    [3, 'charm', 'Neighbourly', 'Friendships grow 25% faster.'],
    [4, 'foreman', 'Foreman', 'Construction finishes twice as fast.'],
  ] },
  forager: { name: 'Forager', icon: '🍄', how: 'Gathering wild finds (rare ones count triple)', perks: [
    [2, 'keenEye', 'Keen eye', 'Half again as many wild finds appear.'],
    [3, 'bounty', 'Bountiful', '1 in 4 finds gives double.'],
    [4, 'nightcap', 'Old ways', 'Glowcaps grow any time; rare finds twice as common.'],
  ] },
  angler: { name: 'Angler', icon: '🎣', how: 'Catching fish (rarer fish teach more)', perks: [
    [2, 'patience', 'Patience', 'Fish bite 25% sooner.'],
    [3, 'bigCatch', 'Big catch', 'Rare fish are twice as likely.'],
    [4, 'thrifty', 'Thrifty', 'Half the time, a bite doesn\'t use up your bait.'],
  ] },
  builder: { name: 'Builder', icon: '🔨', how: 'Placing things in build mode, scoring goals, finishing laps', perks: [
    [2, 'bulk', 'Bulk buyer', 'Build-mode pieces cost 15% less.'],
    [3, 'showman', 'Showman', 'Fireworks are free.'],
    [4, 'architect', 'Architect', 'Place 80 more pieces (230 total).'],
  ] },
  host: { name: 'Host', icon: '🫖', how: 'Parties, visits, hangouts, gifts, cooking, diner shifts, concerts and helping with requests', perks: [
    [2, 'warm', 'Warm welcome', 'Friendships grow 10% faster.'],
    [3, 'goodhost', 'Crowd-pleaser', 'Diner tips, busking and market takings are 15% higher.'],
    [4, 'socialite', 'Socialite', 'Party guests stay happy 15% longer, and friends drop in twice a day.'],
  ] },
  maker: { name: 'Maker', icon: '🧵', how: 'Crafting, pottery, painting, sandcastles, honey and furnishing your homes', perks: [
    [2, 'thrift', 'Thrifty eye', 'Furniture costs 10% less.'],
    [3, 'spare', 'Waste not', '1 in 3 crafts hands back one material.'],
    [4, 'artisan', 'Artisan', 'Your market stall prices are 20% higher.'],
  ] },
  keeper: { name: 'Keeper', icon: '🐾', how: 'Caring for pets, agility and the pet show, befriending wildlife and the sanctuary', perks: [
    [2, 'gentle', 'Gentle hands', 'Pets bond with you 25% faster.'],
    [3, 'trusted', 'Trusted', 'Wild creatures trust you twice as fast.'],
    [4, 'warden', 'Warden', 'The sanctuary earns 25% more.'],
  ] },
};
const PERK = {}; for (const [k, s] of Object.entries(SKILLS)) for (const [lv, id, name, text] of s.perks) PERK[id] = { skill: k, lv, name, text };
export const levelOf = (xp) => { let l = 0; for (const t of LEVELS) if ((xp || 0) >= t) l++; return l; };

export class Skills {
  constructor(game) {
    this.game = game; this.t = 0;
    game.bus.on('fishCaught', (e) => { const p = e && e.p, v = e && ITEMS[e.id] ? ITEMS[e.id].value : 10; if (p) this.gain(p, 'angler', Math.max(2, Math.round(v / 8))); });
  }
  xp(p, k) { return (p.rec.xp && p.rec.xp[k]) || 0; }
  /** A level once reached is kept (old saves earned theirs on a shorter curve). */
  level(p, k) { const seen = p.rec.skillLv && p.rec.skillLv[k]; return Math.max(levelOf(this.xp(p, k)), seen || 0); }
  /** Skills grow with practice, but a single day's grinding only counts so much: past 30 XP in one skill in a day, a third. */
  gain(p, k, n) { if (!p) return; const day = this.game.state.day, D = p.rec.xpDay && p.rec.xpDay.day === day ? p.rec.xpDay : (p.rec.xpDay = { day }); const had = D[k] || 0, full = Math.max(0, Math.min(n, 30 - had)); D[k] = had + n; p.rec.xp[k] = (p.rec.xp[k] || 0) + full + (n - full) / 3; }
  has(p, id) { const d = PERK[id]; return !!(p && d && this.level(p, d.skill) >= d.lv); }
  any(id) { return this.game.players.some((p) => p && this.has(p, id)); }
  /** Next threshold info for the UI. */
  progress(p, k) { const xp = Math.floor(this.xp(p, k)), lv = this.level(p, k), lo = LEVELS[lv - 1] || 0, hi = LEVELS[lv]; return { xp, lv, lo, hi, frac: hi ? Math.max(0, Math.min(1, (xp - lo) / (hi - lo))) : 1 }; }
  update(dt) {
    this.t -= dt; if (this.t > 0) return; this.t = 0.5;
    const g = this.game;
    for (const p of g.players) {
      if (!p) continue;
      const seen = p.rec.skillLv || (p.rec.skillLv = {});
      for (const [k, s] of Object.entries(SKILLS)) {
        const lv = this.level(p, k);
        if (seen[k] === undefined) { seen[k] = lv; continue; } // first sight: no fanfare for old saves
        if (lv <= seen[k]) continue;
        seen[k] = lv;
        const perk = s.perks.find((q) => q[0] === lv);
        g.banner(p, `${s.icon} ${s.name} level ${lv}`, perk ? `New perk – ${perk[2]}: ${perk[3]}` : lv >= LEVELS.length ? `Master ${s.name}! ◈100 from the Valley Society.` : 'Keep going – the next perk is close.');
        if (!perk && lv >= LEVELS.length) g.addFunds(100, `Master ${s.name}`);
        g.audio.sfx('goal', p.pos); p.anim.play('celebrate', 1.2);
        p.rec.journal.unshift({ day: g.state.day, text: `Reached ${s.name} level ${lv}${perk ? ` – ${perk[2]}` : ''}.` });
      }
    }
  }
}
