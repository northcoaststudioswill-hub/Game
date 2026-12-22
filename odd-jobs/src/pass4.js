// ===== pass4.js: Channel Six bumper on lead change, small fixes =====
const BUMP_TAG = { zeke: 'He has nine screens and one plan.', will: 'Relight Night. Bring a lantern. Bring Louie.', erin: 'Clipboard up. Both sides. Nobody gets left out.' };
const BUMP = { t: 0, el: null };
function showBumper(fromId, toId, toName) {
  let el = document.getElementById('bumper');
  if (!el) {
    el = document.createElement('div'); el.id = 'bumper';
    el.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,#2a4ad8,#0a1858 75%);color:#fff;font-family:system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .25s';
    document.body.appendChild(el);
    const st = document.createElement('style'); st.textContent = '#bumper .bRow{position:relative;display:flex;gap:4vw;align-items:center;justify-content:center;margin:2vh 0}#bumper img{width:min(22vw,150px);height:min(22vw,150px);image-rendering:pixelated;border:4px solid #ffd23a;border-radius:12px;background:#132}#bumper .bOld{position:absolute;left:0;animation:bOut 2.6s forwards}#bumper .bNew{display:inline-block;animation:bIn .7s .5s both}#bumper .bHosts img{width:min(11vw,70px);height:min(11vw,70px)}@keyframes bOut{0%{transform:none;opacity:1}30%{transform:translateX(-30vw) rotate(-20deg);opacity:0}100%{opacity:0}}@keyframes bIn{0%{transform:scale(0) rotate(180deg)}100%{transform:none}}#bumper .ttl{font-weight:900;letter-spacing:.2em;color:#ffd23a;font-size:min(4vw,22px)}#bumper .big{font-weight:900;font-size:min(9vw,64px);text-shadow:0 4px 0 #000}#bumper .tag{font-size:min(4vw,20px);opacity:.9}';
    document.head.appendChild(st);
  }
  const img = id => PORTRAITS[id] ? '<img src="' + PORTRAITS[id] + '">' : '';
  el.innerHTML = '<div class="ttl">CHANNEL SIX • PROGRAMMING NOTE</div><div class="bRow bHosts">' + img('hal') + img('nigel') + '</div>' +
    '<div class="bRow">' + (fromId && fromId !== toId ? '<span class="bOld">' + img(fromId) + '</span>' : '') + '<span class="bNew">' + img(toId) + '</span></div>' +
    '<div class="ttl">NOW STARRING</div><div class="big">' + toName.toUpperCase() + '</div><div class="tag">' + (BUMP_TAG[toId] || '') + '</div><div class="tag" style="margin-top:1.5vh;opacity:.6">Hal: "Stay tuned." • Nigel: "For what?"</div>';
  el.style.display = 'flex'; requestAnimationFrame(() => el.style.opacity = '1'); BUMP.t = 3.2; BUMP.el = el;
  try { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'square', 0.12, i * 0.13)); tone(784, 0.4, 'triangle', 0.1, 0.62); } catch (e) {}
}
function updateBumper(dt) { if (BUMP.t > 0) { BUMP.t -= dt; if (BUMP.t <= 0 && BUMP.el) { BUMP.el.style.opacity = '0'; setTimeout(() => { if (BUMP.t <= 0) BUMP.el.style.display = 'none'; }, 300); } } }
let LAST_STAR = null;
const _switch4 = switchStar;
switchStar = function () { const prev = LAST_STAR; _switch4(); const L = LV(); LAST_STAR = L.star; if (prev && prev !== L.star) showBumper(prev, L.star, L.starName); };
setTimeout(() => { if (!LAST_STAR) LAST_STAR = LV().star; }, 0);
setInterval(() => updateBumper(0.1), 100);
