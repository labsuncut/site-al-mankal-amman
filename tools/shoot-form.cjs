// Checks of the franchise inquiry form, English and Arabic, on a phone (390) and a laptop (1280).
//   NODE_PATH=$(npm root -g) node tools/shoot-form.cjs [outdir]
// The site is served on this computer (tools/pages.cjs) together with a TEST RECEIVER: a real address on the same local server that takes an inquiry over HTTP and writes down what arrived.
// Everything typed here is made up. Nothing leaves this computer: every request to the outside is refused, and the form's own destination (content/copy.cjs, INQUIRY.endpoint) is not touched.
// For each language and size it walks the form the way a person does:
//   1. seven separate fields, each with a label that stays on the screen, letters of at least 16px (so an iPhone does not zoom in), at least 48px tall, the right keyboard for each;
//   2. sending it empty: the list names what is missing, takes the focus, and each line leads to its field; a mistake goes away the moment the answer is good; an email without a dot and a
//      two-digit phone number are refused; a phone number in Arabic digits is accepted;
//   3. with the destination as it stands in the site (empty): the form says that it is not open, nothing is sent, nothing is lost;
//   4. the receiver answers with an error, then cuts the line, then does not answer at all: each time the page says that the inquiry did not arrive, every answer is still there, and it can be sent again;
//   5. the receiver accepts: two quick presses send once; "Sending" is shown; "Your inquiry has reached Al Mankal" appears only after the receiver has answered; what arrived is what was typed,
//      phone digits in Latin, and every repeat of the same inquiry carried the same number;
//   6. the whole form with the keyboard alone, in the order the eye reads it, sent with Enter.
// With an outdir it saves a picture of each state. Prints "no problems" when everything holds.
'use strict';
const { chromium } = require('playwright');
const { existsSync, mkdirSync } = require('fs');
const { join } = require('path');
const { serve } = require('./pages.cjs');
const WORDS = require('../content/copy.cjs');

const out = process.argv[2] || ''; if (out) mkdirSync(out, { recursive: true });
const TO = '/test-receiver', problems = [];
const NAMES = ['name', 'company', 'place', 'email', 'phone', 'budget', 'experience'], MUST = ['name', 'place', 'email', 'phone'];
const DUMMY = {
  en: { name: 'Test Person', company: 'Test Company', place: 'Test Country, Test City', email: 'test.person@example.com', phone: '+962 79 000 0000', budget: '100,000 (test)', experience: 'This is a test.\nNothing here is real.' },
  ar: { name: 'شخص للتجربة', company: 'شركة للتجربة', place: 'بلد للتجربة، مدينة للتجربة', email: 'test.person@example.com', phone: '٠٧٩ ٠٠٠ ٠٠٠٠', budget: '١٠٠ ألف (تجربة)', experience: 'هذه تجربة فقط.' }
};

// ---------- the test receiver ----------
const box = [];   // every inquiry that arrived: { lang, how, at, body }
let id = 0;
const how = new Map();   // what the receiver does with the inquiries of one walk: 'ok', 'slow', 'error', 'cut', 'silent'
function receiver(req, res) {
  const u = new URL(req.url, 'http://local'); if (u.pathname !== TO) return false;
  const walk = u.searchParams.get('walk'); let body = ''; req.on('data', (c) => { body += c; });
  req.on('end', () => {
    const mode = how.get(walk); box.push({ walk, mode, method: req.method, type: req.headers['content-type'], body: JSON.parse(body) });
    if (mode === 'cut') { req.socket.destroy(); return; } if (mode === 'silent') return;
    setTimeout(() => { res.writeHead(mode === 'error' ? 500 : 200, { 'Content-Type': 'application/json' }); res.end(mode === 'error' ? '{"ok":false}' : '{"ok":true}'); }, mode === 'slow' ? 700 : 60);
  });
  return true;
}

