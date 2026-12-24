// Their days: what the Ouren are in the middle of, told one day at a time.
//
// Each of them is partway through something of their own: Brann mending Hiv's split stone, Darra learning to
// ring once, Umu cutting a chime from Liri's cup, Hann's long firing, Oru singing to the jars past the last
// line. A story is a few BEATS. On a day when a beat is due, for a stretch of that day, the people in it
// leave their usual round and do it (village.js asks entry() before their schedule). If he is there to see
// it (near the one it is about, for long enough), it happens, goes into the journal ("Their days"), and the
// next beat is due on a later day. If he is not, they try again the next day: Brann goes up to ask Hann
// about the clay every day until somebody sees it. What a finished beat changes in the world (the stone
// stood up, an eighth chime) stays changed (apply(), on every load).
//
// Besides the stories, their ordinary days are not all alike: VARIANTS swap one stretch of a day for
// something else, on some days and not others (a visit, an errand, Umu drumming for Hann's digging).

const H = (x, z) => [x, z];

export const STORY_SPOTS = {
  pitSide: H(8.0, 27.5), spireSide: H(-13.35, 13.55), mendFront: H(-9.85, 6.35), mendSide: H(-8.35, 6.55),
  rackSide: H(13.6, 26.7), kilnSide: H(12.7, 33.7),
};

/**
 * cast: who does what while it is on: [act, spot or person, options] (options override the act's own).
 * lines: [who, text, mood], said in order, a few seconds apart, while he is near.
 * note: his journal entry once he has seen it. talk: what each says about it afterwards (once). after: a flag of his the
 * beat waits for (`flag`, below).
 */
