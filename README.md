# Al Mankal Chicken Tikka, Amman: website preview

The showcase website of Al Mankal Chicken Tikka (Gardens and Sweifieh, Amman; owner Saif Khuffash), built by FellowFlow. **This is a website preview, not a live site.** Three marks ask search engines to stay away until the launch is approved: the `noindex` tag in every page, `X-Robots-Tag` in `_headers`, and `Disallow` in `robots.txt`.

Plain HTML, CSS and JavaScript. No build step, no framework, no tracker, no third-party script. Hosted on Cloudflare Pages.

| Address | What it shows |
| --- | --- |
| https://al-mankal-amman.pages.dev | The branch `main`. This is the address to share. |
| https://claude-project-thread-w1p8k1.al-mankal-amman.pages.dev | The working branch, to look at a change before it is merged. The story questions (`/ask/`) live here, see below. |

Al Mankal chose this design ("The chapters") on 21 December 2026 out of three. On 25 December it moved from `/t3/` to the main address, and the other two left the site (a founder's word that day). They are kept in the history: all three stand together in commit `a8e8ebd`.

## The pages

| File | Address | What it is |
| --- | --- | --- |
| `index.html` | `/` | One page of chapters: the opening with the restaurant's film and the mankal, the menu card with the signature dishes and what guests say, cooked over charcoal with the reels from Instagram, the two branches, the story, franchising, the foot. |
| `menu.html` | `/menu` | Every dish with its price, what is in it and its photo, and a search that forgives spelling. |
| `404.html` | any address that does not exist | The way back, in the same look. It repeats the panel, the phone bar and the mankal of `index.html`: when those change there, change them here too. |
| `ask/` | `/ask/` | The story questionnaire for the owner. Not part of the public site, and no page links to it. |

## What to open to change something

| To change | Open |
| --- | --- |
| A word, in English or Arabic | `TEXT` in `assets/js/content.js`. The English words also stand in the pages themselves, so a page reads without JavaScript: change both. |
| Phone, social accounts, map listings, opening hours | `BUSINESS` and `HOURS` in `assets/js/content.js`. An account that is left empty is not drawn. |
| A dish, a price, a section | `assets/js/menu-data.js` |
| Which photo belongs to a dish | `DISH_PHOTOS` in `assets/js/content.js`; the pictures are in `assets/img/m/` |
| The signature dishes, the films over charcoal, the reels | `SIGNATURE`, `REELS`, `WATCH` in `assets/js/content.js`. `code` in `REELS` is the last part of that reel's own address on Instagram: a press on the reel opens it. A reel without its code opens nothing. |
| Reviews and Google ratings | `REVIEWS` and `RATED` in `assets/js/content.js`. Real ones only, word for word, with source and date. |
| The story | `HISTORY` in `assets/js/content.js`: one line for each year. **Saif's answers go there.** |
| Where a franchise enquiry goes | `ENQUIRY` in `assets/js/content.js`. Both ways are empty until it is settled with Saif, so the form says that it is not switched on and never says "Sent". |
| The look of the pages | `assets/css/main.css`; colours, type and buttons in `base.css`; the form in `enquiry.css`; the small details in `polish.css` |
| How the pages behave | `assets/js/main.js`; shared parts in `core.js`; the living fire in `mankal.js`; the moving strips in `strip.js`; the form in `enquiry.js`; the small details in `polish.js`; the way from page to page in `pages.js`; the language in `lang.js` |
| Any coal or grill | `assets/img/coal/`: every one is a still picture and, beside it, `-day`, `-light` and `-heat` (and `-cold` for the two long ones), which `mankal.js` puts together; `sm-` is the phone's. The flames of the grill are `assets/video/coal-fire*`; the match that lights the years and the flames that go through them are `match.webp` and `flame.webp`. |
| A film that will not start, or stops | "films that the phone would not start" in `core.js`: it asks again at the visitor's next touch, and a film that broke off is fetched whole and plays on. No film in use may weigh 2 MB or more: Safari's engine loses a heavier one in the middle and cannot play it on from its memory (`tools/shoot.cjs` looks) |
| The picture a shared link shows | `assets/img/s/link-1200x630.jpg` and the `og:image` lines in the head of both pages |
| Where an old address leads | `_redirects` |

**When a CSS or JavaScript file changes, raise the number after `?v=` on its links in every page. When a picture or a film changes, give it a new name; a film that is only cut again may keep its name and get the next number in `CUT` (`core.js`).** Browsers keep the files in `assets/` for a day (`_headers`), which is what makes the second page open at once, so an old name would show the old file. The two pages themselves are kept for one minute: a new version is seen after a minute at the latest.

Read [DESIGN.md](DESIGN.md) before changing how anything looks: section 22 is how the title's word and the years since 1985 stand now, section 21 the other coals, the reels and the way from page to page, section 20 the rest of the site, and the older sections say why things are as they are.

## Rules the founders and Al Mankal have set

- **A showcase, not a shop** (Saif, 10 and 16 December 2026). The site shows the restaurant, its menu and its prices. It takes no order and links to no ordering service. No basket, no delivery choice.
- **Pictures** come from the photos Saif sent on Google Drive, from the restaurant's own films, and, for the dishes the Drive does not have, from the restaurant's Talabat menu as a founder sent it on 24 December 2026. Nothing from any other site.
- **The menu** follows Talabat's nine sections and 53 dishes; names, descriptions and prices are the restaurant's own (its online store, 28 October 2026). Where Talabat and the store differ, the difference is written down in `menu-data.js` for Al Mankal and nothing is corrected by guess.
- **Nothing is invented**: no review, award, year or price. What is marked `CONFIRM` in the files waits for Al Mankal.
- **Titles, descriptions, sharing data and structured data belong to Prince Weezy and Sultan Meedzer.** Ask before changing them.
- **Removing files needs a founder's yes.** See "Kept, not used".

## Addresses

Cloudflare Pages shows `menu.html` at `/menu` and `index.html` at `/`. `_redirects` sends the old addresses of this preview (`/t3/`, `/t2/`, `/templates`, `/branches`, `/franchise`, with and without `.html`) on to the page or the chapter that holds the same thing now. The code is 302, "for now", so no browser remembers it for good before the launch.

**`/ask/` must never be caught by a forward.** The owner's answers to the story questions are kept only in the browser they were written in, under exactly that address, until Send is pressed. Keep the folder and the working branch until the answers are in. The questionnaire's words are drafts in both languages.

## Checks before every pull request

```
export NODE_PATH=$(npm root -g)
node tools/shoot.cjs <folder>         # the home page, the menu and the "not found" page: phone 375 and laptop 1280, English and Arabic
node tools/shoot-form.cjs <folder>    # the franchise form, every answer it can give, on a phone in both languages
node tools/pages.cjs                  # shows the site the way the host does, to look at it by hand: http://127.0.0.1:8788/
```

Both checks have to end with `no problems`. They serve the site with `tools/pages.cjs`, which answers the way Cloudflare Pages does (short addresses, forwards, headers, the 404 page), and block every request to the outside. `PAGES=home,menu,lost` and `RUNS=en-phone,ar-phone,en-laptop,ar-laptop` limit a run, so the parts can run side by side. What each check looks at is written at the top of its file. After that: accessibility (axe, 0 violations), and somebody looks at the screenshots.

The checks run in Chrome only. Safari on a Mac and a real iPhone are looked at by a founder; what Safari's engine showed on 26 December 2026 is in DESIGN.md, sections 21 and 22.

## Kept, not used

506 of the 807 pictures, films and fonts are drawn by no page (48 of 90 MB, counted on 26 December 2026). They stay until a founder says that they can go:

- whole folders: `assets/img/tpl/` (the pictures of the page where the three designs were compared), `assets/img/mankal/` (the grill of 23 December), `assets/img/feed/` (the photos of the whole Instagram feed);
- the word COALS in its steel trough, of the morning of 26 December: `coals-*` and `sm-coals-*` in `assets/img/coal/`;
- the coals and grills drawn before 26 December: the whole folder `assets/img/k/`, the films `mankal-fire*`, and `coals-*` and `mankal-*` in `ask/`;
- in `assets/img/s/`: the studio photos of the dishes under their first names (`st-*`; the menu draws the same photos from `assets/img/m/`), the photos of the place and the table (`storefront`, `dining-*`, `grill-rows`, `tray-hands`, `rice-legs`, `kebab-hand`, `kibbeh`, `dip-hand`, `spread-*`, `chicken-board*`, `chicken-lemon`, `chicken-tomato`, `coals-3`, `kebab-teal`, `tawook-teal`, `tikka-pieces`, `plate-rice`, `puri`, `sandwich`), and the coals, fires and stills of earlier builds (`hearth-*`, `embers-*`, `coalbar-*`, `coal-*`, `bed-*`, `melt-*`, `fire-*`, `char-*-sm`, `hero-reel`, `hero-wide*`, `grill-tall`, `grill-wide`, `flame-still`, `skewer-still`, `logo-760`, `reel-5`, `reel-7`);
- films in `assets/video/`: `fire-*`, `flame*`, `grill-*`, `hero-plate*`, `hero-reel*`, `hero-wide*`, `skewer`, `reel-5`, `reel-7`;
- fonts: Archivo, Barlow Condensed, Figtree, IBM Plex Sans Arabic, Lalezar, Markazi Text, Rakkas, Young Serif, and Rubik 500 and 700 for Latin letters;
- `assets/img/favicon.svg` (Safari shows no SVG tab icon, so the pages use the PNG ones).

In `TEXT` (`assets/js/content.js`) some lines are drawn by no page either. They stay on purpose, for the search and AI-answer work.

## At launch

The launch needs the client's written approval and all three founders. Then:

1. Take the three "stay away" marks off: the `noindex` tag in the pages, the `X-Robots-Tag` line in `_headers`, the `Disallow` in `robots.txt`.
2. Put the site's own domain into `sitemap.xml`, `robots.txt` and the `og:image` lines of both pages (sharing apps need the whole address).
3. Forward the addresses of the old store (the list is in the project's files).
4. Take `ask/` off the site.
5. Confirm with Al Mankal everything marked `CONFIRM`: hours, phone numbers, prices, ratings, reviews, the story.
6. Decide where a franchise enquiry goes and fill in `ENQUIRY`, or leave the form off.
