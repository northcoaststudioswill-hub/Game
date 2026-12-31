import { assetFiles } from './scan.mjs';
export default Object.fromEntries(assetFiles().map(a => [a.name, { url: a.url, bytes: a.bytes }]));
