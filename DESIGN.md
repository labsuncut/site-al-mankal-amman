# Al Mankal: design fundamentals

The rules every page of this site follows, so each refining round builds on the same ground.

**Status.** Written by Claude in round 1 (18 December 2026) from Basha Kishtaini's notes of that day, and rewritten in round 2 (19 December 2026) from his notes on the first build. The directions below marked *proposed* are Claude's reading of those notes; they stand once Basha says yes in writing, and change when he says so.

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

**Rule: a change of ground always travels along the fire's own order of colours, as one straight, soft, see-through gradient. Never an edge, never a wavy cut, never grey.**

```
char  >  deep red  >  blaze  >  ember  >  yellow  >  pale  >  warm white
```

A gradient may only step between neighbours on that line, in either direction. Yellow to white passes through pale. White to char heats up through yellow, blaze and deep red. Char to yellow lights back up through deep red, blaze and ember.

Round 2 (Basha, 19 December: "straight lines throughout, make it into a gradient, use transparency"; "there's a red line"; a solid yellow band on the menu page in Safari). The first build cut each veil with a texture through a two-layer CSS mask. Safari on a Mac does not draw the second layer, which left a hard band at every change of ground. **No masks anywhere now.** Each change is a plain block between two sections with one eased `linear-gradient`:

```html
<div class="melt to-cream" aria-hidden="true"></div>
<div class="melt heat-up" aria-hidden="true"></div>
<div class="melt heat-down" aria-hidden="true"></div>
```

| Variant | From, to | Where |
| --- | --- | --- |
| `.embers` | yellow to the page, over a bed of coals | Under the home hero (see Components) |
| `to-cream` | yellow to the page | Under each inner page's opening, under the kitchen |
| `heat-up` | the page to char | Into the charcoal scene (phones) and the sufra's dark table (laptops) |
| `heat-down` | char to yellow | Out of the charcoal scene into the kitchen |
| `heat-up to-foot` | the page to char | Above the footer on the menu, branches, franchise and 404 pages |

The block sits between the two sections it joins (never inside one), with `margin: -1px 0` so no hairline can show. Its first colour is exactly the ground above and its last exactly the ground below. A new section on a different ground gets one; it never gets a border or a hard cut. A photo meeting a ground fades into that ground's own colour (the franchise band: warm white above, char below). A card or a box that only holds text does not get an edge either: the story sits in a soft pool of light, not in a box.

`tools/shoot.cjs` measures every edge of every change of ground on every page: the rows of pixels on both sides must be the same colour.

### Grounds, top to bottom

Home: yellow header and hero, the embers, the page (menu; the sufra on phones), heat-up, char (the sufra's dark table on laptops, then the charcoal scene), heat-down, yellow (the kitchen), to-cream, the page (branches, story), the franchise photo, char footer.

Inner pages: yellow opening, to-cream, the page, heat-up, char footer.

## 4. Type

Basha, 19 December: "study the font of Al Mankal and match all of the fonts to it ... friendly to the eye, on the phone a suitable font, as for the laptop make it a bigger font"; "make Arabic words a bit bigger".

The logo's lettering is heavy, rounded, hand-cut capitals; the shop sign's Arabic is a heavy rounded kufi. So:

- **Display: Lilita One** (Latin, upper case) **and Lalezar** (Arabic). Lalezar is the Arabic face Lilita One's letters were drawn to sit with, so both scripts carry the same weight and roundness as the logo.
- **Text: Rubik**, one family for both scripts (rounded corners, friendly at small sizes).
- Self-hosted in `assets/fonts/`, SIL OFL. Barlow Condensed and IBM Plex Sans Arabic are no longer used by this template.
- **Size.** Everything is in `rem`. The root is 100% on phones, 106.25% from 1100 px and 112.5% from 1500 px, so the whole page grows on laptops. In Arabic the root is 108%, 114% and 120%.
- The hero title is always two lines and fills its column: the page measures the longer line and sizes the title from the column's width.
- **No small label over a heading** (the Taste Skill's suggestion, applied on Basha's word of 19 December). Section headings balance their lines (`text-wrap: balance`).

## 5. Motion

- **One orchestrated moment per screen.** The home page has two scenes the scroll walks through, far apart: the charcoal scene and the reels. Everything else stays quiet: chapters rise once, plates drift, buttons answer a press.
- Transform and opacity only. Never `transition: all`. Feedback runs 150 to 250 ms with `--ease-out`; longer times belong to the scene and the hero.
- Hover effects sit behind `@media (hover: hover) and (pointer: fine)`, so nothing stays stuck after a tap on a phone. Every control has a press state (`:active`) instead.
- Anything that follows the pointer (the magnet on buttons, the lens on the plates) moves through an easing step, never glued to the pointer, and only for a mouse.
- Films play only while on screen and only one at a time per section. A film of the restaurant plays forward at its own speed. The one place that plays forward and back is the charcoal scene, whose four shots are under a second long each in the source and are slowed to hold a beat.
- Reduce Motion: nothing pins, nothing drifts, the plates become rows that scroll sideways, the fire is one still frame, films rest on their posters, and everything stays reachable by tap or keyboard.
- Anything that moves by itself for more than five seconds can be paused (the plates have a pause button).
- Without JavaScript the charcoal scene is a still chapter with all four lines readable.
- Measure before pushing: a slow-phone trace (375 px, CPU slowed six times) of the page being scrolled, compared with `main`.

## 6. Components

**Buttons.** Big (56 px tall), pill shaped, the main one red with a solid deep-red edge under it that it presses into. With a mouse, buttons, the top bar's links, the language switch and the round controls lean a few pixels toward the pointer and fill with ink (Basha, 19 December: "more magnetic, bigger"). The same button never appears twice on one screen.

**Call.** Every Call control opens the sheet with the one number. Its handset rings (a short left and right shake) while a mouse is on it, and once each time it comes into view on a phone; when the hero's Call scrolls away, the Call in the phone bar rings once (Basha, 19 December).

**The hero** (`.hero`). The title on two lines with the word COALS lit from below; under it the **coal bar**: a trough of the restaurant's own coals (cut from its posts) that lights from one end to the other when the page opens, with the years since 1985 beside it ("41 years, still on" in 2026: a draft line, client-facing words need the founders' yes). Then one sentence, the two ways in (See the menu, Call) and where the restaurant is. On a phone the first screen is one piece: the film takes what is left between the header and the bar at the foot, so the title, the coal bar and both buttons show without a scroll.

