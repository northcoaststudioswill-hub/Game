// The single authoritative, persistent world state. Systems read/write here; save.js serialises it.
export const SAVE_VERSION = 3;
export function createState() {
  return {
    version: SAVE_VERSION,
    day: 1, hour: 8.5, funds: 900,
    flags: {},               // story + misc booleans
    story: 0,                // mystery stage 0..6
    clues: {},               // clueId → who found it
    discovered: {},          // discoveryId → { by, day }
    property: { house: 0, built: {}, decor: [] }, // house renovation level 0..2, built modules
    businesses: {},          // id → { open, price, staff:[npcIds], reputation, earned, served, stock }
    research: { active: null, progress: 0, done: {}, available: {} },
    contracts: { list: [], nextId: 1, completed: 0 },
    npcs: {},                // id → { friendship:[p1,p2], memories:[], employer, mood }
    wildlife: { friends: {}, residents: [], observed: {}, offspring: 0 },
    vehicles: [],            // persisted vehicle records
    players: [],             // per-player records (inventory, equipment, position, journal)
    log: [],                 // shared bulletin feed
    reputation: 10,
    settings: { split: 'dynamic', music: 0.6, sfx: 0.8, invertY: false, camSens: 1, mouseSens: 1, mouseCapture: true },
    stats: { deliveries: 0, races: 0, photos: 0 },
  };
}
export function newPlayerRecord(def) {
  return { id: def.id, inv: { berries: 2 }, equipment: ['lens'], equip: 0, health: 4, maxHealth: 4, journal: [], xp: { explorer: 0, steward: 0, forager: 0, angler: 0, builder: 0 }, pos: null, loc: 'world', yaw: 0, accepted: [] };
}
const BASE = 'wildborough.save.v' + SAVE_VERSION;
export const SLOTS = 3;
const keyOf = (n) => (n ? `${BASE}.s${n}` : BASE); // slot 0 keeps the original key so old saves still load
const LAST = 'wildborough.lastSlot';
export const save = {
  slot: (() => { try { return +(localStorage.getItem(LAST) || 0) || 0; } catch (e) { return 0; } })(),
  use(n) { this.slot = n; try { localStorage.setItem(LAST, String(n)); } catch (e) { /* ignore */ } },
  exists(n = this.slot) { try { return !!localStorage.getItem(keyOf(n)); } catch (e) { return false; } },
  any() { for (let i = 0; i < SLOTS; i++) if (this.exists(i)) return true; return false; },
  write(state) { try { state.savedAt = Date.now(); localStorage.setItem(keyOf(this.slot), JSON.stringify(state)); localStorage.setItem(LAST, String(this.slot)); return true; } catch (e) { console.warn('save failed', e); return false; } },
  read(n = this.slot) { try { const s = JSON.parse(localStorage.getItem(keyOf(n))); if (s && s.version === SAVE_VERSION) return Object.assign(createState(), s); } catch (e) { /* corrupt */ } return null; },
  /** Short summary for the slot picker, or null when empty. */
  meta(n) { const s = this.read(n); if (!s) return null; return { day: s.day, funds: s.funds, story: s.story, chapter: s.flags && s.flags.aerie ? 2 : 1, at: s.savedAt || 0, players: (s.players || []).filter(Boolean).length }; },
  clear(n = this.slot) { try { localStorage.removeItem(keyOf(n)); } catch (e) { /* ignore */ } },
  exportText(state) { return btoa(unescape(encodeURIComponent(JSON.stringify(state)))); },
  importText(t) { const s = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); return Object.assign(createState(), s); },
};
