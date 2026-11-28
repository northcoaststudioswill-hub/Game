// Friends on the hosted build, on a stand-in Firebase (tests/fake-firebase.mjs): a friend code each, an invite link that makes
// two people friends with nothing else to tap, the friends list and who is online, a request from a stranger in the park (they get
// Accept / Nah), a crew call from the list, a friend going offline, and removing one.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import http from 'http'; import { fileURLToPath } from 'url';
import { FAKE } from './fake-firebase.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url)); fs.mkdirSync(path.join(dir, 'shots'), { recursive: true });
const html = fs.readFileSync(process.env.GN_HTML || path.join(dir, '..', 'index.html'));
const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); }).listen(0); const base = 'http://127.0.0.1:' + srv.address().port + '/';
const browser = await chromium.launch({ args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 900, height: 506 } });
let errs = 0, fails = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
// a player: opens the page (optionally through an invite link), builds a character, walks onto The Block
const open = async (name, query) => {
  const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log(name, 'PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
  await p.addInitScript(FAKE, { uid: 'uid-' + name }); await p.addInitScript(() => { if (!sessionStorage.__fresh) { sessionStorage.__fresh = 1; localStorage.removeItem('gotnext_v1'); } });   /* every page is its own device: one browser context shares storage, so start each from no save */ await p.goto(base + (query || '')); await p.waitForTimeout(900);
  await p.click('#titleBtns .btn'); await p.waitForTimeout(300); await p.fill('#bname', name); await p.click('#panel .pf .btn'); await p.waitForTimeout(700);
  await p.evaluate(() => __pit.enterWorld('hub', 0, 9, Math.PI)); return p;
};
const wait = async (p, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn).catch(() => false)) return true; await p.waitForTimeout(150); } return false; };
const panel = p => p.evaluate(() => document.getElementById('panel').textContent);
const openFriends = async p => { await p.evaluate(() => { __pit.uiClose(); __pit.uiPlayer('friends'); }); await p.waitForTimeout(300); };

const A = await open('ALPHA'); await A.bringToFront();
ok('A gets a friend code', await wait(A, () => /^[A-Z0-9]{6}$/.test(__pit.FR.code)), await A.evaluate(() => __pit.FR.code));
const codeA = await A.evaluate(() => __pit.FR.code);
ok('the player is on the board under the profile', await A.evaluate(() => JSON.stringify(window.__fakeFb.tree().profiles) .includes('ALPHA')));

// B opens A's invite link before ever making a player: the invite waits, then completes
const B = await open('BRAVO', '?add=' + codeA); await B.bringToFront();
ok('the link is tidied out of the address bar', !(await B.evaluate(() => location.search)));
ok('B has A as a friend', await wait(B, () => Object.keys(__pit.FR.friends).includes('uid-ALPHA')), await B.evaluate(() => JSON.stringify(__pit.FR.friends)));
ok('A accepted without being asked (B had A\'s code)', await wait(A, () => Object.keys(__pit.FR.friends).includes('uid-BRAVO')), await A.evaluate(() => JSON.stringify(__pit.FR.friends)));
ok('the request was cleaned up', await wait(A, () => !window.__fakeFb.tree().requests || !(window.__fakeFb.tree().requests['uid-ALPHA'] || {})['uid-BRAVO']));
ok('no dialog popped up on A', !(await panel(A)).includes('WANTS TO BE FRIENDS'));

// the list, with who is online
await A.bringToFront(); await openFriends(A); await A.waitForTimeout(600);
const ta = await panel(A); ok('A\'s list shows BRAVO online', /BRAVO/.test(ta) && /On The Block/.test(ta) && /1 online/.test(ta), ta.replace(/\s+/g, ' ').slice(0, 260)); await A.screenshot({ path: path.join(dir, 'shots', 'friends-1-list.png') });
ok('+ CREW is offered for an online friend', await A.evaluate(() => [...document.querySelectorAll('#panel .btn')].some(b => b.textContent === '+ CREW' && !b.disabled)));
await A.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(b => b.textContent === '+ CREW').click());
await B.bringToFront(); ok('B is called into the crew from the list', await wait(B, () => /WANTS YOU IN THEIR CREW/.test(document.getElementById('panel').textContent)));
await B.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(b => b.textContent === 'Pull up').click()); await B.waitForTimeout(500);
await A.bringToFront(); ok('B joined A\'s crew', await wait(A, () => !!__pit.NET.crew && __pit.NET.crew.m.length === 1));

// a friend goes offline (their network dies) and drops off the online list but stays a friend; then they are removed
await B.evaluate(() => window.__fakeFb.drop()); await B.close();
await A.bringToFront(); await openFriends(A);
ok('BRAVO shows offline once their connection dies', await wait(A, () => !__pit.frPeer('uid-BRAVO')) && /BRAVO/.test(await panel(A)) && !/1 online/.test(await panel(A)), (await panel(A)).replace(/\s+/g, ' ').slice(120, 360));
await A.screenshot({ path: path.join(dir, 'shots', 'friends-3-offline.png') });

// a stranger in the park: + FRIEND gives them an Accept / Nah
const C = await open('CHARLIE'); await C.bringToFront(); await wait(C, () => /^[A-Z0-9]{6}$/.test(__pit.FR.code));
await A.bringToFront(); await wait(A, () => __pit.netOthers().some(p => p.by === 'uid-CHARLIE'));
await A.evaluate(() => { __pit.uiClose(); __pit.uiPlayer('crew'); }); await A.waitForTimeout(300);
ok('A sees a + FRIEND button next to CHARLIE', await A.evaluate(() => [...document.querySelectorAll('#panel .btn')].some(b => b.textContent === '+ FRIEND')));
await A.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(b => b.textContent === '+ FRIEND').click());
await C.bringToFront(); ok('C is asked', await wait(C, () => /WANTS TO BE FRIENDS/.test(document.getElementById('panel').textContent)), (await panel(C)).replace(/\s+/g, ' ').slice(0, 120)); await C.screenshot({ path: path.join(dir, 'shots', 'friends-2-request.png') });
await C.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(b => b.textContent === 'Accept').click());
ok('C has A as a friend after accepting', await wait(C, () => Object.keys(__pit.FR.friends).includes('uid-ALPHA')));
await A.bringToFront(); await openFriends(A);
ok('A\'s list now shows CHARLIE online and BRAVO offline', await wait(A, () => !!__pit.frPeer('uid-CHARLIE')) && /1 online/.test(await panel(A)));
await A.evaluate(() => { const b = [...document.querySelectorAll('#panel .card')].find(c => /BRAVO/.test(c.textContent)); [...b.querySelectorAll('.btn')].find(x => x.textContent === 'REMOVE').click(); });
ok('removing a friend takes them off the list', await wait(A, () => !Object.keys(__pit.FR.friends).includes('uid-BRAVO')));

// codes are unique per person, and a bad code says so
ok('codes differ', (await C.evaluate(() => __pit.FR.code)) !== codeA);
await A.evaluate(() => { __pit.uiClose(); __pit.uiPlayer('friends'); }); await A.waitForTimeout(300);
await A.fill('#frCode', 'ZZZZZZ'); await A.evaluate(() => [...document.querySelectorAll('#panel .btn')].find(b => b.textContent === 'ADD').click()); await A.waitForTimeout(500);
ok('a code nobody has is refused', /No player has the code ZZZZZZ/.test(await panel(A)));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await browser.close(); srv.close(); process.exit(fails || errs ? 1 : 0);
