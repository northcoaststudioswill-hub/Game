/* CAST, sculpting tools (never shipped): distance fields in, light painted triangles out. The first version of this kit is the studio's own prototype. */
import { pathToFileURL } from 'node:url';
async function meshopt() { for (const p of [process.env.MESHOPT, 'meshoptimizer', '/tmp/claude-0/s/029838448149/scratchpad/studio/characters/npm/node_modules/meshoptimizer/index.js']) if (p) try { return await import(p[0] === '/' ? pathToFileURL(p).href : p); } catch (e) { /* next */ } throw new Error('npm i --no-save meshoptimizer, or say where it is with MESHOPT=/path/index.js'); }
export const { MeshoptSimplifier: MS } = await meshopt();
export const cl=(x,a,b)=>x<a?a:x>b?b:x, mixv=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)}, H=Math.hypot;
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
export const smax=(a,b,k)=>-smin(-a,-b,k);
export const ell=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=H(a,b,d),k1=H(a/r[0],b/r[1],d/r[2]);return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1};
export const sph=(x,y,z,c,r)=>H(x-c[0],y-c[1],z-c[2])-r;
export const cone=(x,y,z,a,b,r1,r2)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];const t=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);return H(px-bx*t,py-by*t,pz-bz*t)-(r1+(r2-r1)*t)};
export const box=(x,y,z,c,h,r)=>{const a=Math.abs(x-c[0])-h[0]+r,b=Math.abs(y-c[1])-h[1]+r,d=Math.abs(z-c[2])-h[2]+r;return H(Math.max(a,0),Math.max(b,0),Math.max(d,0))+Math.min(Math.max(a,b,d),0)-r};
// signed distance to a 2D polygon
export const poly=(x,y,P)=>{let d=1e9,s=1;for(let i=0,j=P.length-1;i<P.length;j=i++){const ex=P[j][0]-P[i][0],ey=P[j][1]-P[i][1],wx=x-P[i][0],wy=y-P[i][1],t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1),bx=wx-ex*t,by=wy-ey*t;d=Math.min(d,bx*bx+by*by);const c1=y>=P[i][1],c2=y<P[j][1],c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s}return s*Math.sqrt(d)};
// a tube of ellipses up the y axis: rings [y, rx, rz, cx, cz], squareness e
export const loft=(x,y,z,R,e=2)=>{let i=0;const n=R.length;while(i<n-2&&y>R[i+1][0])i++;const A=R[i],B=R[i+1];let t=cl((y-A[0])/(B[0]-A[0]),0,1);
 const A0=R[Math.max(0,i-1)],B1=R[Math.min(n-1,i+2)];const c=(k)=>{const p0=A0[k]||0,p1=A[k]||0,p2=B[k]||0,p3=B1[k]||0;return .5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t)};
 const rx=c(1),rz=c(2),cx=c(3),cz=c(4),a=Math.abs(x-cx)/rx,b=Math.abs(z-cz)/rz;const q=Math.pow(Math.pow(a,e)+Math.pow(b,e),1/e);const len=H(x-cx,z-cz);let d=q<1e-5?-Math.min(rx,rz):len*(1-1/q);
 const cap=Math.max(R[0][0]-y,y-R[n-1][0]);return cap>0?(d>0?H(d,cap):Math.max(d,cap)):Math.max(d,cap)};