export const ARCS = [
  {
    id: 'stone', who: 'brann', title: 'Hiv’s split stone',
    beats: [
      { id: 'ask', at: [0.44, 0.62], lead: 'brann',
        cast: { brann: ['visit', 'hann'], hann: ['dig', 'pit'] },
        lines: [['brann', 'Hann. The clay for Hiv’s stone. Is it ready?', 'calm'], ['hann', 'Not this clay. Too short. It would crack again by the first frost.', 'calm'], ['hann', 'There is a seam under the blue layer. Deep. I will go down for it.', 'calm'], ['brann', '...Hm. Then I wait.', 'warn']],
        note: 'Brann climbed all the way up to the Clay Shelf to ask Hann about clay for Hiv’s split stone. Hann rolled a pinch of it between two fingers and said no: too short, it would crack again in the first frost. There is a deeper seam.' },
      { id: 'dig', at: [0.0, 0.17], lead: 'hann',
        cast: { hann: ['dig', 'pit', { emotion: 'frustration' }], umu: ['drum', 'pitSide', { sit: true, face: 'pit' }], darra: ['visit', 'hann'] },
        lines: [['darra', 'Deeper! Deeper! Is it blue yet?', 'happy'], ['hann', 'Darra. You are standing on it.', 'happy'], ['umu', '...the drum helps. Hann says.', 'calm'], ['hann', 'There. Blue. Hiv’s own seam.', 'happy']],
        note: 'Hann dug down past the blue layer while Umu drummed for the digging and Darra got in the way. The clay down there is another colour. Hann called it Hiv’s own seam.' },
      { id: 'bring', at: [0.44, 0.62], lead: 'brann',
        cast: { hann: ['bring', 'brann'], brann: ['work', 'benchFront'] },
        lines: [['hann', 'Here. From under the blue. Smell it.', 'happy'], ['brann', '...It is the right clay.', 'calm'], ['hann', 'I know it is. I dug it.', 'happy']],
        note: 'Hann carried a jar of the blue clay all the way down to Brann’s bench. Brann smelled it and said nothing for a long time, and then said it was the right clay.' },
      { id: 'mend', at: [0.44, 0.66], lead: 'brann',
        cast: { brann: ['mendstone', 'mendFront'], oru: ['visit', 'brann'], umu: ['attend', 'mendSide', { face: 'mend' }] },
        lines: [['brann', 'Hold still, old stone.', 'calm'], ['oru', 'Hiv would have laughed at you, talking to it.', 'happy'], ['brann', 'Hiv talked to all of them.', 'calm'], ['umu', '...listen. The wind found it.', 'wonder']],
        note: 'Brann pressed the blue clay into the crack and stood Hiv’s stone up again beside the bench. In the wind it whistles. Oru says it is Hiv’s own note, the one the spire keeps. Brann went back to work, and kept stopping to listen.',
        done: 'stone-raised',
        talk: { brann: 'It whistles. ...Do not say anything.', oru: 'Brann mended Hiv’s stone. Brann does not do anything slowly unless it matters.', hann: 'My clay is in Hiv’s stone now. I go down and listen to it, some evenings. Do not tell Brann.' } },
    ],
  },
  {
    id: 'note', who: 'darra', title: 'Darra learns to ring once',
    beats: [
      { id: 'along', at: [0.76, 0.9], lead: 'darra',
        cast: { darra: ['attend', 'spireSide', { sit: true, face: 'spire', emotion: 'happiness' }], oru: ['sing', 'spireBase'] },
        lines: [['darra', 'Can I sing it too? Can I?', 'happy'], ['oru', 'Sing what you hear. Not what you want to hear.', 'calm'], ['darra', 'Laaa— la-la.', 'happy'], ['oru', 'Twice again. Your note never sits still.', 'happy']],
        note: 'Darra came down at evening and sat by the spire while Oru sang the day into it, and tried to sing along. Darra’s note rings twice every time, the way the name says it does.' },
      { id: 'practise', at: [0.54, 0.68], lead: 'darra',
        cast: { darra: ['practise', 'shelfEdge'] },
        lines: [['darra', 'La. La-la. No!', 'warn'], ['darra', 'Once. Ring ONCE.', 'warn'], ['darra', '...la.', 'calm']],
        note: 'At the edge of the Shelf Darra practised alone, facing the Hollow, singing one note over and over. It kept ringing twice. Darra stamped, and tried again, and again.' },
      { id: 'once', at: [0.9, 1.0], lead: 'darra',
        cast: { darra: ['gather', 0], oru: ['gather', 4], brann: ['gather', 2] },
        lines: [['oru', 'Darra. Sing it for the spire.', 'calm'], ['darra', '...la.', 'calm'], ['oru', 'There. It rang once.', 'happy'], ['darra', 'It rang ONCE! Did you hear? Hann! HANN!', 'happy']],
        note: 'At the evening gathering Oru asked Darra to sing, and Darra sang, very quietly, and the note rang once and stayed. Oru put it in the spire. Darra ran all the way up to the Shelf to tell Hann.',
        done: 'darra-once',
        talk: { darra: 'I rang once! Oru put it in the spire. It is in there now, forever. Do you want to hear? ...La.', hann: 'Darra has not stopped singing since. I am very proud. I would like some quiet.', oru: 'Darra rang once. It will ring twice again tomorrow. That is all right; the spire has it now.' } },
    ],
  },
  {
    id: 'chime', who: 'umu', title: 'A chime from Liri’s cup',
    beats: [
      { id: 'ask', at: [0.6, 0.76], lead: 'umu',
        cast: { umu: ['visit', 'brann', { keep: 1.9, emotion: 'fear', intensity: 0.4 }], brann: ['work', 'benchFront'] },
        lines: [['umu', '...Brann. The cracked one. If you are not using it.', 'calm'], ['brann', 'Liri’s cup? Take it. Gently.', 'calm'], ['umu', '...always gently.', 'calm']],
        note: 'Umu went down to the Hollow alone, which Umu almost never does, and stood at the edge of Brann’s bench until Brann noticed, and asked for a cracked chamber. It was Liri’s cup.' },
      { id: 'cut', at: [0.6, 0.76], lead: 'umu',
        cast: { umu: ['tendrack', 'rackFront', { emotion: 'concentration' }], darra: ['visit', 'umu'] },
        lines: [['darra', 'What will it sound like?', 'question'], ['umu', '...like Liri. A little.', 'calm'], ['umu', '...shh. I have to hear where to cut it.', 'calm']],
        note: 'Umu cut Liri’s cup into a tube at the drying rack, tapping all along it and listening, and only cutting where it told Umu to.' },
      { id: 'hang', at: [0.44, 0.6], lead: 'umu',
        cast: { umu: ['chime', 'chimes'], oru: ['visit', 'umu'], darra: ['attend', 'tree', { face: 'chimes' }] },
        lines: [['umu', '...there.', 'calm'], ['oru', 'That is Liri. That is Liri’s crossing note.', 'wonder'], ['umu', '...they remember who rang them.', 'calm']],
        note: 'Umu hung the new tube at the end of the chimes and the wind found it at once. Oru came all the way up from the Hollow to hear it, and said it was Liri’s crossing note. There are eight now.',
        done: 'eighth-chime',
        talk: { umu: '...the eighth is Liri’s. Touch it gently. If you touch them.', oru: 'Umu hung Liri’s cup in the wind. I go up to listen to it more than I tell anyone.', brann: 'Umu asked me for something. Out loud. ...Good.' } },
    ],
  },
  {
    id: 'firing', who: 'hann', title: 'The long firing', repeat: 3,
    beats: [
      { id: 'load', at: [0.42, 0.56], lead: 'hann',
        cast: { hann: ['fire', 'kilnFront'], darra: ['claycarry', null, { between: ['rackFront', 'kilnSide'] }] },
        lines: [['hann', 'The big one goes in today. Darra, the small ones round it. Like eggs.', 'happy'], ['darra', 'Like eggs!', 'happy']],
        note: 'Hann loaded the kiln for a long firing: one big jar in the middle and the small pots round it, “like eggs”. Darra carried every one of them, very carefully, twice.' },
      { id: 'watch', at: [0.86, 1.0], lead: 'hann',
        cast: { hann: ['attend', 'kilnSide', { sit: true, face: 'kiln', gesture: 'tend', emotion: 'affection' }] },
        lines: [['hann', 'A long firing wants company. Sit, if you like.', 'calm'], ['hann', 'Listen. The pots are ticking. Telling the kiln where they are.', 'calm']],
        note: 'Hann sat up by the kiln through the turn of the day instead of going to the hearth, feeding it and talking to the pots.' },
      { id: 'open', at: [0.16, 0.3], lead: 'hann',
        cast: { hann: ['fire', 'kilnFront'], darra: ['visit', 'hann'], umu: ['attend', 'kilnSide', { face: 'kiln' }] },
        lines: [['hann', 'Now. Stand back.', 'warn'], ['darra', 'MOTHS!', 'happy'], ['hann', 'Every time. The warm calls them, or they are fired with the glaze. I have never known which.', 'wonder'], ['hann', '...and the big one cracked. Hm. Well. Someone will want it.', 'calm']],
        note: 'When Hann opened the kiln a cloud of glaze moths came up out of it, as they always do; nobody knows whether the warmth calls them or they are fired with the glaze. The big jar had cracked. Hann set it out by the kiln for the little rows.',
        done: 'kiln-opened',
        talk: { hann: 'Every firing, one cracks. Every firing, somebody small moves into it. I have stopped minding.', darra: 'When the kiln opens the moths come out! All of them! I counted, and then they moved.' } },
    ],
  },
  {
    id: 'quiet', who: 'oru', title: 'The quiet past the line',
    beats: [
      { id: 'darra', at: [0.42, 0.62], lead: 'oru',
        cast: { oru: ['listen', 'mouth'], darra: ['visit', 'oru', { keep: 1.2 }] },
        lines: [['darra', 'There is nothing out there. It is just... blank.', 'question'], ['oru', 'Listen anyway.', 'calm'], ['darra', '...I can hear it being quiet.', 'wonder'], ['oru', 'Yes. That is all the jars out there ever heard.', 'calm']],
        note: 'Oru took Darra out to the Mouth at midday to listen to the quiet past the last line. Darra fidgeted for a long time, and then went still, and said they could hear it being quiet.' },
      { id: 'sing', at: [0.42, 0.62], lead: 'oru',
        cast: { oru: ['singout', 'mouth'] },
        lines: [['oru', 'Only me, today. For the jars out there. They only ever heard the quiet.', 'calm'], ['oru', '...there. They leave off for it, now. Even for one of us.', 'wonder']],
        after: 'finale',                                               // everyone goes and sings there first (encounter.js finale)
        note: 'Oru went back to the Mouth alone and sang a small song out over the last line, to the row of jars out there that came back blank. The Drafts left off scratching and stood for it, as they had for all five. The row looked, for a while, a little more finished.',
        done: 'sang-out',
        talk: { oru: 'I go out and sing to them by myself, some days. Not the big song. A small one, about the weather. They stop for it just the same.', brann: 'Oru goes out to the Mouth alone now, and sings to nothing. ...I have left off calling it nothing.' } },
    ],
  },
];

