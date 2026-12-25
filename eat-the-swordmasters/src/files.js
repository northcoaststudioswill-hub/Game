// A page inside another page may not hand anybody a file. Some of the pages this one can be inside of will do it for us, if they are asked nicely:
// claude.use('downloads'). That is nothing at all anywhere else, and it can be a long time answering, so it is asked for once, early, and never waited for.
let d = null;
try {
  Promise.resolve(window.claude?.use?.('downloads')).then(
    (q) => (d = q && q.save ? q : null),
    () => {},
  );
} catch (e) {}
// is there somebody to give it to?
export const can = () => !!d;
// Only ever from inside a press. null if there is nobody to ask, otherwise what came of it, in words, or '' if they have it. or: what else there is to do
export async function give(filename, data, or) {
  if (!d) return null;
  try {
    await d.save({ filename, data });
    return '';
  } catch (e) {
    const k = e && e.code;
    if (k === 'declined') return 'No file, then. ' + or;
    if (k === 'rate_limited') return 'It is still asking about the last one. Try again in a moment.';
    d = null; // it is not going to change its mind
    return 'This window would not give you a file. ' + or;
  }
}