// surface nets over a sparse block grid
export function mesh(f,lo,hi,h){
 const N=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[nx,ny,nz]=N,B=8,V=new Float32Array(nx*ny*nz).fill(1e3),id=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const c=f(lo[0]+(i+B/2)*h,lo[1]+(j+B/2)*h,lo[2]+(k+B/2)*h);if(Math.abs(c)>B*h*1.25+.012){const v=c>0?1e3:-1e3;for(let c2=k;c2<Math.min(k+B,nz);c2++)for(let b=j;b<Math.min(j+B,ny);b++)V.fill(v,id(i,b,c2),id(Math.min(i+B,nx)-1,b,c2)+1);continue;}
  for(let c2=k;c2<Math.min(k+B,nz);c2++)for(let b=j;b<Math.min(j+B,ny);b++)for(let a=i;a<Math.min(i+B,nx);a++)V[id(a,b,c2)]=f(lo[0]+a*h,lo[1]+b*h,lo[2]+c2*h);}
 const pos=[],idx=[],vi=new Int32Array(nx*ny*nz).fill(-1);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,sx=0,sy=0,sz=0;const g=(a,b,c)=>V[id(i+a,j+b,k+c)];let m=0;for(let q=0;q<8;q++)if(g(q&1,q>>1&1,q>>2&1)<0)m++;if(!m||m===8)continue;
  for(let q=0;q<8;q++)for(let ax=0;ax<3;ax++){if(q>>ax&1)continue;const r=q|1<<ax,a=g(q&1,q>>1&1,q>>2&1),b=g(r&1,r>>1&1,r>>2&1);if((a<0)===(b<0))continue;const t=cl(a/(a-b),0,1);sx+=(q&1)+(ax===0?t:0);sy+=(q>>1&1)+(ax===1?t:0);sz+=(q>>2&1)+(ax===2?t:0);n++}
  vi[id(i,j,k)]=pos.length/3;pos.push(lo[0]+(i+sx/n)*h,lo[1]+(j+sy/n)*h,lo[2]+(k+sz/n)*h)}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=V[id(i,j,k)]<0;for(let ax=0;ax<3;ax++){const o=[1,nx,nx*ny][ax],b=V[id(i,j,k)+o]<0;if(a===b)continue;const u=[1,nx,nx*ny][(ax+1)%3],v=[1,nx,nx*ny][(ax+2)%3],q=id(i,j,k),A=vi[q],Bv=vi[q-u],C=vi[q-u-v],D=vi[q-v];if(A<0||Bv<0||C<0||D<0)continue;if(a)idx.push(A,Bv,C,A,C,D);else idx.push(A,C,Bv,A,D,C)}}
 return {pos:new Float32Array(pos),idx:new Uint32Array(idx)}}
export const grad=(f,x,y,z,e=.0012)=>{const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=H(a,b,c)||1;return[a/l,b/l,c/l]};

