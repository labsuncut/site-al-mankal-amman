// Checks of the Franchising enquiry form in the three templates, on a phone (390), English and Arabic.
//   NODE_PATH=$(npm root -g) node tools/shoot-form.cjs [outdir]
// Serves the repo on a local port and blocks every outside request. For each template and language it checks that the form is on show, that every field's text is at
// least 16 px (so iPhone Safari does not zoom in) and every control at least 48 px tall, that the figures are filled in the language's own digits, and then walks the form:
//   1. Send with nothing written names the three mistakes and puts the cursor in the first field.
//   2. A good answer gets its tick at once and its mistake leaves; a two-digit phone is refused; a phone in Arabic digits is accepted and sent in Latin digits.
//   3. With no destination set (ENQUIRY in assets/js/content.js is empty), Send says the form is not switched on and never says Sent; nothing leaves the page.
//   4. With a destination that accepts (mocked here): Send, Sending, Sent, then the confirmation takes the form's place and is focused; the answers arrive as written.
//   5. With a destination that refuses (mocked): the form says it did not send and Send is ready again.
//   6. An answer in the unseen field (a robot's) is told "sent" and nothing is sent.
//   7. The WhatsApp route opens wa.me with the enquiry written and sends nothing through the site.
// With an outdir it also saves a capture of each state. Prints "no problems" when everything holds.
const { chromium } = require('playwright');
const { createServer } = require('http');
const { readFileSync, existsSync, mkdirSync } = require('fs');
const { join, extname } = require('path');

