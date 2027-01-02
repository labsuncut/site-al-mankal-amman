// AL MANKAL: the pages behind the home page: story, locations, menu, contact, franchise, and the page for an address that does not exist.
// tools/build.cjs loads this file and writes every page in both languages. The words come from content/copy.cjs, the dishes from assets/js/menu-data.js, the branches from content/branches.cjs.
'use strict';
const { e, words, spoken, plain, held, named, fill, money, pic, icon, tel, number, dots, hours, mapsAt, mapOfNames, reel, facts, frame, MENU, BRANCHES, PHOTOS, FOUR, SOCIAL, INQUIRY } = require('./build.cjs');

const name = (h) => `<h1 class="name" id="t-page">${e(h)}</h1>`;
const join = (list, w) => list.filter(Boolean).join(w.lang === 'ar' ? '، ' : ', ');

// ---------- our story: the four paragraphs, whole, once ----------
function story(w) {
  const O = w.own;
  return frame(w, 'story', `    <section class="st wide" aria-labelledby="t-page">
      <div class="st-say">
        ${name(O.story_title)}
        <p class="big">${spoken(O.story_line, w)}</p>
        <p class="read">${named(O.story[0], w)}</p>
      </div>
      <figure class="st-sign">${pic(w, 'gardens', { sizes: '(min-width: 56.25em) 38vw, 78vw', alt: w.gardens_alt })}<figcaption>${e(w.gardens_cap)}</figcaption></figure>
      <figure class="st-games">${pic(w, 'games', { sizes: '(min-width: 56.25em) 52vw, 100vw', alt: w.games_alt, now: true })}</figure>
    </section>

    <section class="st-food" aria-label="${e(O.four[0])}">
      <figure>${pic(w, 'plate', { sizes: '100vw', alt: w.plate_alt })}</figure>
      <div class="wide">
        <p class="read aside">${e(O.story[1])}</p>
        <ul class="st-four">${FOUR.map((f, n) => `<li><a href="menu#d-${f.id}">${e(O.four[n])}</a></li>`).join('')}</ul>
      </div>
    </section>

    <section class="st-home wide" aria-label="${e(O.story_line)}">
      <figure class="st-tear">${pic(w, 'tear', { sizes: '(min-width: 56.25em) 52vw, 100vw', alt: w.tear_alt })}</figure>
      <p class="read more">${e(O.story[2])}</p>
      <figure class="st-wall">${pic(w, 'memories', { sizes: '(min-width: 56.25em) 30vw, 64vw', alt: w.memories_alt })}<figcaption>${e(w.memories_cap)}</figcaption></figure>
    </section>
${w.guest ? `
    <section class="guest wide" aria-label="${e(w.guest.by)}">
      <blockquote><p>${e(w.guest.text)}</p></blockquote>
      <p class="note">${e(w.guest.by)}</p>
    </section>
` : ''}
    ${reel(w, 'film')}

    <section class="st-end wide" aria-labelledby="t-end">
      <h2 class="hinge" id="t-end">${O.story_end.map((x) => `<span>${e(x)}</span>`).join(' ')}</h2>
      <div class="st-facts">${facts(w)}</div>
      <div class="aside"><p class="read">${e(O.story[3])}</p><p class="acts"><a class="btn" href="menu">${e(O.cta_menu)}</a><a class="go" href="locations">${e(O.cta_branch)}</a></p></div>
    </section>`);
}