**The hero film** (`#hero-mankal`). The restaurant's own reel, whole, playing from start to end and then again from the start (a founder's note of 18 December 2026: "make it play not boomarang"). No sound, no forward-and-back loop, nothing drawn over it. Cut above the film's logo mark and caption.

**The embers** (`#embers`). The change from the yellow top to the page (Basha, 19 December: "transition through a fire animation, fire on coals, the fire can be subtle"). A bed of the restaurant's own coals (`assets/img/s/embers-*.webp`, cut from its footage, edges already see-through) with a low flame over it. The flame is continuous noise in one small WebGL shader: no drawn shapes, half resolution, about thirty frames a second, only while on screen. Reduce Motion gets one still frame; without WebGL the coals and their glow stay.

**The whole table** (`.sufra`). Three belts of round plates (dish photo, name, price). Each belt drifts sideways by itself, one way and the next the other way; a finger or a mouse can drag it and let it glide; under a mouse it stops and the plates near the pointer grow like a lens; the arrow keys move it; one button pauses all three (Basha, 19 December: "bigger, move across the screen, when hovered over they magnify"). Dish photos stay whole.

**The charcoal scene** (`#fire`, *proposed*). Four beats cut from Al Mankal's own film: coals, chicken, puri, sides. On a screen that can pin, the stage sticks under the header and the scroll walks through the beats: the film crossfades with a short flare, the ember travels along the coal line to the word on the fire, and that word's sentence shows. A tap on a word jumps to its beat. Each beat is one clip in `assets/video/fire-<name>.mp4` and `.webm`, a poster and a tiny blurred backdrop. The words are `film_*` in `content.js`.

**See it before you taste it** (`#kitchen`). The restaurant's reels as a deck of cards on the brand yellow, shorter than before and without a list (Basha, 19 December: "remove the list ... when they scroll to a reel, it stops for a bit showing the reel and then it says something about the business"). The stage pins; the scroll stops once on each reel; that reel plays on top of the deck and, a moment later, one line about Al Mankal comes in beside it (`reel_say_*` and `reel_note_*` in `content.js`: draft lines, matched to what each reel shows). Arrows and a sideways swipe turn the deck too. The reels are `REELS` in `content.js`.

**The phone bar** (`.bar`). On phones, a bar at the foot with the three pages (Menu, Branches, Franchising) and Call in red; it marks the page you are on. Every control on a phone is at least 44 px in both directions.

**Social links.** Drawn only for the accounts filled in `BUSINESS` in `content.js` (`instagram`, `facebook`, `tiktok`, `snapchat`, `youtube`, `whatsapp`): named links beside "Follow Al Mankal", round icons in every footer. Paste the full `https://` address. An empty field draws nothing. Only verified accounts go in; never a guessed handle.

**The logo** is the restaurant's mark on its yellow disc.

## 7. Words and facts

Every word and fact lives in `assets/js/content.js`, English and Arabic. Nothing is invented: no reviews, hours, handles or claims that Al Mankal has not given or published. Never write "real" coals. Facts marked `CONFIRM` wait for Saif.

## 8. Before every pull request

1. `NODE_PATH=$(npm root -g) node tools/shoot.cjs <folder>` prints `no problems` (it also measures every change of ground for a line, switches the language on the page, walks both scenes and checks the phone bar).
2. axe (WCAG 2 A, AA and 2.2 AA) reports no violations on every page, phone and laptop, English and Arabic, with every chapter revealed.
3. Phone 375 and laptop 1280 screenshots in English and Arabic are saved with the project's files.
4. The `?v=` numbers on the CSS and JS links are bumped.
5. `noindex` stays until the launch is approved.
6. Basha reviews in Safari on a Mac. The cloud checks run in Chromium and in WebKitGTK (Safari's engine, but not Apple's own drawing code), so a fault that only Apple's drawing shows can still get through: say so in the hand-over, and never use a CSS mask with more than one layer.

## 9. Still to refine

The menu (Basha, 18 December: later, to match the page). Basha's verdict on round 2. Templates 2 and 3 are being rebuilt (section 10).

## 10. The three templates (18 December 2026)

**19 December 2026: Basha rejected templates 2 and 3 as built** ("not what I wanted at all ... don't just switch the colours ... different formats, nice structures, not the same thing different colour"). They are being rebuilt from a study of food websites, with every note of round 2 applied; the table below describes the first build and will be rewritten with them. Column 1 already differs: template 1 now uses Lilita One, straight gradients, moving plates and a deck of reels (sections 3 to 6).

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
