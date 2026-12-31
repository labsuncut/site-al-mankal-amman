// Not used any more: tools/write.cjs writes the pages in both languages. This tool belongs to the version before it and writes nothing.
console.log('The pages are written by tools/write.cjs now, in both languages: node tools/write.cjs'); process.exit(1);
// Writes the Arabic addresses of the site, /ar/ and /ar/menu (and the page for a lost address under /ar/), from the English pages and the Arabic words in assets/js/content.js.
// The two languages are one site: the scripts change every word in place. But an Arabic link opens in Arabic for everyone, search engines and link previews read the Arabic words, and
// nobody sees an English page first, so the Arabic pages stand ready as files of their own. They are never edited by hand:
//   node tools/arabic.cjs           writes ar/index.html, ar/menu.html and ar/404.html (after every change of the English pages or the words)
//   node tools/arabic.cjs --check   says whether they are up to date, and writes nothing
const { readFileSync, writeFileSync, mkdirSync, existsSync } = require('fs');
const { join } = require('path');
const { runInNewContext } = require('vm');

const root = join(__dirname, '..'), read = (f) => readFileSync(join(root, f), 'utf8');
const box = {}; runInNewContext(read('assets/js/content.js') + '\n;this.TEXT = TEXT;', box);
const AR = box.TEXT.ar, EN = box.TEXT.en, SITE = 'https://al-mankal-amman.pages.dev';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const say = (k) => { if (AR[k] === undefined && EN[k] === undefined) throw new Error('no words for ' + k); if (AR[k] === undefined) throw new Error('no Arabic words for ' + k); return AR[k]; };
const once = (t, a, b) => { if (t.split(a).length !== 2) throw new Error(`${t.split(a).length - 1} times instead of once: ${a}`); return t.replace(a, () => b); };

const HEAD = {
  'index.html': { at: '/ar/', title: 'title_home', desc: 'المنقل تشكن تكا: دجاج تكا وكباب وطاووق على الفحم في عمّان منذ عام 1985. قائمة الطعام بالأسعار، والفروع في الأردن.' },
  'menu.html': { at: '/ar/menu', title: 'title_menu', desc: 'قائمة طعام المنقل تشكن تكا بالأسعار: دجاج تكا، كباب، طاووق، ساندويشات، وجبات، مقبلات وصوصات.' },
  '404.html': { title: 'title_lost', desc: say('nf_title') }
};
const PICTURE = 'شعار المنقل وعبارة «الأصل من عام ١٩٨٥» إلى جانب أسياخ دجاج فوق الفحم.';

// One tag at a time: the words between a tag and its end, and the words a tag carries itself (what is read aloud, the grey word in a field, what a picture shows).
function words(html) {
  html = html.replace(/<([a-z][a-z0-9]*)\b([^<>]*?)>/g, (tag, name, attrs) => {
    [['data-t-aria', 'aria-label'], ['data-t-ph', 'placeholder'], ['data-t-alt', 'alt']].forEach(([from, to]) => {
      const m = attrs.match(new RegExp(`\\b${from}="([^"]+)"`)); if (!m) return;
      const old = new RegExp(`(\\s${to}=")[^"]*(")`); if (!old.test(attrs)) throw new Error(`no ${to} beside ${m[0]}`);
      attrs = attrs.replace(old, (all, a, z) => a + esc(say(m[1])) + z);
    });
    return `<${name}${attrs}>`;
  });
  const fill = (what, write) => {
    const open = new RegExp(`<([a-z][a-z0-9]*)\\b[^<>]*\\b${what}="([^"]+)"[^<>]*>`, 'g'); let out = '', at = 0, m;
    while ((m = open.exec(html))) {
      const from = m.index + m[0].length, end = html.indexOf(`</${m[1]}>`, from), inner = html.slice(from, end);
      if (end < 0 || inner.includes(`<${m[1]}`) && what !== 'data-lines' && what !== 'data-lit') throw new Error('cannot see where this ends: ' + m[0]);
      const stop = what === 'data-lines' || what === 'data-lit' ? html.indexOf(`</${m[1]}>`, from) : end;
      out += html.slice(at, from) + write(m[2]); at = stop; open.lastIndex = stop;
    }
    html = out + html.slice(at);
  };
  fill('data-t', (k) => esc(say(k)));
  fill('data-lines', (k) => say(k).split('|').map((s) => `<span>${esc(s)}</span>`).join(' '));
  // The opening's title: the word is a picture of char on its own letters, the year a line of its own (main.js writes the same).
  fill('data-lit', (k) => { const [w, year] = say(k).split('|'); return `<span class="ln l2"><span class="char pic"><i class="ov" aria-hidden="true"><picture><source media="(max-width: 699px)" srcset="assets/img/coal/sm-original-ar.webp" width="960" height="545"><img src="assets/img/coal/original-ar.webp" alt="" width="1264" height="717" decoding="async"></picture></i>${esc(w)}</span></span> <span class="ln l3">${esc(year)}</span>`; });
  return html.replace(/(<h1\b[^>]*data-lit="([^"]+)"[^>]*aria-label=")[^"]*"/, (all, a, k) => a + esc(say(k).split('|').join(' ')) + '"');
}

