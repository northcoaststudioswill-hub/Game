import { pathToFileURL } from 'node:url'; import { roomFiles } from './scan.mjs';
export default Object.fromEntries(roomFiles().map(r => [r.id, () => import(pathToFileURL(r.file)).then(m => m.default)]));
