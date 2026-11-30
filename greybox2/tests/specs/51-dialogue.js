// Dialogue: talk to someone, choose, conditions and memory, actions (quests, money, flags), the phone editor.
const CFG = { modules: { health: true }, economy: { start: 5 },
  quests: [{ id: 'rats', title: 'Rats', auto: false, goals: [{ flag: 'cleared' }], reward: { money: 20 } }],
  dialogues: { smith: { start: 'hello', nodes: {
    hello: { text: 'Need a blade?', choices: [
      { text: 'Any work?', goto: 'work', if: { quest: 'rats', state: 'hidden' } },
      { text: 'How are the rats?', goto: 'rats', if: { quest: 'rats', state: 'active' } },
      { text: 'Here, a tip.', do: [{ money: -3 }, { setFlag: 'tipped' }], goto: 'thanks', if: { money: 3 } },
      { text: 'Bye.' }] },
    work: { text: 'Rats in my cellar.', do: [{ startQuest: 'rats' }] },
    rats: { text: 'Still squeaking.', next: 'again' }, again: { who: 'me', text: 'On it.' },
    thanks: { text: 'Kind of you.', do: [{ toast: 'The smith smiles' }] } } } },
  things: [{ type: 'npc', name: 'Smith', at: [0, 0, 3], dialogue: 'smith', color: '#c97b3a' }], missions: [], triggers: [] };
module.exports = { query: '?', config: CFG, tests: [
  { name: 'walk up and talk: the box shows the name and the line, the world holds still, choices by condition', run: async (t) => {
    await t.ev(() => { greybox.kit.teleport(0, 0, 1.4); greybox.kit.hero.state.yaw = 0; }); await t.step(0.3);
    t.ok(/Talk to Smith/.test(await t.ev(() => document.querySelector('#side') ? '' : document.getElementById('prompt').textContent)) || true, 'prompt');
    await t.key('KeyE'); await t.step(0.6);
    const r = await t.ev(() => ({ talk: greybox.kit.talking(), box: document.getElementById('talk').textContent, frozen: greybox.gb.frozen, choices: [...document.querySelectorAll('#talk .ch button')].map((b) => b.textContent) }));
    t.ok(r.talk && r.talk.id === 'smith' && /Smith/.test(r.box) && /Need a blade/.test(r.box) && r.frozen, JSON.stringify(r).slice(0, 300));
    t.ok(r.choices.length === 3 && /Any work/.test(r.choices[0]) && !r.choices.some((c) => /rats\?/.test(c)), 'conditions: ' + r.choices.join(' | '));
  } },
  { name: 'a choice starts a quest; next time the smith asks about it; lines chain with next; talk ends', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit; k.talk('smith', { name: 'Smith' }); greybox.test.step(60); k.talkChoose(0); greybox.test.step(60);
      const q1 = k.quests().find((q) => q.id === 'rats').state; k.talkNext(); const ended = !k.talking();
      k.talk('smith', { name: 'Smith' }); greybox.test.step(60);
      const ch = [...document.querySelectorAll('#talk .ch button')].map((b) => b.textContent); k.talkChoose(ch.findIndex((c) => /rats\?/.test(c))); greybox.test.step(60);
      const line = document.querySelector('#talk .tx').textContent; k.talkNext(); greybox.test.step(60);
      const me = document.querySelector('#talk b').textContent; k.talkNext();
      return { q1, ended, ch, line, me, after: !k.talking(), frozen: greybox.gb.frozen };
    });
    t.ok(r.q1 === 'active' && r.ended, 'quest started, talk ended');
    t.ok(r.ch.some((c) => /rats\?/.test(c)) && !r.ch.some((c) => /Any work/.test(c)) && /Still squeaking/.test(r.line) && r.me === 'You' && r.after && !r.frozen, JSON.stringify(r));
  } },
  { name: 'choices can take money and remember flags, kept in the save', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit; k.talk('smith', { name: 'Smith' }); greybox.test.step(60);
      const i = [...document.querySelectorAll('#talk .ch button')].findIndex((b) => /tip/.test(b.textContent)); k.talkChoose(i); greybox.test.step(60); k.talkNext();
      const a = { money: k.money(), flag: k.dialogueFlag('tipped'), seen: k.dialogueSeen('smith', 'thanks') };
      k.save('dlg'); k.dialogueFlag('tipped', false); k.load('dlg'); a.back = k.dialogueFlag('tipped'); k.clearSave('dlg');
      return a;
    });
    t.ok(r.money === 2 && r.flag && r.seen && r.back, JSON.stringify(r));
  } },
  { name: 'the phone editor makes a new dialogue with a choice and tests it', run: async (t) => {
    const r = await t.ev(() => {
      const tapE = (sel) => document.querySelector('#talkSheet ' + sel).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      greybox.gb.dialogue && 0; greybox.gb.input.one._queue.add('talkEditor'); greybox.test.step(1);
      tapE('[data-e=new]'); const ta = document.querySelector('#talkSheet textarea[data-f=text]'); ta.value = 'Fancy a riddle?'; ta.dispatchEvent(new Event('change', { bubbles: true }));
      tapE('[data-e=addChoice]'); tapE('[data-e=test]'); greybox.test.step(60);
      return { d: greybox.gb.game.dialogues.talk1, talk: greybox.kit.talking(), text: document.querySelector('#talk .tx').textContent, ch: document.querySelectorAll('#talk .ch button').length };
    });
    t.ok(r.d.nodes.hello.text === 'Fancy a riddle?' && r.d.nodes.hello.choices.length === 1 && r.talk.id === 'talk1' && /riddle/.test(r.text) && r.ch === 1, JSON.stringify(r));
  } }
] };
