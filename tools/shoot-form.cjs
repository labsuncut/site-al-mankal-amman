// Checks of the Franchise Inquiry Form on a phone (390) and a laptop (1280), in English and Arabic, in both layouts: in the first it opens as a window of its own, in the second (/b/) it
// is a part of the page, which stands open beside the reasons on a laptop and unfolds under them on a phone.
//   NODE_PATH=$(npm root -g) node tools/shoot-form.cjs [outdir]      (LAYOUTS=a or b: only one of the two)
// Serves the repo on a local port (tools/pages.cjs) and blocks every outside request. For each language it checks that the button opens the form with its seven questions, that every
// field's text is at least 16 px (so iPhone Safari does not zoom in) and every control at least 48 px tall, that the three figures of the chapter stand still and say what the site's
// words say, and then walks the form:
//   1. Send with nothing written names the four mistakes (name, place, email, phone), beside their fields and in a list at the top that takes the cursor and leads to each field; the
//      three questions marked "optional" are never asked for.
//   2. A mistake leaves its field and the list the moment the answer is good; a two-digit phone and an address without an @ are refused; a phone in Arabic digits is accepted and sent in
//      Latin digits.
//   3. With no destination set (ENQUIRY in assets/js/content.js is empty), Send says the form is not open yet and never says that it was sent; nothing leaves the page and the answers
//      stay, also when the window is closed and opened again; the number in that sentence can be pressed, and stands there once.
//   4. With a destination that accepts (mocked here): Send, Sending, then the confirmation takes the form's place and is focused; the answers arrive once, as written, however often
//      Send is pressed.
//   5. With a destination that refuses (mocked): the form says it did not send and Send is ready again; the second try carries the same mark, so that the receiver can tell a double.
//   6. An answer in the unseen field (a robot's) is told "sent" and nothing is sent.
//   7. The keyboard's own key goes from one answer to the next and never sends a half-written form.
//   8. The sheet about the franchise leads into the form as well.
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
// The page writes the telephone number so that it neither breaks nor turns round; the words are compared without those marks.
const plain = (s) => s.replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
const NEEDED = ['name', 'place', 'email', 'phone'], ASKED = ['name', 'company', 'place', 'email', 'phone', 'experience', 'budget'];
(async () => {
  const site = await serve(ROOT);
  const launch = existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {};
  const browser = await chromium.launch(launch);
  ok(!ENQUIRY.endpoint, 'the form has a destination in content.js: it may only be set once Al Mankal has said where the inquiries go');
  const only = (process.env.LAYOUTS || 'a,b').split(',');
  for (const B of [false, true].filter((b) => only.includes(b ? 'b' : 'a'))) await Promise.all(['en', 'ar'].flatMap((lang) => [false, true].map(async (wide) => {
    const T = `${lang} ${wide ? 'laptop' : 'phone'}${B ? ', second layout' : ''}`, W = TEXT[lang], home = site.base + (B ? 'b/' : '') + (lang === 'ar' ? 'ar/' : ''), beside = B && wide;      // beside: it stands open, without a button
    const ctx = await browser.newContext(wide ? { viewport: { width: 1280, height: 800 }, locale: lang === 'ar' ? 'ar-JO' : 'en-US' } : { viewport: { width: 390, height: 700 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: lang === 'ar' ? 'ar-JO' : 'en-US' });
    const sent = [], asked = []; let mode = 200;
    await ctx.route((url) => url.origin !== new URL(site.base).origin && url.protocol !== 'blob:', (r) => r.abort());
    await ctx.route('**/api/franchise', async (r) => { sent.push(r.request().postDataJSON()); await new Promise((go) => setTimeout(go, 500)); r.fulfill({ status: mode, contentType: 'application/json', body: '{"ok":true}' }); });
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', (e) => errs.push(e.message)); page.on('request', (r) => { if (r.method() !== 'GET') asked.push(r.method() + ' ' + r.url()); });
    const press = (sel) => (wide ? page.locator(sel).first().click() : page.locator(sel).first().tap()), send = () => press('#ask [type=submit]');
    const open = async () => { await page.goto(home, { waitUntil: 'load' }); await page.waitForTimeout(900); await show(); };
    const door = '#franchise .tx [data-form]', show = async () => { await page.evaluate((q) => { document.activeElement.blur(); document.querySelector(q).scrollIntoView({ block: 'center', behavior: 'instant' }); }, beside ? '#ask' : door); await page.waitForTimeout(beside ? 900 : 500); if (!beside) { await press(door); await page.waitForTimeout(B ? 1300 : 800); } };
    const shot = async (n) => { if (out) await page.screenshot({ path: join(out, `form-${B ? 'b-' : ''}${lang}-${wide ? 'laptop' : 'phone'}-${n}.png`) }); };
    const st = () => page.evaluate((need) => {
      const d = document.querySelector('#ask'), f = d.querySelector('form'), btn = f.querySelector('[type=submit]'), tell = f.querySelector('.tell'), wrong = f.querySelector('.wrong'), shown = (e) => !e.hidden && e.getClientRects().length > 0, bar = document.querySelector('#bar').getBoundingClientRect(), foot = d.tagName === 'DIALOG' || !bar.height ? innerHeight : bar.top, seen = (e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= foot + 1; }, shut = d.querySelector('[data-close]');
      const fields = Array.from(f.querySelectorAll('.f input, .f textarea')), a = document.activeElement;
      return {
        open: d.tagName === 'DIALOG' ? d.open : shown(d), dial: Array.from(d.querySelectorAll('.tell a, .alt a')).filter(shown).map((a) => a.getAttribute('href') + ' ' + Math.round(a.getBoundingClientRect().height)), form: shown(f), done: shown(d.querySelector('.done')), btn: btn.textContent.trim(), busy: btn.getAttribute('aria-disabled') === 'true', tell: tell.textContent.trim(), told: seen(tell),
        errs: need.map((k) => { const e = d.querySelector('#e-' + k); return shown(e) && e.textContent.trim().length > 5; }), invalid: need.map((k) => f.elements[k].getAttribute('aria-invalid') === 'true'), described: need.map((k) => f.elements[k].getAttribute('aria-describedby') === 'e-' + k),
        list: shown(wrong) ? Array.from(wrong.querySelectorAll('li a')).map((x) => x.getAttribute('href').replace('#q-', '')) : [], listSeen: shown(wrong) && seen(wrong), allErrs: f.querySelectorAll('.e').length,
        focus: a ? a.id || a.className : '', in: d.contains(a), over: Math.max(d.tagName === 'DIALOG' ? d.scrollWidth - Math.round(d.getBoundingClientRect().width) : f.scrollWidth - f.clientWidth, document.documentElement.scrollWidth - innerWidth), asked: fields.map((x) => x.name),
        fs: fields.map((x) => parseFloat(getComputedStyle(x).fontSize)), hs: fields.concat(btn, shut || []).map((x) => Math.round(x.getBoundingClientRect().height)),
        named: fields.every((x) => { const l = f.querySelector(`label[for="${x.id}"]`); return !!l && l.textContent.trim().length > 2; }), optional: fields.filter((x) => f.querySelector(`label[for="${x.id}"] small`)).map((x) => x.name),
        kept: need.map((k) => f.elements[k].value), unseen: (() => { const box = f.elements.website.closest('.trap'), r = box.getBoundingClientRect(); return (r.right < 0 || r.left > innerWidth || (getComputedStyle(box).clipPath === 'inset(50%)' && r.width <= 1 && r.height <= 1)) && f.elements.website.tabIndex === -1 && box.getAttribute('aria-hidden') === 'true'; })()
      };
    }, NEEDED);
    const write = async (v) => { for (const [k, x] of Object.entries(v)) await page.locator(`#q-${k}`).fill(x); };

    // The three figures of the chapter stand still from the moment they come into sight.
    await page.goto(home, { waitUntil: 'load' }); await page.waitForTimeout(900);
    const early = await page.evaluate(({ figures, box }) => new Promise((go) => { const seen = new Set(), t0 = performance.now(), look = () => { seen.add(Array.from(document.querySelectorAll(figures)).map((x) => x.textContent.trim()).join('|')); if (performance.now() - t0 < 1200) requestAnimationFrame(look); else go([...seen]); }; document.querySelector(box).scrollIntoView({ block: 'center', behavior: 'instant' }); look(); }), B ? { figures: '.s-story .year, .sums b.t', box: '.s-story' } : { figures: '.years b.t', box: '.years' });
    ok(early.length === 1 && early[0] === [W.fact_1, W.fact_2, W.fact_3].join('|'), `${T}: the figures say ${early.join(' then ')}`);
    // The form opens with its seven questions; fields are at least 16 px and 48 px tall; every field has its label.
    await show(); let s = await st();
    ok(s.open && s.form && (beside || s.in) && !s.done, `${T}: the form does not open (${JSON.stringify({ o: s.open, f: s.form, i: s.in, d: s.done })})`);
    ok(s.asked.join() === ASKED.join(), `${T}: the form asks for ${s.asked}`);
    ok(s.optional.join() === ASKED.filter((k) => !NEEDED.includes(k)).join(), `${T}: marked optional are ${s.optional}`);
    ok(s.fs.every((x) => x >= 16), `${T}: a field's text is under 16 px (${s.fs})`);
    ok(s.hs.every((x) => x >= 48), `${T}: a control is under 48 px tall (${s.hs})`);
    ok(s.named, `${T}: a field has no label`);
    ok(s.unseen, `${T}: the field that only robots answer can be seen or reached`);
    ok(s.over <= 0, `${T}: the form is wider than the screen by ${s.over}`);
    await shot('0-empty');

    // 1. Send with nothing written.
    await send(); await page.waitForTimeout(350); s = await st();
    ok(s.errs.every(Boolean) && s.invalid.every(Boolean) && s.described.every(Boolean) && s.allErrs === NEEDED.length && s.list.join() === NEEDED.join(), `${T}: empty Send did not name all four mistakes (${s.errs}, ${s.invalid}, ${s.list})`);
    ok(s.focus === 'wrong' && s.listSeen, `${T}: empty Send did not lead to the list of mistakes (${s.focus})`);
    ok(!s.tell && !s.done && !s.busy, `${T}: empty Send showed a result (${s.tell})`);
    await shot('1-mistakes');
    await press('#ask .wrong a[href="#q-email"]'); await page.waitForTimeout(250); s = await st(); ok(s.focus === 'q-email', `${T}: the list does not lead to the field (${s.focus})`);

    // 2. A mistake leaves the moment the answer is good.
    await write({ name: lang === 'ar' ? 'سامي' : 'Sami' }); await page.waitForTimeout(200); s = await st();
    ok(!s.errs[0] && !s.invalid[0] && s.list.join() === 'place,email,phone', `${T}: the name's mistake stayed (${s.errs} ${s.list})`);
    await write({ phone: '12', email: 'sami.example.com' }); await page.locator('#q-place').focus(); await page.waitForTimeout(250); s = await st();
    ok(s.errs[3] && s.invalid[3], `${T}: a two-digit phone was accepted`); ok(s.errs[2] && s.invalid[2], `${T}: an email address without an @ was accepted`);
    await write({ phone: lang === 'ar' ? '٠٧٩ ١٢٣ ٤٥٦٧' : '+962 79 123 4567', email: 'sami@example.com' }); await page.waitForTimeout(200); s = await st();
    ok(!s.errs[3] && !s.invalid[3], `${T}: a good phone was refused`); ok(!s.errs[2] && !s.invalid[2], `${T}: a good email address was refused`);
    await write({ place: lang === 'ar' ? 'الأردن، الزرقاء' : 'Zarqa, Jordan', experience: 'Two cafes', budget: '100,000 JOD' }); await page.waitForTimeout(200); s = await st();
    ok(!s.errs.some(Boolean) && !s.list.length, `${T}: a mistake is named although every answer is good (${s.errs} ${s.list})`);
    await shot('2-written');

    // 7. The keyboard's own key: from the name on to the last short answer, and never a half-written form sent.
    await page.locator('#q-name').focus(); const path = []; for (let i = 0; i < 5; i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(60); path.push(await page.evaluate(() => document.activeElement.name || document.activeElement.id || 'nothing')); }
    ok(path.join() === 'company,place,email,phone,experience', `${T}: the keyboard's own key goes ${path}`); await page.locator('#q-budget').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(80);
    s = await st(); ok(!s.tell && !s.done && !s.busy && s.focus !== 'q-budget', `${T}: the keyboard's own key sent the form, or the keyboard stays (${s.tell} ${s.focus})`);

    // 3. No destination set: it says so, and never says that it was sent; the answers outlive the closed window.
    await send(); await page.waitForTimeout(500); s = await st();
    ok(plain(s.tell) === plain(W.fq_off) && s.told && !s.done && s.btn === W.fr_cta && s.form, `${T}: without a destination the form did not say it is not open (${JSON.stringify({ t: s.tell, b: s.btn, in: s.told })})`);
    ok(s.dial.length === 1 && /^tel:\+962793335500 (4[4-9]|[5-9]\d)$/.test(s.dial[0]), `${T}: the number under the form ${s.dial}`);
    await shot('3-off');
    await page.keyboard.press('Escape'); await page.waitForTimeout(700); await show(); s = await st();
    ok(sent.length === 0 && asked.length === 0, `${T}: something was sent without a destination (${asked})`); ok(s.open && s.kept.every((v) => v.length > 2), `${T}: the answers are gone (${s.kept})`);

    // 4. A destination that accepts: Sending, then the confirmation; the answers arrive once, as written.
    const to = () => page.evaluate(() => { document.querySelector('#ask form').dataset.to = '/api/franchise'; });
    await to(); await send(); await page.waitForTimeout(120); s = await st();
    ok(s.busy && s.btn === W.fq_sending && s.tell === W.fq_sending, `${T}: Send did not turn to Sending (${s.btn}, ${s.tell})`);
    await page.locator('#ask [type=submit]').dispatchEvent('click'); await shot('4-sending');
    await page.waitForTimeout(900); s = await st();
    ok(s.done && !s.form && /\bdone\b/.test(s.focus) && s.dial.join() === 'tel:+962793335500 ' + s.dial.join().split(' ')[1] && +s.dial[0].split(' ')[1] >= 44, `${T}: the confirmation did not take the form's place (${JSON.stringify({ d: s.done, h: s.form, f: s.focus })})`);
    const want = { phone: lang === 'ar' ? '079 123 4567' : '+962 79 123 4567', lang, name: lang === 'ar' ? 'سامي' : 'Sami', company: '', place: lang === 'ar' ? 'الأردن، الزرقاء' : 'Zarqa, Jordan', email: 'sami@example.com', experience: 'Two cafes', budget: '100,000 JOD', website: '' };
    ok(sent.length === 1 && Object.keys(want).every((k) => sent[0][k] === want[k]) && (sent[0].ref || '').length > 9 && Object.keys(sent[0]).length === Object.keys(want).length + 1, `${T}: what was sent is wrong: ${JSON.stringify(sent)}`);
    await shot('5-done');

    // 5. A destination that refuses: the form says it did not send, Send is ready again, and the second try carries the same mark.
    const good = { name: 'Sami', place: 'Irbid, Jordan', email: 'sami@example.com', phone: '0791234567' };
    await open(); await to(); mode = 500;
    await write(good); await send(); await page.waitForTimeout(1000); s = await st();
    ok(plain(s.tell) === plain(W.fq_fail) && s.told && !s.done && !s.busy && s.btn === W.fr_cta && s.form && s.kept.every((v) => v.length > 2), `${T}: a refusal was not reported (${JSON.stringify(s)})`);
    await shot('6-refused'); mode = 200; await send(); await page.waitForTimeout(1000); s = await st();
    ok(s.done && sent.length === 3 && sent[1].ref === sent[2].ref && sent[0].ref !== sent[1].ref, `${T}: the second try (${JSON.stringify(sent.map((x) => x.ref))})`);

    // 6. A robot's answer in the unseen field: told "sent", nothing sent.
    await open(); await to(); const before = sent.length;
    await write(good); await page.evaluate(() => { document.getElementById('q-website').value = 'http://spam'; });
    await send(); await page.waitForTimeout(1000); s = await st();
    ok(s.done && sent.length === before, `${T}: the unseen field did not stop a send (${sent.length - before})`);

    // 8. The sheet about the franchise has the same button: it closes, and the form is there: as a sheet of its own in the first layout, in the page with the cursor in the first field in the second.
    await page.goto(home, { waitUntil: 'load' }); await page.waitForTimeout(900); await page.evaluate(() => document.querySelector('#franchise .more[href="#vision"]').scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(600); await press('#franchise .more[href="#vision"]'); await page.waitForTimeout(900);
    await press('#vision [data-form]'); await page.waitForTimeout(1600); s = await st(); const gone = await page.evaluate(() => !document.querySelector('#vision').open); ok(gone && s.open && s.form && s.focus === (B ? 'q-name' : 'x'), `${T}: the sheet does not lead into the form (${JSON.stringify({ gone, o: s.open, f: s.focus })})`);
    await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(900); const lids = await page.evaluate(() => Array.from(document.querySelectorAll('dialog[open]')).map((d) => d.id).join()); ok(lids === (B ? '' : 'ask'), `${T}: after loading again there lies ${lids || 'nothing'} over the page`);

    // 9. What is typed stays in this tab when the page is loaded again, and nowhere else: a new visitor finds an empty form.
    await open(); await write({ name: 'Sami', budget: '100,000 JOD' }); await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(900); s = await st(); ok(s.open && s.form && !s.done, `${T}: after loading again the form with the typed answers is shut (${s.open} ${s.form})`); const kept = await page.evaluate(() => [document.querySelector('#q-name').value, document.querySelector('#q-budget').value, Object.keys(localStorage).filter((k) => /Sami/.test(localStorage.getItem(k))).length].join('|'));
    const two = await ctx.newPage(); await two.goto(home, { waitUntil: 'load' }); await two.waitForTimeout(500); const fresh = await two.evaluate(() => document.querySelector('#q-name').value); await two.close(); ok(kept === 'Sami|100,000 JOD|0' && fresh === '', `${T}: the typed answers after loading again: ${kept}, in a new window: "${fresh}"`);

    ok(errs.length === 0, `${T}: script errors: ${errs.join(' | ')}`);
    await ctx.close();
  })));
  await browser.close(); site.close();
  console.log(problems.length ? problems.join('\n') : 'no problems');
})();
