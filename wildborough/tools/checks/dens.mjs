const W = new URL('../../src', import.meta.url).pathname;
const { INTERIORS } = await import(W + '/world/interiors.js');
for (const [id, d] of Object.entries(INTERIORS)) { const sz = d.size || d.dims || [d.w, d.d]; const props = (d.furniture || []).length; const area = d.w * d.d; console.log(id.padEnd(10), 'props', String(props).padStart(3), 'size', JSON.stringify(sz), 'per10m2', area ? (props / area * 10).toFixed(2) : '?', 'keys', Object.keys(d).join(',').slice(0, 120)); }
