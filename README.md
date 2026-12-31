# Al Mankal Chicken Tikka: website preview

The bilingual showcase website of Al Mankal Chicken Tikka, founded on Gardens Street in Amman in 1985, built by FellowFlow. **This is a website preview, not a live site.** Three marks ask search engines to stay away until the launch is approved: the `noindex` tag in every page, `X-Robots-Tag` in `_headers`, and `Disallow` in `robots.txt`.

Plain HTML, CSS and JavaScript on Cloudflare Pages. No framework, no tracker, no third-party script, nothing to install, and nothing runs at the host.

| Address | What it shows |
| --- | --- |
| https://al-mankal-amman.pages.dev | The branch `main`. |
| https://claude-project-thread-w1p8k1.al-mankal-amman.pages.dev | The working branch: a change is looked at here before it is merged. The story questions (`/ask/`) live here too. |

This is the version of 31 December 2026: every chapter opens out of a circle and closes back into one. Why it looks the way it does stands in [DESIGN.md](DESIGN.md). The versions before it are in the history: one page under one fire (30 December, commit `cc71205`) and a set of still pages (29 December, commit `b13b74d`).

## The pages

| File | English | Arabic | What it is |
| --- | --- | --- | --- |
| `index.html` | `/` | `/ar/` | One page of chapters: the opening, Our Story, the signature, Our Locations, Our Menu, the reels, what guests say, Contact Us, Franchise, the end |
| `menu.html` | `/menu` | `/ar/menu` | Every dish with its price, what is in it and its photo, and a search that forgives spelling |
| `404.html` | any address that does not exist | the same under `/ar/` | The way back, in the same look |
| `ask/` | `/ask/` | | The story questionnaire for the owner. Not part of the public site, and no page links to it |

**All six pages are written by a script and never edited by hand:** `node tools/write.cjs` makes them from the words, the facts and the menu. Every page is a finished file in its own language. Nothing is translated or put together in the visitor's browser, so the first screen stands as soon as the page arrives, and the pages can be read without JavaScript.

The word at the top of the page changes the language and keeps the place: the same chapter, branch, dish or section stays where it is. An Arabic address opens in Arabic for everybody. An English address opens in Arabic for a visitor who chose Arabic before, or who comes from outside with an Arabic browser and has not chosen yet (`assets/js/round-first.js`).

## Changing something

1. Change the word, the branch, the dish or the look in its file (table below).
2. When a style sheet or a script changed, raise its number in `V` at the top of `tools/write.cjs`. When a picture or a film changed, give it a new name. Browsers keep the files in `assets/` for a day (`_headers`), so an old address would show the old file. The pages themselves are kept for one minute.
3. Run `node tools/write.cjs`.
4. When that changed `content/titles.json`, run `python3 tools/letters.py` (it needs the packages fonttools, brotli and uharfbuzz). The Arabic title font holds the words of that list as finished shapes; a word that is not in it would come out in loose letters.
5. Run the checks (below), look at the pages, and commit everything together.

| To change | Open |
| --- | --- |
| A word, in English or Arabic | `TEXT` in `assets/js/content.js`. The story, the titles and the names are Al Mankal's own wording. |
| The phone number, the social accounts, the nine branches, the opening hours | `BUSINESS` and `HOURS` in `assets/js/content.js`. A branch whose hours are not confirmed has none: the page says to call, it never guesses. `at` is the branch's place on the map. |
| A dish, a portion, a price, a menu section | `assets/js/menu-data.js` |
| Which photo belongs to a dish | `DISH_PHOTOS` in `assets/js/content.js`; the pictures are in `assets/img/m/`. A meal without a photo of its own is laid on the table from the photos of the things it is made of: `LAID`. |
| The eight dishes on the round table of the home page, the small round pictures in the sentences, the branches with a film of their own | `ROUND8`, `ROUNDS`, `PARTS` and `TOUR` in `tools/write.cjs` |
| The reels | `REELS` and `WATCH` in `assets/js/content.js`. `code` in `REELS` is the last part of that reel's own address on Instagram. |
| Reviews and Google ratings | `REVIEWS` and `RATED` in `assets/js/content.js`. Real ones only, word for word, in the language they were written in, with source and date. |
| Where a franchise inquiry goes | `ENQUIRY.endpoint` in `assets/js/content.js`. It is empty, so the form checks the answers, keeps them, and says that it is not open yet. It never says that something was sent when it was not. A line about privacy has to be agreed and added when it opens. |
| What a page is built of | `tools/write.cjs`: each chapter is written once, for both languages |
| The look | `assets/css/round.css`; the menu page's own part in `carte.css` |
| How things move, open and close | `assets/js/round.js` (the chapters, the finger, the films, the frame, the form) and `carte.js` (the menu page). `round-first.js` runs before the page is shown: the language, and the way from page to page. |
| Titles and descriptions for search engines and shared links | `HEAD` and `SHARE` in `tools/write.cjs`, `title_…` in `content.js`; the facts of the two branches with confirmed hours in `content/facts.jsonld` |
| The picture a shared link shows | `assets/img/h/share-en-1200x630.jpg` and `share-ar-1200x630.jpg` |
| Where an old address leads | `_redirects` |