export const hex = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255].map(v => Math.pow(v, 2.2)), lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/* a part: { name, mat, pos, nor, color (rgb, linear), idx }. col(x, y, z, n) paints. Soft shadow comes later, from everybody's field at once */
export async function part(name, mat, f, lo, hi, h, tris, col, o = {}) {
  /* no box given: feel for it */ if (!lo) { lo = [9, 9, 9]; hi = [-9, -9, -9]; const q = o.feel ?? .024; for (let z = -.6; z < .7; z += q) for (let y = -.05; y < 2.2; y += q) for (let x = o.half ? 0 : -.95; x < .95; x += q) if (f(x, y, z) < q * .95) { const p = [x, y, z]; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k] - q * 1.6); hi[k] = Math.max(hi[k], p[k] + q * 1.6); } } if (lo[0] > hi[0]) throw new Error(name + ': nothing there'); }
  await MS.ready; const t0 = Date.now(), m = mesh(f, lo, hi, h), nv = m.pos.length / 3, C = new Float32Array(nv * 3); if (!nv) throw new Error(name + ': nothing there');
  for (let i = 0; i < nv; i++) for (let s = 0; s < 2; s++) { const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], d = f(x, y, z), g = grad(f, x, y, z), q = cl(d, -h, h) * .8; m.pos[i * 3] -= g[0] * q; m.pos[i * 3 + 1] -= g[1] * q; m.pos[i * 3 + 2] -= g[2] * q; }
  for (let i = 0; i < nv; i++) { const c = col(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]); C.set(c, i * 3); }
  const [ix, err] = MS.simplifyWithAttributes(m.idx, m.pos, 3, C, 3, [o.cw ?? .25, o.cw ?? .25, o.cw ?? .25], null, Math.min(m.idx.length, tris * 3), o.err ?? .03, o.flags || []);
  const map = new Map(), pos = [], nor = [], color = [], idx = [];
  for (const v of ix) { let n = map.get(v); if (n === undefined) { n = map.size; map.set(v, n); const x = m.pos[v * 3], y = m.pos[v * 3 + 1], z = m.pos[v * 3 + 2], g = grad(f, x, y, z, o.ne || .0016); pos.push(x, y, z); nor.push(...g);
    const e = o.edge ?? .5, r = .007, k = e ? cl(1 + f(x - g[0] * r, y - g[1] * r, z - g[2] * r) / r, 0, 1) : 0, c = col(x, y, z, g); color.push(...c.map(q => cl(q * (1 + e * k) + .012 * e * k, 0, 1))); } idx.push(n); }
  const P = { name, mat, pos, nor, color, idx }; wind(P); if (!o.quiet) console.log('  ' + name.padEnd(10), String(m.idx.length / 3).padStart(7), '->', String(idx.length / 3).padStart(5), 'err', err.toFixed(4), (Date.now() - t0) + 'ms'); return P;
}
/* triangles face the way their normals do */
export function wind(P) { const { pos, nor, idx } = P; let sg = 0; for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], u = [0, 1, 2].map(q => pos[b + q] - pos[a + q]), v = [0, 1, 2].map(q => pos[c + q] - pos[a + q]); sg += (u[1] * v[2] - u[2] * v[1]) * nor[a] + (u[2] * v[0] - u[0] * v[2]) * nor[a + 1] + (u[0] * v[1] - u[1] * v[0]) * nor[a + 2]; } if (sg < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } return P; }
/* smooth normals from the triangles themselves, for things that are laid out rather than sculpted */
export function smooth(P) { const { pos, idx } = P, n = new Float64Array(pos.length); for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], u = [0, 1, 2].map(q => pos[b + q] - pos[a + q]), v = [0, 1, 2].map(q => pos[c + q] - pos[a + q]), N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [a, b, c]) for (let k = 0; k < 3; k++) n[q + k] += N[k]; }
  /* points in the same place share a normal, unless the edge is meant to be sharp */ const at = new Map(); if (!P.hard) for (let i = 0; i < pos.length; i += 3) { const k = pos.slice(i, i + 3).map(v => Math.round(v * 2e4)).join(); const g = at.get(k); if (g) g.push(i); else at.set(k, [i]); } for (const g of at.values()) if (g.length > 1) { const s = [0, 0, 0]; for (const i of g) for (let k = 0; k < 3; k++) s[k] += n[i + k]; for (const i of g) for (let k = 0; k < 3; k++) n[i + k] = s[k]; }
  P.nor = []; for (let i = 0; i < n.length; i += 3) { const l = H(n[i], n[i + 1], n[i + 2]) || 1; P.nor.push(n[i] / l, n[i + 1] / l, n[i + 2] / l); } return P; }
/* a turned thing: profile [[radius, height], ...] from the top middle round and back; a corner written twice stays sharp. warp(x, y, z, angle) bends it */
export function lathe(name, mat, prof, seg, warp, col) { const pos = [], idx = [], color = [], P = { name, mat }; let rows = 0, prev = null; const row = p => { for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, q = warp(Math.sin(a) * p[0], p[1], Math.cos(a) * p[0], a); pos.push(...q); color.push(...col(...q)); } return rows++; };
  for (let j = 0; j < prof.length; j++) { const p = prof[j], r = row(p); if (prev !== null && !(prof[j - 1][0] === p[0] && prof[j - 1][1] === p[1])) for (let i = 0; i < seg; i++) { const a = prev * (seg + 1) + i, b = r * (seg + 1) + i; idx.push(a, b, a + 1, a + 1, b, b + 1); } prev = r; } Object.assign(P, { pos, idx, color }); return clean(smooth(P)); }