/** The ending: Oru to the Mouth to sing out over the last line, and everyone else with Oru. */
const FINALE = { oru: ['singout', 'mouth'], darra: ['visit', 'oru', { keep: 1.4 }], brann: ['visit', 'oru', { keep: 2.1 }], umu: ['visit', 'oru', { keep: 2.6 }], hann: ['visit', 'oru', { keep: 2.5 }] };

/** Their ordinary days, not all alike: on some days one stretch is swapped for this. [from, to, act, spot, options] */
export const VARIANTS = {
  oru: [[0.36, 0.42, 'visit', 'hann'], [0.16, 0.3, 'visit', 'brann'], [0.64, 0.76, 'attend', 'mendSide', { face: 'mend', emotion: 'affection' }]],
  brann: [[0.22, 0.3, 'visit', 'oru'], [0.68, 0.8, 'mendstone', 'mendFront']],
  hann: [[0.72, 0.84, 'bring', 'brann'], [0.56, 0.72, 'visit', 'umu']],
  darra: [[0.54, 0.68, 'attend', 'heap', { face: 'pit', emotion: 'curiosity', crouch: 0.4 }], [0.12, 0.3, 'visit', 'umu'], [0.8, 0.92, 'visit', 'oru']],
  umu: [[0.18, 0.3, 'drum', 'pitSide', { sit: true, face: 'pit' }], [0.6, 0.76, 'visit', 'darra']],
};

