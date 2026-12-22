/**
 * Automated penetration validation (development tool).
 *
 * For every character x clip x sampled frame:
 *   - proxy contacts: capsule pairs that must never overlap (with clothing thickness)
 *   - garment poke-through: CPU-skinned garment vertices tested against the
 *     bare-body capsules (a vertex inside a capsule = body visible through cloth)
 *   - ground: sole points below the floor, or any body part below the
 *     surface while lying
 *   - held props intersecting the body
 *
 * This is the expensive geometric test the brief reserves for tools. Runtime
 * only uses the cheap capsule corrections.
 */
import * as THREE from 'three';
import { findContacts, updateProxies } from '../physics/capsules.js';
import { closestOnSeg } from '../physics/secondary.js';
import { CLIPS } from '../animation/clips.js';

export const THRESH = { warn: 0.003, fail: 0.008 };

const v = new THREE.Vector3(), c = new THREE.Vector3();

/**
 * Garment poke-through, measured relative to the bind pose.
 *
 * The collision capsules are deliberately conservative (they overlap correctly
 * fitted cloth at the waist, hips and shoulders), so "vertex inside a capsule"
 * is not by itself a defect. What is a defect is a limb moving INTO cloth that
 * belongs elsewhere: a thigh rising through a skirt, an arm sinking through a
 * coat. So for every garment vertex x foreign capsule we record how deep it sat
 * at bind time and report only the extra depth the animation adds.
 */
function ownGroup(boneName) {
  if (/_L$/.test(boneName)) return /Arm|hand|clav|f\d|t\d/.test(boneName) ? 'armL' : 'legL';
  if (/_R$/.test(boneName)) return /Arm|hand|clav|f\d|t\d/.test(boneName) ? 'armR' : 'legR';
  if (/^sk/.test(boneName)) return 'skirt';
  return 'torso';
}
const skip = (own, p) => p.group === own || (own === 'skirt' && p.group === 'torso') || (p.group === 'head' && own === 'torso');

function restDepths(char, stride) {
  if (char._restDepth && char._restDepth.stride === stride && char._restDepth.meshesRef === char.meshes) return char._restDepth;
  const sk = char.rig.skeleton;
  const bind = {};
  sk.bones.forEach((b, i) => { bind[b.name] = sk.boneInverses[i].clone().invert(); });
  const P = char.proxies.map((p) => ({ wa: p.a.clone().applyMatrix4(bind[p.bone]), wb: p.b.clone().applyMatrix4(bind[p.bone]) }));
  const out = { stride, meshes: [], meshesRef: char.meshes };
  for (const mesh of char.meshes) {
    if (!mesh.name.startsWith('garment')) { out.meshes.push(null); continue; }
    const g = mesh.geometry, si = g.attributes.skinIndex, pos = g.attributes.position;
    const n = Math.ceil(pos.count / stride);
    const arr = new Float32Array(n * char.proxies.length);
    const own = [];
    for (let k = 0; k < n; k++) {
      const i = k * stride;
      v.fromBufferAttribute(pos, i);
      const o = ownGroup(char.rig.list[si.getX(i)].name);
      own.push(o);
      char.proxies.forEach((p, j) => {
        if (skip(o, p)) return;
        closestOnSeg(P[j].wa, P[j].wb, v, c);
        arr[k * char.proxies.length + j] = Math.max(0, p.r - v.distanceTo(c));
      });
    }
    out.meshes.push({ arr, own });
  }
  return (char._restDepth = out);
}

function garmentCheck(char, stride = 3) {
  let worst = 0, count = 0, where = null;
  const R = restDepths(char, stride);
  const NP = char.proxies.length;
  char.meshes.forEach((mesh, mi) => {
    const rd = R.meshes[mi];
    if (!rd) return;
    const mask = char.pushout && mesh.geometry.attributes.pushMask;
    const n = rd.own.length;
    for (let k = 0; k < n; k++) {
      mesh.getVertexPosition(k * stride, v);
      v.applyMatrix4(mesh.matrixWorld);
      if (mask) { const pr = mesh.geometry.attributes.pushRest; char.pushout.apply(v, mask.getX(k * stride), pr.getX(k * stride), pr.getY(k * stride), pr.getZ(k * stride), pr.getW(k * stride)); }
      const own = rd.own[k];
      for (let j = 0; j < NP; j++) {
        const p = char.proxies[j];
        if (skip(own, p)) continue;
        closestOnSeg(p.wa, p.wb, v, c);
        const d = p.r - v.distanceTo(c) - rd.arr[k * NP + j];
        if (d > worst) { worst = d; where = `${mesh.name} vs ${p.name}`; }
        if (d > THRESH.warn) count++;
      }
    }
  });
  return { worst, count, where };
}

