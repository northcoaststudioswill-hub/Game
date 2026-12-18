// ---------------------------------------------------------------- Tender's movement layer
// Runs after tenderFight, for Tender only (other figures keep the shared poseBase locomotion). Takes the pose and the
// pose state (s: state, speed, phase, t, k, guard, ...) and returns the pose. Empty for now: walk, jog, sprint, skid,
// stops, turns, dodge roll and the like for Tender belong here.
function tenderMove(p, s) { return p; }
