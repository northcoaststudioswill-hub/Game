// ================================================================ MERIDIAN, MORE OF IT
// The Spine (#spine): up Spoke Seven to the zero-g axis, the Cordon's docks and the foundries, the lightline outside.
// The Port Gallery (#hull): ports in the floor, space wheeling past under your feet, the Litter, the Listening aft.
// Structure and the Vaults (#vaults): the Constancy section's drawing offices and records, then the preservation halls and the Roll.
const XS = { seen: {} };
const xsNear = (x, z, r, y) => Math.hypot(player.x - x, player.z - z) < r && (y === undefined || Math.abs((player.fy || 0) - y) < 4);
function xsObjective(list, done) { const n = list.filter(k => XS.seen[k[0]]).length; objective(n >= list.length ? done : `${list.map(k => (XS.seen[k[0]] ? '✓ ' : '') + k[1]).join(' · ')}`); }
// a floating pose: limbs loose, a slow drift, as if the air were water
function floatPose(t, ph) { const p = ZERO(), s = Math.sin(t * .7 + ph), c = Math.cos(t * .55 + ph);
  p.lArm = [-.5 + s * .15, 0, .7 + c * .1]; p.rArm = [-.4 - s * .15, 0, -.75 - c * .1]; p.lFore[0] = -.6; p.rFore[0] = -.7; p.lLeg[0] = -.35 + c * .12; p.rLeg[0] = .1 - c * .12; p.lKnee[0] = .7; p.rKnee[0] = .45; p.spine[0] = .15 + s * .05; p.head[0] = -.1; return p; }
