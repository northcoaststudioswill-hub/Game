/**
 * What she keeps of people: a small picture of each, taken from the screen while they were talking to her. The pages that show
 * them are in pages.js; the page of lives belongs to loop/page.js.
 */
import { LivesPage } from '../loop/page.js';
const FACES = 'lhd-faces';
export class Journal {
  constructor(game, ui) { this.game = game; this.ui = ui; this.livesPage = new LivesPage(game); this.faces = {}; try { this.faces = JSON.parse(localStorage.getItem(FACES) || '{}'); } catch (e) { /* */ } }
  forget() { this.faces = {}; try { localStorage.removeItem(FACES); } catch (e) { /* */ } }
  /** A small picture of someone, taken from the screen while they are talking to the courier. */
  portrait(c, canvas, x, y, r) {
    const p = (this.pc ||= Object.assign(document.createElement('canvas'), { width: 132, height: 160 })), g = p.getContext('2d'), k = canvas.width / innerWidth;
    try { g.drawImage(canvas, (x - r * 0.825) * k, (y - r) * k, r * 1.65 * k, r * 2 * k, 0, 0, 132, 160); this.faces[c.dna.id] = p.toDataURL('image/jpeg', 0.8); localStorage.setItem(FACES, JSON.stringify(this.faces)); } catch (e) { /* full, or not allowed */ }
  }
  _face(c) { const f = this.faces[c.dna.id]; return f && c.trust ? `<i class="face" style="background-image:url(${f})"></i>` : `<i class="face none">${c.trust ? c.name[0] : '?'}</i>`; }
}
