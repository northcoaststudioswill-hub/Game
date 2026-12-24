import even from './even.js';
import page from './page.js';
import knock from './knock.js';
import spoons from './spoons.js';
import thanks from './thanks.js';
import label from './label.js';

/**
 * A step { hinge: true } says where a moment waits for her; a play that depends on the state has it in different places. When she has done nothing about it
 * (a `then` that comes to nothing) it goes on to what would have happened anyway.
 */
function hinged(d) {
  for (const m of d.moments) if (m.hinge) {
    const play = m.play, H = m.hinge; H.goOn = true;
    m.play = (T) => { const l = (typeof play === 'function' ? play(T) : play).filter(Boolean), i = l.findIndex((s) => s.hinge); H.from = Math.max(0, i); if (i >= 0) l[i] = { wait: 0 }; return l; };
  }
  return d;
}

export default [even, page, knock, spoons, thanks, label].map(hinged);
