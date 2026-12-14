// js/three.js loads three.js r170 from a CDN (jsdelivr, then unpkg): the published page has no vendor/ folder.
// The QA browsers serve those addresses from vendor/three.module.min.js instead, the same file, so the bots
// run offline. QA_CDN_FAIL=jsdelivr makes that CDN fail, to test the fallback (QA_CDN_FAIL=all: both).
const path = require('path');
const VENDOR = path.join(__dirname, '..', 'vendor', 'three.module.min.js');
const FAIL = process.env.QA_CDN_FAIL || '';
const ALL = FAIL === "all";
module.exports = (page) => page.route(/(cdn\.jsdelivr\.net\/npm|unpkg\.com)\/three@0\.170\.0\/build\/three\.module\.min\.js/, (r) =>
  FAIL && (ALL || r.request().url().includes(FAIL)) ? r.abort('failed') : r.fulfill({ path: VENDOR, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
