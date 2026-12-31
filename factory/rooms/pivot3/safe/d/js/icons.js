// Every item, piece and key as a drawn sign pictogram. Owner: okafor.
// Three inks only: k = the sign's dark ink, a = accent, p = pale. CSS sets them, so a lit slot can recolour its icon.
const k = 'fill="var(--ik)"', a = 'fill="var(--ia)"', p = 'fill="var(--ip)"';
const P = (d, c = k, x = '') => `<path d="${d}" ${c} ${x}/>`;
const S = (d, w = 5, c = 'var(--ik)') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rot = (deg, s) => `<g transform="rotate(${deg} 32 32)">${s}</g>`;
const ART = {
  // materials
  fibre: S('M14 56C16 34 22 20 34 8M26 58C27 38 33 24 48 14M38 58C39 44 45 34 56 28', 4.5) + S('M12 44H46', 6, 'var(--ia)'),
  wood: rot(-24, P('M8 14H50V25H8zM8 38H50V49H8z') + P('M50 14a5.5 5.5 0 0 1 0 11zM50 38a5.5 5.5 0 0 1 0 11z', a) + S('M16 19.500H30M22 43.500H40', 2.5, 'var(--ip)')),
  stone: P('M6 46L14 26L30 16L48 22L59 42L50 54L18 55z') + P('M30 16L48 22L36 34L20 32z', a) + S('M36 34L42 53', 2.5, 'var(--ip)'),
  metal: P('M8 48L16 30H48L56 48z') + P('M16 30L22 18H42L48 30z', a) + S('M18 40H46', 3, 'var(--ip)'),
  alloy: P('M10 26L32 14L54 26L32 38z', a) + P('M10 30L30 41V56L10 45zM54 30L34 41V56L54 45z') + S('M22 26L32 20.500', 3, 'var(--ip)'),
  scrap: P('M32 8l5 8 9-3 1 10 10 3-5 9 5 8-10 4 0 10-10-2-5 8-6-8-10 3 0-10-10-4 5-8-5-9 10-3 0-10 10 3z') + P('M32 23a10 10 0 1 0 .1 0z', p) + P('M44 40L60 52L54 60L38 46z', a),
  powder: P('M20 14H44V22C52 26 54 34 54 42C54 52 46 57 32 57S10 52 10 42C10 34 12 26 20 22z') + P('M18 40H46V50H18z', a) + S('M20 18H44', 3, 'var(--ip)'),
  // food and care
  meat: P('M10 34C10 18 26 8 40 12C54 16 58 30 50 40C42 50 30 44 24 52C18 58 10 50 10 34z') + P('M30 22a8 8 0 1 0 .1 0z', p) + P('M44 18C52 22 53 30 48 36C49 28 48 23 44 18z', a),
  ration: P('M12 16H52V54H12z') + P('M12 16H52V26H12z', a) + S('M20 36H44M20 45H36', 4, 'var(--ip)') + P('M28 8H36V16H28z'),
  bandage: rot(-35, P('M4 22H60V42H4z') + P('M22 22H42V42H22z', p) + P('M30 26H34V30H38V34H34V38H30V34H26V30H30z', a)),
  // in the hand
  line: P('M4 30L20 24H38V38H20L16 52H7L10 38z') + P('M38 26H46V36H38z', a) + S('M46 31H54M54 31C62 31 62 42 54 43L50 40M54 31L58 22', 4, 'var(--ia)') + P('M18 26a6 6 0 1 0 .1 0z', p),
  rock: P('M10 40L16 20L34 11L52 20L56 40L42 54L20 53z') + S('M34 11L30 30L42 54M30 30L10 40', 2.6, 'var(--ip)'),
  hatchet: rot(38, P('M28 12H35V62H28z') + P('M35 8C46 6 54 12 57 22C50 26 42 27 35 25z', a) + P('M20 10H28V22H20z')),
  pick: rot(38, P('M28 14H35V62H28z') + P('M2 24C14 8 48 8 61 24C46 17 18 17 2 24z', a)),
  spear: rot(45, P('M29 20H35V64H29z') + P('M32 -4L40 14L32 22L24 14z', a) + P('M26 22H38V27H26z')),
  cutter: rot(45, P('M27 38H37V60H27z') + P('M22 32H42V38H22z', a) + P('M25 2H29V32H25zM35 2H39V32H35z') + S('M32 4V30', 2.5, 'var(--ia)')),
  maul: rot(38, P('M29 24H35V64H29z') + P('M14 6H50V25H14z') + P('M14 6H20V25H14zM44 6H50V25H44z', a)),
  boltgun: P('M6 26H44V34H6z') + P('M44 22H52V38H44z', a) + P('M12 34H20L16 50H7zM26 34H32V42H26z') + S('M52 30H61', 4),
  pipegun: P('M4 28H58V36H26L22 40H14L10 52H2z') + P('M24 20H58V27H24z', a) + P('M36 37H48V42H36z'),
  rifle: P('M2 30L14 26H40V22H46V26H62V30H46V34H34L30 46H23L26 34H16L6 42H2z') + P('M18 16H36V21H18z', a) + P('M36 34H42L40 44H35z'),
  bolt: rot(45, P('M29 14H35V52H29z') + P('M32 0L39 14H25z', a) + P('M22 50H42L38 62H26z')),
  shell: P('M12 14H28V44H12zM36 14H52V44H36z', a) + P('M10 44H30V54H10zM34 44H54V54H34z'),
  slug: P('M14 26C14 14 18 8 21 6C24 8 28 14 28 26V54H14z') + P('M36 26C36 14 40 8 43 6C46 8 50 14 50 26V54H36z') + P('M14 46H28V54H14zM36 46H50V54H36z', a),
  bag: P('M8 40C8 26 14 20 22 20H56V52H8z') + P('M8 40H56V52H8z', a) + P('M12 26H26V36H12z', p),
  charge: P('M12 22H52V54H12z') + P('M12 30H52V38H12z', a) + S('M32 22V12H46V6', 3.5) + P('M42 2H50V9H42z', a) + S('M20 46H30', 3, 'var(--ip)'),
  tag: rot(-20, P('M8 20H42L58 34L42 48H8z', a) + P('M44 30a4 4 0 1 0 .1 0z', p) + S('M14 29H30M14 38H26', 3)),
  // pieces
  foundation: P('M4 34L32 20L60 34L32 48z', a) + P('M4 37L32 51V60L4 46zM60 37L32 51V60L60 46z'),
  wall: P('M10 10H54V56H10z') + S('M25 12V54M39 12V54M10 33H54', 3, 'var(--ip)'),
  doorway: P('M8 10H56V56H44V24H20V56H8z'), door: P('M16 8H48V58H16z') + P('M20 12H44V32H20z', a) + P('M39 38H44V46H39z', p),
  roof: P('M2 36L32 12L62 36L56 42L32 23L8 42z', a) + P('M14 42L32 28L50 42V48H14z'),
  box: P('M10 14H54V56H10z') + P('M16 20H48V36H16z', a) + S('M22 28H42M20 46H28', 3.5, 'var(--ip)') + P('M38 41H48V51H38z', p),
  crate: P('M6 18H58V54H6z') + P('M6 18H58V28H6z', a) + P('M27 24H37V36H27z', p), bed: P('M4 34H60V48H4zM4 22H9V56H4zM55 30H60V56H55z') + P('M11 25H26V34H11z', p) + P('M28 27H55V34H28z', a),
  bench: P('M4 26H60V34H4zM10 34H17V56H10zM47 34H54V56H47z') + P('M14 14H30V26H14z', a) + S('M40 26V16H50', 4), lightpost: P('M29 26H35V58H29zM20 56H44V61H20z') + P('M14 8H50L44 26H20z', a),
  upgrade: P('M10 40H54V56H10z') + S('M32 34V8M18 20L32 7L46 20', 7, 'var(--ia)'), repair: S('M14 52L38 28', 9) + P('M36 12a14 14 0 1 0 16 16l-9 3-8-8z', a), rekey: P('M22 14a13 13 0 1 0 .1 0zM22 22a5 5 0 1 1-.1 0z', a, 'fill-rule="evenodd"') + S('M32 32L54 54M44 44L51 37M50 50L56 44', 6), takeDown: P('M10 12H54V24H10z') + S('M32 30V56M18 44L32 57L46 44', 7, 'var(--ia)'),
  // keys and signs
  strike: P('M14 30L24 18L40 22L46 36L34 48L18 44z') + S('M46 14L52 7M53 24L61 22M50 44L58 49M36 10L37 2', 5, 'var(--ia)') + S('M24 18L30 32L46 36M30 32L18 44', 2.4, 'var(--ip)'), heavy: S('M32 8V38M14 24L32 42L50 24M10 56H54', 7), dodge: S('M46 18A20 20 0 1 0 51 37M51 7V22H36', 7),
  aim: S('M32 6V18M32 46V58M6 32H18M46 32H58', 6) + P('M32 27a5 5 0 1 0 .1 0z'), lock: S('M8 20V8H20M44 8H56V20M56 44V56H44M20 56H8V44', 6) + P('M32 25a7 7 0 1 0 .1 0z'),
  build: S('M8 56V28L32 10L56 28V56M8 40H56', 6), sack: P('M16 22C16 8 48 8 48 22V56H16z') + S('M25 11V5H39V11', 4) + P('M20 34H44V50H20z', a) + P('M9 32H15V54H9zM49 32H55V54H49z') + S('M20 40H44', 3, 'var(--ip)'),
  food: P('M10 8H15V24H17V8H22V24H24V8H29V28C29 32 25 34 23 34V58H16V34C14 34 10 32 10 28z') + P('M40 8C50 8 54 20 54 32H47V58H40z'), warm: P('M32 4C40 18 52 24 52 40A20 20 0 0 1 12 40C12 30 20 26 22 16C27 20 28 24 28 28C33 22 34 14 32 4z', a) + P('M32 34C38 40 41 44 38 51A8 8 0 0 1 25 49C24 43 30 42 32 34z', p),
};
const ALIAS = { claim: 'box', light: 'lightpost', trunk: 'wood', none: 'rock' };
export const has = id => id in ART || String(id).startsWith('tag:');
export function icon(id) { const n = String(id).startsWith('tag:') ? 'tag' : ALIAS[id] || id; return `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true">${ART[n] || P('M12 12H52V52H12z') + S('M22 32H42', 4, 'var(--ip)')}</svg>`; }
