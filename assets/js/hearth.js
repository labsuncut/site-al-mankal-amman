// AL MANKAL, the mankal: the bed of charcoal in its steel trough, drawn here (no photo) on the band with id "embers".
// One file for every page that has that band: the home page of template 1 (the script was part of site.js until 21 December 2026) and template 3's home page.
// The band's size comes from its own styles (--t, --c, --b) and the picture is drawn to the canvas inside it. Nothing else on the page is touched.
// Where the band has inline-end padding (template 3: the list of chapters stands over that end on laptops), the drawing thins out before it and the band's own
// plain ground shows there, so words over that end stay readable. That is done on the canvas itself (compositing), not with a CSS mask.
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  // ---------- the hearth under the hero: a bed of charcoal drawn here, not a photo (Basha, 19 December 2026: "looks very out of place, make your own animated coals").
  // Three rows of lumps, the back ones smaller and darker. Each lump is an angular piece of charcoal with a little white ash on its top and cracks that glow from inside;
  // every lump breathes at its own pace, the gaps between them glow and the heat wanders along the bed, and a few fine sparks rise and are gone before the yellow.
  // The lumps are drawn once (from a fixed seed, so the bed looks the same on every visit) and then only lit, about thirty times a second, only while the band is on screen
  // and the tab is in front. With Reduce Motion on the bed is drawn once and stays still. Without the script the band keeps its gradient. ----------
  const hearth = $('#embers');
  if (hearth) {
    const cv = $('canvas', hearth), bed = $('.bed', hearth), cx = cv && cv.getContext ? cv.getContext('2d') : null;
    if (cx && bed) {
      const dpr = Math.min(devicePixelRatio || 1, 1.5), TAU = 6.2832;
      const seeded = (n) => () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const rnd = (a, b) => a + Math.random() * (b - a);
      let W = 0, H = 0, top = 0, deep = 0, lumps = [], sparks = [], run = false, seen = !hasIO, last = 0, skip = false, wind = 0, windTo = 0, t0 = 0;
      // The bed is drawn once, pixel by pixel, as packed lumps (each pixel belongs to the nearest of a scatter of points: a cell is a lump, the seam between two cells
      // is the fire showing through). Lumps further back are smaller. Tops are grey with ash, undersides and seams take the heat. The heat is three pictures of the same bed,
      // each with its own idea of which lumps are hottest; they breathe out of step, so the heat wanders. Every point comes from a fixed seed: the bed is the same on each visit.
      let base = null, heats = [], gx = 0, gy = 0, gs = 1;
      const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
      const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        const a = hash(xi, yi), b2 = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b2 - a) * u + (c - a) * v + (a - b2 - c + d) * u * v; };
      let job = 0, floors = [], flares = [], spark = null, tongues = [], fires = [], flames = [], heatAir = [], tongues2 = [], fcv = null, fcx = null;
      // ---- The mankal itself: the coals lie in a straight steel trough. Its back wall stands behind them, its front wall hides the foot of the pile, with a row of air
      // vents that glow with the fire inside, and a grate of straight rods runs across the top for the skewers. All drawn once; only the vents' glow changes from frame to frame.
      let steel = null, clear = 0, edgeG = null, edgeDir = '';
      function mankal(R) {
        const lay = () => { const c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); return [c, g]; };
        const backTop = top - deep * .2, backBot = top + deep * .3, wallTop = top + deep * .76, wallBot = Math.min(H, top + deep * 1.12), lip = Math.max(5, deep * .045);
        // The trough is straight: its rims and rods are ruled lines (a founder, 20 December 2026, on rims that had been bent: "looks like an optical illusion make it
        // straight"). What makes it a real one is its material: plate welded in even lengths, each a shade of its own, a rolled rim, rivets at the joints, soot over the
        // vents, and the fire showing through them.
        const seams = []; for (let x = deep * 1.5; x < W - deep * .8; x += deep * 3.1) seams.push(Math.round(x));
        // The back wall: dark steel, lit orange from the coals below it, with its rim along the top, soot in uneven patches and the welds between its lengths.
        const [bc, b] = lay();
        let gr = b.createLinearGradient(0, backTop, 0, backBot);
        gr.addColorStop(0, '#2E2926'); gr.addColorStop(.45, '#3A2A22'); gr.addColorStop(.8, '#7A3416'); gr.addColorStop(1, '#B0481A');
        b.fillStyle = gr; b.fillRect(0, backTop, W, backBot - backTop);
        b.save(); b.beginPath(); b.rect(0, backTop, W, backBot - backTop); b.clip();
        for (let x = -deep * R(); x < W + deep; x += deep * (.5 + R() * 1.2)) { const w = deep * (.45 + R() * .9); b.save(); b.translate(x, backTop + lip); b.scale(1, .42); const sg = b.createRadialGradient(0, 0, 0, 0, 0, w); sg.addColorStop(0, `rgba(8,6,5,${(.2 + R() * .3).toFixed(2)})`); sg.addColorStop(1, 'rgba(8,6,5,0)'); b.fillStyle = sg; b.fillRect(-w, -w, w * 2, w * 2); b.restore(); }
        b.restore();
        gr = b.createLinearGradient(0, backTop - lip * .6, 0, backTop + lip); gr.addColorStop(0, '#9A918A'); gr.addColorStop(.35, '#5A534E'); gr.addColorStop(1, '#2A2522');
        b.fillStyle = gr; b.fillRect(0, backTop - lip * .6, W, lip * 1.6);
        seams.forEach((x) => { const sx = x + deep * .2; b.fillStyle = 'rgba(0,0,0,.42)'; b.fillRect(sx, backTop - lip * .6, 1.5, backBot - backTop + lip * .6); b.fillStyle = 'rgba(255,255,255,.09)'; b.fillRect(sx + 1.5, backTop - lip * .6, 1, backBot - backTop + lip * .6); });
        // The grate: five straight rods along the trough, thin at the back and heavier at the front, dark on top and lit from the fire underneath, held by a cross bar
        // at every joint of the trough.
        const [gc, g] = lay();
        [.09, .21, .35, .51, .68].forEach((at) => {
          const y = Math.round(top + deep * at) + .5, th = Math.max(2, deep * (.012 + at * .02));
          const rod = (dy, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(0, y + dy); g.lineTo(W, y + dy); g.stroke(); };
          rod(th * .78, 'rgba(0,0,0,.28)', Math.max(1, th * .5)); rod(0, '#1B1715', th); rod(-th * .3, '#7A726C', Math.max(.8, th * .28)); rod(th * .36, '#C8581E', Math.max(.8, th * .24));
        });
        seams.map((x) => x - Math.round(deep * .12)).forEach((x) => { const yA = top + deep * .03, yB = top + deep * .745, wB = Math.max(2.5, deep * .024); g.fillStyle = '#181412'; g.beginPath(); g.moveTo(x - 1.2, yA); g.lineTo(x + 1.2, yA); g.lineTo(x + wB, yB); g.lineTo(x - wB, yB); g.closePath(); g.fill(); g.fillStyle = 'rgba(200,88,30,.45)'; g.fillRect(x + wB * .45, yA + (yB - yA) * .35, 1, (yB - yA) * .65); g.fillStyle = 'rgba(150,140,132,.4)'; g.fillRect(x - wB * .5, yA + (yB - yA) * .35, 1, (yB - yA) * .65); });
        // The front wall: steel plate with a rolled rim, hot along its top edge, darker toward the foot, and a row of vents.
        const [fc, f] = lay();
        gr = f.createLinearGradient(0, wallTop, 0, wallBot);
        gr.addColorStop(0, '#5B5550'); gr.addColorStop(.06, '#3B3531'); gr.addColorStop(.4, '#2A2522'); gr.addColorStop(1, '#171311');
        f.fillStyle = gr; f.fillRect(0, wallTop, W, wallBot - wallTop);
        // each welded length of plate is a shade of its own
        let from = 0; seams.concat([W]).forEach((x) => { f.fillStyle = R() < .5 ? `rgba(255,255,255,${(R() * .05).toFixed(3)})` : `rgba(0,0,0,${(R() * .17).toFixed(3)})`; f.fillRect(from, wallTop, x - from, wallBot - wallTop); from = x; });
        gr = f.createLinearGradient(0, wallTop - lip, 0, wallTop + lip * .8); gr.addColorStop(0, 'rgba(255,150,60,0)'); gr.addColorStop(.45, 'rgba(255,150,60,.55)'); gr.addColorStop(.6, '#A69C94'); gr.addColorStop(1, '#3F3934');
        f.fillStyle = gr; f.fillRect(0, wallTop - lip, W, lip * 1.8);
        // The rolled rim along the foot of the wall.
        gr = f.createLinearGradient(0, wallBot - lip * 1.4, 0, wallBot); gr.addColorStop(0, '#171311'); gr.addColorStop(.4, '#6E6660'); gr.addColorStop(.7, '#3A3430'); gr.addColorStop(1, '#120E0C');
        f.fillStyle = gr; f.fillRect(0, wallBot - lip * 1.4, W, lip * 1.4);
        // A faint brushed grain on the steel, a few scratches and shallow dents.
        for (let i = 0, m = Math.round(W / 3); i < m; i++) { f.fillStyle = `rgba(255,255,255,${(R() * .035).toFixed(3)})`; f.fillRect(R() * W, wallTop + lip + R() * (wallBot - wallTop - lip), 8 + R() * 40, .7); }
        for (let i = 0, m = Math.round(W / 80); i < m; i++) { const x = R() * W, y = wallTop + lip * 1.6 + R() * (wallBot - wallTop - lip * 3.4), l = 14 + R() * 64, a = (R() - .5) * .22; f.strokeStyle = `rgba(255,255,255,${(.035 + R() * .06).toFixed(3)})`; f.lineWidth = .8; f.beginPath(); f.moveTo(x, y); f.lineTo(x + l, y + l * a); f.stroke(); }
        for (let i = 0, m = Math.round(W / 240); i < m; i++) { const x = R() * W, y = wallTop + (wallBot - wallTop) * (.3 + R() * .5), r = deep * (.06 + R() * .1), dg = f.createRadialGradient(x - r * .25, y - r * .25, 0, x, y, r); dg.addColorStop(0, 'rgba(0,0,0,.18)'); dg.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = dg; f.beginPath(); f.arc(x, y, r, 0, TAU); f.fill(); }
        // The welds between the lengths: a dark joint with a bead of lighter metal beside it.
        seams.forEach((x) => { f.fillStyle = 'rgba(0,0,0,.5)'; f.fillRect(x, wallTop, 1.6, wallBot - wallTop); for (let y = wallTop + lip; y < wallBot - lip; y += 3 + R() * 4) { f.fillStyle = `rgba(190,180,172,${(.1 + R() * .22).toFixed(2)})`; f.fillRect(x + 1.6 + R(), y, 1.4 + R() * 1.6, 1.6 + R() * 2); } });
        // Two rivets at every joint: a small round head, lit from above.
        seams.forEach((x) => [wallTop + (wallBot - wallTop) * .2, wallTop + (wallBot - wallTop) * .8].forEach((y) => { const r = Math.max(2, deep * .014), rg = f.createRadialGradient(x - r * 1.9, y - r * .4, 0, x - r * 1.6, y, r); rg.addColorStop(0, '#8E867F'); rg.addColorStop(.6, '#4A443F'); rg.addColorStop(1, '#1C1816'); f.fillStyle = 'rgba(0,0,0,.4)'; f.beginPath(); f.arc(x - r * 1.6, y + 1, r, 0, TAU); f.fill(); f.fillStyle = rg; f.beginPath(); f.arc(x - r * 1.6, y, r, 0, TAU); f.fill(); }));
        // The vents: long slots into the fire, cut by machine: one size, on one line, evenly spaced along each length of plate. Only the fire behind them differs.
        const vents = [], vh = Math.round((wallBot - wallTop) * .26), vw = Math.round(Math.max(18, deep * .3)), vy = Math.round(wallTop + (wallBot - wallTop) * .42);
        [0].concat(seams, [W]).forEach((x0, i, all) => { if (i === all.length - 1) return; const x1 = all[i + 1], n = Math.max(1, Math.round((x1 - x0) / (vw * 2.5))), step = (x1 - x0) / n;
          for (let k2 = 0; k2 < n; k2++) { const x = Math.round(x0 + step * (k2 + .5) - vw / 2); if (x > 2 && x + vw < W - 2) vents.push({ x, y: vy, w: vw, h: vh, lv: Math.floor(R() * 3), k: .5 + R() * .5 }); } });
        const slot = (c2, v) => { const r = v.h / 2; c2.beginPath(); c2.moveTo(v.x + r, v.y); c2.lineTo(v.x + v.w - r, v.y); c2.arc(v.x + v.w - r, v.y + r, r, -Math.PI / 2, Math.PI / 2); c2.lineTo(v.x + r, v.y + v.h); c2.arc(v.x + r, v.y + r, r, Math.PI / 2, Math.PI * 1.5); c2.closePath(); };
        vents.forEach((v) => {
          // soot above the hole, where the smoke has licked the plate, and the brown stain of the heat round it
          const mx = v.x + v.w / 2 + (R() - .5) * v.w * .3, sw = v.w * (.55 + R() * .4), sh = (v.y - wallTop) * (.75 + R() * .5);
          f.save(); f.beginPath(); f.rect(0, wallTop + lip * .8, W, wallBot - wallTop); f.clip(); f.translate(mx, v.y + v.h * .2); f.scale(1, sh / sw); let sg = f.createRadialGradient(0, 0, 0, 0, 0, sw); sg.addColorStop(0, `rgba(6,4,3,${(.5 + R() * .25).toFixed(2)})`); sg.addColorStop(1, 'rgba(6,4,3,0)'); f.fillStyle = sg; f.fillRect(-sw, -sw, sw * 2, sw); f.restore();
          sg = f.createRadialGradient(v.x + v.w / 2, v.y + v.h / 2, v.h * .3, v.x + v.w / 2, v.y + v.h / 2, v.w * .8); sg.addColorStop(0, `rgba(150,62,22,${(.16 + v.k * .16).toFixed(2)})`); sg.addColorStop(1, 'rgba(150,62,22,0)'); f.fillStyle = sg; f.fillRect(v.x - v.w * .4, v.y - v.h * 1.4, v.w * 1.8, v.h * 3.8);
          slot(f, v); f.fillStyle = '#3A120A'; f.fill();
          // the hole's lower edge catches the light, its upper edge is in shadow
          f.save(); slot(f, v); f.clip(); f.fillStyle = 'rgba(0,0,0,.55)'; f.fillRect(v.x, v.y, v.w, v.h * .3); f.restore();
          f.strokeStyle = 'rgba(160,150,142,.35)'; f.lineWidth = 1; f.beginPath(); f.moveTo(v.x + v.h * .4, v.y + v.h + .8); f.lineTo(v.x + v.w - v.h * .4, v.y + v.h + .8); f.stroke();
        });
        // The vents' fire: drawn once on three sheets, then breathed in each frame, each sheet at its own pace, so neighbouring vents never pulse together.
        const sheets = [lay(), lay(), lay()];
        vents.forEach((v) => { const vg = sheets[v.lv][1]; vg.save(); slot(vg, v); vg.clip(); const vr = vg.createLinearGradient(0, v.y, 0, v.y + v.h); vr.addColorStop(0, `rgba(170,40,16,${(.5 * v.k).toFixed(2)})`); vr.addColorStop(.5, `rgba(255,140,44,${v.k.toFixed(2)})`); vr.addColorStop(1, `rgba(255,224,150,${v.k.toFixed(2)})`); vg.fillStyle = vr; vg.fillRect(v.x, v.y, v.w, v.h); vg.restore(); });
        return { back: bc, grate: gc, front: fc, vent: sheets.map((sh) => sh[0]), vents, wallTop };
      }
      // The flame's colours from its root to its tip: white-gold, gold, orange, red. Each is a soft round light, stretched upward when drawn.
      const flameSprites = () => [[255, 244, 200], [255, 196, 80], [255, 128, 34], [214, 58, 18]].map(([r, g, b]) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), rg = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        rg.addColorStop(0, `rgba(${r},${g},${b},1)`); rg.addColorStop(.4, `rgba(${r},${g},${b},.55)`); rg.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = rg; x.fillRect(0, 0, 64, 64); return c; });
      // A soft round glow, drawn once and reused for the flare-ups and the heat over the bed.
      const glowSprite = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        rg.addColorStop(0, 'rgba(255,214,130,.95)'); rg.addColorStop(.25, 'rgba(255,140,44,.6)'); rg.addColorStop(.6, 'rgba(220,70,24,.18)'); rg.addColorStop(1, 'rgba(200,60,20,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); return c; };
      function build(done) {
        const my = ++job;
        W = Math.max(1, cv.clientWidth); H = Math.max(1, cv.clientHeight);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        top = bed.offsetTop - cv.offsetTop; deep = bed.offsetHeight;
        // How much of the band's far end must stay clear of the drawing (its inline-end padding; 0 on template 1).
        clear = parseFloat(getComputedStyle(hearth).paddingInlineEnd) || 0; edgeG = null;
        const R = seeded(1985), sc = W > 900 ? 1 : Math.min(dpr, 1.25);
        // The points, back to front. depth d runs from 0 at the back of the bed to 1 at the front: lumps grow with it, and the back ones are seen flatter (squashed more).
        const y0 = top - deep * .2, y1 = Math.min(H, top + deep * 1.1), pts = [];
        const dAt = (y) => Math.max(0, Math.min(1, (y - top) / deep));
        // The top of the pile is not level: it rises in mounds and dips along the bed (a share of the bed's depth, by how far along the bed).
        const mound = (x) => (-.05 + .2 * vnoise(x * .0058 + 11, 3.7) + .07 * vnoise(x * .021, 9.1)) * deep;
        for (let y = y0; y < y1 + deep * .3;) {
          const d = dAt(y), sz = deep * (.115 + .35 * Math.pow(d, 1.25));
          for (let x = -sz * R(); x < W + sz;) { const big = .72 + .62 * vnoise(x * .011 + 5, y * .05), k = (.56 + R() * .95) * big, zone = vnoise(x * .0068 + 3, y * .016 + 9);
            pts.push({ id: pts.length, x: x + (R() - .5) * sz * .5, y: y + (R() - .5) * sz * .4, s: sz * k, d, sq: 1.75 - .6 * d, ash: .25 + R() * .75, crack: R(), sw: .5 + R() * 1.2, h: [R(), R(), R()], hot: Math.max(0, Math.min(1, R() * .62 + zone * .62 - .12)), front: y > top + deep * .1,
              nf: 4 + Math.floor(R() * 3), rot: R() * TAU, topK: .36 + R() * .3, tx: (R() - .5) * .7, ty: (R() - .5) * .5 });
            x += sz * big * (.66 + R() * .7); }
          y += sz * (.5 + .2 * d);
        }
        gs = deep * .2; gx = Math.ceil(W / gs) + 2; gy = Math.ceil((y1 - y0 + deep * .5) / gs) + 2;
        const grid = Array.from({ length: gx * gy }, () => []);
        pts.forEach((p) => { const i = Math.max(0, Math.min(gx - 1, Math.floor(p.x / gs) + 1)), j = Math.max(0, Math.min(gy - 1, Math.floor((p.y - y0) / gs) + 1)); grid[j * gx + i].push(p); });
        const bw = Math.ceil(W * sc), bh = Math.ceil((y1 - y0) * sc);
        const make = () => { const c = document.createElement('canvas'); c.width = bw; c.height = bh; return c; };
        const bc = make(), bd = bc.getContext('2d').createImageData(bw, bh), hc = [make(), make(), make()], hd = hc.map((c) => c.getContext('2d').createImageData(bw, bh));
        const fc = [make(), make()], fd = fc.map((c) => c.getContext('2d').createImageData(bw, bh));
        // The pixels are worked out a few rows at a time (about 8 ms of work per frame), so the page never stalls while the bed is drawn.
        let py = 0;
        const rows = () => {
        if (my !== job) return;
        const until = performance.now() + 8;
        for (; py < bh && performance.now() < until; py++) {
          const y = y0 + py / sc, j = Math.floor((y - y0) / gs) + 1, fadeOut = Math.max(0, Math.min(1, (y1 - y) / (deep * .14))), dd = dAt(y);
          for (let px = 0; px < bw; px++) {
            const x = px / sc, i = Math.floor(x / gs) + 1, o = (py * bw + px) * 4, mt = top + mound(x);
            // The floor of the bed: a glowing mass deep under the lumps, seen only through the hollows between them. Two versions of it, so it can smoulder.
            if (y > mt + deep * .03) {
              const fl = Math.min(1, Math.max(0, (y - mt - deep * .03) / (deep * .12))) * fadeOut;
              for (let v = 0; v < 2; v++) {
                const n = vnoise(x * .05 + v * 31, y * .09) * .55 + vnoise(x * .16 + v * 17, y * .26) * .3 + vnoise(x * .5, y * .7 + v * 9) * .15, I = Math.max(0, n * 1.7 - .52) * fl;
                const D = fd[v].data; D[o] = Math.min(255, 52 + 203 * Math.pow(I, .8)); D[o + 1] = Math.min(255, 12 + 150 * Math.pow(I, 1.9)); D[o + 2] = Math.min(255, 6 + 80 * Math.pow(I, 3.5)); D[o + 3] = 255 * (v ? Math.min(1, I) : Math.min(1, .8 + .2 * I) * fl);
              }
            }
            let d1 = 1e9, d2 = 1e9, c = null;
            for (let b2 = j - 2; b2 <= j + 2; b2++) { if (b2 < 0 || b2 >= gy) continue; for (let a2 = i - 2; a2 <= i + 2; a2++) { if (a2 < 0 || a2 >= gx) continue; const cell = grid[b2 * gx + a2];
              for (let k = 0; k < cell.length; k++) { const p = cell[k], dx = x - p.x, dy = (y - p.y) * p.sq, dist = dx * dx + dy * dy; if (dist < d1) { d2 = d1; d1 = dist; c = p; } else if (dist < d2) d2 = dist; } } }
            if (!c) continue;
            const f1 = Math.sqrt(d1), e = Math.sqrt(d2) - f1, s2 = c.s, rr = s2 * .68;
            // Each lump is a broken piece of charcoal, as in the restaurant's own film of its coals: blocky, a flat top with a few flat sides, not a pebble. Its outline
            // is that many-sided shape, a little ragged. Where two lumps meet the crevice between them stays open, tight or wide, and the glowing floor shows through.
            const ox = x - c.x, oy = (y - c.y) * c.sq, seg = TAU / c.nf, ang = ((Math.atan2(oy, ox) + c.rot) % TAU + TAU) % TAU, fi = Math.floor(ang / seg), am = ang - fi * seg;
            const pd = f1 * Math.cos(am - seg / 2), out = rr * (.94 + .24 * vnoise(x * .1 + c.x, y * .1 * c.sq + c.y)), topR = rr * c.topK, isTop = pd < topR;
            let alpha = fadeOut * Math.max(0, Math.min(1, (out - pd) / 1.3)) * Math.max(0, Math.min(1, (e - s2 * (.012 + .034 * c.sw)) / 1.3));
            if (c.y < top + mound(c.x)) alpha = 0;
            if (alpha <= 0) continue;
            const edgeK = Math.min(1, e / (s2 * .26)), hgt = isTop ? 1 : Math.max(0, Math.min(1, (out - pd) / Math.max(1, out - topR)));
            // The face this pixel lies on, turned to the light: the top leans a little; a side faces outward and half up.
            const fa = (fi + .5) * seg - c.rot, nx = isTop ? c.tx : Math.cos(fa), ny = isTop ? c.ty : Math.sin(fa), nz = isTop ? 1 : .55, nl = Math.hypot(nx, ny, nz);
            const sky = Math.max(0, (-ny * .7 + nz * .7 - nx * .18) / nl), fire = Math.max(0, (ny * .9 + nz * .12) / nl);
            const fv = hash(c.id * 7 + (isTop ? 31 : fi), 91), ao = (.3 + .7 * Math.pow(edgeK, .8)) * (.62 + .38 * hgt);
            // The skin: a fine grain, a net of cracks, and ash: white-grey dust that lies on the tops and gathers along every edge.
            const nn = vnoise(x * .2, y * .2 * c.sq) * .6 + vnoise(x * .6, y * .6 * c.sq) * .4, grain = vnoise(x * 1.7 + c.x, y * 1.7 + c.y);
            const scale = Math.abs(vnoise(x * .28 + c.x, y * .28 * c.sq + c.y) - .5), scaleLine = scale < .04 ? 1 - scale / .04 : 0;
            const ridge = Math.max(isTop ? 0 : 1 - f1 * Math.sin(Math.min(am, seg - am)) / 1.5, 1 - Math.abs(pd - topR) / 1.5, 0);
            const ash = Math.min(1, (isTop ? Math.max(0, nn - .3) * 2.4 : Math.max(0, nn - .5) * 1.5 * sky) * c.ash + ridge * (.2 + .45 * c.ash) * (.35 + .65 * sky));
            // Cold charcoal: near black, every face a shade of its own, grey-white where the ash lies.
            const v0 = Math.min(1, ((.035 + .2 * sky * (.55 + .6 * fv)) * (.8 + .4 * grain) + ash * .78) * (1 - scaleLine * .4));
            let r = (18 + 212 * v0) * ao, g = (15 + 206 * v0) * ao, bl = (13 + 200 * v0) * ao;
            // A lump that burns: its sides glow red to orange (the faces turned to the fire most), its top wears a crust of white ash that the glow shows through in
            // patches and cracks, and its edges are its hottest lines.
            let emit = 0;
            if (c.hot > .5) {
              const ht = Math.min(1, (c.hot - .5) / .4);
              emit = Math.max(0, Math.min(1, (isTop ? .3 + .34 * fv : .5 + .5 * fv) * (.62 + .5 * ht) * (.66 + .6 * nn) * (isTop ? 1 : .78 + .5 * Math.max(0, ny)) + ridge * .22));
              let er = 140 + 115 * Math.min(1, emit * 1.5), eg = 22 + 190 * Math.pow(emit, 2), eb = 6 + 84 * Math.pow(emit, 4.5);
              const veil = Math.min(.92, (isTop ? .3 + 1.7 * Math.max(0, nn - .36) : 1.3 * Math.max(0, nn - .52)) * (.4 + .6 * c.ash)) * (1 - scaleLine * .7);
              er = er * (1 - veil) + 222 * veil; eg = eg * (1 - veil) + 212 * veil; eb = eb * (1 - veil) + 204 * veil;
              const aoHot = .55 + .45 * ao;
              r = r * (1 - ht) + er * ht * aoHot; g = g * (1 - ht) + eg * ht * aoHot; bl = bl * (1 - ht) + eb * ht * aoHot;
              emit *= ht * (1 - veil * .8);
            }
            // The back of the bed is seen through the heat: darker, redder, softer.
            const haze = Math.pow(1 - c.d, 1.6) * .62;
            r = r * (1 - haze) + 96 * haze; g = g * (1 - haze) + 28 * haze; bl = bl * (1 - haze) + 14 * haze;
            bd.data[o] = r; bd.data[o + 1] = g; bd.data[o + 2] = bl; bd.data[o + 3] = 255 * alpha;
            // The heat on the lump, which breathes: the faces turned down to the fire, a soft light at its foot, a crack glowing where it is hottest, and its own burning.
            const foot = Math.exp(-Math.pow(e / (s2 * .12), 2)) * Math.max(0, Math.min(1, ny + .5)) * (isTop ? 0 : 1);
            const under = isTop ? 0 : fire * (1 - hgt * .5);
            const cr = c.crack > .5 && isTop ? Math.max(0, 1 - Math.abs(vnoise(x * .08 + c.x, y * .08 * c.sq + c.y) - .5) / .03) * (c.crack - .5) * 2 : 0;
            const glowBase = foot * .3 + under * .5 + cr * .6 + emit * .75;
            for (let v = 0; v < 3; v++) {
              const I = Math.min(1, glowBase * (.06 + 1.1 * c.h[v] * c.h[v]) * (1 - haze * .4)) * alpha;
              if (I < .01) continue;
              const D = hd[v].data;
              D[o] = Math.min(255, 196 + 59 * I); D[o + 1] = Math.min(255, 44 + 170 * Math.pow(I, 2)); D[o + 2] = Math.min(255, 12 + 110 * Math.pow(I, 4)); D[o + 3] = 255 * I;
            }
          }
        }
        if (py < bh) { requestAnimationFrame(rows); return; }
        bc.getContext('2d').putImageData(bd, 0, 0); hc.forEach((c, v) => c.getContext('2d').putImageData(hd[v], 0, 0)); fc.forEach((c, v) => c.getContext('2d').putImageData(fd[v], 0, 0));
        base = { c: bc, y: y0, h: y1 - y0 }; heats = hc.map((c, v) => ({ c, per: [5.3, 7.1, 6.2][v], ph: [0, 2.4, 4.1][v] })); floors = fc;
        lumps = pts.filter((p) => p.front); spark = spark || glowSprite(); tongues = tongues.length ? tongues : flameSprites();
        steel = mankal(R);
        // The fire: low and calm, spread over the whole bed (Basha, 19 December 2026: "make the fire spread, not like a candle, low calm nice animated fire").
        // Many small sources at every depth of the bed, close enough that their flames run together into one low sheet; smaller and dimmer toward the back.
        fires = [];
        for (let i = 0, m = Math.max(5, Math.round(W / (deep * .3))); i < m; i++) {
          const d = R(), y = top + deep * (.18 + d * .5), sz = .55 + d * .6;
          fires.push({ x: (i + R()) * W / m, y, d, w: deep * (.09 + R() * .06) * sz, h: deep * (.2 + R() * .14) * sz, per: 4 + R() * 5, ph: R() * TAU, per2: 9 + R() * 9, ph2: R() * TAU, acc: R() });
        }
        fires.sort((p, q) => p.y - q.y);
        flames = [];
        if (done) done();
        };
        rows();
      }
      // The front wall and its vents, drawn over the coals and the flames (the fire is inside the mankal). The vents breathe with the fire behind them.
      function front(t) {
        if (!steel) return;
        cx.drawImage(steel.front, 0, 0, W, H);
        cx.globalCompositeOperation = 'lighter';
        steel.vent.forEach((sheet, i) => { cx.globalAlpha = .5 + .42 * (.5 + .5 * Math.sin(t * TAU / [3.1, 4.6, 2.5][i] + i * 2.2)) * (.8 + .2 * Math.sin(t * 9.7 + i * 1.3)); cx.drawImage(sheet, 0, 0, W, H); });
        cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
      }
      // The far end that must stay clear: the drawing dissolves into the band's own ground over a soft stretch before it, and is gone under it.
      function edge() {
        if (!clear) return;
        const rtl = document.documentElement.dir === 'rtl', soft = Math.min(W * .24, Math.max(120, clear * .9)), side = rtl ? 'r' : 'l';
        if (!edgeG || edgeDir !== side) {
          edgeDir = side;
          edgeG = rtl ? cx.createLinearGradient(clear + soft, 0, clear, 0) : cx.createLinearGradient(W - clear - soft, 0, W - clear, 0);
          [[0, 0], [.14, .04], [.3, .16], [.5, .42], [.7, .72], [.86, .92], [1, 1]].forEach(([p, al]) => edgeG.addColorStop(p, `rgba(0,0,0,${al})`));
        }
        cx.globalCompositeOperation = 'destination-out'; cx.globalAlpha = 1; cx.fillStyle = edgeG;
        cx.fillRect(rtl ? 0 : W - clear - soft, 0, clear + soft, H);
        cx.globalCompositeOperation = 'source-over';
      }
      function paint(t, under) {
        cx.clearRect(0, 0, W, H);
        if (!base) return;
        const by = base.y, bh2 = base.h;
        // The floor smoulders: its second, brighter version comes and goes.
        if (steel) cx.drawImage(steel.back, 0, 0, W, H);
        cx.drawImage(floors[0], 0, by, W, bh2);
        cx.globalCompositeOperation = 'lighter';
        cx.globalAlpha = .35 + .4 * (.5 + .5 * Math.sin(t * TAU / 4.3)) * (.7 + .3 * Math.sin(t * TAU / 1.9 + 1)); cx.drawImage(floors[1], 0, by, W, bh2);
        cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
        cx.drawImage(base.c, 0, by, W, bh2);
        cx.globalCompositeOperation = 'lighter';
        // The three heats breathe out of step (never all bright, never all dark), and a quick flicker runs over them.
        const fl = .9 + .1 * Math.sin(t * 11.3) * Math.sin(t * 7.1 + 2);
        heats.forEach((h) => { cx.globalAlpha = (.26 + .74 * (.5 + .5 * Math.sin(t * TAU / h.per + h.ph))) * fl; cx.drawImage(h.c, 0, by, W, bh2); });
        // The heat over the bed: a low glow that wanders along it.
        for (let i = 0, m = Math.ceil(W / (deep * 1.4)); i <= m; i++) {
          const x = (i + .5) * W / (m + 1) + Math.sin(t * .3 + i * 2.1) * deep * .3, a = .12 + .1 * Math.sin(t * .7 + i * 1.7);
          cx.globalAlpha = Math.max(0, a); cx.drawImage(spark, x - deep * 1.1, top - deep * .45, deep * 2.2, deep * .9);
        }
        // Flare-ups: now and then a patch of the bed blazes for a moment and throws sparks.
        for (let i = flares.length - 1; i >= 0; i--) {
          const f = flares[i], u = (t - f.t) / f.len;
          if (u >= 1) { flares.splice(i, 1); continue; }
          cx.globalAlpha = Math.sin(u * Math.PI) * f.a; cx.drawImage(spark, f.x - f.r, f.y - f.r * .6, f.r * 2, f.r * 1.2);
        }
        cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
        if (steel) cx.drawImage(steel.grate, 0, 0, W, H);
        if (!under) { front(t); edge(); }
      }
      const born = () => ({ x: rnd(0, W), y: top + deep * rnd(.1, .45), vx: rnd(-4, 4), vy: -rnd(12, 32), life: 0, max: rnd(1.6, 3.6), s: rnd(.6, 1.6), ph: rnd(0, TAU), sw: rnd(.5, 1.5) });
      const frame = (now) => {
        if (!run) return;
        if (!seen || document.hidden) { run = false; hearth.classList.add('rest'); return; }
        requestAnimationFrame(frame);
        skip = !skip; if (skip) return;
        const dt = Math.min(.08, (now - (last || now)) / 1000); last = now; t0 += dt;
        if (Math.random() < dt / 3.2) { const fx = rnd(0, W), fy = top + deep * rnd(.35, .8); flares.push({ t: t0, len: rnd(1.2, 2.2), x: fx, y: fy, r: deep * rnd(.4, .7), a: rnd(.35, .6) }); for (let k = 0, m = 4 + Math.floor(rnd(0, 6)); k < m; k++) { const sp = born(); sp.x = fx + rnd(-deep * .2, deep * .2); sp.y = fy - deep * .1; sp.vy *= 1.5; sparks.push(sp); } }
        paint(t0, true);
        if (Math.random() < dt / 2.6) windTo = rnd(-14, 14);
        wind += (windTo - wind) * dt / 1.8;
        // The small fires: tongues of light born in the coals that rise, lean with the air, narrow and cool from white-gold to red before they vanish.
        // Each fire breathes (two slow waves), so one dies down while another catches. Drawn as added light, so where they overlap they burn brighter.
        // The fire: low, calm, spread over the whole bed. Each flame is a ribbon of light born in the coals that rises, sways, curls at its tip and fades;
        // it is wide and gold at its root and thin and red at its tip, and see-through, so where flames cross they burn brighter. They come from every depth of the
        // bed and the grate's rods are drawn over them, as the flames come up through the grill.
        fires.forEach((f) => {
          f.acc += dt * (.7 + .45 * Math.sin(t0 * TAU / f.per + f.ph));
          while (f.acc >= 1) { f.acc -= 1; tongues2.push({ x: f.x + rnd(-f.w, f.w), y: f.y + rnd(0, deep * .04), w: f.w * rnd(.6, 1), h: f.h * rnd(1.2, 2), life: 0, max: rnd(1.6, 2.8), ph: rnd(0, TAU), lean: rnd(-.35, .35), d: f.d }); }
        });
        // The flames are drawn on a canvas a third the size and then laid over the bed at full size: the scaling softens their edges the way real flame is soft.
        if (!fcv) { fcv = document.createElement('canvas'); fcx = fcv.getContext('2d'); }
        const FS = 3, fw = Math.ceil(W / FS), fh = Math.ceil(H / FS);
        if (fcv.width !== fw || fcv.height !== fh) { fcv.width = fw; fcv.height = fh; }
        fcx.setTransform(1 / FS, 0, 0, 1 / FS, 0, 0); fcx.clearRect(0, 0, W, H); fcx.globalCompositeOperation = 'lighter';
        for (let i = tongues2.length - 1; i >= 0; i--) {
          const q = tongues2[i]; q.life += dt; const u = q.life / q.max; if (u >= 1) { tongues2.splice(i, 1); continue; }
          const grow = Math.sin(Math.min(1, u * 1.6) * Math.PI / 2), fade = u < .7 ? 1 : 1 - (u - .7) / .3, H2 = q.h * grow, N = 12, L = [], Rr = [];
          for (let k2 = 0; k2 <= N; k2++) {
            const sN = k2 / N, cxp = q.x + (Math.sin(sN * 2.6 + t0 * 1.4 + q.ph) * q.w * .55 * sN * sN + q.lean * H2 * sN + wind * sN * .4), cyp = q.y - H2 * sN;
            // A teardrop: round at the root, fullest a quarter of the way up, drawn to a point at the tip.
            const wd = q.w * Math.pow(Math.sin(Math.PI * Math.min(1, sN * .9 + .1)), .7) * Math.pow(1 - sN, .45);
            L.push([cxp - wd, cyp]); Rr.push([cxp + wd, cyp]);
          }
          fcx.beginPath(); fcx.moveTo(L[0][0], L[0][1]); for (let k2 = 1; k2 <= N; k2++) fcx.lineTo(L[k2][0], L[k2][1]); for (let k2 = N; k2 >= 0; k2--) fcx.lineTo(Rr[k2][0], Rr[k2][1]); fcx.closePath();
          const gr = fcx.createLinearGradient(0, q.y, 0, q.y - H2), al = .72 * fade * (.65 + .35 * q.d);
          gr.addColorStop(0, `rgba(255,206,96,${al})`); gr.addColorStop(.3, `rgba(255,150,40,${al})`); gr.addColorStop(.65, `rgba(238,84,22,${al * .7})`); gr.addColorStop(1, 'rgba(190,40,12,0)');
          fcx.fillStyle = gr; fcx.fill();
          fcx.globalAlpha = .25 * fade * grow; fcx.drawImage(spark, q.x - q.w * 2.4, q.y - H2 * .6 - q.w, q.w * 4.8, H2 * .6 + q.w * 2); fcx.globalAlpha = 1;   // its glow
        }
        cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1; cx.drawImage(fcv, 0, 0, W, H);
        if (steel) { cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.drawImage(steel.grate, 0, 0, W, H); cx.globalCompositeOperation = 'lighter'; }
        // The heat off the fires: warm air rising and spreading above each one, faint, the way the air shivers over a grill.
        fires.forEach((f) => { if (Math.random() < dt * .35 * f.k) heatAir.push({ x: f.x + rnd(-f.w, f.w), y: f.y - f.h * .5, r: f.w * rnd(1.4, 2.2), life: 0, max: rnd(1.6, 2.6), ph: rnd(0, TAU) }); });
        for (let i = heatAir.length - 1; i >= 0; i--) {
          const h = heatAir[i]; h.life += dt; const u = h.life / h.max; if (u >= 1) { heatAir.splice(i, 1); continue; }
          const r = h.r * (1 + u * .7), hy = h.y - u * deep * .3, over = Math.max(0, Math.min(1, (hy - (top - deep * .35)) / (deep * .35)));
          cx.globalAlpha = Math.sin(u * Math.PI) * .16 * over;   // it fades before it reaches the yellow, so it never stains it
          cx.drawImage(spark, h.x + Math.sin(now * .002 + h.ph) * r * .2 - r, hy - r * .45, r * 2, r * .9);
        }
        cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
        front(t0);
        let n = W / 190 * dt; while (n > 0) { if (n >= 1 || Math.random() < n) sparks.push(born()); n -= 1; }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const e = sparks[i]; e.life += dt;
          if (e.life > e.max || e.y < -4) { sparks.splice(i, 1); continue; }
          const u = e.life / e.max;
          e.x += (e.vx + wind + Math.sin(now * .0012 * e.sw + e.ph) * 9) * dt; e.y += e.vy * (1 - u * .35) * dt;
          // How far above the coals it is: 0 in the coals, 1 at the top of the canvas. Over the coals it is white-gold, in the heat orange, over the yellow a small red dot.
          const h = Math.max(0, Math.min(1, (top - e.y) / top));
          const r = Math.round(255 - h * 70), g = Math.round(214 - Math.min(1, h * 1.7) * 166), b = Math.round(120 - Math.min(1, h * 2.2) * 96);
          const a = (u < .12 ? u / .12 : 1 - (u - .12) / .88) * (.78 + .22 * Math.sin(now * .011 + e.ph)) * (1 - h) * (1 - h), sz = e.s * (1 - u * .4);
          cx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
          cx.beginPath(); cx.arc(e.x, e.y, sz, 0, TAU); cx.fill();
        }
        edge();
      };
      const go = () => { if (reduce || !base || run || !seen || document.hidden) return; run = true; last = 0; hearth.classList.remove('rest'); requestAnimationFrame(frame); };
      const tb = performance.now();
      build(() => { paint(t0); hearth.classList.add('drawn'); hearth.dataset.coals = String(lumps.length); hearth.dataset.ms = String(Math.round(performance.now() - tb)); go(); });
      if (hasIO) new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen) go(); }), { rootMargin: '80px 0px' }).observe(hearth);
      else go();
      document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
      // The page changes language without loading again: the clear end is then on the other side, so a still picture is drawn once more.
      new MutationObserver(() => { if (clear && base && !run) paint(t0); }).observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
      let hT = 0, hw = innerWidth; addEventListener('resize', () => { clearTimeout(hT); hT = setTimeout(() => { if (innerWidth === hw && cv.clientHeight === H) return; hw = innerWidth; build(() => paint(t0)); }, 200); });
    }
  }
})();
