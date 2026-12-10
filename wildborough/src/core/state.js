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
const KEY = 'wildborough.save.v' + SAVE_VERSION;
export const save = {
  exists() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } },
  write(state) { try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { console.warn('save failed', e); return false; } },
  read() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.version === SAVE_VERSION) return Object.assign(createState(), s); } catch (e) { /* corrupt */ } return null; },
  clear() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } },
  exportText(state) { return btoa(unescape(encodeURIComponent(JSON.stringify(state)))); },
  importText(t) { const s = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); return Object.assign(createState(), s); },
};