`business.json` holds the business's facts in the form the team's other tools read. When the phone, a branch or its hours change, change them there too.

A film that will not start, or stops: see "films" near the top of `round.js`. It asks again at the visitor's next touch, and every film is fetched whole, so it can run on and be set back on every phone. No film in use may weigh 2 MB or more: Safari's engine lost a heavier one in the middle (`tools/shoot.cjs` looks).

## Rules the restaurant and the team have set

- **A showcase, not a shop.** The site shows the restaurant, its menu and its prices. It takes no order and links to no ordering service. Ordering is one call to the central number.
- **Real pictures only.** They are Al Mankal's own photographs and films, cropped and made lighter, never altered. A picture of today is never presented as one of 1985, and a picture of one branch never stands for another. A dish without a photo of its own is listed without one.
- **Nothing is invented**: no review, award, year, price, distance, opening hour or branch detail. What is not confirmed is left out.
- **The menu** has nine sections and 53 dishes. Prices, portions and names are the restaurant's own.
- **The song and the film with sound never start by themselves**, and a visitor's position is asked for only after a press, used on the visitor's own device, and neither sent nor kept. No branch is ever called "nearest" before that.
- **The streets of Amman and Aqaba are real** and come from OpenStreetMap. Its line, "© OpenStreetMap contributors", has to stay where the city is shown.
- **Titles, descriptions, sharing data, structured data and routes belong to the two people who look after search (SEO and GEO).** Ask before changing them.
- **Removing files needs a yes from the team's leads.** See "Kept, not used".

## Addresses

Cloudflare Pages shows `menu.html` at `/menu` and `index.html` at `/`. `_redirects` sends the old addresses of this preview (`/t3/`, `/t2/`, `/round/`, `/templates`, `/branches`, and the pages of 29 December: `/story`, `/locations`, `/contact`, `/franchise`, each also under `/ar/`) on to the page or the chapter that holds the same thing now. The code is 302, "for now", so no browser remembers it for good before the launch.

These names on the pages are addresses too and must not change, because links and shared addresses use them: the chapters (`/#story`, `/#charcoal`, `/#branches`, `/#menu`, `/#contact`, `/#franchise`), the branches (`/#br-gardens`, `-sweifieh`, `-tabarbour`, `-hay-nazzal`, `-abu-alanda`, `-marj-al-hamam`, `-sweileh`, `-aqaba`, `-jabal-al-nasr`), the nine sections of the menu (`/menu#meals`, `#chicken`, `#sandwiches`, `#diet-meal`, `#jm3at-offer`, `#hot-appetizers`, `#cold-appetizers`, `#drinks`, `#sauces`) and every dish (`/menu#d-` and its number).

**`/ask/` must never be caught by a forward.** The owner's answers to the story questions are kept only in the browser they were written in, under exactly that address, until Send is pressed. Keep the folder and the working branch until the answers are in. It uses `assets/css/base.css`, `assets/js/lang.js`, the Lilita One and Rubik fonts and `assets/img/s/logo-380.webp`.

