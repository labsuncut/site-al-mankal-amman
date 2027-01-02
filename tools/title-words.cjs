// Lists every Arabic word that the pages set in the title face, and draws each of them into the font as one piece (tools/title-words.py says why).
// Run it after an Arabic title, a branch name or a dish name changes, then node tools/build.cjs. The checker, tools/shoot.cjs, says so when a word is missing.
// usage: NODE_PATH=$(npm root -g) node tools/title-words.cjs [the python that has fonttools, brotli and uharfbuzz]
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const { serve } = require('./pages.cjs');
const ROOT = path.join(__dirname, '..'), LIST = path.join(ROOT, 'content/title-words.json');

// Runs in the page: the words of every line that is set in the title face, shown or not.
const words = () => {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), out = new Set();
  while (walk.nextNode()) { const at = walk.currentNode.parentElement;
    if (/^"?Aref Ruqaa/.test(getComputedStyle(at).fontFamily)) for (const w of walk.currentNode.data.split(/[^\u0621-\u0652\u0670-\u06d3]+/)) if (w) out.add(w); }
  return Array.from(out);
};
module.exports = { words, LIST };

if (require.main === module) (async () => {
  const host = await serve(ROOT), browser = await chromium.launch(), page = await browser.newPage(), all = new Set();
  for (const p of ['', 'story', 'locations', 'menu', 'contact', 'franchise', 'no-such-page']) { await page.goto(`${host.base}ar/${p}`); for (const w of await page.evaluate(words)) all.add(w); }
  await browser.close(); host.close();
  fs.writeFileSync(LIST, JSON.stringify(Array.from(all).sort()).replace(/,/g, ',\n') + '\n');
  process.stdout.write(execFileSync(process.argv[2] || 'python3', [path.join(__dirname, 'title-words.py'), LIST], { encoding: 'utf8' }));
})();
