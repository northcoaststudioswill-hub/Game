/* Files. Put one in assets/<department>/ and it exists: the build finds it, gives it a hashed name and lists it in #assets.
   Ask for it by its path: assets.get('world/brick.webp'). Anything under assets/<department>/boot/ is loaded before the
   player gets the stick (all of it together with the page must stay under 3 MB). Everything else is loaded when asked for.
   Types: json (parsed), png jpg webp (ImageBitmap), mp3 wav (ArrayBuffer, the sound department decodes it). Nothing else ships. */
import manifest from '#assets';
export function makeAssets(bus, { base = '', readFile = null } = {}) {
  const have = new Map(), busy = new Map(), st = { bytes: 0, total: 0, failed: [] };
  const kind = n => n.slice(n.lastIndexOf('.') + 1).toLowerCase();
  async function bytes(name, tell) {
    const m = manifest[name]; if (!m) throw new Error(`no asset called "${name}"`);
    if (readFile) { const b = await readFile(name); tell(m.bytes); return b; }
    const r = await fetch(base + m.url); if (!r.ok) throw new Error(`${name}: ${r.status}`);
    if (!r.body || !r.body.getReader) { const b = new Uint8Array(await r.arrayBuffer()); tell(m.bytes); return b; }
    const out = new Uint8Array(m.bytes), rd = r.body.getReader(); let at = 0, all = out;
    for (;;) { const { done, value } = await rd.read(); if (done) break; if (at + value.length > all.length) { const g = new Uint8Array(at + value.length); g.set(all); all = g; } all.set(value, at); at += value.length; tell(value.length); }
    return all.subarray(0, at);
  }
  async function open(name, tell) {
    const b = await bytes(name, tell), k = kind(name);
    if (k === 'json') return JSON.parse(new TextDecoder().decode(b));
    if (k === 'mp3' || k === 'wav') return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
    if (typeof createImageBitmap === 'undefined') return { headless: true, name, bytes: b };
    return createImageBitmap(new Blob([b], { type: 'image/' + (k === 'jpg' ? 'jpeg' : k) }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  }
  const A = {
    manifest, state: st,
    match: pre => Object.keys(manifest).filter(n => n.startsWith(pre)),
    boot: () => Object.keys(manifest).filter(n => n.split('/')[1] === 'boot'),
    has: name => have.has(name),
    /* already loaded, or null. Never blocks */
    get: name => have.get(name) || null,
    /* one or many. onProgress(0..1) counts bytes. A file that fails is retried once, then rejects, naming itself */
    load(names, onProgress) {
      if (typeof names === 'string') return A.load([names], onProgress).then(r => r[0]);
      const total = names.reduce((s, n) => s + (manifest[n] ? manifest[n].bytes : 0), 0) || 1; let got = 0; st.total += total;
      const tell = k => { got += k; st.bytes += k; if (onProgress) onProgress(Math.min(1, got / total)); bus.emit('assets.progress', Math.min(1, got / total)); };
      return Promise.all(names.map(n => {
        if (have.has(n)) { tell(manifest[n].bytes); return have.get(n); }
        if (!busy.has(n)) busy.set(n, open(n, tell).catch(() => open(n, () => {})).then(v => { have.set(n, v); busy.delete(n); return v; }, e => { busy.delete(n); st.failed.push(n); throw e; }));
        return busy.get(n);
      }));
    },
    drop(name) { const v = have.get(name); if (v && v.close) v.close(); have.delete(name); }
  };
  return A;
}