## Checks before every pull request

```
export NODE_PATH=$(npm root -g)
node tools/write.cjs --check          # the pages are what the script writes
python3 tools/letters.py --check      # the Arabic title font holds every word that is set in it
node tools/shoot.cjs <folder>         # the home page, the menu and the "not found" page: phone 375 and laptop 1280, English and Arabic
node tools/shoot-form.cjs <folder>    # the franchise form, every answer it can give, with a test receiver on this computer
node tools/pages.cjs                  # shows the site the way the host does, to look at it by hand: http://127.0.0.1:8788/
```

Both `shoot` checks have to end with `no problems`. They serve the site with `tools/pages.cjs`, which answers the way Cloudflare Pages does (short addresses, forwards, headers, the 404 page), and block every request to the outside. `PAGES=home,menu,lost` and `RUNS=en-phone,ar-phone,en-laptop,ar-laptop` limit a run, so the parts can run side by side (three at a time are fine). What each check looks at is written at the top of its file. After that: accessibility (axe, 0 violations), every page once with the Tab key alone, forwards and backwards, and somebody looks at the pictures in both languages.

The checks run in Chrome. Safari on a Mac and a real iPhone are looked at by a person.

## Letters

| Voice | English | Arabic |
| --- | --- | --- |
| Titles, names of dishes and branches, large figures | Gloock | Gulzar |
| Everything that is read | Newsreader | Noto Naskh Arabic |
| Buttons, names of pages, small lines | Figtree | IBM Plex Sans Arabic |

All are under the SIL Open Font License; the licences lie in `assets/fonts/licences/`. The title and reading fonts are cut down to what the pages use, from the full ones in `content/letters/`. Rubik and Lilita One are used by `/ask/` only.

## Kept, not used

The files of the earlier versions are still here, and no page loads them. Counted on 31 December 2026, by every name in the pages, the style sheets and the scripts, and by walking through every page in six window sizes: of the 1,138 files in `assets/` the site uses 301 (about 43 MB). The other 837 (about 93 MB) are

- pictures: `img/s/` 313, `img/h/` 164, `img/coal/` 85, `img/k/` 69, `img/feed/` 62, `img/m/` 28, `img/mankal/` 10, `img/tpl/` 6 and `img/favicon.svg`;
- films and sound: `video/` 58, `audio/` 1;
- fonts, style sheets and scripts: `fonts/` 23, `css/` 4, `js/` 13.

Outside `assets/` nothing uses these any more: `story.html`, `locations.html`, `contact.html` and `franchise.html`, each also in `ar/`; in `content/` the files `branches.cjs`, `copy.cjs`, `dishes.cjs` and `title-words.json`; in `tools/` the files `arabic.cjs`, `build.cjs`, `build-pages.cjs`, `coal-line.py`, `title-words.cjs` and `title-words.py`.

They stay until the team's leads agree to remove them, all in one go. Look at the names once more before that: something may have come back into use. Some names are put together by a script and stand nowhere in full: `round.js` adds `open-720` or `open-1080`, `-av1`, `-hevc`, `-h264` and `.mp4`, and `carte.js` adds `-480` or `-960` and `.avif` or `.webp`.

## At launch

The launch needs the client's written approval and the written approval of all of the team's leads. Then:

1. Take the three "stay away" marks off: the `noindex` tag (in `tools/write.cjs`), the `X-Robots-Tag` line in `_headers`, the `Disallow` in `robots.txt`. Take the word "Preview" off the last line of the pages (`ft_preview` in `content.js`).
2. Put the site's own domain into `SITE` in `tools/write.cjs` and `tools/shoot.cjs`, into `content/facts.jsonld`, `sitemap.xml` and `robots.txt`, and run `node tools/write.cjs`.
3. Forward the addresses of the old store (the list is in the project's files).
4. Take `ask/` off the site.
5. Confirm with Al Mankal what the site says: hours, prices, ratings, reviews, the story, the song and the film.
6. Decide where a franchise inquiry goes, agree on the line about privacy and fill in `ENQUIRY.endpoint`, or take the form off the page.
