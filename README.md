# Al Mankal Chicken Tikka: website preview

The bilingual showcase website of Al Mankal Chicken Tikka, founded on Gardens Street in Amman in 1985, built by FellowFlow. **This is a website preview, not a live site.** Three marks ask search engines to stay away until the launch is approved: the `noindex` tag in every page, `X-Robots-Tag` in `_headers`, and `Disallow` in `robots.txt`.

Plain HTML, CSS and JavaScript on Cloudflare Pages. No framework, no tracker, no third-party script, nothing to install, and nothing runs at the host.

**This branch holds two layouts of the same site, to choose from.** The words, prices, branches, photographs and films are the same; the layout, the movement, the opening film and the menu page are not. Why each looks the way it does stands in [DESIGN.md](DESIGN.md).

| | Home | Menu | Idea |
| --- | --- | --- | --- |
| **A** | `/` and `/ar/` | `/menu` and `/ar/menu` | The evening: film over the whole window, deep red, a map |
| **B** | `/b/` and `/b/ar/` | `/b/menu` and `/b/ar/menu` | The shop front: a red panel with the names, yellow, everything one press away |

| Address | What it shows |
| --- | --- |
| https://al-mankal-amman.pages.dev | The branch `main`. |
| https://claude-project-thread-w1p8k1.al-mankal-amman.pages.dev | The working branch: a change is looked at here before it is merged. The story questions (`/ask/`) live here too. |

Earlier versions are in the history: gold rims and a long grill (1 January 2027, commit `4e7691b`), every chapter a circle (31 December, `5f3bb76`), one page under one fire (30 December, `cc71205`), a set of still pages (29 December, `b13b74d`).

## The pages

| File (A) | File (B) | What it is |
| --- | --- | --- |
| `index.html`, `ar/index.html` | `b/index.html`, `b/ar/index.html` | One page of chapters: the opening, Our Story, the signature, Our Locations, Our Menu, what guests say, Contact Us, Franchise, the foot |
| `menu.html`, `ar/menu.html` | `b/menu.html`, `b/ar/menu.html` | Every dish with its price, what is in it and its photograph, and a search that forgives spelling |
| `404.html`, `ar/404.html` | `b/404.html`, `b/ar/404.html` | The way back from an address that does not exist, in the same look |
| `ask/` | | The story questionnaire for the owner. Not part of the public site, and no page links to it |

**All twelve pages are written by a script and never edited by hand:** `node tools/write.cjs` makes them from the words, the facts and the menu. Every page is a finished file in its own language. Nothing is translated or put together in the visitor's browser, so the first screen stands as soon as the page arrives, and the pages can be read without JavaScript.

The language link keeps the place: the same chapter, branch, dish or section stays where it is. An Arabic address opens in Arabic for everybody. An English address opens in Arabic for a visitor who chose Arabic before, or who comes from outside with an Arabic browser and has not chosen yet (`assets/js/round-first.js`).

**When one layout has been chosen**, the other goes. Without B: take away the folder `b/`, `tools/b.cjs`, `assets/css/b.css`, `assets/js/b.js`, and its four lines in `OUT` and its key in `AT` in `tools/write.cjs`. With B: its pages are written to the root (`AT`), and the parts of A that B does not use can go from `tools/write.cjs` and `round.css`. B's pages carry A's address as their canonical one until then, so the two never compete.

## Changing something

1. Change the word, the branch, the dish or the look in its file (table below).
2. When a style sheet or a script changed, raise its number in `V` at the top of `tools/write.cjs`. When a picture or a film changed, give it a new name. Browsers keep the files in `assets/` for a day (`_headers`), so an old address would show the old file. The pages themselves are kept for one minute.
3. Run `node tools/write.cjs`. When an Arabic title changed, run `python3 tools/letters.py` too: it draws the titles into their font (`--check` says whether it is needed).
4. Run the checks (below), look at the pages, and commit everything together.