function page(file) {
  const h = HEAD[file], title = say(h.title), lost = !h.at; let t = read(file);
  t = once(t, '<html lang="en">', '<html lang="ar" dir="rtl">');
  t = once(t, '<head>\n', '<head>\n  <!-- Written by tools/arabic.cjs from the English page and the words in assets/js/content.js: change those, not this file. -->\n');
  t = t.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`);
  const meta = (key, name, value) => { const re = new RegExp(`(<meta ${key}="${name}" content=")[^"]*(")`, 'g'); if ((t.match(re) || []).length !== 1) throw new Error('not once: ' + name); t = t.replace(re, (all, a, z) => a + esc(value) + z); };
  meta('name', 'description', h.desc);
  if (!lost) {
    meta('property', 'og:title', title); meta('property', 'og:description', h.desc); meta('property', 'og:url', SITE + h.at);
    meta('property', 'og:locale', 'ar_JO'); meta('property', 'og:locale:alternate', 'en_JO'); meta('property', 'og:image', SITE + '/assets/img/h/share-ar-1200x630.jpg'); meta('property', 'og:image:alt', PICTURE);
    t = t.replace(/(<link rel="canonical" href=")[^"]*(")/, (all, a, z) => a + SITE + h.at + z);
  }
  t = once(t, 'assets/fonts/rakkas-latin-400.woff2" as="font"', 'assets/fonts/marhey-arabic-700.woff2" as="font"');
  t = once(t, 'assets/fonts/rubik-latin-400.woff2" as="font"', 'assets/fonts/rubik-arabic-var.woff2" as="font"');
  t = words(t);
  // The page for a lost address is shown at whatever address was asked for, so its paths start at the root; its links lead to the Arabic pages.
  if (lost) return once(t, ' data-root="/"', ' data-root="/" data-home="/ar/"').replace(/href="\/(#[a-z]+|menu\.html)?"/g, 'href="/ar/$1"');
  t = once(t, '<body class="mk" ', '<body class="mk" data-root="../" ');
  // The files lie one folder up; the pages themselves lie beside each other in both languages.
  t = t.replace(/((?:href|src|srcset|poster)=")(assets\/)/g, '$1../$2').replace(/, assets\//g, ', ../assets/');
  const left = t.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '').match(/["(, ]assets\/[^"]{0,40}/); if (left && !/content\.js|core\.js|main\.js|mankal\.js|song\.js|coal\/original|css\//.test(left[0])) throw new Error('a path was not moved: ' + left[0]);
  return t;
}

const check = process.argv.includes('--check'); let old = 0;
if (!existsSync(join(root, 'ar')) && !check) mkdirSync(join(root, 'ar'));
Object.keys(HEAD).forEach((f) => {
  const now = page(f), at = 'ar/' + f, same = existsSync(join(root, at)) && read(at) === now;
  if (check) { console.log(at, same ? 'is up to date' : 'IS OLD: run node tools/arabic.cjs'); if (!same) old = 1; }
  else { if (!same) writeFileSync(join(root, at), now); console.log(at, same ? 'was up to date' : 'written', now.length); }
});
process.exitCode = old;
