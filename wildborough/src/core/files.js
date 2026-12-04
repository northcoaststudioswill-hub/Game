// Saving a file for the player: through the artifact viewer's downloads capability when the game runs inside
// Claude (plain download links do nothing there), or an ordinary download link when it runs on its own.
let dl;
function capability() {
  if (dl !== undefined) return dl;
  const c = window.claude;
  dl = c && typeof c.use === 'function' ? c.use('downloads').catch(() => null) : Promise.resolve(null);
  return dl;
}
/** Resolves 'saved', or an error code ('declined', 'unavailable', …). Call it from a button press or key. */
export async function saveFile(filename, data) {
  const d = await capability();
  if (d) {
    try { await d.save({ filename, data }); return 'saved'; } catch (e) { return (e && e.code) || 'unavailable'; }
  }
  try {
    const blob = data instanceof Blob ? data : new Blob([data]);
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return 'saved';
  } catch (e) { return 'unavailable'; }
}
export function dataURLToBlob(url) {
  const [head, b64] = url.split(','), mime = (head.match(/:(.*?);/) || [])[1] || 'image/jpeg';
  const bin = atob(b64), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Blob([u], { type: mime });
}
export const SAVE_MSG = { saved: 'Saved.', declined: 'Not saved.', rate_limited: 'One moment – try again.', host_unavailable: 'Saving files isn\'t possible in this app – open the game in a browser.', unavailable: 'Saving isn\'t available here.' };