/* a sheet with a back to it: at(u, v) -> [x, y, z]; th thick */
export function sheet(name, mat, nu, nv, at, th, col, o = {}) {
  const front = [], N = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) front.push(at(i / nu, j / nv)); const id = (i, j) => j * (nu + 1) + i, e = 1e-3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, a = at(Math.min(1, u + e), v), b = at(Math.max(0, u - e), v), c = at(u, Math.min(1, v + e)), d = at(u, Math.max(0, v - e)), p = [0, 1, 2].map(q => a[q] - b[q]), r = [0, 1, 2].map(q => c[q] - d[q]), n = [r[1] * p[2] - r[2] * p[1], r[2] * p[0] - r[0] * p[2], r[0] * p[1] - r[1] * p[0]], l = H(...n) || 1; N.push(n.map(q => q / l * (o.flip ? -1 : 1))); }
  const pos = [], color = [], nor = [], idx = [], n = front.length; for (const s of [0, 1]) for (let k = 0; k < n; k++) { const p = front[k].map((q, a) => q - (s ? N[k][a] * th : 0)); pos.push(...p); nor.push(...N[k].map(q => s ? -q : q)); const c = col(...p, (k % (nu + 1)) / nu, (k / (nu + 1) | 0) / nv); color.push(...(s ? c.map(q => q * .45) : c)); }
  const quad = (a, b, c, d, f) => f ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { quad(id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1), false); quad(n + id(i, j), n + id(i + 1, j), n + id(i, j + 1), n + id(i + 1, j + 1), true); }
  /* the hem and the two edges */ const rim = (a, b) => quad(a, b, n + a, n + b, true); for (let i = 0; i < nu; i++) rim(id(i, nv), id(i + 1, nv)); for (let j = 0; j < nv; j++) { rim(id(nu, j + 1), id(nu, j)); rim(id(0, j), id(0, j + 1)); }
  return wind({ name, mat, pos, nor, color, idx });
}
/* a cord through points, r a number or f(t) */
export function tube(name, mat, pts, r, seg, col, steps = 0) {
  const n = steps || (pts.length - 1) * 4, P = []; const cr = t => { const m = pts.length - 1, i = Math.min(m - 1, t * m | 0), f = t * m - i, p = k => pts[cl(k, 0, m)]; return [0, 1, 2].map(q => { const a = p(i - 1)[q], b = p(i)[q], c = p(i + 1)[q], d = p(i + 2)[q]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); }; for (let i = 0; i <= n; i++) P.push(pts.length === 2 ? [0, 1, 2].map(q => mixv(pts[0][q], pts[1][q], i / n)) : cr(i / n));
  const pos = [], idx = [], color = []; let up = [0, 0, 1]; const nrm = v => { const l = H(...v) || 1; return v.map(q => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (let i = 0; i <= n; i++) { const d = nrm([0, 1, 2].map(q => P[Math.min(n, i + 1)][q] - P[Math.max(0, i - 1)][q])); if (Math.abs(d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) > .95) up = Math.abs(d[0]) < .8 ? [1, 0, 0] : [0, 1, 0]; const s = nrm(cross(d, up)), t = cross(s, d); up = t; const R = typeof r === 'function' ? r(i / n) : r; for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2, q = [0, 1, 2].map(z => P[i][z] + (s[z] * Math.cos(a) + t[z] * Math.sin(a)) * R); pos.push(...q); color.push(...col(...q, i / n)); } }
  for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg; idx.push(a, a + seg, b, b, a + seg, b + seg); } for (const [i, e] of [[0, 0], [n, 1]]) { const c = pos.length / 3; pos.push(...P[i]); color.push(...col(...P[i], e)); for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg; idx.push(...(e ? [c, b, a] : [c, a, b])); } }
  return fix(smooth({ name, mat, pos, idx, color }));
}
/* outward means outward: for closed things that were laid out by hand */
export function fix(P) { const { pos, idx, nor } = P; let vol = 0; for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3]; vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) + pos[a + 1] * (pos[b + 2] * pos[c] - pos[b] * pos[c + 2]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]); } if (vol < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } P.nor = nor.map(v => -v); } return P; }
export function clean(P) { const { pos, idx } = P, out = []; for (let i = 0; i < idx.length; i += 3) { const q = k => pos.slice(idx[i + k] * 3, idx[i + k] * 3 + 3), a = q(0), b = q(1), c = q(2), d = (u, v) => H(u[0] - v[0], u[1] - v[1], u[2] - v[2]); if (d(a, b) > 1e-6 && d(b, c) > 1e-6 && d(a, c) > 1e-6) out.push(idx[i], idx[i + 1], idx[i + 2]); } P.idx = out; return fix(P); }
/* move, turn and scale a finished part. m is a function on points, r on directions */
export function shift(P, m, r = v => v) { for (let i = 0; i < P.pos.length; i += 3) { const p = m([P.pos[i], P.pos[i + 1], P.pos[i + 2]]), n = r([P.nor[i], P.nor[i + 1], P.nor[i + 2]]); for (let k = 0; k < 3; k++) { P.pos[i + k] = p[k]; P.nor[i + k] = n[k]; } } return P; }
