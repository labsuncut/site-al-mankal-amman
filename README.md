# Al Mankal Chicken Tikka: website preview

The bilingual showcase website of Al Mankal Chicken Tikka, founded on Gardens Street in Amman in 1985, built by FellowFlow. **This is a website preview, not a live site.** Three marks ask search engines to stay away until the launch is approved: the `noindex` tag in every page, `X-Robots-Tag` in `_headers`, and `Disallow` in `robots.txt`.

Plain HTML, CSS and JavaScript on Cloudflare Pages. No framework, no tracker, no third-party script, nothing to install, and nothing runs at the host.

| Address | What it shows |
| --- | --- |
| https://al-mankal-amman.pages.dev | The branch `main`. |
| https://claude-project-thread-w1p8k1.al-mankal-amman.pages.dev | The working branch: a change is looked at here before it is merged. The story questions (`/ask/`) live here too. |

The site as it stands is the page of chapters of December 2026, with one fire that runs through it, in the colours, the letters, the order and the words of Al Mankal's own written concept (30 December 2026). The version of 29 December, a set of still pages, was not taken; it is in the history (commit `b13b74d`).

## The pages

| File | English | Arabic | What it is |
| --- | --- | --- | --- |
| `index.html` | `/` | `/ar/` | One page of chapters: the opening, Our Story, the signature, Our Locations, Our Menu, Contact Us, Franchise, the foot |
| `menu.html` | `/menu` | `/ar/menu` | Every dish with its price, what is in it and its photo, and a search that forgives spelling |
| `404.html` | any address that does not exist | the same under `/ar/` | The way back, in the same look |
| `ask/` | `/ask/` | | The story questionnaire for the owner. Not part of the public site, and no page links to it |

The word in the panel (laptops) and at the top (phones) changes the language in place: the same chapter, branch, dish or section stays where it is. The Arabic addresses open in Arabic for everybody. An English address opens in Arabic for a visitor who chose Arabic before, or whose browser speaks Arabic and who has not chosen yet (`assets/js/lang.js`).

**The three pages in `ar/` are written by a script and never edited by hand:** `node tools/arabic.cjs` makes them from the English pages and the Arabic words.

## Changing something

1. Change the word, the branch, the dish or the look in its file (table below).
2. When a style sheet or a script changed, raise the number after `?v=` on its links in the pages. When a picture or a film changed, give it a new name. Browsers keep the files in `assets/` for a day (`_headers`), so an old address would show the old file. The pages themselves are kept for one minute.
3. Run `node tools/arabic.cjs`, then the checks (below), look at the pages, and commit everything together.

| To change | Open |
| --- | --- |
| A word, in English or Arabic | `TEXT` in `assets/js/content.js`. The English words also stand in the pages themselves, so a page reads without JavaScript: change both. The story, the titles and the names are Al Mankal's own wording. |
| The phone number, the social accounts, the nine branches' map listings, the opening hours | `BUSINESS` and `HOURS` in `assets/js/content.js`. A branch whose hours are not confirmed has none: its slip says to call, it never guesses. |
| A dish, a portion, a price, a menu section | `assets/js/menu-data.js` |
| Which photo belongs to a dish | `DISH_PHOTOS` in `assets/js/content.js`; the pictures are in `assets/img/m/` |
| The signature dishes, the reels, the photographs that glide by | `SIGNATURE`, `REELS`, `WATCH` and `MEMORIES` in `assets/js/content.js`. `code` in `REELS` is the last part of that reel's own address on Instagram: a press on the reel opens it. |
| Reviews and Google ratings | `REVIEWS` and `RATED` in `assets/js/content.js`. Real ones only, word for word, in the language they were written in, with source and date. |
| Where a franchise inquiry goes | `ENQUIRY.endpoint` in `assets/js/content.js`. It is empty, so the form checks the answers, keeps them, and says that it is not open yet. It never says that something was sent when it was not. |
| The look of the pages | `assets/css/main.css`; the plain ground in `base.css` (which dresses `/ask/` too); the form and the ratings in `enquiry.css`; the small details and the move from page to page in `polish.css`. The reasons are in [DESIGN.md](DESIGN.md). |
| How the pages behave | `assets/js/main.js`; shared parts in `core.js`; the living fire in `mankal.js`; the moving strips in `strip.js`; the form in `enquiry.js`; the small details in `polish.js`; the song and the 40-year film in `song.js`; the way from page to page in `pages.js`; the language in `lang.js` |
| Any coal, grill or burning word | `assets/img/coal/`: every one is a still picture and, beside it, `-day`, `-light` and `-heat` (and `-cold` for the two long ones), which `mankal.js` puts together; `sm-` is the phone's. The flames of the grill are `assets/video/coal-fire*`; the match and the flames of the years are `match.webp` and `flame.webp`; the coal beside the chosen branch is `ember.webp`. |
| The picture a shared link shows | `assets/img/h/share-en-1200x630.jpg` and `share-ar-1200x630.jpg` |
| Where an old address leads | `_redirects` |

