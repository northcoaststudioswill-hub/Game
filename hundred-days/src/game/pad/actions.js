/**
 * What a hand can ask for, by name. Nothing outside this folder knows what a button is: code asks `I.hit('leap')` or
 * `I.held('run')`, and prompts ask `I.glyph('leap')`.
 *
 * There are sixteen actions and sixteen buttons, so a layout is always a full deck: every button does one thing, and giving
 * a button something new swaps the two. Nothing can be left without a button, the satchel (and so the settings) included.
 * Menus don't use any of this: A, B, X, Y, the bumpers, the d-pad and the stick always mean the same there.
 */
/** id, what it is called, what it does; fight: what the same button does in a fight. The order is the standard layout's. */
export const ACTIONS = [
  { id: 'act', name: 'Act', does: 'Talk, take, sit, use', fight: 'Turn a blow aside' },
  { id: 'leap', name: 'Leap', does: 'Jump, climb, vault, slide', fight: 'Step clear' },
  { id: 'strike', name: 'Strike', does: 'Draw the blade, or put it away', fight: 'Strike; hold to wind up' },
  { id: 'wheel', name: 'Quick pick', does: 'Hold, tilt, let go', fight: 'Hold, tilt, let go' },
  { id: 'out', name: 'Camera out', does: 'Move the camera out', fight: 'The one to the left' },
  { id: 'in', name: 'Camera in', does: 'Move the camera in', fight: 'The one to the right' },
  { id: 'guard', name: 'Guard', does: 'Look where she’s looking', fight: 'Guard, and keep hold of one of them' },
  { id: 'run', name: 'Run', does: 'Run, while held', fight: 'Run, while held' },
  { id: 'map', name: 'Map', does: 'Open the map' },
  { id: 'satchel', name: 'Satchel', does: 'Open the satchel, and pause' },
  { id: 'keep', name: 'Keep running', does: 'Run without holding anything' },
  { id: 'behind', name: 'Camera behind', does: 'Put the camera behind her' },
  { id: 'info', name: 'Information', does: 'Show what matters now' },
  { id: 'whistle', name: 'Whistle', does: 'Call people over', fight: 'Hold to give in' },
  { id: 'prev', name: 'Other thing, left', does: 'Something else within reach', fight: 'The one to the left' },
  { id: 'next', name: 'Other thing, right', does: 'Something else within reach', fight: 'The one to the right' },
];
export const IDS = ACTIONS.map((a) => a.id);
export const ACTION = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));

/** Other words for the same thing, for the places where another word reads better. */
export const ALIAS = { interact: 'act', parry: 'act', spare: 'act', dodge: 'leap', wind: 'strike', still: 'wheel', yield: 'whistle', menu: 'satchel', journal: 'map', altL: 'prev', altR: 'next' };

/** The buttons, in the browser's standard order. */
export const BUTTONS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'left stick, pressed in', 'right stick, pressed in', 'up on the d-pad', 'down on the d-pad', 'left on the d-pad', 'right on the d-pad'];
export const SHORT = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right'];

/** What menus use, whatever the layout says. */
export const MENU = { confirm: 0, back: 1, alt1: 2, alt2: 3, tabL: 4, tabR: 5 };
/** Pressed in a menu: button -> the word menus listen for. */
export const MENU_WORDS = { 0: 'interact', 1: 'cancel', 2: 'alt1', 3: 'alt2', 4: 'tabL', 5: 'tabR', 8: 'map', 9: 'menu' };
/** Pressed out and about: action -> the words the rest of the game listens for. */
export const WORDS = { act: ['interact'], leap: ['leap', 'cancel'], map: ['map'], satchel: ['menu'], tasks: ['journal'], info: ['info'], whistle: ['whistle'], prev: ['altL'], next: ['altR'], guide: ['guide'], fullscreen: ['fullscreen'] };

