// index.html loads three.js r170 from the jsdelivr CDN (the published page has no vendor/ folder). The QA
// browsers serve that address from vendor/three.module.min.js instead, the same file, so the bots run
// offline and on networks that block the CDN.
const path = require('path');
const VENDOR = path.join(__dirname, '..', 'vendor', 'three.module.min.js');
module.exports = (page) => page.route(/cdn\.jsdelivr\.net\/npm\/three@0\.170\.0\/build\/three\.module\.min\.js/, (r) => r.fulfill({ path: VENDOR, contentType: 'text/javascript' }));
