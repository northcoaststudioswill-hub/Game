// Illustrated enamel item icons as inline SVG. icon spec: [shape, colour, accent]
const SH = {
  mushroom: (c, a) => `<path d="M10 27 Q12 10 25 10 Q38 10 40 27 Z" fill="${c}"/><rect x="20" y="26" width="10" height="15" rx="4" fill="#F4EBD6"/><circle cx="19" cy="19" r="2.6" fill="${a}"/><circle cx="29" cy="15" r="2.2" fill="${a}"/><circle cx="33" cy="22" r="2" fill="${a}"/>`,
  feather: (c, a) => `<path d="M14 40 Q16 16 38 10 Q36 30 14 40Z" fill="${c}"/><path d="M12 42 L36 13" stroke="${a}" stroke-width="2.2"/><path d="M22 30 l6 2 M26 24 l6 1" stroke="${a}" stroke-width="1.6"/>`,
  flower: (c, a) => `<path d="M25 44 L25 26" stroke="#5E8450" stroke-width="3"/><path d="M25 36 q-8-2-9-8" stroke="#5E8450" stroke-width="2.5" fill="none"/><g fill="${c}"><circle cx="25" cy="14" r="5"/><circle cx="32" cy="19" r="5"/><circle cx="29" cy="27" r="5"/><circle cx="21" cy="27" r="5"/><circle cx="18" cy="19" r="5"/></g><circle cx="25" cy="21" r="4" fill="${a}"/>`,
  herb: (c, a) => `<path d="M25 44 L25 14" stroke="${a}" stroke-width="2.5"/><g fill="${c}"><ellipse cx="18" cy="20" rx="7" ry="4" transform="rotate(-30 18 20)"/><ellipse cx="32" cy="22" rx="7" ry="4" transform="rotate(30 32 22)"/><ellipse cx="18" cy="31" rx="7" ry="4" transform="rotate(-30 18 31)"/><ellipse cx="32" cy="33" rx="7" ry="4" transform="rotate(30 32 33)"/><ellipse cx="25" cy="12" rx="4" ry="6"/></g>`,
  glass: (c, a) => `<path d="M14 30 L20 16 L34 14 L38 28 L28 38 Z" fill="${c}" opacity=".85"/><path d="M21 19 L30 17" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>`,
  letter: (c, a) => `<rect x="9" y="15" width="32" height="22" rx="3" fill="${c}"/><path d="M10 17 L25 28 L40 17" stroke="${a}" stroke-width="2.5" fill="none"/><circle cx="25" cy="30" r="3.5" fill="#D46A4C"/>`,
  star: (c, a) => `<circle cx="25" cy="22" r="11" fill="${c}"/><circle cx="25" cy="22" r="5" fill="${a}"/><path d="M20 31 L16 42 L22 39 L24 33 Z M30 31 L34 42 L28 39 L26 33 Z" fill="#387D78"/>`,
  berry: (c, a) => `<circle cx="22" cy="28" r="9" fill="${c}"/><circle cx="34" cy="26" r="8" fill="${c}"/><circle cx="28" cy="36" r="8" fill="${c}"/><path d="M28 18 q4-8 12-8" stroke="#5E8450" stroke-width="3" fill="none"/><circle cx="19" cy="25" r="2.5" fill="${a}"/>`,
  gourd: (c, a) => `<ellipse cx="25" cy="29" rx="15" ry="12" fill="${c}"/><path d="M17 21 q-3 8 0 16 M25 17 v24 M33 21 q3 8 0 16" stroke="${a}" stroke-width="2" fill="none" opacity=".7"/><path d="M25 17 q2-7 8-8" stroke="#5E8450" stroke-width="3" fill="none"/>`,
  leaf: (c, a) => `<path d="M12 40 Q14 12 40 10 Q38 36 12 40Z" fill="${c}"/><path d="M14 38 L36 14" stroke="${a}" stroke-width="2.5"/>`,
  fish: (c, a) => `<ellipse cx="24" cy="26" rx="14" ry="8" fill="${c}"/><path d="M36 26 L46 18 L46 34Z" fill="${c}"/><circle cx="16" cy="24" r="2" fill="#23303E"/><path d="M20 30 q6 3 12 0" stroke="${a}" stroke-width="2" fill="none"/>`,
  jar: (c, a) => `<rect x="14" y="16" width="22" height="24" rx="7" fill="${c}"/><rect x="12" y="11" width="26" height="7" rx="3" fill="${a}"/>`,
  bun: (c, a) => `<ellipse cx="26" cy="30" rx="16" ry="10" fill="${c}"/><path d="M16 28 q10-8 20 0" stroke="${a}" stroke-width="3" fill="none"/>`,
  cup: (c, a) => `<path d="M12 18 h24 v10 a12 12 0 0 1 -24 0Z" fill="${c}"/><path d="M36 21 a5 5 0 0 1 0 10" stroke="${c}" stroke-width="3" fill="none"/><ellipse cx="24" cy="18" rx="12" ry="3" fill="${a}"/>`,
  crystal: (c, a) => `<path d="M24 6 L32 22 L24 42 L16 22Z" fill="${c}"/><path d="M34 14 L40 24 L34 38 L29 25Z" fill="${c}" opacity=".8"/><path d="M24 6 L24 42" stroke="${a}" stroke-width="2"/>`,
  scroll: (c, a) => `<rect x="12" y="12" width="26" height="28" rx="4" fill="${c}"/><circle cx="25" cy="26" r="8" stroke="${a}" stroke-width="2" fill="none"/><circle cx="25" cy="26" r="3" fill="${a}"/>`,
  gear: (c, a) => `<g transform="translate(25 25)">${[0, 45, 90, 135].map((r) => `<rect x="-3.5" y="-17" width="7" height="34" rx="2" fill="${c}" transform="rotate(${r})"/>`).join('')}<circle r="11" fill="${c}"/><circle r="4.5" fill="${a}"/></g>`,
  ingot: (c, a) => `<path d="M10 34 L16 20 H36 L42 34Z" fill="${c}"/><path d="M16 20 H36" stroke="${a}" stroke-width="3"/>`,
  orb: (c, a) => `<circle cx="25" cy="25" r="11" fill="${c}"/><ellipse cx="25" cy="25" rx="17" ry="7" stroke="${a}" stroke-width="2.5" fill="none" transform="rotate(-25 25 25)"/>`,
  shell: (c, a) => `<path d="M25 40 C8 36 10 12 26 12 C38 12 40 28 28 30 C20 31 20 22 26 22" stroke="${a}" stroke-width="3" fill="${c}"/>`,
  lamp: (c, a) => `<rect x="17" y="16" width="16" height="22" rx="5" fill="${a}" opacity=".85"/><path d="M15 16 h20 M19 12 h12 M15 38 h20" stroke="${c}" stroke-width="3.5"/>`,
  frame: (c, a) => `<rect x="10" y="13" width="30" height="24" rx="2" fill="${a}"/><rect x="14" y="17" width="22" height="16" fill="${c}"/><circle cx="30" cy="22" r="3" fill="#E8B84B"/>`,
  box: (c, a) => `<rect x="11" y="15" width="28" height="22" rx="4" fill="${c}"/><rect x="22" y="15" width="6" height="22" fill="${a}"/>`,
  wrap: (c, a) => `<rect x="10" y="18" width="30" height="14" rx="7" fill="${c}"/><path d="M18 18 v14 M26 18 v14 M34 18 v14" stroke="${a}" stroke-width="2"/>`,
  lens: (c, a) => `<rect x="9" y="16" width="32" height="20" rx="6" fill="${c}"/><circle cx="25" cy="26" r="7" fill="${a}" stroke="#C9A45A" stroke-width="2.5"/>`,
  rod: (c, a) => `<path d="M10 42 L38 8" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M38 8 Q44 24 40 36" stroke="${a}" stroke-width="1.5" fill="none"/><circle cx="40" cy="38" r="3.5" fill="#D46A4C"/><circle cx="16" cy="34" r="4" fill="${a}"/>`,
  wrench: (c, a) => `<path d="M14 38 L30 22" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle cx="33" cy="18" r="7" stroke="${c}" stroke-width="5" fill="none"/><path d="M12 40 L18 34" stroke="${a}" stroke-width="7" stroke-linecap="round"/>`,
  scanner: (c, a) => `<rect x="13" y="12" width="24" height="18" rx="5" fill="${c}"/><circle cx="25" cy="21" r="5" fill="${a}"/><rect x="21" y="30" width="8" height="12" rx="3" fill="#2E3138"/>`,
  tuner: (c, a) => `<rect x="22" y="22" width="6" height="20" rx="3" fill="#2E3138"/><circle cx="25" cy="16" r="8" fill="${c}"/><circle cx="25" cy="16" r="12" stroke="${a}" stroke-width="2" fill="none"/>`,
  spade: (c, a) => `<path d="M14 12 L32 30" stroke="#8A5A3C" stroke-width="4" stroke-linecap="round"/><path d="M10 8 h10" stroke="${a}" stroke-width="4" stroke-linecap="round"/><path d="M30 26 L42 30 L40 42 L28 40Z" fill="${c}"/>`,
  glider: (c, a) => `<path d="M6 26 Q25 6 44 26 Q25 18 6 26Z" fill="${c}"/><path d="M14 30 h22" stroke="${a}" stroke-width="3"/>`,
};
export function icon(spec, size = 34) {
  const [shape, c, a] = spec || ['box', '#E3CFA3', '#D46A4C'];
  return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 50 50"><circle cx="25" cy="25" r="24" fill="#F6EEDC" stroke="#C9A45A" stroke-width="2"/>${(SH[shape] || SH.box)(c, a)}</svg>`;
}