async function walkOne(browser, base, l, sz) {
  const phone = sz === 'phone', w = WORDS[l], T = `${l} ${sz}`, ok = (c, m) => { if (!c) problems.push(`${T}: ${m}`); }, walk = String(++id), mine = () => box.filter((b) => b.walk === walk), D = DUMMY[l];
  const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 700 } : { width: 1280, height: 800 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, locale: l === 'ar' ? 'ar-JO' : 'en-US' });
  await ctx.route((u) => !u.href.startsWith(base), (r) => r.abort());
  const page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => { if (!/^Transition was/.test(e.message)) errs.push(e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text()); });
  const open = async () => { await page.goto('about:blank'); await page.goto(base + (l === 'ar' ? 'ar/' : '') + 'franchise#form', { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200); };
  const shot = async (n) => { if (out) await page.screenshot({ path: join(out, `form-${l}-${sz}-${n}.jpg`), type: 'jpeg', quality: 86 }); };
  const send = (force) => page.locator('[data-ask] button[type="submit"]')[phone ? 'tap' : 'click'](force ? { force: true } : {});   // force: a person presses a button that says it is busy, the tool would wait
  const st = () => page.evaluate(() => { const q = (s) => document.querySelector(s), f = q('[data-ask]'), a = document.activeElement, seen = (n) => n && n.getClientRects().length > 0; return {
    form: seen(f), done: seen(q('[data-done]')), doneText: q('[data-done]').textContent.trim(), tell: q('[data-tell]').textContent.trim(), wrong: seen(q('[data-wrong]')), lines: [...q('[data-wrong]').querySelectorAll('li a')].map((x) => x.dataset.for),
    marked: [...f.elements].filter((e) => e.getAttribute('aria-invalid') === 'true').map((e) => e.name), told: [...f.elements].filter((e) => e.getAttribute('aria-invalid') === 'true').every((e) => { const n = document.getElementById(e.getAttribute('aria-describedby')); return seen(n) && n.textContent.trim().length > 5; }),
    focus: a.name || (a.matches('[data-wrong]') ? 'wrong' : a.matches('[data-done]') ? 'done' : a.type || a.tagName), kept: Object.fromEntries([...f.elements].filter((e) => e.name).map((e) => [e.name, e.value])), btn: f.querySelector('button').textContent.trim(), busy: f.querySelector('button').getAttribute('aria-disabled') === 'true' }; });
  const fill = async (v) => { for (const n of NAMES) await page.locator(`[data-ask] [name="${n}"]`).fill(v[n]); };
  const until = async (test, ms = 4000) => { const t = Date.now(); let s = await st(); while (!test(s) && Date.now() - t < ms) { await page.waitForTimeout(50); s = await st(); } return s; };
  const heard = async (what) => { await page.waitForTimeout(650); ok(await page.evaluate(() => { const r = document.querySelector('[data-tell]').getBoundingClientRect(), b = document.querySelector('.bar').getBoundingClientRect(), t = document.querySelector('.top').getBoundingClientRect(); return r.height > 10 && r.top >= Math.max(0, t.bottom) - 1 && r.bottom <= (b.height ? b.top : innerHeight) + 1; }), `${what}: the words under the button are out of sight`); };   // not under the bar at the foot of a phone's screen
  const same = (a, b) => NAMES.every((n) => a[n] === b[n]);
  const aim = () => page.evaluate((to) => { document.querySelector('[data-ask]').dataset.to = to; }, `${TO}?walk=${walk}`);

  // 1. the seven fields
  await open(); const f = await page.evaluate(() => { const form = document.querySelector('[data-ask]'); return { to: form.dataset.to, fields: [...form.elements].filter((e) => e.name).map((e) => { const l = form.querySelector(`label[for="${e.id}"]`), r = e.getBoundingClientRect(); return { n: e.name, label: l ? l.textContent.trim() : '', seen: !!l && l.getClientRects().length > 0 && l.getBoundingClientRect().bottom <= r.top + 1, px: parseFloat(getComputedStyle(e).fontSize), tall: Math.round(r.height), hint: e.placeholder, kind: e.type + '/' + (e.inputMode || ''), dir: getComputedStyle(e).direction }; }), btn: form.querySelector('button').getBoundingClientRect().height, over: document.documentElement.scrollWidth - innerWidth }; });
  ok(f.to === WORDS.INQUIRY.endpoint, `the form's destination is "${f.to}"`); ok(f.fields.map((x) => x.n).join() === NAMES.join(), `the fields are ${f.fields.map((x) => x.n)}`); ok(f.over <= 0, `wider than the screen by ${f.over}`);
  f.fields.forEach((x) => { ok(x.label && x.seen && !x.hint, `${x.n} has no label above it`); ok(x.px >= 16 && x.tall >= 48, `${x.n}: letters ${x.px}px, ${x.tall}px tall`); ok(x.label.startsWith(w.own.form[x.n]), `${x.n} is called "${x.label}"`); });
  ok(f.btn >= 48, `the button is ${f.btn}px tall`); ok(f.fields[3].kind === 'email/email' && f.fields[4].kind === 'tel/tel' && f.fields[3].dir === 'ltr' && f.fields[4].dir === 'ltr', `the keyboards ${f.fields.map((x) => x.kind)}`); await shot('0-empty');

  // 2. empty, then wrong, then good
  await send(); let s = await st(); ok(s.wrong && s.focus === 'wrong' && s.lines.join() === MUST.map((n) => 'f-' + n).join() && s.marked.join() === MUST.join() && s.told, `sent empty: ${JSON.stringify(s)}`); await page.waitForTimeout(150); await shot('1-empty-sent');
  await page.locator('[data-wrong] li a').nth(2)[phone ? 'tap' : 'click'](); s = await st(); ok(s.focus === 'email', `a line of the list leads to ${s.focus}`);
  await page.locator('[name="email"]').fill('test@example'); await page.locator('[name="phone"]').fill('12'); await page.locator('[name="name"]').fill(D.name); s = await st(); ok(s.marked.join() === 'place,email,phone' && s.lines.length === 3, `a good name does not clear its mistake: ${s.marked}`);
  await page.locator('[name="phone"]').fill(D.phone); await page.locator('[name="email"]').fill(D.email); await page.locator('[name="place"]').fill(D.place); s = await st(); ok(!s.marked.length && !s.wrong, `good answers are still marked: ${s.marked}`);

  // 3. as the site stands: not open
  await fill(D); await send(); s = await until((x) => x.tell); ok(s.tell.includes('079') && s.form && !s.done && !s.busy && same(s.kept, D), `not open yet: ${JSON.stringify(s)}`); ok(!mine().length, 'something was sent although the form has no destination'); await heard('not open yet'); await shot('2-not-open');

  // 4. it does not arrive, three ways
  await aim(); const lost = [];
  for (const mode of ['error', 'cut']) { how.set(walk, mode); await send(); s = await until((x) => !x.busy && x.tell.length > 20); lost.push(s.tell); ok(s.form && !s.done && same(s.kept, D) && !s.busy && s.tell.length > 20, `${mode}: ${JSON.stringify(s)}`); }
  await heard('it did not arrive'); await shot('3-did-not-arrive');
  // nobody answers: after a while the page stops waiting (the clock is moved on, so this check does not take that long)
  const t = await ctx.newPage(); await t.clock.install(); await t.goto(base + (l === 'ar' ? 'ar/' : '') + 'franchise', { waitUntil: 'load' }); how.set(walk, 'silent'); await t.evaluate((to) => { document.querySelector('[data-ask]').dataset.to = to; }, `${TO}?walk=${walk}`);
  for (const n of NAMES) await t.locator(`[data-ask] [name="${n}"]`).fill(D[n]); await t.locator('[data-ask] button[type="submit"]')[phone ? 'tap' : 'click'](); await t.waitForTimeout(250); await t.clock.fastForward(16000); await t.waitForTimeout(250);
  const q = await t.evaluate(() => ({ tell: document.querySelector('[data-tell]').textContent.trim(), busy: document.querySelector('[data-ask] button').getAttribute('aria-disabled'), done: !document.querySelector('[data-done]').hidden, name: document.querySelector('[name="name"]').value })); ok(q.tell === lost[0] && !q.busy && !q.done && q.name === D.name, `nobody answers: ${JSON.stringify(q)}`); await t.close();

  // 5. it arrives: once, although the button was pressed twice
  how.set(walk, 'slow'); const before = mine().length; await page.evaluate(() => { const b = document.querySelector('[data-ask] button'); b.click(); b.click(); }); await page.waitForTimeout(120); await send(true); s = await st(); ok(s.busy && s.form && !s.done && s.tell && s.btn !== '' && !lost.includes(s.tell), `on its way: ${JSON.stringify(s)}`); await shot('4-sending');
  s = await until((x) => x.done); ok(s.done && !s.form && s.focus === 'done' && s.doneText.includes(w.f.done), `arrived: ${JSON.stringify(s)}`); await page.waitForTimeout(200); ok(await page.evaluate(() => { const r = document.querySelector('[data-done]').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight * .8; }), 'the thanks are out of sight'); await shot('5-arrived');
  const got = mine(), last = got[got.length - 1] || { body: {} }, digits = D.phone.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660);
  ok(got.length === before + 1, `two presses sent ${got.length - before}`); ok(last.method === 'POST' && /json/.test(last.type) && last.body.lang === l && NAMES.every((n) => last.body[n] === (n === 'phone' ? digits : D[n])), `what arrived: ${JSON.stringify(last)}`);
  const refs = new Set(got.filter((b) => b.mode !== 'silent').map((b) => b.body.ref)); ok(refs.size === 1 && [...refs][0], `one inquiry carried ${refs.size} numbers`);

  // 6. with the keyboard alone
  if (!phone) {
    await open(); await aim(); how.set(walk, 'ok'); const n0 = mine().length, seq = []; await page.locator('[name="name"]').focus();
    for (const n of NAMES) { seq.push((await st()).focus); await page.keyboard.type(DUMMY.en[n].split('\n')[0]); if (n !== 'experience') await page.keyboard.press('Tab'); } await page.keyboard.press('Tab'); seq.push((await st()).focus);
    ok(seq.join() === NAMES.concat('submit').join(), `the order of the keyboard: ${seq}`); const ring = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2; }); ok(ring, 'the button does not show that it has the focus');
    await page.locator('[name="phone"]').focus(); await page.keyboard.press('Enter'); s = await until((x) => x.done); ok(s.done && mine().length === n0 + 1, 'Enter does not send the form');
  }
  ok(!(await page.evaluate(() => { try { return Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter((k) => k !== 'mankal-lang'); } catch (e) { return []; } })).length, 'the answers are kept on the device'); ok(!errs.length, `errors: ${[...new Set(errs)].join(' | ')}`); await ctx.close();
}

(async () => {
  const site = await serve(join(__dirname, '..'), 0, receiver), browser = await chromium.launch(existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  const done = await Promise.all(['en', 'ar'].flatMap((l) => ['phone', 'laptop'].map((sz) => walkOne(browser, site.base, l, sz).catch((e) => problems.push(`${l} ${sz}: the check itself stopped: ${e.message.split('\n')[0]}`)))));
  await browser.close(); site.close();
  console.log(`${done.length} walks through the form, ${box.length} test inquiries taken by the receiver on this computer`); console.log(problems.length ? `${problems.length} problems\n${problems.join('\n')}` : 'no problems'); process.exit(problems.length ? 1 : 0);
})();
