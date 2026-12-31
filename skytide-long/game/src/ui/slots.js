// 'Who is playing?' Three bells, three people. A bell that has rung somewhere shines and says how far it came; an empty one waits. (Dov)
const NAMES = ['First bell', 'Second bell', 'Third bell'], TONE = { brass: '#f7ae45', copper: '#e8794a', verdigris: '#62bda2', porcelain: '#c6cfda', reef: '#a86fae', midnight: '#6f86e8', kintsugi: '#ffc048' };
const BELL = '<svg viewBox="0 0 36 42" fill="currentColor"><path d="M18 1.500a3.600 3.600 0 0 0-3.300 5C9.200 8.200 7.400 13 7.200 19c-.2 6-.9 8-2.900 11.600h27.400c-2-3.600-2.700-5.600-2.900-11.600-.2-6-2-10.800-7.500-12.500a3.600 3.600 0 0 0-3.300-5z"/><circle cx="18" cy="35" r="3.600"/></svg>';
export function slotRows(G, { btn, PLACES, denied }) {
  return [1, 2, 3].map(n => {
    const d = G.save.peek(n), L = Object.values(d.levels || {}), done = G.LEVELS.filter(l => d.levels?.[l]?.done), pearls = L.reduce((a, l) => a + (l.pearls || 0), 0), relics = L.reduce((a, l) => a + (l.relics || []).filter(Boolean).length, 0), here = n === G.save.slot, used = L.length > 0 || !!d.road?.at;
    const far = G.journey?.names[d.road?.at], at = far ? far : done.length >= G.LEVELS.length ? 'The sea is back' : PLACES[G.LEVELS[Math.min(d.unlocked || 1, G.LEVELS.length) - 1]]?.name, b = btn('', () => { if (here) return denied(); if (G.save.choose(n)) location.reload(); });
    b.classList.add('slot'); b.classList.toggle('here', here); b.classList.toggle('empty', !used); b.style.setProperty('--b', TONE[d.finish] || TONE.brass); b.setAttribute('aria-pressed', here);
    b.innerHTML = `<i>${BELL}</i><span>${NAMES[n - 1]}<small>${used ? `${at} &middot; ${pearls} pearl${pearls === 1 ? '' : 's'}${relics ? ` &middot; ${relics} relic${relics === 1 ? '' : 's'}` : ''}` : here ? 'just setting out' : 'nobody yet'}</small></span>${here ? '<em>you</em>' : ''}`; return b;
  });
}