const layout = (o) => { const l = [...IDS]; for (const [b, a] of Object.entries(o)) l[SHORT.indexOf(b)] = a; return l; };
/** binds: button -> action. swap: move with the right stick, look with the left. */
export const LAYOUTS = {
  standard: { name: 'Standard', note: 'A acts, B leaps, X strikes.', binds: IDS, swap: false },
  adventure: { name: 'Adventure', note: 'A strikes and X acts: the way older adventures had it.', binds: layout({ A: 'strike', X: 'act' }), swap: false },
  left: { name: 'Left-handed', note: 'Everything on the other side: walk with the right stick, act with the d-pad.', swap: true,
    binds: layout({ A: 'whistle', B: 'prev', X: 'next', Y: 'info', 'D-pad down': 'act', 'D-pad left': 'strike', 'D-pad right': 'leap', 'D-pad up': 'wheel', LB: 'in', RB: 'out', LT: 'run', RT: 'guard', L3: 'behind', R3: 'keep' }) },
};

/** Keys. `where`: which part of the game listens (a key may do one thing out and about and another in a fight). */
export const KEYS = [
  { id: 'fwd', name: 'Forward', keys: ['KeyW'], where: 'both' }, { id: 'bwd', name: 'Back', keys: ['KeyS'], where: 'both' }, { id: 'left', name: 'Left', keys: ['KeyA'], where: 'both' }, { id: 'right', name: 'Right', keys: ['KeyD'], where: 'both' },
  { id: 'act', keys: ['KeyE'], where: 'both' }, { id: 'leap', keys: ['KeyC'], where: 'both' }, { id: 'run', keys: ['ShiftLeft', 'ShiftRight'], where: 'both' }, { id: 'keep', keys: ['KeyX'], where: 'both' },
  { id: 'strike', keys: ['Mouse0', 'KeyF'], where: 'fight' }, { id: 'guard', keys: ['Mouse2', 'KeyQ'], where: 'fight' }, { id: 'next', keys: ['KeyR'], where: 'both' }, { id: 'whistle', keys: ['KeyG'], where: 'both' },
  { id: 'wheel', keys: ['KeyQ', 'Backquote'], where: 'city' }, { id: 'info', keys: ['KeyI'], where: 'city' }, { id: 'behind', keys: ['KeyV'], where: 'both' }, { id: 'in', keys: ['Equal'], where: 'city' }, { id: 'out', keys: ['Minus'], where: 'city' },
  { id: 'map', keys: ['KeyM'], where: 'city' }, { id: 'tasks', name: 'Tasks', does: 'Open today’s tasks', keys: ['KeyJ'], where: 'city' }, { id: 'satchel', keys: ['Tab'], where: 'both' },
  { id: 'hurry', name: 'Hurry time', does: 'Time runs, while held', keys: ['KeyT'], where: 'city' }, { id: 'guide', name: 'First-day list', does: 'Hide or show it', keys: ['KeyH'], where: 'city' }, { id: 'fullscreen', name: 'Fullscreen', keys: ['KeyF'], where: 'city' },
].map((k) => ({ ...ACTION[k.id], ...k }));
export const KEYED = Object.fromEntries(KEYS.map((k) => [k.id, k]));
/** Always there as well, and never given away: a menu can be walked with these alone. */
export const FIXED = { city: { Enter: 'act', NumpadEnter: 'act', Space: 'act' }, fight: { Space: 'leap', Enter: 'act', NumpadEnter: 'act', Backquote: 'wheel' } };
export const MENU_KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'interact', NumpadEnter: 'interact', Space: 'interact', KeyE: 'interact', Escape: 'cancel', KeyQ: 'cancel', KeyJ: 'alt1', KeyT: 'alt2', BracketLeft: 'tabL', BracketRight: 'tabR', PageUp: 'tabL', PageDown: 'tabR' };
/** Keys that can't be given to anything: the way out has to stay the way out. */
export const KEPT = ['Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'NumpadEnter', 'Space', 'MetaLeft', 'MetaRight', 'ContextMenu', 'F5', 'F11', 'F12'];
