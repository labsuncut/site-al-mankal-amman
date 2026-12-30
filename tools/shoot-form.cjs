// Checks of the Franchise Inquiry Form of the home page, on a phone (390) and a laptop (1280), English and Arabic.
//   NODE_PATH=$(npm root -g) node tools/shoot-form.cjs [outdir]
// Serves the repo on a local port (tools/pages.cjs) and blocks every outside request. For each language it checks that the form is on show with its seven questions, that every
// field's text is at least 16 px (so iPhone Safari does not zoom in) and every control at least 48 px tall, that the three figures beside it stand still and say what the site's
// words say, and then walks the form:
//   1. Send with nothing written names the four mistakes (name, place, email, phone) and puts the cursor in the first field; the three questions marked "optional" are never asked for.
//   2. A good answer gets its tick at once and its mistake leaves; a two-digit phone and an address without an @ are refused; a phone in Arabic digits is accepted and sent in Latin digits.
//   3. With no destination set (ENQUIRY in assets/js/content.js is empty), Send says the form is not open yet and never says Sent; nothing leaves the page and the answers stay.
//   4. With a destination that accepts (mocked here): Send, Sending, Sent, then the confirmation takes the form's place and is focused; the answers arrive as written.
//   5. With a destination that refuses (mocked): the form says it did not send and Send is ready again.
//   6. An answer in the unseen field (a robot's) is told "sent" and nothing is sent.
//   7. The keyboard's own key goes from one answer to the next and never sends a half-written form.
// With an outdir it also saves a capture of each state. Prints "no problems" when everything holds.
const { chromium } = require('playwright');
const { existsSync, mkdirSync, readFileSync } = require('fs');
const { join } = require('path');
const { serve } = require('./pages.cjs');