| To change | Open |
| --- | --- |
| A word, in English or Arabic | `TEXT` in `assets/js/content.js`. The story, the titles and the names are Al Mankal's own wording. |
| The phone number, the social accounts, the nine branches, the opening hours | `BUSINESS` and `HOURS` in `assets/js/content.js`. A branch whose hours are not confirmed has none: the page says to call, it never guesses. `at` is the branch's place on the map. |
| A dish, a portion, a price, a menu section | `assets/js/menu-data.js`. The one place for a price: every page takes it from there. |
| Which photograph belongs to a dish | `DISH_PHOTOS` in `assets/js/content.js`; the pictures are in `assets/img/m/`. A meal without a photograph of its own is laid out from the photographs of the things it is made of: `LAID`. |
| The four dishes of the house, the branches with a photograph or a film of their own | `FOUR`, `SHOT` and `TOUR` in `tools/write.cjs` |
| Reviews | `REVIEWS` in `assets/js/content.js`. Real ones only, word for word, in the language they were written in, with source and date. `more` puts "…" at the end when the guest wrote more than is shown. A shows the first one, B all of them. |
| Where a franchise inquiry goes | `ENQUIRY.endpoint` in `assets/js/content.js`. It is empty, so the form checks the answers, keeps them, and says that it is not open yet. It never says that something was sent when it was not. A line about privacy has to be agreed and added when it opens. |
| What a page is built of | A, the menu pages and the sheets: `tools/write.cjs`. The chapters of B: `tools/b.cjs`. Each chapter is written once, for both languages |
| The look | `assets/css/round.css` (A, and what both share), `carte.css` (the menu pages), `b.css` (B, loaded after the others) |
| How things move | `assets/js/round.js` (both: chapters, sheets, films, branches, form), `b.js` (B: panel, strips, the three films that change places), `carte.js` (the menu pages), `fire.js` (the fire of the grill). `round-first.js` runs before the page is shown: the language, and the way from page to page. |
| Titles and descriptions for search engines and shared links | `HEAD` and `SHARE` in `tools/write.cjs`, `title_…` in `content.js`; the facts of the two branches with confirmed hours in `content/facts.jsonld` |
| The picture a shared link shows | `assets/img/h/share-en-1200x630.jpg` and `share-ar-1200x630.jpg` |
| Where an old address leads | `_redirects` |

`business.json` holds the business's facts in the form the team's other tools read. When the phone, a branch or its hours change, change them there too.

**The opening films** are cut from Al Mankal's own films, without sound: `evening-…` for A (wide for laptops, tall for phones) and `front-…` for B (`front-tall` beside the yellow, `front-low` for phones). Each comes as AV1, HEVC and H.264; the script takes the first kind the browser can play smoothly. Their first pictures in `assets/img/r/` stand there from the start and stay where no film may play. The three small films of B's signature are `char-coals`, `char-chicken` and `char-dip` (`.mp4`, `-sm.mp4` for phones, `.webm`). A film that will not start, or stops, is asked again at the visitor's next touch. Every film is fetched whole, so it can run on and be set back on every phone. No film in use may weigh 2 MB or more: Safari's engine lost a heavier one in the middle (`tools/shoot.cjs` looks).

## Rules the restaurant and the team have set

- **A showcase, not a shop.** The site shows the restaurant, its menu and its prices. It takes no order and links to no ordering service. Ordering is one call to the central number.
- **Real pictures only.** They are Al Mankal's own photographs and films, cropped and made lighter, never altered. A picture of today is never presented as one of 1985, and a picture of one branch never stands for another. A dish without a photograph of its own is listed without one.
- **Drawn for this site**: the mankal at the foot of every page (a model of our own, lit in 3D) and its fire, the map, the few signs on the buttons.
- **Nothing is invented**: no review, award, year, price, distance, opening hour or branch detail. What is not confirmed is left out.
- **The menu** has nine sections and 53 dishes. Prices, portions and names are the restaurant's own.
- **The song and the film with sound never start by themselves**, and a visitor's position is asked for only after a press, used on the visitor's own device, and neither sent nor kept. No branch is ever called "nearest" before that.
- **The streets of Amman and Aqaba are real** and come from OpenStreetMap. Its line, "© OpenStreetMap contributors", has to stay where the city is shown.
- **Titles, descriptions, sharing data, structured data and routes belong to the two people who look after search (SEO and GEO).** Ask before changing them.
- **Removing files needs a yes from the team's leads.** See "Kept, not used".

## Addresses

Cloudflare Pages shows `menu.html` at `/menu` and `index.html` at `/`. `_redirects` sends the old addresses of this preview (`/t3/`, `/t2/`, `/round/`, `/templates`, `/branches`, and the pages of 29 December: `/story`, `/locations`, `/contact`, `/franchise`, each also under `/ar/`) on to the page or the chapter that holds the same thing now. The code is 302, "for now", so no browser remembers it for good before the launch.

These names on the pages are addresses too and must not change, because links and shared addresses use them: the chapters (`/#story`, `/#charcoal`, `/#branches`, `/#menu`, `/#guests`, `/#contact`, `/#franchise`), the branches (`/#br-gardens`, `-sweifieh`, `-tabarbour`, `-hay-nazzal`, `-abu-alanda`, `-marj-al-hamam`, `-sweileh`, `-aqaba`, `-jabal-al-nasr`), the nine sections of the menu (`/menu#meals`, `#chicken`, `#sandwiches`, `#diet-meal`, `#jm3at-offer`, `#hot-appetizers`, `#cold-appetizers`, `#drinks`, `#sauces`) and every dish (`/menu#d-` and its number). They are the same in both layouts.

