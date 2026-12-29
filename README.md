# Al Mankal Chicken Tikka: website preview

The bilingual showcase website of Al Mankal Chicken Tikka, founded on Gardens Street in Amman in 1985, built by FellowFlow. **This is a website preview, not a live site.** Three marks ask search engines to stay away until the launch is approved: the `noindex` tag in every page, `X-Robots-Tag` in `_headers`, and `Disallow` in `robots.txt`.

Plain HTML, CSS and JavaScript on Cloudflare Pages. No framework, no tracker, no third-party script, nothing to install, and nothing runs at the host. The pages are written by one small script (below) and kept in the repository as finished files.

| Address | What it shows |
| --- | --- |
| https://al-mankal-amman.pages.dev | The branch `main`. |
| https://claude-project-thread-w1p8k1.al-mankal-amman.pages.dev | The working branch: a change is looked at here before it is merged. The story questions (`/ask/`) live here too. |

The site as it stands was made on 29 December 2026 from Al Mankal's own written concept. The design before it, one page of chapters, and its rules are in the history of this repository (last commit `0d4015f`).

## The pages

Every page exists twice, in English and in Arabic, at its own address. The word in the band at the top changes the language and stays on the same page, branch, dish or section.

| File | English | Arabic | What it is |
| --- | --- | --- | --- |
| `index.html` | `/` | `/ar/` | The opening, where it began, the 40-year film, the signature, the branches, four dishes, the number, franchising |
| `story.html` | `/story` | `/ar/story` | The whole story, once |
| `locations.html` | `/locations` | `/ar/locations` | The nine branches: choose by name on the drawn map, or sort by distance |
| `menu.html` | `/menu` | `/ar/menu` | Every dish with its portion and price, and a search that forgives spelling |
| `contact.html` | `/contact` | `/ar/contact` | One number for orders and inquiries |
| `franchise.html` | `/franchise` | `/ar/franchise` | The case for a partner, and the inquiry form |
| `404.html` | any address that does not exist | the same under `/ar/` | The way back |
| `ask/` | `/ask/` | | The story questionnaire for the owner. Not part of the public site, and no page links to it |

On the English home page only, `first.js` sends a visitor to `/ar/` when they chose Arabic before, or when their browser speaks Arabic and they have not chosen yet. Nobody is ever sent away from the Arabic pages.

## Changing something

1. Change the word, the branch or the dish in its file (table below).
2. Run `node tools/build.cjs`. It writes the fourteen pages and `sitemap.xml` again. **Never edit those files by hand:** the next build would write over it.
3. Run the checks (below), look at the pages, commit everything together.

| To change | Open |
| --- | --- |
| A word, in English or Arabic | `content/copy.cjs`. Lines under `own` are Al Mankal's own wording, word for word: change those only when Al Mankal asks. |
| The phone number, the social accounts | `PHONE` and `SOCIAL` in `content/copy.cjs` |
| A branch: name, street, hours, photo, map listing | `content/branches.cjs`. Hours that are not confirmed stay `null`: the page then says to call, it never guesses. |
| A dish, a portion, a price, a menu section | `assets/js/menu-data.js` |
| Which photo belongs to a dish, the four dishes of the home page | `content/dishes.cjs`; the pictures are in `assets/img/m/` |
| Where a franchise inquiry goes | `INQUIRY.endpoint` in `content/copy.cjs`. It is empty, so the form checks the answers, keeps them, and says that it is not open yet. It never says that something was sent when it was not. |
| How a page is put together | `tools/build.cjs` (the frame, the home page), `tools/build-pages.cjs` (the other pages) |
| The look | `assets/css/site.css`; the reasons are in [DESIGN.md](DESIGN.md) |
| How the pages behave | `assets/js/site.js` on every page; `places.js`, `menu-page.js` and `partner.js` on one page each; `first.js` on the English home page |
| The picture a shared link shows | `assets/img/h/link-en-1200x630.jpg` and `link-ar-1200x630.jpg` |
| Where an old address leads | `_redirects` |

`business.json` holds the business's facts in the form the team's other tools read. When the phone, a branch or its hours change, change them there too.

A style sheet or a script gets a new address by itself when it changes (the build writes a number made from its content after `?v=`). **A picture or a film that changes needs a new name**: browsers keep the files in `assets/` for a day (`_headers`). The pages themselves are kept for one minute.

## Rules that Al Mankal and the founders have set

- **A showcase, not a shop.** The site shows the restaurant, its menu and its prices. It takes no order and links to no ordering service. Ordering is one call to the central number.
- **Real pictures only.** They are Al Mankal's own photographs and films, cropped and made lighter, never altered. A picture of today is never presented as one of 1985, and a picture of one branch never stands for another. A dish without a photo of its own is listed without one.
- **Nothing is invented**: no review, award, year, price, distance, opening hour or branch detail. What is not confirmed is left out.
- **The menu** has nine sections and 53 dishes. Prices, portions and names are the restaurant's own.
- **The song never starts by itself**, and a visitor's position is asked for only after a press, used on the visitor's own device, and neither sent nor kept.
- **Titles, descriptions, sharing data, structured data and routes belong to the two founders who look after search (SEO and GEO).** Ask before changing them.
- **Removing files needs a founder's yes.** See "Kept, not used".