`business.json` holds the business's facts in the form the team's other tools read. When the phone, a branch or its hours change, change them there too.

A film that will not start, or stops: see "films that the phone would not start" in `core.js`. It asks again at the visitor's next touch, and a film that broke off is fetched whole and plays on. No film in use may weigh 2 MB or more: Safari's engine loses a heavier one in the middle (`tools/shoot.cjs` looks).

## Rules the restaurant and the team have set

- **A showcase, not a shop.** The site shows the restaurant, its menu and its prices. It takes no order and links to no ordering service. Ordering is one call to the central number.
- **Real pictures only.** They are Al Mankal's own photographs and films, cropped and made lighter, never altered. A picture of today is never presented as one of 1985, and a picture of one branch never stands for another. A dish without a photo of its own is listed without one.
- **Nothing is invented**: no review, award, year, price, distance, opening hour or branch detail. What is not confirmed is left out.
- **The menu** has nine sections and 53 dishes. Prices, portions and names are the restaurant's own.
- **The song and the film with sound never start by themselves**, and a visitor's position is asked for only after a press, used on the visitor's own device, and neither sent nor kept. No branch is ever called "nearest" before that.
- **Titles, descriptions, sharing data, structured data and routes belong to the two people who look after search (SEO and GEO).** Ask before changing them.
- **Removing files needs a yes from the team's leads.** See "Kept, not used".

## Addresses

Cloudflare Pages shows `menu.html` at `/menu` and `index.html` at `/`. `_redirects` sends the old addresses of this preview (`/t3/`, `/t2/`, `/templates`, `/branches`, and the pages of 29 December: `/story`, `/locations`, `/contact`, `/franchise`, each also under `/ar/`) on to the page or the chapter that holds the same thing now. The code is 302, "for now", so no browser remembers it for good before the launch.

These names on the pages are addresses too and must not change, because links and shared addresses use them: the chapters (`/#story`, `/#charcoal`, `/#branches`, `/#menu`, `/#contact`, `/#franchise`), the branches (`/#br-gardens`, `-sweifieh`, `-tabarbour`, `-hay-nazzal`, `-abu-alanda`, `-marj-al-hamam`, `-sweileh`, `-aqaba`, `-jabal-al-nasr`) and the nine sections of the menu (`/menu#meals`, `#chicken`, `#sandwiches`, `#diet-meal`, `#jm3at-offer`, `#hot-appetizers`, `#cold-appetizers`, `#drinks`, `#sauces`).

**`/ask/` must never be caught by a forward.** The owner's answers to the story questions are kept only in the browser they were written in, under exactly that address, until Send is pressed. Keep the folder and the working branch until the answers are in. It uses `assets/css/base.css`, `assets/js/lang.js`, the Lilita One and Rubik fonts and `assets/img/s/logo-380.webp`.

## Checks before every pull request

