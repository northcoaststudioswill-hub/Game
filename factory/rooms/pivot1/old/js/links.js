// links.js (voss): late-bound access to Marchetti's actions and Hollis's ground, so hands, rivals and sound load even when a file is missing.
export const act = {
  hitHouse: () => null, hitBuilding: () => null, cellHit: () => null, looseNear: () => [], trunksNear: () => [], buildingsNear: () => [], grab: () => 'Nothing to hold yet', wear: () => 'no', hurl: () => null, drop: () => null,
  mend: () => 'no', raiseLegs: () => 'no', moor: () => 'no', fall: () => null, groundAt: () => 0, solid: null, near: null,
};
export const ready = Promise.all(['actions.js', 'town.js', 'tide.js', 'sea.js', 'nav.js'].map((f) => import('./' + f).then((m) => { for (const k in m) if (k !== 'init' && k !== 'update' && typeof m[k] !== 'undefined') act[k] = m[k]; }).catch(() => {})));
