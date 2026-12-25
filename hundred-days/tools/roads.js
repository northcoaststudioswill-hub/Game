// A road to every ending: what she says, scene by scene, for tools/roads.cjs (in node) and tools/bot.cjs (on the real page).
//   ends: the ending it should come to.   say: { beat: [what to look for among the answers, best first] }.   The rest as GOOD would.
const GOOD = [/worse off/, /mend it\./, /Read me this/, /sit in it/, /noon tomorrow/, /didn’t know how to start/, /would Elspeth/, /needle didn’t/, /Take mine/, /bishop/, /run this queue/, /carry something/, /I knew/, /should tell them/, /Tell them\. Now/, /Leave the key/, /back room at night/, /could have asked/, /you’ll need this/, /^(Dmitri|Quill|Corra)/, /I’ll do it|I will|I’ll take it|I’ll look|I’ll ask/, /both frightened/];
const YES = [/^I’m with you\.$/], NO = [/^No\. Not with you/], VOTE = { watch: /^The List\./, share: /^The same for/, mend: /^Give Fen/, none: /^The Post carries/, last: /^All three/ };
const court = (side, more = /^I’m with you/) => ({ hearCasimir: side === 'watch' ? YES : NO, hearUlric: side === 'share' ? YES : NO, hearFen: side === 'mend' ? YES : NO, council: [VOTE[side], more] });
const WATCH = { ...court('watch'), w_forger: [/closely.*coat/, /^It’s the man with the small coat/, /^Give it back/], w_stamp: [/^Hold it low/, /^Print me ten/], w_order: [/^Don’t sign/], w_corra: [/^Come home/], w_west: [/^I’ll walk it/, /^Draw/], w_gate: [/^Leave it down/], night: [/^Link arms/] };
const SHARE = { ...court('share'), s_look: [/buttons/], s_store: [/^Hold the key low/, /^Come and do it/], s_crumb: [/^Everyone means/], s_ulric: [/^Say it/], s_marrow: [/^Draw/], s_last: [/^Don’t share/], night: [/^Ring the bell/] };
const MEND = { ...court('mend'), m_triage: [/porter/], m_ring: [/^Show him/, /^Draw/], m_fen: [/^Quill’s got/], m_behind: [/^Take the rope/], m_ward: [/^Draw/], m_stop: [/^Stop it/], night: [/^“Who’s/] };
const NONE = { ...court('none', /nobody’s/), n_table: [/^Call them/], n_corner: [/^Hold/], n_step: [/^Open the door/], n_last: [/^Open the doors/], n_door: [/^Draw/], lookin: [/^Come by/], night: [/^Call the count/] };
const ALL = { threat: [/^Hold out/], lookin: [/^Come by/], l_column: [/before\.$/], l_kesh: [/truth/] };
const ROADS = {
  watch: { ends: 'list-line', say: WATCH },
  'watch-rope': { ends: 'list-gate', say: { ...WATCH, w_forger: [/closely.*coat/, /^It’s the man with the small coat/, /^Tell Vesna/], w_stamp: [/^Raise it/], w_order: [/^It’s an order/, /^Draw/], w_corra: [/^Move along/], w_west: [/^It’s your round/], w_gate: [/^Put it up/, /^Draw/], night: [/^Draw the key/] } },
  share: { ends: 'share-passed', say: SHARE },
  'share-crumb': { ends: 'share-hungry', say: { ...SHARE, s_store: [/^Draw/, /^Shut the door/], s_crumb: [/^Carry the motion/], s_ulric: [/^Leave them/], s_marrow: [/^Wave/], s_last: [/^Draw/, /^The same for everyone/], night: [/^Draw the key/] } },
  mend: { ends: 'mend-broken', say: MEND },
  'mend-open': { ends: 'mend-open', say: { ...MEND, m_triage: [/^It’s the mason/], m_ring: [/^Draw/], m_fen: [/^There are nine/], m_stop: [/^Leave it running/], night: [/^Draw the key/] } },
  none: { ends: 'none-door', say: NONE },
  'none-round': { ends: 'none-post', say: { ...NONE, council: [/^The List\./, /^I voted/], n_corner: [/^Draw/], n_last: [/^Do the round/], lookin: [/^Sit with/], night: [/^Draw the key/] } },
  'last-life': { ends: 'out', life: 4, know: ['watch.ring', 'share.passing', 'mend.catch'], say: { ...court('last'), o_words: [/^Say it/], o_quarrel: [/right/], o_grey: [/^Draw/], o_lamp: [/Brann|Ione|Fen/], o_finale: [/not ours to hold/, /^High/], night: [/sit down|^Call the count/] } },
};
const label = (t) => t.replace(/^\d+\s*/, '').replace(/ · last time$/, '');
/** Which of these answers, on this road? */
function prefer(R, beat, labels) { for (const re of [...(R.say[beat] || ALL[beat] || []), ...GOOD]) { const i = labels.findIndex((t) => re.test(label(t))); if (i >= 0) return i; } return 0; }
module.exports = { ROADS, prefer, GOOD };