## Addresses

Cloudflare Pages shows `story.html` at `/story` and `index.html` at `/`. `_redirects` sends the old addresses of this preview (`/t3/`, `/t2/`, `/templates`, `/branches`) on to the page that holds the same thing now. The code is 302, "for now", so no browser remembers it for good before the launch.

These names on the pages are addresses too and must not change, because links and shared addresses use them: the branches on `/locations` (`#gardens`, `#sweifieh`, `#tabarbour`, `#hay-nazzal`, `#abu-alanda`, `#marj-al-hamam`, `#sweileh`, `#aqaba`, `#jabal-al-nasr`), the sections of the menu (`#meals`, `#chicken`, `#sandwiches`, `#diet-meal`, `#jm3at-offer`, `#hot-appetizers`, `#cold-appetizers`, `#drinks`, `#sauces`), every dish (`#d-` and its number) and the franchise form (`/franchise#form`).

**`/ask/` must never be caught by a forward.** The owner's answers to the story questions are kept only in the browser they were written in, under exactly that address, until Send is pressed. Keep the folder and the working branch until the answers are in. It still uses a few files of the earlier design: `assets/css/base.css`, `assets/js/lang.js`, the Lilita One and Rubik fonts and `assets/img/s/logo-380.webp`.

## Checks before every pull request

```
export NODE_PATH=$(npm root -g)
node tools/build.cjs --check          # every page is what the build writes
node tools/shoot.cjs <folder>         # every page: phone 375 and laptop 1280, English and Arabic
node tools/shoot-form.cjs <folder>    # the franchise form, every answer it can give, with a test receiver on this computer
node tools/pages.cjs                  # shows the site the way the host does, to look at it by hand: http://127.0.0.1:8788/
```

The checks have to end with `no problems`. They serve the site with `tools/pages.cjs`, which answers the way Cloudflare Pages does (short addresses, forwards, headers, the 404 page), and block every request to the outside. `PAGES=home,menu` and `RUNS=en-phone,ar-laptop` limit a run, so that parts can run side by side. What each check looks at is written at the top of its file. After that: accessibility (axe, 0 violations), and somebody looks at the screenshots in both languages.

The checks run in Chrome. Safari on a Mac and a real iPhone are looked at by a founder.

## Fonts

Aref Ruqaa, Alegreya, Markazi Text and IBM Plex Sans Arabic, all under the SIL Open Font License. The licences lie beside the fonts in `assets/fonts/licences/`.

**The Arabic titles.** The letters of Aref Ruqaa climb along a word, and not every browser sets them at the right height. So every Arabic word that is set in it (titles, branch names, dish names) is also drawn as one piece inside `aref-ruqaa-words-700.woff2`; the text on the page stays text. When one of those words changes, run this and then the build:

```
node tools/title-words.cjs <a Python that has fonttools, brotli and uharfbuzz>
```

It lists the words in `content/title-words.json` and draws them from `aref-ruqaa-arabic-700.woff2`. `tools/shoot.cjs` names every word that is missing.

**Until a font has arrived**, a page uses the letters of the visitor's own device, set to the same width (`Read for now` and `Title for now` in `site.css`), so no line jumps when the font comes.

## Kept, not used

661 files (78 MB) of the earlier designs are drawn by no page any more. They stay until a founder says that they can go:

- the style sheets `main.css`, `polish.css` and `enquiry.css`, and the scripts `content.js`, `core.js`, `main.js`, `mankal.js`, `strip.js`, `enquiry.js`, `polish.js` and `pages.js`;
- the picture folders `assets/img/coal/`, `feed/`, `k/`, `mankal/` and `tpl/`, all of `assets/img/s/` but the icons and `logo-380.webp`, and `assets/img/favicon.svg`;
- in `assets/img/m/`, the seven meal pictures that no dish uses now (`meal-diet`, `meal-thigh`, `meal-rashmi`, `meal-kebab-biryani`, `meal-kebab-fries`, `meal-tawook-biryani`, `meal-tawook-fries`);
- every film in `assets/video/` but `open-lg`, `open-sm` and `wal-shu-zaman-*`;
- the fonts Archivo, Barlow Condensed, Figtree, Lalezar, Rakkas and Young Serif, the older files of IBM Plex Sans Arabic and Markazi Text, and Rubik 500 and 700.

`tools/coal-line.py` drew the coals of the earlier design and is not needed either.

## At launch

The launch needs the client's written approval and all three founders. Then:

1. Take the three "stay away" marks off: the `noindex` tag in the pages (`frame` in `tools/build.cjs`), the `X-Robots-Tag` line in `_headers`, the `Disallow` in `robots.txt`.
2. Put the site's own domain into `SITE` in `tools/build.cjs` and into `robots.txt`, and run the build.
3. Forward the addresses of the old store (the list is in the project's files).
4. Take `ask/` off the site.
5. Decide where a franchise inquiry goes and fill in `INQUIRY.endpoint`, or take the form off the page.
