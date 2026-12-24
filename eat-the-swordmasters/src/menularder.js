// The larder: everybody and everything you have met, kept where you can walk round it. One tab each.
import { MASTERS } from './data.js';
import { isCoast } from './roaddata.js';
import { el } from './menu.js';
const few = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
export function larderScreen(c) {
  const met = () => c.led().m,
    who = () => Object.keys(MASTERS).filter((k) => !isCoast(k) || met()[k]);
  return {
    name: 'The larder',
    sub: () => `${who().filter((k) => met()[k]).length} of ${who().length} met`,
    field: () => 'sea',
    view: (k) => (k && k !== 'none' ? { who: k, yaw: 0.35 } : undefined),
    body(box, tab, arg, m) {
      box.append(
        m.rows(
          ...who().map((k) => {
            const r = met()[k],
              M = MASTERS[k];
            return m.row(
              r ? k : 'none',
              r ? M.name : 'Somebody',
              r ? M.epithet : 'You have not met.',
              r ? [r.ate && `eaten ${r.ate}`, r.spared && `spared ${r.spared}`].filter(Boolean).join(', ') || few(0, 'time') : '',
              () => {},
              { no: !r },
            );
          }),
        ),
      );
      void el;
    },
  };
}