const root = join(__dirname, '..');
const out = process.argv[2] || '';
if (out) mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const PAGES = [['franchise.html', 't1'], ['t2/franchise.html', 't2'], ['t3/index.html', 't3']];
const problems = [];
const ok = (c, m) => { if (!c) problems.push(m); };
(async () => {
  const server = createServer((req, res) => {
    let file = join(root, decodeURIComponent(req.url.split('?')[0]));
    if (req.url.split('?')[0].endsWith('/')) file = join(file, 'index.html');
    if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }); res.end(readFileSync(file));
  }).listen(0);
  const port = server.address().port;
  const launch = existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {};
  const browser = await chromium.launch(launch);
  for (const lang of ['en', 'ar']) for (const [path, tag] of PAGES) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 700 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: lang === 'ar' ? 'ar-JO' : 'en-US' });
    await ctx.addInitScript((l) => { try { localStorage.setItem('mankal-lang', l); } catch (e) {} }, lang);
    const sent = []; let mode = 200, waUrl = '';
    await ctx.route(/^(?!http:\/\/localhost)/, (r) => { if (/wa\.me/.test(r.request().url())) waUrl = r.request().url(); r.abort(); });
    await ctx.route('**/api/franchise', async (r) => { sent.push(r.request().postDataJSON()); await new Promise((go) => setTimeout(go, 120)); r.fulfill({ status: mode, contentType: 'application/json', body: '{"ok":true}' }); });
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    const T = `${lang} ${tag}`;
    const open = async () => { await page.goto(`http://localhost:${port}/${path}`, { waitUntil: 'load' }); await page.waitForTimeout(900); await page.locator('#enquire').scrollIntoViewIfNeeded(); await page.waitForTimeout(300); };
    const shot = async (n) => { if (out) await page.screenshot({ path: join(out, `form-${tag}-${lang}-${n}.png`) }); };
    const st = () => page.evaluate(() => ({
      formHidden: document.getElementById('enq').hidden, state: document.querySelector('.enq-send').dataset.state,
      off: !document.getElementById('enq-off').hidden, fail: !document.getElementById('enq-fail').hidden, done: !document.getElementById('enq-done').hidden, wa: !document.getElementById('enq-wa').hidden,
      ticks: Array.from(document.querySelectorAll('.enq .in')).map((x) => x.classList.contains('ok') && getComputedStyle(x.querySelector('.tick')).opacity === '1'),
      errs: Array.from(document.querySelectorAll('.enq .err')).map((x) => !x.hidden), focus: document.activeElement ? document.activeElement.id : '',
      fig: Array.from(document.querySelectorAll('.facts [data-fig] .fig-sr, .facts .fact-n[data-still]')).map((x) => x.textContent.trim()), moving: document.querySelectorAll('.facts [data-fig]').length, over: document.documentElement.scrollWidth - innerWidth,
      fs: Array.from(document.querySelectorAll('.enq input[type=text], .enq input[type=tel], .enq textarea')).map((x) => parseFloat(getComputedStyle(x).fontSize)),
      hs: Array.from(document.querySelectorAll('.enq input[type=text], .enq input[type=tel], .enq-send, .pick span')).map((x) => Math.round(x.getBoundingClientRect().height)),
      named: Array.from(document.querySelectorAll('.enq input:not([type=radio]):not(.hp input), .enq textarea')).filter((x) => x.id !== 'enq-web').every((x) => !!document.querySelector(`label[for="${x.id}"]`))
    }));

    // The form is there; fields are at least 16 px and 48 px tall; every field has its label; the figures are filled.
    await open(); let s = await st();
    ok(!s.formHidden, `${T}: the form is hidden`);
    ok(s.fs.length >= 4 && s.fs.every((x) => x >= 16), `${T}: a field's text is under 16 px (${s.fs})`);
    ok(s.hs.every((x) => x >= 48), `${T}: a control is under 48 px tall (${s.hs})`);
    ok(s.named, `${T}: a field has no label`);
    ok(s.over <= 0, `${T}: the page is wider than the screen by ${s.over}`);
    const years = String(new Date().getFullYear() - 1985);
    const want = lang === 'ar' ? years.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : years;
    ok(s.fig[0] === want, `${T}: the years figure is "${s.fig[0]}", wanted "${want}"`);
    // The figures count up when they come on screen. On the chosen site there are four of them, as on template 1 (Basha Kishtaini, 23 December 2026: "regarding the carry
    // the fire, integrate what we did from the first template", "make numbers appear"; from 22 to 23 December they were two and stood still).
    ok(tag === 't3' ? s.moving === 4 && s.fig.length === 4 : s.moving > 0, `${T}: ${s.moving} counting figures and ${s.fig.length} figures in all`);
    await shot('0-empty');

    // 1. Send with nothing written.
    await page.locator('.enq-send').tap(); await page.waitForTimeout(250); s = await st();
    ok(s.errs.every(Boolean), `${T}: empty Send did not name all three mistakes (${s.errs})`);
    ok(s.focus === 'enq-name', `${T}: empty Send did not focus the first field (${s.focus})`);
    ok(!s.off && !s.done && !s.fail, `${T}: empty Send showed a result`);
    await shot('1-mistakes');

    // 2. The instant tick; a mistake leaves the moment the answer is good.
    await page.locator('#enq-name').fill(lang === 'ar' ? 'سامي' : 'Sami'); await page.waitForTimeout(300); s = await st();
    ok(s.ticks[0] && !s.errs[0], `${T}: the name's tick did not land or its mistake stayed (${s.ticks} ${s.errs})`);
    await page.locator('#enq-phone').fill('12'); await page.locator('#enq-where').focus(); await page.waitForTimeout(250); s = await st();
    ok(!s.ticks[1] && s.errs[1], `${T}: a two-digit phone was accepted`);
    await page.locator('#enq-phone').fill(lang === 'ar' ? '٠٧٩ ١٢٣ ٤٥٦٧' : '+962 79 123 4567'); await page.waitForTimeout(300); s = await st();
    ok(s.ticks[1] && !s.errs[1], `${T}: a good phone did not get its tick`);
    await page.locator('#enq-where').fill(lang === 'ar' ? 'الزرقاء، الأردن' : 'Zarqa, Jordan'); await page.waitForTimeout(300);
    await page.locator('.pick').first().tap(); await page.locator('#enq-msg').fill('Hello'); await page.waitForTimeout(200); s = await st();
    ok(s.ticks.every(Boolean), `${T}: not every tick is on (${s.ticks})`);
    await shot('2-ticks');

    // 3. No destination set: it says so, and never says Sent.
    const set = await page.evaluate(() => ({ wa: ENQUIRY.whatsapp, ep: ENQUIRY.endpoint }));
    if (!set.wa && !set.ep) {
      await page.locator('.enq-send').tap(); await page.waitForTimeout(400); s = await st();
      ok(s.off && !s.done && s.state === 'idle' && !s.formHidden, `${T}: without a destination the form did not say it is not switched on (${JSON.stringify(s)})`);
      ok(sent.length === 0, `${T}: something was sent without a destination`);
      await shot('3-off');
    }

    // 4. A destination that accepts: Sending, Sent, the confirmation; the answers arrive as written.
    await page.evaluate(() => { ENQUIRY.whatsapp = ''; ENQUIRY.endpoint = '/api/franchise'; });
    await page.locator('.enq-send').tap(); await page.waitForTimeout(160); s = await st();
    ok(s.state === 'busy' && !s.off, `${T}: Send did not turn to Sending (${s.state})`);
    await shot('4-sending');
    await page.waitForTimeout(700); s = await st();
    ok(s.state === 'ok', `${T}: Sending did not turn to Sent (${s.state})`);
    await shot('5-sent');
    await page.waitForTimeout(1500); s = await st();
    ok(s.done && s.formHidden && s.focus === 'enq-done', `${T}: the confirmation did not take the form's place (${JSON.stringify({ d: s.done, h: s.formHidden, f: s.focus })})`);
    const d = sent[0] || {};
    ok(sent.length === 1 && d.name && d.phone === (lang === 'ar' ? '079 123 4567' : '+962 79 123 4567') && d.where && d.ran === 'yes' && d.message === 'Hello' && d.lang === lang && d.website === '', `${T}: what was sent is wrong: ${JSON.stringify(sent)}`);
    await shot('6-done');

    // 5. A destination that refuses: the form says it did not send, and Send is ready again.
    await open(); await page.evaluate(() => { ENQUIRY.whatsapp = ''; ENQUIRY.endpoint = '/api/franchise'; }); mode = 500;
    await page.locator('#enq-name').fill('Sami'); await page.locator('#enq-phone').fill('0791234567'); await page.locator('#enq-where').fill('Irbid');
    await page.locator('.enq-send').tap(); await page.waitForTimeout(900); s = await st();
    ok(s.fail && !s.done && s.state === 'idle' && !s.formHidden, `${T}: a refusal was not reported (${JSON.stringify(s)})`);
    await shot('7-refused');

    // 6. A robot's answer in the unseen field: told "sent", nothing sent.
    await open(); await page.evaluate(() => { ENQUIRY.whatsapp = ''; ENQUIRY.endpoint = '/api/franchise'; }); mode = 200; const before = sent.length;
    await page.locator('#enq-name').fill('Bot'); await page.locator('#enq-phone').fill('0791234567'); await page.locator('#enq-where').fill('X1');
    await page.evaluate(() => { document.getElementById('enq-web').value = 'http://spam'; });
    await page.locator('.enq-send').tap(); await page.waitForTimeout(2400); s = await st();
    ok(s.done && sent.length === before, `${T}: the unseen field did not stop a send (${sent.length - before})`);

    // 7. The WhatsApp route: WhatsApp is opened with the enquiry written; nothing goes through the site.
    await open(); await page.evaluate(() => { ENQUIRY.endpoint = ''; ENQUIRY.whatsapp = '962 7 0000 0000'; }); const b2 = sent.length;
    await page.locator('#enq-name').fill('Sami'); await page.locator('#enq-phone').fill('0791234567'); await page.locator('#enq-where').fill('Irbid');
    await page.locator('.enq-send').tap(); await page.waitForTimeout(900);
    ok(/^https:\/\/wa\.me\/962700000000\?text=/.test(waUrl) && decodeURIComponent(waUrl).includes('Sami') && decodeURIComponent(waUrl).includes('Irbid'), `${T}: the WhatsApp link is wrong: ${waUrl.slice(0, 200)}`);
    ok(sent.length === b2, `${T}: the WhatsApp route also sent through the site`);

    ok(errs.length === 0, `${T}: script errors: ${errs.join(' | ')}`);
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(problems.length ? problems.join('\n') : 'no problems');
})();