// ---------- our locations: choose by name, or by distance if the visitor wants it ----------
function branch(b, w) {
  const h = hours(b, w), at = b[w.lang], where = join([b.street && b.street[w.lang], b.city ? b.city[w.lang] : w.map_south], w);
  return `
        <li class="br" id="${b.id}" data-at="${b.at.join(',')}">
          <div class="br-name"><h3 id="n-${b.id}">${e(at)}</h3>${b.original ? `<p class="br-first">${e(w.original)}</p>` : ''}<p class="br-far" hidden></p></div>
          <div class="br-info"><p>${words(where)}</p><p>${h || e(w.hours_call)}</p></div>
          <div class="br-do"><a href="${e(mapsAt(b))}" target="_blank" rel="noopener" aria-label="${e(fill(w.maps_a, { name: at }))}">${icon('pin')}<span>${e(w.maps)}</span></a><a href="${tel}" aria-label="${plain(fill(w.call_b_a, { name: at }), w)}">${icon('call')}<span>${number}<small>${e(w.central_b)}</small></span></a>${b.cid ? `<button type="button" class="js-only" aria-expanded="false" data-show="https://www.google.com/maps?cid=${b.cid}&amp;hl=${w.lang}&amp;output=embed" data-title="${e(fill(w.map_t, { name: at }))}" data-hide="${e(w.hide_map)}">${e(w.show_map)}</button>` : ''}</div>
          ${b.photo ? `<figure class="br-pic">${pic(w, b.photo, { sizes: '(min-width: 56.25em) 260px, 100vw', alt: w[b.photo + '_alt'] })}</figure>` : ''}
        </li>`;
}
function locations(w) {
  const O = w.own;
  return frame(w, 'locations', `    <section class="loc ink wide" aria-labelledby="t-page">
      <div class="loc-say">
        ${name(O.loc_title)}
        <p class="big">${spoken(O.loc_line, w)}</p>
        <p class="read">${e(O.loc_text)}</p>
      </div>
      <div class="loc-map" id="choose">
        <p class="choose">${e(w.choose)}</p>
        ${mapOfNames(w, '')}
      </div>
      <div class="loc-near" data-near-box hidden>
        <button type="button" class="btn cream" data-near data-busy="${e(w.near_busy)}" data-back="${e(w.near_reset)}">${e(w.near)}</button>
        <p class="note" role="status" data-near-say data-no="${e(w.near_no)}">${e(w.near_note)}</p>
      </div>
    </section>

    <section class="all" aria-labelledby="t-all">
      <h2 class="title" id="t-all" tabindex="-1">${e(w.all_nine)}</h2>
      <p class="line">${words(w.central)}</p>
      <p class="near-done" role="status" data-near-done data-text="${e(w.near_done)}" data-rough="${e(w.near_rough)}"></p>
      <ol class="brs" data-branches data-far="${e(w.near_far)}" data-you="${e(w.near_you)}">${BRANCHES.map((b) => branch(b, w)).join('')}
      </ol>
    </section>`, { scripts: ['assets/js/places.js'] });
}

