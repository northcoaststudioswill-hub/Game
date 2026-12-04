/**
 * The courier's work: parcels between citizens.
 *
 * Each morning a few citizens have something to send. Talking to them offers the job;
 * accepted parcels go into the satchel (three at most) and are handed over in person
 * (the exchange clip, hand-to-hand IK) or left at the recipient's door if they're home.
 * Deliveries build trust with both sides; the plaza remembers how many you carried.
 *
 * World markers float above people involved in a job, and off-screen recipients get
 * an arrow at the edge of the screen.
 */
import * as THREE from 'three';
import { makeRng } from '../core/rng.js';

const ITEMS = [
  'a sealed letter', 'a flask of clock oil', 'a coil of spring steel', 'a bundle of gaskets', 'a borrowed book',
  'a tin of brass polish', 'a mended pocket watch', 'a small wrapped key', 'a jar of graphite', 'a pressed flower in wax paper',
  'a ledger page', 'a spare eyelid hinge',
];
const ASK = [
  'Could you take {item} to {to}? {hint}',
  'I’ve been meaning to send {item} to {to}. Would you? {hint}',
  '{to} is waiting on {item}. My legs aren’t what they were. {hint}',
];
const THANKS = [
  'From {from}? Oh, that’s kind of them. And of you.',
  'At last. Tell {from} I said thank you, would you?',
  'You didn’t have to come all this way. Thank you, courier.',
  'I’d given up on this. Thank you.',
];
const SATCHEL_MAX = 3;

function markerTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.translate(32, 32);
  g.shadowColor = '#000a'; g.shadowBlur = 6;
  if (kind === 'deliver') {
    g.fillStyle = '#ffcf6a'; g.strokeStyle = '#5a3a12'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, -22); g.lineTo(16, 0); g.lineTo(0, 22); g.lineTo(-16, 0); g.closePath(); g.fill(); g.stroke();
  } else {
    g.fillStyle = '#efe4cf'; g.strokeStyle = '#5a3a12'; g.lineWidth = 3;
    g.beginPath(); g.rect(-20, -13, 40, 26); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-20, -13); g.lineTo(0, 3); g.lineTo(20, -13); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Courier {
  constructor(game) {
    this.game = game;
    this.jobs = []; // { id, from, to, item, state: 'offered' | 'carrying' | 'delivered', day }
    this.delivered = 0;
    this.tex = { deliver: markerTex('deliver'), offer: markerTex('offer') };
    this.markers = new Map();
    this.group = new THREE.Group();
    game.scene.add(this.group);
  }

  byId(id) { return this.game.citizens.find((c) => c.dna.id === id); }
  carrying() { return this.jobs.filter((j) => j.state === 'carrying'); }
  offerFrom(c) { return this.jobs.find((j) => j.state === 'offered' && j.from === c.dna.id && j.day === this.game.day); }
  parcelsFor(c) { return this.carrying().filter((j) => j.to === c.dna.id); }

  /** New offers each morning (deterministic per day); unaccepted offers from yesterday lapse. */
  newDay(day) {
    this.jobs = this.jobs.filter((j) => j.state === 'carrying' || (j.state === 'offered' && j.day === day));
    if (this.jobs.some((j) => j.day === day && j.state === 'offered')) return;
    const r = makeRng(day * 7919 + 13);
    const cs = this.game.citizens;
    const n = 3 + (day % 2);
    const used = new Set(this.jobs.map((j) => j.from));
    for (let k = 0, tries = 0; k < n && tries < 40; tries++) {
      const from = r.pick(cs), to = r.pick(cs);
      if (from === to || used.has(from.dna.id)) continue;
      used.add(from.dna.id);
      this.jobs.push({ id: `${day}-${k}`, from: from.dna.id, to: to.dna.id, item: r.pick(ITEMS), state: 'offered', day, ask: r.int(0, ASK.length - 1) });
      k++;
    }
  }

  /** Dialogue options this citizen adds to a conversation. */
  options(c, ui) {
    const out = [];
    for (const j of this.parcelsFor(c)) out.push([`Hand over ${j.item}`, () => ui.deliver(j)]);
    const offer = this.offerFrom(c);
    if (offer) out.push(['Anything to deliver today?', () => ui.offer(offer)]);
    return out;
  }

  askLine(job) {
    const to = this.byId(job.to);
    if (job.ret) return `Since you’re going back that way… would you take ${job.item} to ${to.name.split(' ')[0]}? Tell them it’s my answer.`;
    const hint = to.home ? `${to.home.name}, if they’re not about.` : 'They keep to the plaza.';
    return ASK[job.ask].replace('{item}', job.item).replace('{to}', to.name).replace('{hint}', hint);
  }
  thanksLine(job) { return THANKS[(job.item.length + job.day) % THANKS.length].replace('{from}', this.byId(job.from).name.split(' ')[0]); }

  accept(job) {
    if (this.carrying().length >= SATCHEL_MAX) return false;
    job.state = 'carrying';
    return true;
  }
  complete(job, inPerson) {
    job.state = 'delivered';
    this.delivered++;
    const from = this.byId(job.from), to = this.byId(job.to);
    from.trust = Math.max(from.trust, 1) + 1;
    if (inPerson) to.trust = Math.max(to.trust, 1) + 1;
  }

  /**
   * A delivery in person sometimes prompts a reply: the recipient asks the courier to carry
   * something back the same day (deterministic per job).
   */
  returnJob(job) {
    const h = [...job.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
    if (h % 2 || job.ret || this.offerFrom(this.byId(job.to))) return null;
    const r = makeRng(h);
    const j = { id: `${job.id}r`, from: job.to, to: job.from, item: r.pick(ITEMS.filter((i) => i !== job.item)), state: 'offered', day: this.game.day, ask: 3, ret: true };
    this.jobs.push(j);
    return j;
  }

  /** Door drop-offs for recipients who are at home. */
  doorDrops() {
    return this.carrying().map((j) => ({ job: j, c: this.byId(j.to) })).filter(({ c }) => c.home && c.state === 'inside');
  }

  /** Markers above people, edge arrows for off-screen recipients. */
  update(camera, arrowsEl) {
    const want = new Map();
    for (const j of this.jobs) {
      if (j.state === 'carrying') want.set(j.to, 'deliver');
      else if (j.state === 'offered' && j.day === this.game.day && !want.has(j.from)) want.set(j.from, 'offer');
    }
    for (const [id, m] of this.markers) if (!want.has(id)) { this.group.remove(m); this.markers.delete(id); }
    const t = performance.now() / 1000;
    const arrows = [];
    for (const [id, kind] of want) {
      const c = this.byId(id);
      let m = this.markers.get(id);
      if (!m || m.userData.kind !== kind) {
        if (m) this.group.remove(m);
        m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex[kind], depthTest: false, transparent: true }));
        m.userData.kind = kind; m.renderOrder = 10;
        this.group.add(m); this.markers.set(id, m);
      }
      m.visible = c.awake;
      const s = kind === 'deliver' ? 0.32 : 0.26;
      m.scale.set(s, s, s);
      if (c.awake) m.position.copy(c.pos).setY(c.body.H * (c.state === 'seated' ? 0.82 : 1.08) + 0.32 + Math.sin(t * 2.5 + id.length) * 0.04);
      if (kind === 'deliver') {
        const p = (c.awake ? m.position : c.home ? c.home.door.outside.clone().setY(1.5) : c.pos.clone().setY(1.5)).clone().project(camera);
        const off = p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.88;
        if (off) {
          let x = p.x, y = p.y;
          if (p.z > 1) { x = -x; y = -y; }
          const a = Math.atan2(y, x);
          const k = 0.86 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
          arrows.push({ x: Math.cos(a) * k, y: Math.sin(a) * k, a, name: c.name.split(' ')[0] });
        }
      }
    }
    // edge arrows (HTML, pooled)
    while (arrowsEl.children.length < arrows.length) { const d = document.createElement('div'); d.className = 'arrow'; d.innerHTML = '<i></i><span></span>'; arrowsEl.append(d); }
    [...arrowsEl.children].forEach((d, i) => {
      const a = arrows[i];
      d.hidden = !a;
      if (!a) return;
      d.style.left = `${(a.x * 0.5 + 0.5) * 100}%`; d.style.top = `${(-a.y * 0.5 + 0.5) * 100}%`;
      d.firstChild.style.transform = `rotate(${-a.a}rad)`;
      d.lastChild.textContent = a.name;
    });
  }

  save() { return { jobs: this.jobs, delivered: this.delivered }; }
  load(s) { if (s) { this.jobs = s.jobs || []; this.delivered = s.delivered || 0; } }
}
