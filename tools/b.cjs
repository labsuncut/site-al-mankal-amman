// The second layout of the site (/b/): the same words, letters, photographs and films as the pages of tools/write.cjs, put together as the front of the shop: the red panel with the names at the
// side, the yellow of the sign, one chapter in each window, everything one press away. tools/write.cjs calls this file and hands it what it writes its own pages with. What belongs to this
// layout alone: this file, assets/css/b.css and assets/js/b.js. Taking these three and the folder b/ away leaves nothing behind.
module.exports = function (h) {
  const { l, ar, kind, T, t, whole, say, word, line, img, a, ICON, icon, pic, both, fill, clock, price, hold, leaf, lead, names, lang, logo, number, home, menu, esc, BUSINESS, HOURS, REVIEWS, MENU, MEMORIES, FOUR, TOUR, V } = h;
  const all = Object.fromEntries(MENU.flatMap((s) => s.items.map((i) => [i.id, i]))), tel = `tel:${BUSINESS.phone}`, still = (p) => p.replace('<img ', '<img draggable="false" ');
  const I = {
    menu: icon('<path d="M6 3.5h12v17H6zM9 8h6M9 11.5h6M9 15h3.5"/>'),
    pin: icon('<path d="M12 21s6.6-6.1 6.6-11.2A6.6 6.6 0 0 0 5.4 9.8C5.4 14.9 12 21 12 21z"/><path d="M12 12.1a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z"/>'),
    insta: icon('<path d="M4.5 4.5h15v15h-15z"/><path d="M12 15.4a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8zM16.4 7.6h.01"/>')
  };
  // a film without sound that runs by itself while it is looked at (assets/js/b.js), over its own first picture
  const film = (name, w, hh, alt = '') => `<div class="ph"><img src="${img}s/${name}.webp" alt="${alt}" width="${w}" height="${hh}" loading="lazy" draggable="false"><video muted playsinline preload="none" data-loop="${name}" width="${w}" height="${hh}" aria-hidden="true"></video></div>`;
  const marks = '<span aria-hidden="true"><i></i><i></i></span>', tab = (on, inner) => `<button type="button" aria-pressed="${on}">${inner}</button>`;

  // ---- the panel: the red front of the Sweifieh branch, with the logo and the six names. On a phone it slides in from the side, and after the opening a bar stands at the foot
  const insta = `<a class="ig" href="${esc(BUSINESS.instagram)}" target="_blank" rel="noopener" aria-label="${t('soc_instagram')}">${I.insta}</a>`, mark = (sizes) => `<a class="mark" href="${home}#cover" aria-label="${t('ig_name')}">${logo(sizes)}</a>`;
  // (on the menu page of a wide window the panel lists the nine sections instead: assets/css/b.css sets the page's own bar of names into it, under the sign that opens the six)
  const top = `<header class="s-head">
<div class="rail" id="rail">
  ${mark('(max-width: 899.9px) 92px, (min-width: 1500px) 180px, 140px')}
  ${kind === 'menu' ? `<p class="ways"><a href="#foot" data-leaf="sheet" aria-label="${t('nav_open')}">${ICON.list}<b>${t('bar_more')}</b></a></p>` : `<nav aria-label="${t('chapters')}"><i class="now" aria-hidden="true"></i>${names(0, 6, word)}</nav>`}
  <p class="ends"><a class="btn y" href="${tel}" aria-label="${t('call_a')}">${ICON.call}<bdi>${BUSINESS.phoneDisplay}</bdi></a>${lang()}${insta}</p>
</div>
<div class="s-top">${mark('92px')}${kind === 'home' ? `<a class="dial" href="${tel}" aria-label="${t('call_a')}">${ICON.call}</a>` : ''}${lang(' in')}<a class="all" href="#foot" data-leaf="sheet" aria-label="${t('nav_open')}">${ICON.list}</a></div>
</header>`;
  const bar = `<nav class="s-bar${kind === 'home' ? ' off' : ''}" id="bar" aria-label="${t('bar_aria')}">
  <a href="#foot" data-leaf="sheet" aria-label="${t('nav_open')}">${ICON.list}<b>${t('bar_more')}</b></a>
  <a href="${menu}"${kind === 'menu' ? ' aria-current="page"' : ''}>${I.menu}<b>${t('bar_menu')}</b></a>
  <a href="${home}#branches">${I.pin}<b>${t('bar_locations')}</b></a>
  <a class="call" href="${tel}" aria-label="${t('call_a')}">${ICON.call}<b>${t('call')}</b></a>
</nav>`;
  const sheet = `<dialog class="sheet side" id="sheet" data-from="side" aria-label="${t('chapters')}">
  <p class="mark">${logo('110px', ' loading="lazy"', t('ig_name'))}</p>
  <nav class="t">${names(0, 6, word)}</nav>
  <p class="ends">${number}</p>
  <p class="ends">${lang(' in')}${insta}</p>
  <button class="x" type="button" data-close aria-label="${t('close')}">${ICON.close}</button>
</dialog>`;
  const foot = `<footer class="s-foot" id="foot">
  <p class="mark">${logo('110px', ' loading="lazy"', t('ig_name'))}</p>
  <p class="since">${t('since')}</p>
  <p class="t last">${T.ft_line.split(/(?<=[.،]) /).map((s) => `<span>${say(s)}</span>`).join(' ')}</p>
  <p class="tel">${number}</p>
  <nav aria-label="${t('nav_foot')}">${names(0, 6)}</nav>
  <p class="social">${['instagram', 'facebook', 'youtube'].map((k) => `<a href="${esc(BUSINESS[k])}" target="_blank" rel="noopener">${t('soc_' + k)}</a>`).join('')}${lang(' in')}</p>
  <p class="fine"><span>${t('ft_since')}</span><span>${t('ft_c')}</span><span lang="en" dir="ltr">${t('ft_made')}</span><span>${t('ft_preview')}</span></p>
</footer>`;
  const note = `<p class="note"><span>${t('mn_note')}</span> <span>${ICON.chilli}${t('mn_legend')}</span></p>`;
  const css = `
  <link rel="stylesheet" href="${a}css/b.css?v=${V.b}">`, js = `
  <script src="${a}js/b.js?v=${V.bjs}" defer></script>`;
  const grill = `<div class="mankal" id="mankal" aria-hidden="true"><picture><source media="(max-width: 699px) and (max-aspect-ratio: 11/10)" srcset="${img}coal/sm-mankal.webp" width="1400" height="520"><img src="${img}coal/mankal-1484.webp" srcset="${img}coal/mankal-1484.webp 1484w, ${img}coal/mankal.webp 2968w" sizes="(min-width: 900px) 86vw, 150vw" alt="" width="2968" height="520"></picture><canvas width="1" height="1"></canvas></div>`;

  // ---- an address that does not exist
  const lost = () => `<section class="s-open gone" id="cover" aria-labelledby="h-lost">
  <div class="s-say"><h1 class="t" id="h-lost">${word('nf_title')}</h1><p class="lead">${t('nf_text')}</p><p class="two"><a class="btn" href="${home || './'}">${t('nf_home')}</a></p></div>
  ${grill}
</section>`;

  function main({ leaves, show, form, near, srcs, UP }) {
    // ---- 1. the opening: red words on the yellow of the sign, the film over or beside them, which begins at the front of the shop, and along the foot the mankal itself
    const TALL = ['front-low', [480, 720], '(max-width: 720px) 110vw, 100vw', 720, 500], WIDE = ['front-tall', [480, 720], '64vw', 720, 780];
    const image = `
  <link rel="preload" as="image" type="image/avif" media="${UP}" imagesrcset="${srcs('r', TALL[0], TALL[1], 'avif')}" imagesizes="${TALL[2]}" fetchpriority="high">
  <link rel="preload" as="image" type="image/avif" media="(min-aspect-ratio: 1001/1000)" imagesrcset="${srcs('r', WIDE[0], WIDE[1], 'avif')}" imagesizes="${WIDE[2]}" fetchpriority="high">`;
    const [first, second] = T.hero_lines.split('|'), [the, original] = ar ? ['', first] : first.split(' ');
    const open = `<section class="s-open" id="cover" aria-labelledby="h-cover">
  <div class="s-say">
    <h1 class="t" id="h-cover">${the ? `<span class="l1">${say(the)}</span> ` : ''}<span class="l2">${say(original)}</span> <span class="l3">${say(second)}</span></h1>
    ${lead}</p>
    <p class="two"><a class="btn" href="${menu}">${t('explore_menu')}</a><a class="btn o" href="#branches">${t('find_branch')}</a></p>
    ${hold('move_pause', 'move_play', ' b-film')}
  </div>
  <div class="film" aria-hidden="true">${both(TALL, WIDE, '', ' fetchpriority="high"', UP)}<video muted playsinline loop preload="none" width="720" height="780" data-tall="front-low-720" data-wide="front-tall-720"></video></div>
  <i class="disc" aria-hidden="true"></i>
  ${grill}
</section>`;

    // ---- 2. the story: the year, as large as the wall, the two other figures, the song with the photographs of the house behind it, which go by across the edge to the dark, and the last words
    const shots = MEMORIES.filter((m) => !['gardens', 'serve'].includes(m.img)).map((m) => `<li>${still(pic('h', m.img, [m.w, m.w2], `(min-width: 900px) ${Math.round(40 * m.ar)}vh, ${Math.round(58 * m.ar)}vw`, m.w2, Math.round(m.w2 / m.ar), t('pic_' + m.img)))}</li>`);
    shots.unshift(`<li><a class="tape" href="https://www.youtube.com/watch?v=88X_bWXsLzg" target="_blank" rel="noopener" data-film="wal-shu-zaman" data-name="${t('song')}" data-link="${t('soc_youtube')}" data-poster="${img}h/film-1120.webp" data-say="${t('reel_text')}" aria-label="${t('reel_go')}: ${t('song')}. ${t('reel_text')}" draggable="false">${still(pic('h', 'tape', [480, 720, 947], '(min-width: 900px) 70vh, 102vw', 947, 540))}<i class="play">${ICON.play}</i><span><b>${t('song')}</b> ${t('reel_text')}</span></a></li>`);
    const story = `<section class="s-story" id="story" aria-labelledby="h-story">
  <div class="hd">
    <div class="y85"><p class="t year">${word('fact_1')}</p><p>${t('fact_1_k')}</p></div>
    <div><h2 class="t" id="h-story">${word('story_title')}</h2><p class="line">${line('story_line')}</p><p class="first">${t('y1985_p')}</p>${leaf('tale', t('more_story'))}</div>
  </div>
  <div class="sums">
    <div class="figs"><p><b class="t">${say(T.fact_2.replace('+', ''))}<i class="plus"><span class="hid">+</span></i></b> <span>${t('fact_2_k')}</span></p>
    <p><b class="t">${word('fact_3')}</b> <span>${t('fact_3_k')}</span></p></div>
    <p class="fam">${t('story_3')}</p>
  </div>
  <div class="strip" data-strip="26 20 5" data-rest="3" tabindex="0" role="group" aria-label="${t('mem_aria')}"><ul>${shots.join('')}</ul>${hold('mem_pause', 'mem_play', ' s-hold')}</div>
  <p class="t endline" id="ends">${T.story_end.split('|').map((s) => `<span>${say(s)}</span>`).join(' ')}</p>
</section>`;

    // ---- 3. the signature: three films of the house. One is open, the two others are narrow beside it (on a phone: names under it)
    const sig = `<section class="s-fire" id="charcoal" aria-labelledby="h-sig">
  <div class="hd"><h2 class="t" id="h-sig">${word('sig_title')}</h2></div>
  <div class="trio"><ul>${['char-coals', 'char-chicken', 'char-dip'].map((f, i) => `<li${i ? '' : ' class="on"'}>${film(f, 1080, 1164)}<div class="tx"><i aria-hidden="true"></i><h3>${t('sig_' + (i + 1))}</h3><p>${t(`sig_${i + 1}_p`)}</p></div></li>`).join('')}</ul>${hold('film_pause', 'film_play', ' s-hold')}</div>
</section>`;

    // ---- 4. the nine branches on one board: every name with its directions and its call, nothing to open first
    const row = (b) => {
      const name = t('br_' + b.key), at = T[`br_${b.key}_addr`], hr = HOURS[b.key] && HOURS[b.key][0], times = hr && fill('open_daily', { a: clock(hr[0]), b: clock(hr[1]) }).split(' · ')[1];
      const town = BUSINESS.branches.filter((x) => T[`br_${x.key}_addr`] === at).length > 1;      // a town that would stand under one name after the other is said to the ear only
      return `<li class="s-br" id="br-${b.key}" data-at="${b.at.join()}">
      <div class="who"><h3><a href="${esc(b.map)}" target="_blank" rel="noopener" title="${fill('bp_open', { b: T['br_' + b.key] })}">${name}</a></h3>${b.first ? ` <small>${t('br_first')}</small>` : ''}
      <p><span${town ? ' class="hid"' : ''}>${t('br_' + b.key + '_addr')}</span>${hr ? `<span class="hr" data-hours="${hr.join()}" data-open="${t('open_daily').split(' · ')[0]}" data-shut="${t('closed_daily').split(' · ')[0]}">${times}</span>` : ''}<span class="far" hidden></span></p></div>
      <p class="do"><a href="${esc(b.dir)}" target="_blank" rel="noopener" aria-label="${t('br_dir')}: ${name}">${I.pin}<b>${t('br_dir')}</b></a><a href="${tel}" aria-label="${t('br_call')}. ${fill('call_b', { name: T['br_' + b.key] })}">${ICON.call}<b>${t('br_call')}</b></a></p>
    </li>`;
    };
    const tour = (k) => `<a class="shot" href="https://www.instagram.com/reel/${TOUR[k][1]}/" target="_blank" rel="noopener" data-film="${TOUR[k][0]}" data-name="${t(`tour_${k}_a`)}" aria-label="${t('tour_play')}: ${t(`tour_${k}_a`)}">${pic('h', k, [320, 480, 720], '(min-width: 900px) 36vw, 50vw', 720, 518, t('pic_' + k))}<i class="play">${ICON.play}</i><span>${t('br_' + k)}</span></a>`;
    const here = BUSINESS.branches.filter((b) => !b.land), away = BUSINESS.branches.filter((b) => b.land);
    const places = `<section class="s-places" id="branches" aria-labelledby="h-loc">
  <h2 class="t" id="h-loc">${word('loc_title')}</h2>
  <p class="line">${line('loc_line')}</p>
  <div class="board">
    ${near}
    <ol class="s-list" aria-labelledby="h-loc">
    ${here.map(row).join('\n    ')}
    </ol>${away.length ? `
    <h3 class="else">${t('loc_else')}</h3>
    <ol class="s-list">
    ${away.map(row).join('\n    ')}
    </ol>` : ''}
    <p class="rest"><a class="more" href="${tel}">${t('hours_call')}</a></p>
  </div>
  <div class="about"><p class="also">${t('loc_text')}</p><div class="tours">${tour('gardens')}${tour('sweifieh')}</div></div>
</section>`;

    // ---- 5. the menu: the printed card with its four tabs, seven lines on each, and beside it the four dishes the house is known for
    const sec = (...k) => k.flatMap((x) => MENU.find((s) => s.key === x).items).slice(0, 7), TABS = [sec('meals'), sec('chicken'), sec('hot-appetizers', 'cold-appetizers'), sec('drinks')];
    const card = `<div class="card" data-deck="slide" role="group" aria-label="${t('mn_title')}">
    <p class="pick">${marks}${[1, 2, 3, 4].map((n) => tab(n === 1, t('mn_tab_' + n))).join('')}</p>
    <ul>${TABS.map((items, i) => `<li${i ? '' : ' class="on"'}><h3 class="hid">${t('mn_tab_' + (i + 1))}</h3><ol>${items.map((d) => `<li><a class="ro" href="${menu}#d-${d.id}" draggable="false"><b>${esc(d[l])}</b><i aria-hidden="true"></i><strong><bdi>${d.price.toFixed(2)}</bdi></strong></a></li>`).join('')}</ol></li>`).join('')}</ul>
    <p class="end"><span>${t('mn_note')}</span><a class="btn" href="${menu}">${t('whole_menu')}</a></p>
  </div>`;
    const four = FOUR.map(([id, cut, n]) => ({ id, cut, n, price: all[id].price }));
    const dish = `<div class="dish" data-deck="auto slide" role="group" aria-label="${t('plates_title')}">
    <ul>${four.map((d, i) => `<li${i ? '' : ' class="on"'}><a href="${menu}#d-${d.id}" draggable="false"><span class="ph"><img src="${img}s/cut-${d.cut}.webp" alt="" width="920" height="700" loading="lazy" draggable="false"></span><span class="ro"><b>${t('four_' + d.n)}</b><strong>${price(d.price)}</strong></span><span class="ds">${t(`four_${d.n}_p`).replace(/(\d+) /, '$1\u00A0')}</span></a></li>`).join('')}</ul>
    <p class="pick">${marks}${four.map((d, i) => tab(!i, `<img src="${img}s/cut-${d.cut}-sm.webp" alt="${t('four_' + d.n)}" width="460" height="350" loading="lazy" draggable="false">`)).join('')}</p>
  </div>`;
    const food = `<section class="s-menu" id="menu" aria-labelledby="h-menu">
  <div class="hd"><h2 class="t" id="h-menu">${word('mn_title')}</h2><p class="line">${line('mn_line')}</p></div>
  ${dish}
  ${card}
</section>`;

    // ---- what guests say, as plain words that go by on the yellow
    const says = `<section class="s-says" id="guests" aria-labelledby="h-says">
  <div class="hd"><h2 class="t" id="h-says">${word('says_title')}</h2></div>
  <div class="strip" data-strip="30 13" data-rest="8" data-read tabindex="0" role="group" aria-label="${t('says_aria')}" dir="ltr"><ul>${REVIEWS.map((v) => `<li><figure><blockquote lang="${v.lang}"><p>“${esc(v.text)}${v.more ? '&nbsp;…' : ''}”</p></blockquote><figcaption><bdi>${esc(v.name)}</bdi> · <bdi>${esc(v.source)}</bdi> · <bdi>${t('br_' + v.branch)}</bdi></figcaption></figure></li>`).join('')}</ul>${hold('says_pause', 'says_play', ' s-hold')}</div>
</section>`;

    // ---- 6. contact: the one number, as large as the wall is wide
    const contact = `<section class="s-call" id="contact" aria-labelledby="h-ct">
  <div class="ph">${both(['dial-tall', [720, 1080], '100vw', 1080, 1742], ['dial-wide', [1280, 1920, 2560], '60vw', 1920, 1281], t('pic_dial'))}</div>
  <div class="tx"><h2 class="t" id="h-ct">${word('ct_title')}</h2><p class="line">${line('ct_line')}</p></div>
  <a class="no" href="${tel}" aria-label="${t('call_a')}"><bdi>${BUSINESS.phoneDisplay}</bdi></a>
  <p class="do"><span>${t('ct_for')}</span><a class="btn y" href="${tel}">${t('call')}</a><button class="more" type="button" data-copy="${BUSINESS.phoneDisplay}" data-done="${t('ct_copied')}" hidden>${t('ct_copy')}</button></p>
</section>`;

    // ---- 7. the franchise: the reasons, two hands with a full plate, and the inquiry on a card beside them
    const door = `<section class="s-door" id="franchise" aria-labelledby="h-fr">
  <div class="tx">
    <h2 class="t" id="h-fr">${word('fr_title')}</h2>
    <p class="line">${line('fr_line')}</p>
    <p class="also">${whole('fr_3')}</p>
    <h3>${t('why_title')}</h3>
    <ul>${[1, 2, 3, 4, 5, 6].filter((n) => T['why_' + n]).map((n) => `<li>${t('why_' + n)}</li>`).join('')}</ul>
    <p class="do"><button class="btn" type="button" data-form hidden>${t('fr_cta')}</button>${leaf('vision', t('fr_more'))}</p>
    <noscript><p>${t('fq_alt')}</p></noscript>
  </div>
  <div class="ph">${pic('h', 'serve', [640, 960, 1280, 1920], '41vw', 1920, 1281, t('pic_serve'))}</div>
  <div class="ask" id="ask" role="group" aria-label="${t('fq_form_t')}">
  ${form}
  <i class="mark" aria-hidden="true">${logo('110px', ' loading="lazy"')}</i>
  </div>
</section>`;
    return { image, parts: [open, story, sig, places, food, says, contact, door].join('\n'), rest: leaves + '\n' + show };
  }

  return { top, bar, sheet, foot, note, css, js, main, lost };
};