/** A number in [0, 1) for this day and this name, the same every time it is asked. */
export function dayRand(day, s) {
  let h = 2166136261 ^ day;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export class Stories {
  constructor(village) {
    this.v = village;
    const L = village.lore;
    if (!L.arcs || typeof L.arcs !== 'object') L.arcs = {};
    for (const A of ARCS) if (!L.arcs[A.id]) L.arcs[A.id] = { beat: 0, day: -99, seen: [], loops: 0 };
    this.S = L.arcs;
    this.day = -1; this.live = new Map();                  // person id → { arc, beat, entry }
    this.cur = null;                                       // the beats on today: [{ A, B, st, seenT, line, lineT, entries }]
    this.talked = new Set();
    this.onDone = null;                                    // (doneId) → the world changes (main.js)
    this._dayEntries = new Map();
    this.finale = false; this._fin = {};
    this.flag = () => false;                               // (name) → whether that has happened to him (encounter.js)
  }

  /** What is on today: the beats due (one per story), each person in at most one (stories earlier in ARCS first). */
  plan(day) {
    this.day = day; this.cur = []; this.live.clear(); this._dayEntries.clear();
    const taken = new Set();
    for (const A of ARCS) {
      const st = this.S[A.id];
      if (st.beat >= A.beats.length) {
        if (!A.repeat || day - st.day < A.repeat) continue;
        st.beat = 0; st.loops = (st.loops || 0) + 1;                    // the next firing
      }
      if (st.day >= day) continue;                                       // one beat a day at most
      const B = A.beats[st.beat];
      if (B.after && !this.flag(B.after)) continue;
      if (Object.keys(B.cast).some((id) => taken.has(id))) continue;
      const entries = {};
      for (const [id, c] of Object.entries(B.cast)) { taken.add(id); entries[id] = [B.at[0], c[0], c[1], { ...(c[2] || {}), story: true }]; }
      const on = { A, B, st, seenT: 0, line: 0, lineT: 2, entries };
      this.cur.push(on);
      for (const id of Object.keys(B.cast)) this.live.set(id, on);
    }
    // the day's variants, for whoever is not in a story
    for (const [id, list] of Object.entries(VARIANTS)) {
      if (taken.has(id)) continue;
      const out = [];
      list.forEach((r, i) => { if (dayRand(day, id + i) < 0.42) out.push([r[0], r[1], [r[0], r[2], r[3], { ...(r[4] || {}), variant: true }]]); });
      this._dayEntries.set(id, out);
    }
  }

  /** The entry for this person now, if a story or a variant has them; else null (their usual round). */
  entry(p, phase) {
    // the end of the First Stratum (encounter.js tellOru): all of them go out to the Mouth with Oru
    if (this.finale) { const c = FINALE[p.id]; if (c) return this._fin[p.id] || (this._fin[p.id] = [0, c[0], c[1], { ...(c[2] || {}), story: true, finale: true }]); }
    if (this.v.day !== this.day) this.plan(this.v.day);
    const on = this.live.get(p.id);
    if (on && phase >= on.B.at[0] && phase < on.B.at[1]) return on.entries[p.id];
    const vs = this._dayEntries.get(p.id);
    if (vs) for (const [a, b, e] of vs) if (phase >= a && phase < b) return e;
    return null;
  }

  /** While a beat is on: he sees it (near the one it is about, long enough), they say their lines; and when it ends. */
  update(dt, player) {
    if (!this.cur) return;
    const phase = this.v.phase;
    for (const on of this.cur) {
      const { A, B, st } = on;
      if (st.day >= this.day) continue;
      const active = phase >= B.at[0] && phase < B.at[1];
      const lead = this.v.person(B.lead);
      if (active && lead && lead.ready && !lead.inside && player) {
        const d = Math.hypot(player.pos.x - lead.pos.x, player.pos.z - lead.pos.z);
        const there = Object.keys(B.cast).every((id) => { const q = this.v.person(id); return q && q.ready && !q.moving; });
        if (d < 15 && there) {
          on.seenT += dt; on.lineT -= dt;
          if (on.lineT <= 0 && on.line < B.lines.length) {
            const [who, text, mood] = B.lines[on.line++], q = this.v.person(who);
            if (q && q.ready) { this.v.barks.push({ p: q, text, mood }); q.anim.speak(Math.min(2.4, 0.6 + text.length * 0.03)); }
            on.lineT = 4.5 + Math.random() * 2;
          }
          if (on.seenT > 9 && on.line >= B.lines.length && on.lineT < 1) this.finish(on);
        }
      }
    }
  }

  finish(on) {
    const { A, B, st } = on;
    const key = A.id + ':' + B.id;
    if (!st.seen.includes(key)) st.seen.push(key);
    st.beat++; st.day = this.day;
    this.v.dirty = true; this.v.emit('beat', A, B);
    if (B.done) { this.v.emit('story', B.done, A, B); if (this.onDone) this.onDone(B.done, false); }
    for (const id of Object.keys(B.cast)) { const q = this.v.person(id); if (q) q.remember('story-' + A.id + '-' + B.id); }
  }

  /** What has been finished, for the world to show (called once the Hollow is built). */
  apply() { for (const A of ARCS) for (const B of A.beats) if (B.done && this.seen(A, B) && this.onDone) this.onDone(B.done, true); }
  seen(A, B) { return (this.S[A.id].seen || []).includes(A.id + ':' + B.id); }
  /** The journal: each story's beats he has seen, in order. */
  told() { return ARCS.map((A) => ({ A, beats: A.beats.filter((B) => this.seen(A, B)) })); }
  get count() { let n = 0; for (const A of ARCS) n += (this.S[A.id].seen || []).length; return n; }
  /** Something to say about a story he has seen the end of (once each): [true, text, mood, memory]. */
  topic(p) {
    for (const A of ARCS) for (const B of A.beats) {
      if (!B.talk || !B.talk[p.id] || !this.seen(A, B)) continue;
      const key = 'told-' + A.id + '-' + B.id;
      if (!p.knows(key)) return [true, B.talk[p.id], 'calm', key];
    }
    return null;
  }
}
