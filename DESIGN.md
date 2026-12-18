# Al Mankal: design fundamentals

The rules every page of this site follows, so each refining round builds on the same ground.

**Status.** Written by Claude in round 1 (18 December 2026) from Basha Kishtaini's notes of that day. The directions below marked *proposed* are Claude's reading of those notes; they stand once Basha says yes in writing, and change when he says so.

**Order of authority.** Saif's asks and the founders' notes first, then this file, then the design skills (used as checklists, never as the brief).

## 1. What the site is

A showcase for Al Mankal Chicken Tikka (Gardens and Sweifieh, Amman). It shows the restaurant, the menu and the prices. It takes no orders and has no intro (Saif, 10 and 16 December 2026). The logo's yellow and red lead (founders' choice "Yellow leads", 11 December 2026).

Bar for every round (Basha): nothing heavy on the eye, colours that belong together, room to breathe, real things from the restaurant instead of drawn ones, no look of a generated site.

## 2. Colour

Only colours that are in the logo or come off the grill.

| Token | Value | Use |
| --- | --- | --- |
| `--yellow` | `#F5C518` | The leading ground: header, hero, each page's opening, the kitchen |
| `--red` | `#C8102E` | The one main action on a screen, prices, the lit word |
| `--teal` | `#8A0B20` | Deep red for small labels (reads on white and on yellow) |
| `--cream` | `#FFFCF4` | The page |
| `--sand` | `#FBEFC2` | Quiet cards on the page |
| `--char` | `#1A1410` | The dark of the grill: the charcoal scene, the laptop sufra table, the footer |
| `--ink` | `#241B15` | Text |
| `--ember` | `#FF8A2A` | Glow, the coal line, the ember marker |
| `--blaze` | `#E8501C` | Between red and ember on the heat ramp |
| `--pale` | `#FAE086` | Between yellow and the page: the first veil of a melt |

On yellow, small text is ink (`--ink`, `#3D2F10`) or the deep red, never the bright red: bright red on yellow measures 3.6 to 1, which is too weak for small text.

## 3. The heat ramp (*proposed*)

Basha, 18 December: the change from yellow to white "feels harsh"; he wants something that "oozes you into the next page", on the whole website.

**Rule: a change of ground always travels along the fire's own order of colours, through a soft melt. Never a straight edge. Never grey.**

```
char  >  deep red  >  blaze  >  ember  >  yellow  >  pale  >  warm white
```

A melt may only step between neighbours on that line, in either direction. Yellow to white passes through pale. White to char heats up through yellow, blaze and deep red. Char to yellow lights back up through deep red, blaze and ember.

### The melt component

```html
<div class="melt to-cream" aria-hidden="true"><i></i><i></i></div>
<div class="melt heat-up" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
<div class="melt heat-down" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
```

Each `<i>` is one flat colour of the ramp, cut at its top by a soft texture (`assets/img/s/melt-a.webp`, `melt-b.webp`, `melt-c.webp`: tileable, alpha only), so the next ground rises into the last one in veils, like heat off the grill. Where the browser can link animation to the scroll, each veil drifts up a little as the melt crosses the screen (transform only); elsewhere it rests in place.

| Variant | From, to | Where |
| --- | --- | --- |
| `to-cream` | yellow to the page | Under the home hero, under each page's opening, under the kitchen |
| `heat-up` | the page to char | Into the charcoal scene (phones) and the sufra's dark table (laptops) |
| `heat-down` | char to yellow | Out of the charcoal scene into the kitchen |
| `heat-up to-foot` | the page to char | Above the footer on the menu, branches, franchise and 404 pages |

The melt is the last child of the ground it leaves, the first child of the ground it enters, or sits right above the footer. A new section on a different ground gets a melt; it never gets a border, a plain two-colour gradient or a hard cut. A photo meeting a ground fades into that ground's own colour (the franchise band: warm white above, char below).

### Grounds, top to bottom

Home: yellow header and hero, melt, the page (menu; the sufra on phones), heat-up, char (the sufra's dark table on laptops, then the charcoal scene), heat-down, yellow (the kitchen), melt, the page (branches, story), the franchise photo, char footer.

Inner pages: yellow opening, melt, the page, heat-up, char footer.

## 4. Type

Barlow Condensed 800 (Latin display, upper case), Lalezar (Arabic display), Rubik (Latin text), IBM Plex Sans Arabic (Arabic text). Self-hosted, SIL OFL. Section headings balance their lines (`text-wrap: balance`), so no word is left alone on a line. One small label may sit over a heading; it is plain text, never a pill.

## 5. Motion

- **One orchestrated moment per page.** On the home page it is the charcoal scene. Everything else stays quiet: chapters rise once, cards deal in, buttons answer a press.
- Transform and opacity only. Never `transition: all`. Feedback runs 150 to 250 ms with `--ease-out`; longer times belong to the scene and the hero.
- Hover effects sit behind `@media (hover: hover)`.
- Films play only while on screen and only one at a time per section. A film of the restaurant plays forward at its own speed. The one place that plays forward and back is the charcoal scene, whose four shots are under a second long each in the source and are slowed to hold a beat.
- Reduce Motion: nothing pins, nothing drifts, films rest on their posters, and everything stays reachable by tap or keyboard.
- Without JavaScript the charcoal scene is a still chapter with all four lines readable.
- Measure before pushing: a slow-phone trace (375 px, CPU slowed six times) of the page being scrolled, compared with `main`.

## 6. Components

**The hero film** (`#hero-mankal`). The restaurant's own reel, whole, playing from start to end and then again from the start (a founder's note of 18 December 2026, from the founder who sent the film: "make it play not boomarang"). No sound, no forward-and-back loop, nothing drawn over it. Cut above the film's logo mark and caption.