function groundCheck(char, animator, env) {
  let worst = 0, where = null;
  const lie = animator.lastRecord?.lie || 0;
  if (lie > 0.5) {
    updateProxies(char);
    const surf = env.surfaceY ?? 0;
    for (const p of char.proxies) {
      const low = Math.min(p.wa.y, p.wb.y) - p.r;
      const d = surf - low;
      if (d > worst) { worst = d; where = p.name + ' below surface'; }
    }
    return { worst, where };
  }
  for (const sd of ['L', 'R']) {
    for (const p of animator._sole(sd)) {
      const d = env.ground(p.x, p.z).y - p.y;
      if (d > worst) { worst = d; where = 'foot_' + sd + ' below ground'; }
    }
  }
  return { worst, where };
}

function propCheck(char, propRig) {
  let worst = 0, where = null;
  for (const sd of ['L', 'R']) {
    const h = propRig?.held[sd];
    if (!h) continue;
    const box = new THREE.Box3().setFromObject(h);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    for (const p of char.proxies) {
      if (p.group === 'arm' + sd) continue;
      closestOnSeg(p.wa, p.wb, sphere.center, c);
      // conservative: props are not spheres, so only flag deep overlaps of the prop core
      const d = p.r + p.cloth - (sphere.center.distanceTo(c) - sphere.radius * 0.45);
      if (d > worst) { worst = d; where = `${h.userData.kind} vs ${p.name}`; }
    }
  }
  return { worst, where };
}

/**
 * Validate one character over a list of clips. Yields between clips so the UI stays responsive.
 * report(row) is called per clip.
 */
export async function validateCharacter(char, animator, propRig, env, clips, { samples = 20, onRow, yieldFn } = {}) {
  const rows = [];
  const savedCorrect = animator.correct;
  for (const name of clips) {
    const dur = animator.clipDur(CLIPS[name]);
    const row = { clip: name, character: char.dna.name, body: 0, cloth: 0, clothCount: 0, ground: 0, prop: 0, worstT: 0, worstKind: '', detail: '' };
    for (let s = 0; s < samples; s++) {
      const t = (s / (samples - 1)) * dur * 0.999;
      animator.seek(name, t, 12);
      propRig?.sync(animator.props);
      char.group.updateMatrixWorld(true);
      updateProxies(char);
      const contacts = findContacts(char, { withCloth: true, tolerance: 0 });
      const body = contacts.reduce((m, k) => Math.max(m, k.depth), 0);
      const gc = garmentCheck(char);
      const gr = groundCheck(char, animator, env);
      const pc = propCheck(char, propRig);
      const items = [
        ['body', body, contacts[0] ? `${contacts[0].a.name} vs ${contacts[0].b.name}` : ''],
        ['cloth', gc.worst, gc.where],
        ['ground', gr.worst, gr.where],
        ['prop', pc.worst, pc.where],
      ];
      for (const [k, val, wh] of items) {
        if (val > row[k]) { row[k] = val; }
        const worstNow = Math.max(row.body, row.cloth, row.ground, row.prop);
        if (val >= worstNow && val > 0) { row.worstT = t; row.worstKind = k; row.detail = wh || ''; }
      }
      row.clothCount = Math.max(row.clothCount, gc.count);
    }
    const w = Math.max(row.body, row.cloth, row.ground, row.prop);
    row.status = w > THRESH.fail ? 'fail' : w > THRESH.warn ? 'warn' : 'pass';
    row.worst = w;
    rows.push(row);
    onRow?.(row);
    if (yieldFn) await yieldFn();
  }
  animator.correct = savedCorrect;
  return rows;
}