```
export NODE_PATH=$(npm root -g)
node tools/arabic.cjs --check         # the Arabic pages are what the script writes
node tools/shoot.cjs <folder>         # the home page, the menu and the "not found" page: phone 375 and laptop 1280, English and Arabic
node tools/shoot-form.cjs <folder>    # the franchise form, every answer it can give, with a test receiver on this computer
node tools/pages.cjs                  # shows the site the way the host does, to look at it by hand: http://127.0.0.1:8788/
```

Both checks have to end with `no problems`. They serve the site with `tools/pages.cjs`, which answers the way Cloudflare Pages does (short addresses, forwards, headers, the 404 page), and block every request to the outside. `PAGES=home,menu,lost` and `RUNS=en-phone,ar-phone,en-laptop,ar-laptop` limit a run, so the parts can run side by side (at most two at a time). What each check looks at is written at the top of its file. After that: accessibility (axe, 0 violations), and somebody looks at the screenshots in both languages.

The checks run in Chrome. Safari on a Mac and a real iPhone are looked at by a person.

## Fonts

Rakkas (English titles, all numbers and prices), Marhey (Arabic titles) and Rubik (everything that is read), all under the SIL Open Font License. The licences lie beside the fonts in `assets/fonts/licences/`. Lilita One is used by `/ask/` only.

## Kept, not used

701 of the 1,044 files under `assets/` (75 of 120 MB) are asked for by no page. Counted on 30 December 2026: every page walked through to its end, phone and laptop, English and Arabic, every name the pages and the style sheets hold, and every name the scripts put together. They belong to earlier versions of the site. A visitor never loads them, so they cost no speed; they only make the repository heavy.

| Folder | Files | What they were |
| --- | --- | --- |
| `assets/img/s/` | 306 | Dishes in a studio cut, plates, coals and the first pictures of films, all of earlier versions |
| `assets/img/h/` | 116 | Pictures of the set of still pages of 29 December |
| `assets/img/k/`, `assets/img/mankal/`, `assets/img/tpl/`, part of `assets/img/coal/` | 117 | Earlier mankals, coals and burning words |
| `assets/img/feed/` | 62 | Pictures of the Instagram wall |
| `assets/img/m/` | 28 | Photos of seven meals that no dish on the menu uses now |
| `assets/video/` | 43 | Films of earlier openings and scenes |
| `assets/fonts/` | 22 | Earlier letters |
| `assets/js/`, `assets/css/`, `assets/img/favicon.svg` | 7 | `first`, `menu-page`, `partner`, `places`, `site` (scripts), `site.css`, and the first tab icon |

Outside `assets/`: `story.html`, `locations.html`, `contact.html`, `franchise.html` and the same four in `ar/`, `content/`, and in `tools/` `build.cjs`, `build-pages.cjs`, `title-words.cjs`, `title-words.py` and `coal-line.py` made or were the pages of 29 December. `_redirects` forwards their addresses.

They stay until the team's leads agree to remove them, all in one go. Look at the names once more before that: something may have come back into use. Some names are put together by a script and stand nowhere in full (`film` in `core.js` adds `-sm`, `.mp4` and, for a browser without MP4, `.webm`).

## At launch

The launch needs the client's written approval and the written approval of all of the team's leads. Then:

1. Take the three "stay away" marks off: the `noindex` tag in the pages, the `X-Robots-Tag` line in `_headers`, the `Disallow` in `robots.txt`.
2. Put the site's own domain into `sitemap.xml`, `robots.txt`, `SITE` in `tools/arabic.cjs` and the lines in the head of the pages that need a whole address (`canonical`, `hreflang`, `og:`), and run `node tools/arabic.cjs`.
3. Forward the addresses of the old store (the list is in the project's files).
4. Take `ask/` off the site.
5. Confirm with Al Mankal what the site says: hours, prices, ratings, reviews, the story, the song and the film.
6. Decide where a franchise inquiry goes and fill in `ENQUIRY.endpoint`, or take the form off the page.