**The charcoal scene** (`#fire`, *proposed*). Four beats cut from Al Mankal's own film: coals, chicken, puri, sides. On a screen that can pin, the stage sticks under the header and the scroll walks through the beats: the film crossfades with a short flare, the ember travels along the coal line to the word on the fire, and that word's sentence shows. The heading lights word by word as the scene arrives. A tap on a word jumps to its beat; a finger or pointer on the film fans the fire. Each beat is one clip in `assets/video/fire-<name>.mp4` and `.webm` (640 by 690, a few seconds, loops cleanly, no sound), a poster `assets/img/s/fire-<name>.webp` and a tiny blurred backdrop `fire-<name>-bg.webp`. The words are `film_*` in `content.js`. Cut clips above the film's watermark and captions.

**From the kitchen** (`#kitchen`, *proposed*). The restaurant's own reels on the brand yellow. One reel is in focus and plays; its neighbours wait dimmed at the edges. Arrows, the name and "2 / 5" sit under it; on laptops a numbered list sits beside it. The reels are `REELS` in `content.js` (file, names, seconds).

**Social links.** Drawn only for the accounts filled in `BUSINESS` in `content.js` (`instagram`, `facebook`, `tiktok`, `snapchat`, `youtube`, `whatsapp`): named links beside "Follow Al Mankal", round icons in every footer. Paste the full `https://` address. An empty field draws nothing. Only verified accounts go in; never a guessed handle.

**The logo** is the restaurant's mark on its yellow disc.

## 7. Words and facts

Every word and fact lives in `assets/js/content.js`, English and Arabic. Nothing is invented: no reviews, hours, handles or claims that Al Mankal has not given or published. Never write "real" coals. Facts marked `CONFIRM` wait for Saif.

## 8. Before every pull request

1. `NODE_PATH=$(npm root -g) node tools/shoot.cjs <folder>` prints `no problems`.
2. axe (WCAG 2 A, AA and 2.2 AA) reports no violations on every page, phone and laptop, English and Arabic, with every chapter revealed.
3. Phone 375 and laptop 1280 screenshots in English and Arabic are saved with the project's files.
4. The `?v=` numbers on the CSS and JS links are bumped.
5. `noindex` stays until the launch is approved.

## 9. Still to refine

The menu and the sufra (Basha, 18 December: later, to match the page). The small label over each heading (the Taste Skill check suggests removing them; it is a site-wide choice for Basha).

## 10. The three templates (18 December 2026)

Saif chooses one of three (a founder's note of 18 December 2026). Sections 2 to 6 above describe template 1. Templates 2 and 3 keep sections 1, 7 and 8 (what the site is, words and facts, the checks) and each has its own look, written at the top of its stylesheet. The three are meant to differ in every way a design can, so nothing is shared between their looks.

| | 1. The story (root) | 2. The menu card (`t2/`) | 3. The sign (`t3/`) |
| --- | --- | --- | --- |
| Lead colour | Yellow | White paper, red spine | Red |
| Shape | Melts along the heat ramp | Square paper, thin rules | Round: disc, pills, boards with round shoulders |
| Alignment | Words left, film right | Headings in the margin, lists beside them | The hero in the middle, big words across |
| Navigation | Top bar | Spine on laptops, tab bar on phones | Three round buttons and a full board of pages |
| Latin headings | Barlow Condensed 800 | Young Serif | Archivo, wide and black |
| Arabic headings | Lalezar | Markazi Text | Rakkas |
| The menu | Photo cards | Printed list, one photo follows | Shelves that are swiped |
| The whole table | Round plates in rows | Round plates in rows of eight | Three words pick a tray |
| Charcoal | A pinned scroll scene | Four stills in a row | Four big words switch one photo |
| Motion | The hero assembles, the scene scrolls | The cover photo changes, the list photo follows | The hero rises once, the board of pages opens from its button |

Rules that hold in all three: dish photos are shown whole; one phone number; nothing takes an order. In templates 2 and 3 also: no text sits on a photo or a film, every film plays forward at its own speed, and nothing fades in on scroll.

Open for the founder who leads design: in template 3 the hero film plays inside a disc, which cuts the film's corners (the other two show it or the dish photos whole).