// ---------- the menu: every dish, its portion and its price, in the page itself ----------
function dish(i, sec, w) {
  const L = w.lang, o = L === 'en' ? 'ar' : 'en', D = { en: 'den', ar: 'dar' }, say = i[D[L]], label = i.label && i.label[L], photo = PHOTOS[i.id];
  // What the search may also find a dish by: its words in the other language.
  const also = [i[o], i[D[o]], i.label && i.label[o], sec[o], sec[L]].filter(Boolean).join(' ');
  return `
          <li class="dish" id="d-${i.id}" data-k="${e(also)}">
            <div class="d-say"><p class="d-top"><b>${e(i[L])}${dots}</b><span class="price">${money(i.price)}</span></p>${label || say || i.spicy ? `<p class="d-text">${[label && `<span class="d-size">${e(label)}</span>`, say && e(say), i.spicy && `<span class="d-hot">${e(w.spicy)}</span>`].filter(Boolean).join(' ')}</p>` : ''}</div>
            ${photo ? `<a class="d-pic" href="${w.up}assets/img/m/${photo}-960.webp" data-photo aria-label="${e(fill(w.photo_a, { name: i[L] }))}">${pic(w, photo, { dir: 'assets/img/m', sizes: '(min-width: 56.25em) 136px, 104px', alt: '' })}</a>` : ''}
          </li>`;
}
function menu(w) {
  const O = w.own;
  return frame(w, 'menu', `    <section class="mn" aria-labelledby="t-page">
      <div class="mn-top">
        ${name(O.menu_title)}
        <p class="big">${spoken(O.menu_line, w)}</p>
        <form class="find js-only" role="search" action="" data-find hidden><label for="q">${e(w.search)}</label><div><input id="q" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="${e(w.search_eg)}"><button type="button" data-clear hidden aria-label="${e(w.search_clear)}">${icon('close')}</button></div></form>
        <p class="note">${e(w.prices)}</p>
      </div>
      <nav class="cats" id="sections" aria-label="${e(w.sections)}"><ul>${MENU.map((s) => `<li><a href="#${s.key}">${e(s[w.lang])}</a></li>`).join('')}</ul></nav>
      <div class="secs" data-secs data-found="${e(w.found)}">
        <p class="find-say" role="status" data-find-say data-none="${e(w.none)}"></p>${MENU.map((s) => `
        <section class="sec" id="${s.key}" aria-labelledby="s-${s.key}">
          <h2 id="s-${s.key}">${e(s[w.lang])}</h2>
          <ul class="dishes">${s.items.map((i) => dish(i, s, w)).join('')}
          </ul>
        </section>`).join('')}
        <p class="mn-back"><a class="go" href="#sections">${e(w.to_sections)}</a></p>
      </div>
    </section>

    <section class="order" aria-label="${plain(w.order, w)}">
      <p>${words(w.order)}</p><a class="btn cream" href="${tel}">${icon('call')}<span>${e(w.order_go)}</span></a>
    </section>
    <dialog class="look" id="look" aria-labelledby="look-name">
      <button type="button" class="x" data-close aria-label="${e(w.close)}">${icon('close')}</button>
      <img alt="" width="960" height="720">
      <div><p class="d-top"><b><span id="look-name"></span>${dots}</b><span class="price"></span></p><p class="d-text"></p><a class="btn" href="${tel}">${icon('call')}<span>${e(w.order_go)}</span></a></div>
    </dialog>`, { scripts: ['assets/js/menu-page.js'] });
}

// ---------- contact and orders: one number ----------
function contact(w) {
  const O = w.own;
  return frame(w, 'contact', `    <section class="ct" aria-labelledby="t-page">
      ${name(O.contact_title)}
      <p class="line">${spoken(O.contact_line, w)}</p>
      <p class="ct-for">${e(O.contact_for)}</p>
      <p class="ct-num"><a href="${tel}" aria-label="${plain(w.call_a, w)}">${number}</a></p>
      <a class="btn cream" href="${tel}">${icon('call')}<span>${e(O.call)}</span></a>
    </section>
    <figure class="ct-pic">${pic(w, 'dial', { sm: 'dial-sm', sizes: '100vw', alt: w.dial_alt, now: true })}</figure>
    <section class="ct-more wide" aria-labelledby="t-come">
      <div class="ct-come">
        <h2 class="title" id="t-come">${e(w.come)}</h2>
        <ul class="ct-names">${BRANCHES.map((b) => `<li><a href="locations#${b.id}">${e(b[w.lang])}</a></li>`).join('')}</ul>
        <p><a class="btn" href="locations#choose">${e(O.cta_branch)}</a></p>
        <h2 class="ct-follow">${e(w.follow)}</h2>
        <p class="social">${Object.keys(w.social).map((k) => `<a class="go" href="${SOCIAL[k]}" target="_blank" rel="noopener">${e(w.social[k])}</a>`).join('')}</p>
      </div>
      <figure class="ct-bag">${pic(w, 'bag', { sizes: '(min-width: 56.25em) 42vw, 100vw', alt: w.bag_alt })}</figure>
    </section>`);
}