const out = process.argv[2] || '', ROOT = join(__dirname, '..');
if (out) mkdirSync(out, { recursive: true });
const { TEXT, ENQUIRY } = new Function(readFileSync(join(ROOT, 'assets/js/content.js'), 'utf8') + '\nreturn { TEXT, ENQUIRY };')();
const problems = [];
const ok = (c, m) => { if (!c) problems.push(m); };
const NEEDED = ['name', 'place', 'email', 'phone'], ASKED = ['name', 'company', 'place', 'email', 'phone', 'experience', 'budget'];
(async () => {
  const site = await serve(ROOT);
  const launch = existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {};
  const browser = await chromium.launch(launch);
  ok(!ENQUIRY.endpoint, 'the form has a destination in content.js: it may only be set once Al Mankal has said where the inquiries go');
  for (const lang of ['en', 'ar']) for (const wide of [false, true]) {
    const T = `${lang} ${wide ? 'laptop' : 'phone'}`, W = TEXT[lang];
    const ctx = await browser.newContext(wide ? { viewport: { width: 1280, height: 800 }, locale: lang === 'ar' ? 'ar-JO' : 'en-US' } : { viewport: { width: 390, height: 700 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: lang === 'ar' ? 'ar-JO' : 'en-US' });
    await ctx.addInitScript((l) => { try { localStorage.setItem('mankal-lang', l); } catch (e) {} }, lang);
    const sent = [], asked = []; let mode = 200;
    await ctx.route((url) => url.origin !== new URL(site.base).origin, (r) => r.abort());
    await ctx.route('**/api/franchise', async (r) => { sent.push(r.request().postDataJSON()); await new Promise((go) => setTimeout(go, 120)); r.fulfill({ status: mode, contentType: 'application/json', body: '{"ok":true}' }); });
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', (e) => errs.push(e.message)); page.on('request', (r) => { if (r.method() !== 'GET') asked.push(r.method() + ' ' + r.url()); });
    const press = (sel) => (wide ? page.locator(sel).first().click() : page.locator(sel).first().tap());
    const open = async () => { await page.goto(site.base, { waitUntil: 'load' }); await page.waitForTimeout(900); await page.locator('#enquire').scrollIntoViewIfNeeded(); await page.waitForTimeout(300); };
    const shot = async (n) => { if (out) await page.screenshot({ path: join(out, `form-${lang}-${wide ? 'laptop' : 'phone'}-${n}.png`) }); };
    const st = () => page.evaluate((need) => {
      const el = (id) => document.getElementById(id), shown = (id) => !el(id).hidden && el(id).getClientRects().length > 0, f = el('enq');
      return {
        form: shown('enq'), state: document.querySelector('.enq-send').dataset.state, off: shown('enq-off'), fail: shown('enq-fail'), done: shown('enq-done'),
        ticks: need.map((k) => { const x = f.elements[k].closest('.in'); return x.classList.contains('ok') && getComputedStyle(x.querySelector('.tick')).opacity === '1'; }),
        errs: need.map((k) => shown(`enq-${k}-e`)), invalid: need.map((k) => f.elements[k].getAttribute('aria-invalid') === 'true'), allErrs: Array.from(f.querySelectorAll('.err')).length,
        focus: document.activeElement ? document.activeElement.id : '', figs: Array.from(document.querySelectorAll('.facts .fact-n')).map((x) => x.textContent.trim()),
        over: document.documentElement.scrollWidth - innerWidth, asked: Array.from(f.querySelectorAll('.f input, .f textarea')).map((x) => x.name),
        fs: Array.from(f.querySelectorAll('.f input, .f textarea')).map((x) => parseFloat(getComputedStyle(x).fontSize)), hs: Array.from(f.querySelectorAll('.f input, .f textarea, .enq-send')).map((x) => Math.round(x.getBoundingClientRect().height)),
        named: Array.from(f.querySelectorAll('.f input, .f textarea')).every((x) => { const l = f.querySelector(`label[for="${x.id}"]`); return !!l && l.textContent.trim().length > 2; }), optional: Array.from(f.querySelectorAll('.f')).filter((x) => x.querySelector('label small')).map((x) => x.querySelector('input, textarea').name),
        kept: need.map((k) => f.elements[k].value), unseen: (() => { const box = el('enq-web').closest('.hp'), r = box.getBoundingClientRect(), o = getComputedStyle(box); return r.width <= 1 && r.height <= 1 && o.overflow === 'hidden' && o.clipPath === 'inset(50%)'; })()
      };
    }, NEEDED);
    const write = async (v) => { for (const [k, x] of Object.entries(v)) await page.locator(`#enq-${k}`).fill(x); };

    // The form is there with its seven questions; fields are at least 16 px and 48 px tall; every field has its label; three figures that stand still.
    await open(); let s = await st();
    ok(s.form, `${T}: the form is hidden`);
    ok(s.asked.join() === ASKED.join(), `${T}: the form asks for ${s.asked}`);
    ok(s.optional.join() === ASKED.filter((k) => !NEEDED.includes(k)).join(), `${T}: marked optional are ${s.optional}`);
    ok(s.fs.every((x) => x >= 16), `${T}: a field's text is under 16 px (${s.fs})`);
    ok(s.hs.every((x) => x >= 48), `${T}: a control is under 48 px tall (${s.hs})`);
    ok(s.named, `${T}: a field has no label`);
    ok(s.unseen, `${T}: the field that only robots answer can be seen`);
    ok(s.over <= 0, `${T}: the page is wider than the screen by ${s.over}`);
    ok(s.figs.join('|') === [W.fact_1, W.fact_2, W.fact_3].join('|'), `${T}: the figures say ${s.figs}`);
    const early = await page.evaluate(() => new Promise((go) => { const seen = new Set(), t0 = performance.now(), look = () => { seen.add(Array.from(document.querySelectorAll('.facts .fact-n')).map((x) => x.textContent.trim()).join('|')); if (performance.now() - t0 < 1200) requestAnimationFrame(look); else go(seen.size); }; document.querySelector('.facts').scrollIntoView({ block: 'center', behavior: 'instant' }); look(); }));
    ok(early === 1, `${T}: the figures change while they are read (${early} different states)`);
    await page.locator('#enquire').scrollIntoViewIfNeeded(); await shot('0-empty');

    // 1. Send with nothing written.
    await press('.enq-send'); await page.waitForTimeout(350); s = await st();
    ok(s.errs.every(Boolean) && s.invalid.every(Boolean) && s.allErrs === NEEDED.length, `${T}: empty Send did not name all four mistakes (${s.errs}, ${s.invalid}, ${s.allErrs})`);
    ok(s.focus === 'enq-name', `${T}: empty Send did not focus the first field (${s.focus})`);
    ok(!s.off && !s.done && !s.fail, `${T}: empty Send showed a result`);
    await shot('1-mistakes');

    // 2. The instant tick; a mistake leaves the moment the answer is good.
    await write({ name: lang === 'ar' ? 'سامي' : 'Sami' }); await page.waitForTimeout(300); s = await st();
    ok(s.ticks[0] && !s.errs[0] && !s.invalid[0], `${T}: the name's tick did not land or its mistake stayed (${s.ticks} ${s.errs})`);
    await write({ phone: '12', email: 'sami.example.com' }); await page.locator('#enq-place').focus(); await page.waitForTimeout(250); s = await st();
    ok(!s.ticks[3] && s.errs[3], `${T}: a two-digit phone was accepted`); ok(!s.ticks[2] && s.errs[2], `${T}: an email address without an @ was accepted`);
    await write({ phone: lang === 'ar' ? '٠٧٩ ١٢٣ ٤٥٦٧' : '+962 79 123 4567', email: 'sami@example.com' }); await page.waitForTimeout(300); s = await st();
    ok(s.ticks[3] && !s.errs[3], `${T}: a good phone did not get its tick`); ok(s.ticks[2] && !s.errs[2], `${T}: a good email address did not get its tick`);
    await write({ place: lang === 'ar' ? 'الأردن، الزرقاء' : 'Zarqa, Jordan', experience: 'Two cafes', budget: '100,000 JOD' }); await page.waitForTimeout(250); s = await st();
    ok(s.ticks.every(Boolean) && !s.errs.some(Boolean), `${T}: not every tick is on (${s.ticks} ${s.errs})`);
    await shot('2-ticks');

    // 7. The keyboard's own key: from the name on to the last short answer, and never a half-written form sent.
    await page.locator('#enq-name').focus(); const path = []; for (let i = 0; i < 5; i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(60); path.push(await page.evaluate(() => document.activeElement.name || document.activeElement.id || 'nothing')); }
    ok(path.join() === 'company,place,email,phone,experience', `${T}: the keyboard's own key goes ${path}`); s = await st(); ok(!s.off && !s.fail && !s.done && s.state === 'idle', `${T}: the keyboard's own key sent the form`);

    // 3. No destination set: it says so, and never says Sent.
    await press('.enq-send'); await page.waitForTimeout(500); s = await st();
    ok(s.off && !s.done && !s.fail && s.state === 'idle' && s.form, `${T}: without a destination the form did not say it is not open (${JSON.stringify(s)})`);
    ok(sent.length === 0 && asked.length === 0, `${T}: something was sent without a destination (${asked})`); ok(s.kept.every((v) => v.length > 2), `${T}: the answers are gone (${s.kept})`);
    await page.waitForTimeout(600); await shot('3-off');

    // 4. A destination that accepts: Sending, Sent, the confirmation; the answers arrive as written.
    await page.evaluate(() => { ENQUIRY.endpoint = '/api/franchise'; });
    await press('.enq-send'); await page.waitForTimeout(160); s = await st();
    ok(s.state === 'busy' && !s.off, `${T}: Send did not turn to Sending (${s.state})`);
    await shot('4-sending');
    await page.waitForTimeout(700); s = await st();
    ok(s.state === 'ok', `${T}: Sending did not turn to Sent (${s.state})`);
    await shot('5-sent');
    await page.waitForTimeout(1500); s = await st();
    ok(s.done && !s.form && s.focus === 'enq-done', `${T}: the confirmation did not take the form's place (${JSON.stringify({ d: s.done, h: s.form, f: s.focus })})`);
    const want = { phone: lang === 'ar' ? '079 123 4567' : '+962 79 123 4567', lang, name: lang === 'ar' ? 'سامي' : 'Sami', company: '', place: lang === 'ar' ? 'الأردن، الزرقاء' : 'Zarqa, Jordan', email: 'sami@example.com', experience: 'Two cafes', budget: '100,000 JOD', website: '' };
    ok(sent.length === 1 && Object.keys(want).every((k) => sent[0][k] === want[k]) && Object.keys(sent[0]).length === Object.keys(want).length, `${T}: what was sent is wrong: ${JSON.stringify(sent)}`);
    await shot('6-done');

    // 5. A destination that refuses: the form says it did not send, and Send is ready again.
    const good = { name: 'Sami', place: 'Irbid, Jordan', email: 'sami@example.com', phone: '0791234567' };
    await open(); await page.evaluate(() => { ENQUIRY.endpoint = '/api/franchise'; }); mode = 500;
    await write(good); await press('.enq-send'); await page.waitForTimeout(900); s = await st();
    ok(s.fail && !s.done && s.state === 'idle' && s.form && s.kept.every((v) => v.length > 2), `${T}: a refusal was not reported (${JSON.stringify(s)})`);
    await shot('7-refused');

    // 6. A robot's answer in the unseen field: told "sent", nothing sent.
    await open(); await page.evaluate(() => { ENQUIRY.endpoint = '/api/franchise'; }); mode = 200; const before = sent.length;
    await write(good); await page.evaluate(() => { document.getElementById('enq-web').value = 'http://spam'; });
    await press('.enq-send'); await page.waitForTimeout(2400); s = await st();
    ok(s.done && sent.length === before, `${T}: the unseen field did not stop a send (${sent.length - before})`);

    ok(errs.length === 0, `${T}: script errors: ${errs.join(' | ')}`);
    await ctx.close();
  }
  await browser.close(); site.close();
  console.log(problems.length ? problems.join('\n') : 'no problems');
})();