**`/ask/` must never be caught by a forward.** The owner's answers to the story questions are kept only in the browser they were written in, under exactly that address, until Send is pressed. Keep the folder and the working branch until the answers are in. It uses `assets/css/base.css`, `assets/js/lang.js`, the Lilita One and Rubik fonts and `assets/img/s/logo-380.webp`.

## Checks before every pull request

```
export NODE_PATH=$(npm root -g)
node tools/write.cjs --check          # the pages are what the script writes
python3 tools/letters.py --check      # every Arabic title is in its font (needs fonttools, brotli, uharfbuzz)
node tools/shoot.cjs <folder>         # both layouts, home, menu and "not found": phone 375 and laptop 1280, English and Arabic
node tools/shoot-form.cjs <folder>    # the franchise form in both layouts, every answer it can give, with a test receiver on this computer
node tools/pages.cjs                  # shows the site the way the host does, to look at it by hand: http://127.0.0.1:8788/
```

Both `shoot` checks have to end with `no problems`. They serve the site with `tools/pages.cjs`, which answers the way Cloudflare Pages does (short addresses, forwards, headers, the 404 page), and block every request to the outside. `PAGES=home,menu,lost,b-home,b-menu,b-lost` and `RUNS=en-phone,ar-phone,en-laptop,ar-laptop` limit a run, so the parts can run side by side. What each check looks at is written at the top of its file. After that: accessibility (axe, 0 violations), every page once with the Tab key alone, forwards and backwards, and somebody looks at the pictures in both languages.

The checks run in Chrome. Safari on a Mac and a real iPhone are looked at by a person.

## Letters

| Voice | English | Arabic |
| --- | --- | --- |
| Titles, years, the closing line, the large number | Aref Ruqaa | Gulzar, drawn for these titles by `tools/letters.py` |
| Everything else | Rubik | Rubik |

All are under the SIL Open Font License; the licences lie in `assets/fonts/licences/`.

## Kept, not used

The files of the earlier versions are still here, and no page loads them. Counted on 2 January 2027, by every name in the pages, the style sheets and the scripts, and by a walk through every page in six window sizes: of the 1,263 files in `assets/` the site uses 374 (about 53 MB). Another 887 (about 115 MB) are not used:

- pictures: `img/s/` 319, `img/h/` 100, `img/coal/` 86, `img/r/` 71, `img/k/` 69, `img/feed/` 62, `img/m/` 32, `img/mankal/` 10, `img/tpl/` 6 and `img/favicon.svg`;
- films and sound: `video/` 72, `audio/` 1;
- fonts, style sheets and scripts: `fonts/` 28, `css/` 4, `js/` 13. The 13 licence files in `fonts/licences/` have to stay as long as the fonts do.

The last two, `assets/js/content.js` and `assets/js/menu-data.js`, are loaded by no page either, but every page is written from them: they stay.

Outside `assets/` nothing uses these any more: `story.html`, `locations.html`, `contact.html` and `franchise.html`, each also in `ar/`; in `content/` the files `branches.cjs`, `copy.cjs`, `dishes.cjs` and `title-words.json`, and in `content/letters/` everything but the two Gulzar fonts; in `tools/` the files `arabic.cjs`, `build.cjs`, `build-pages.cjs`, `coal-line.py`, `title-words.cjs` and `title-words.py`.

They stay until the team's leads agree to remove them, all in one go. Look at the names once more before that: something may have come back into use. Some names are put together by a script and stand nowhere in full: `round.js` adds `-av1`, `-hevc` or `-h264` and `.mp4` to `evening-tall-720`, `evening-wide-720`, `evening-wide-1080`, `front-tall-720` and `front-low-720`; `fire.js` adds `mankal-` or `sm-mankal-` and `day`, `light`, `heat`; `b.js` adds `.mp4`, `-sm.mp4` or `.webm` to the names of the three small films; and `carte.js` adds `-480` or `-960` and `.avif` or `.webp`.

## At launch

The launch needs the client's written approval and the written approval of all of the team's leads. Then:

1. Keep the chosen layout and take the other away (see "The pages").
2. Take the three "stay away" marks off: the `noindex` tag (in `tools/write.cjs`), the `X-Robots-Tag` line in `_headers`, the `Disallow` in `robots.txt`. Take the word "Preview" off the last line of the pages (`ft_preview` in `content.js`).
3. Put the site's own domain into `SITE` in `tools/write.cjs` and `tools/shoot.cjs`, into `content/facts.jsonld`, `sitemap.xml` and `robots.txt`, and run `node tools/write.cjs`.
4. Forward the addresses of the old store (the list is in the project's files).
5. Take `ask/` off the site.
6. Confirm with Al Mankal what the site says: hours, prices, reviews, the story, the song and the film, the year beside ©.
7. Decide where a franchise inquiry goes, agree on the line about privacy and fill in `ENQUIRY.endpoint`, or take the form off the page.
