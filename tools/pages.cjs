// A small local server that answers the way Cloudflare Pages does, so the checks meet the site at its real addresses:
//   - the forwards of _redirects come first: exact addresses before the ones with a star, the first rule that fits wins, also where a file exists;
//   - index.html is shown at "/", menu.html at "/menu": the address with the file's ending is sent on to the short one (308), and a folder without its slash to the one with it;
//   - an address that does not exist shows the nearest 404.html, at that address, with the answer 404;
//   - every answer carries the headers of _headers (the "/*" part). Two things only a secure address can use are left out: Strict-Transport-Security, and the
//     policy's upgrade-insecure-requests.
// Written from Cloudflare's documentation (read on 25 December 2026); the real host has the last word.
//   const { serve } = require('./pages.cjs'); const s = await serve(root); s.base; s.close();
//   node tools/pages.cjs [port]      looks at the site by hand: http://127.0.0.1:8788/
const { createServer } = require('http');
const { readFileSync, existsSync, statSync } = require('fs');
const { join, extname, dirname } = require('path');

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };

// The rules of _redirects: exact ones first, then those with a star.
function rules(root) {
  const f = join(root, '_redirects'); if (!existsSync(f)) return [];
  const all = readFileSync(f, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => { const [from, to, code] = l.split(/\s+/); return { from, to, code: +(code || 302), star: from.includes('*') }; });
  return all.filter((r) => !r.star).concat(all.filter((r) => r.star));
}
const forward = (list, path) => {
  for (const r of list) {
    if (!r.star) { if (r.from === path) return r; continue; }
    const [a, b] = r.from.split('*'); if (path.startsWith(a) && path.endsWith(b) && path.length >= a.length + b.length) return { ...r, to: r.to.replace(':splat', path.slice(a.length, path.length - b.length)) };
  }
  return null;
};
function headers(root) {
  const out = {}, f = join(root, '_headers'); if (!existsSync(f)) return out;
  let on = false;
  readFileSync(f, 'utf8').split('\n').forEach((l) => {
    if (!l.trim() || l.startsWith('#')) return;
    if (!/^\s/.test(l)) { on = l.trim() === '/*'; return; }
    if (!on) return;
    const i = l.indexOf(':'), k = l.slice(0, i).trim(), v = l.slice(i + 1).trim();
    if (/^strict-transport-security$/i.test(k)) return;
    out[k] = /^content-security-policy$/i.test(k) ? v.replace(/;?\s*upgrade-insecure-requests/, '') : v;
  });
  return out;
}

function serve(root, port) {
  const list = rules(root), head = headers(root), isFile = (f) => f.startsWith(root) && existsSync(f) && statSync(f).isFile();
  const server = createServer((req, res) => {
    const [raw, query] = req.url.split('?'), q = query === undefined ? '' : '?' + query; let path; try { path = decodeURIComponent(raw); } catch (e) { path = raw; }
    const go = (to, code) => { const at = to.indexOf('#'); res.writeHead(code, { ...head, location: at < 0 ? to + q : to.slice(0, at) + q + to.slice(at) }); res.end(); };
    const send = (f, code) => { res.writeHead(code, { ...head, 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(req.method === 'HEAD' ? undefined : readFileSync(f)); };
    const r = forward(list, path); if (r) return go(r.to, r.code);
    if (/^\/_(redirects|headers)$/.test(path)) path = '/none';   // the host reads these two and shows them to nobody
    if (/\/index(\.html)?$/.test(path)) return go(path.replace(/index(\.html)?$/, ''), 308);
    if (/\.html$/.test(path) && isFile(join(root, path))) return go(path.replace(/\.html$/, ''), 308);
    if (path.endsWith('/')) {
      if (isFile(join(root, path, 'index.html'))) return send(join(root, path, 'index.html'), 200);
      if (path !== '/' && isFile(join(root, path.slice(0, -1) + '.html'))) return go(path.slice(0, -1), 308);
    } else {
      if (isFile(join(root, path))) return send(join(root, path), 200);
      if (isFile(join(root, path + '.html'))) return send(join(root, path + '.html'), 200);
      if (isFile(join(root, path, 'index.html'))) return go(path + '/', 308);
    }
    for (let d = dirname(join(root, path)); d.startsWith(root); d = dirname(d)) if (isFile(join(d, '404.html'))) return send(join(d, '404.html'), 404);
    res.writeHead(404); res.end();
  });
  return new Promise((ok) => server.listen(port || 0, '127.0.0.1', () => ok({ base: `http://127.0.0.1:${server.address().port}/`, rules: list, close: () => server.close() })));
}
module.exports = { serve };

if (require.main === module) serve(join(__dirname, '..'), +(process.argv[2] || 8788)).then((s) => console.log('The site, the way the host shows it: ' + s.base));