// ---------- the franchise: a statement, the case for it, and a calm form ----------
function franchise(w) {
  const O = w.own, F = O.form, f = w.f;
  const field = (k, o) => `<div class="fld${o.wide ? ' two' : ''}"><label for="f-${k}">${e(F[k])}${o.need ? '' : ` <span>${e(f.optional)}</span>`}</label>${o.area ? `<textarea id="f-${k}" name="${k}" rows="4"></textarea>` : `<input id="f-${k}" name="${k}" type="${o.type || 'text'}"${o.mode ? ` inputmode="${o.mode}"` : ''} autocomplete="${o.fill || 'off'}"${o.need ? ` required aria-required="true" data-say="${e(f.err[k])}"` : ''}${o.ltr ? ' dir="ltr"' : ''}${o.hint ? ` aria-describedby="h-${k}"` : ''}${o.more || ''}>`}${o.hint ? `<p class="hint" id="h-${k}">${e(o.hint)}</p>` : ''}${o.need ? `<p class="err" id="e-${k}" hidden></p>` : ''}</div>`;
  return frame(w, 'franchise', `    <section class="fx ink wide" aria-labelledby="t-page">
      <h1 class="fr-name" id="t-page">${e(O.fr_title)}</h1>
      <p class="fr-line">${e(O.fr_line[0])} <span>${e(O.fr_line[1])}</span></p>
    </section>
    <figure class="fx-pic">${pic(w, 'runner', { sizes: '100vw', alt: w.runner_alt, now: true })}</figure>
    <section class="fx-say wide" aria-label="${e(O.fr_line.join(' '))}">
      <p class="read more">${e(O.fr_text[0])}</p>
      <div class="fx-rest"><p class="read">${e(O.fr_text[1])}</p><p class="read">${e(O.fr_text[2])}</p><p class="read">${e(O.fr_text[3])}</p><p><a class="btn" href="#form">${e(O.cta_partner)}</a></p></div>
    </section>
    <section class="why wide" aria-labelledby="t-why">
      <h2 class="title" id="t-why">${e(O.why_title)}</h2>
      <ul>${O.why.map((x) => `<li>${e(x)}</li>`).join('')}</ul>
    </section>
    <section class="ask wide" id="form" aria-labelledby="t-form">
      <div class="ask-say">
        <p class="big">${e(O.fr_end)}</p>
      </div>
      <form class="ask-form" novalidate data-ask data-to="${e(INQUIRY.endpoint)}" data-sending="${e(f.sending)}" data-off="${held(f.off, w)}" data-fail="${held(f.fail, w)}" data-check="${e(f.check)}">
        <h2 id="t-form">${e(O.form_title)}</h2>
        <div class="wrong" data-wrong tabindex="-1" hidden></div>
        <div class="flds">
          ${field('name', { need: 1, fill: 'name' })}
          ${field('company', { fill: 'organization' })}
          ${field('place', { need: 1 })}
          ${field('email', { need: 1, type: 'email', mode: 'email', fill: 'email', ltr: 1, more: ' autocapitalize="none" spellcheck="false"' })}
          ${field('phone', { need: 1, type: 'tel', mode: 'tel', fill: 'tel', ltr: 1 })}
          ${field('budget', { hint: f.budget_hint })}
          ${field('experience', { area: 1, wide: 1 })}
        </div>
        <button class="btn" type="submit" disabled>${e(O.cta_partner)}</button>
        <p class="ask-tell" role="status" data-tell></p>
        <noscript><p>${words(f.without)}</p></noscript>
      </form>
      <div class="ask-done" data-done hidden tabindex="-1"><p class="big">${e(f.done)}</p><p class="read">${words(f.done_text)}</p></div>
    </section>`, { scripts: ['assets/js/partner.js'] });
}

// ---------- an address that does not exist ----------
function lost(w) {
  const O = w.own, base = w.lang === 'ar' ? '/ar/' : '/';
  return frame(w, 'lost', `    <section class="no wide" aria-labelledby="t-page">
      <div class="no-say">
        ${name(w.lost)}
        <p class="read">${e(w.lost_text)}</p>
        <p class="acts"><a class="btn" href="${base}menu">${e(O.cta_menu)}</a><a class="go" href="${base}locations">${e(O.cta_branch)}</a></p>
      </div>
      <figure>${pic(w, 'linen', { sizes: '(min-width: 56.25em) 58vw, 100vw', alt: w.linen_alt, now: true })}</figure>
    </section>`);
}

module.exports = { story, locations, menu, contact, franchise, lost };
