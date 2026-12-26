# Al Mankal: design fundamentals

The rules every page of this site follows, so each refining round builds on the same ground.

**How to read this file (26 December 2026).** The site is one design, "The chapters", which Al Mankal chose on 21 December 2026 out of three. **Section 21 is how the coals, the reels and the way from page to page stand now, section 20 the rest of the site; section 19 is the refinement just before them.** Sections 1 to 9 and 11 hold the fundamentals and the small details; sections 10 and 12 to 18 are the history that led here. Where two sections disagree, the later one stands. Until 25 December this design was "template 3" and lay in `t3/`: `t3/index.html` is now `index.html`, `t3/menu.html` is `menu.html`, `t3/t3.css` is `assets/css/main.css`, `t3/t3.js` is `assets/js/main.js`, `tpl-base.css` is `base.css` and `tpl-core.js` is `core.js`. Templates 1 ("The story") and 2 ("The counter") left the site that day; both stand in commit `a8e8ebd`.

**Status.** Written by Claude in round 1 (18 December 2026) from Basha Kishtaini's notes of that day, rewritten in round 2 (19 December 2026, night) from his notes on the first build, and again in round 3 (19 December 2026, midday) from his nine notes on round 2. The directions below marked *proposed* are Claude's reading of those notes; they stand once Basha says yes in writing, and change when he says so.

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
| `.embers` | yellow, down the heat ramp to the dark of the grill and its coals, then back up to the page | Under the home hero (see "The hearth" in Components) |
| `to-cream` | yellow to the page | Under the opening of the menu and franchise pages |
| `heat-up` | the page to char | Into the charcoal scene (phones) and the sufra's dark table (laptops) |
| `heat-out` | char to the page | Out of the charcoal scene, into the Instagram strip |
| `heat-up to-foot` | the page to char | Above the footer on the menu, franchise and 404 pages |
| `yellow-foot` | yellow to char | Above the footer on the Branches page |

The block sits between the two sections it joins (never inside one), with `margin: -1px 0` so no hairline can show. Its first colour is exactly the ground above and its last exactly the ground below. A new section on a different ground gets one; it never gets a border or a hard cut. A photo meeting a ground fades into that ground's own colour (the franchise band: warm white above, char below). A card or a box that only holds text does not get an edge either: the story sits in a soft pool of light, not in a box.

`tools/shoot.cjs` measures every edge of every change of ground on every page: the rows of pixels on both sides must be the same colour.

### Grounds, top to bottom

Home: yellow header and hero, the hearth, the page (menu; the sufra on phones), heat-up, char (the sufra's dark table on laptops, then the charcoal scene), heat-out, the page (the Instagram strip, branches, story), the franchise photo, char footer.

Inner pages: yellow opening, to-cream, the page, heat-up, char footer. The Branches page is yellow from top to foot (yellow-foot into the char footer).

## 4. Type

Basha, 19 December: "study the font of Al Mankal and match all of the fonts to it ... friendly to the eye, on the phone a suitable font, as for the laptop make it a bigger font"; "make Arabic words a bit bigger".

The logo's lettering is heavy, rounded, hand-cut capitals; the shop sign's Arabic is a heavy rounded kufi. So:

- **Display: Lilita One** (Latin, upper case) **and Rubik at its Black weight** (Arabic; named `Rubik Black AR` in the CSS and limited to Arabic letters). A founder, 19 December 2026 (evening): "I don't think the Arabic font is suitable, try matching both styles of fonts". Lalezar, the first choice, is a tall calligraphic poster face and sat oddly beside the round Latin title. Rubik Black is heavy, rounded and low like Lilita One, and it is the same family as the body text, so a heading and its paragraph are one hand in Arabic. `assets/fonts/lalezar-arabic-400.woff2` stays in the repo, unused.
- **Text: Rubik**, one family for both scripts (rounded corners, friendly at small sizes).
- Self-hosted in `assets/fonts/`, SIL OFL. Barlow Condensed and IBM Plex Sans Arabic are no longer used by this template.
- **Size.** Everything is in `rem`. The root is 100% on phones, 106.25% from 1100 px and 112.5% from 1500 px, so the whole page grows on laptops. In Arabic the root is 108%, 114% and 120%.
- The hero title is always two lines and fills its column: the page measures the longer line and sizes the title from the column's width.
- **No small label over a heading** (the Taste Skill's suggestion, applied on Basha's word of 19 December). Section headings balance their lines (`text-wrap: balance`).

## 5. Motion

- **One orchestrated moment per screen.** The home page has one scene the scroll walks through: the charcoal scene. Everything else stays quiet: chapters rise once, plates and the Instagram strip drift by themselves, buttons answer a press. (The reels were a second pinned scene until Basha's note of 19 December 2026: "don't make it via scroll".)
- Transform and opacity only. Never `transition: all`. Feedback runs 150 to 250 ms with `--ease-out`; longer times belong to the scene and the hero.
- Hover effects sit behind `@media (hover: hover) and (pointer: fine)`, so nothing stays stuck after a tap on a phone. Every control has a press state (`:active`) instead. A press is a short squeeze (transform), not only a fade.
- A chosen item's highlight is one shape that slides to the next choice (section 11). It never jumps, and it never travels when the row itself is drawn again.
- Anything that follows the pointer (the magnet on buttons, the lens on the plates) moves through an easing step, never glued to the pointer, and only for a mouse.
- Films play only while on screen and only one at a time per section. A film of the restaurant plays forward at its own speed. The one place that plays forward and back is the charcoal scene, whose four shots are under a second long each in the source and are slowed to hold a beat.
- Reduce Motion: nothing pins, nothing drifts, the plates become rows that scroll sideways, the fire is one still frame, films rest on their posters, and everything stays reachable by tap or keyboard.
- Anything that moves by itself for more than five seconds can be paused (the plates and each moving strip have a pause button).
- Without JavaScript the charcoal scene is a still chapter with all four lines readable.
- Measure before pushing: a slow-phone trace (375 px, CPU slowed six times) of the page being scrolled, compared with `main`.

## 6. Components

**Buttons.** Big (56 px tall), pill shaped, the main one red with a solid deep-red edge under it that it presses into. With a mouse, buttons, the top bar's links, the language switch and the round controls lean a few pixels toward the pointer and fill with ink (Basha, 19 December: "more magnetic, bigger"). The same button never appears twice on one screen.

**Gliding pills and a press you can see** (Basha, 19 December 2026, evening: "add tab pill glides to whatever buttons necessary"; "when clicking on a button make it look like it's being clicked, it just takes me to the page"). The top bar's pages (laptops) and the phone's bottom bar carry one pill each that rests on this page's link: in the top bar it follows the mouse in the brand's ink (the word turns yellow) and comes home when the mouse leaves; in both, it glides to the link that is pressed. A link to another page of the site is pressed first: it sinks, its row's pill glides to it, and the page opens about a fifth of a second later and fades in (a cross-page view transition where the browser has one). New tabs, links with a key held, other sites and places on the same page go at once; Reduce Motion goes at once. The page listens for touches so Safari on a phone shows the press of every button (`:active`). In `polish.js` and `polish.css`.

**Call.** Every Call control opens the sheet with the one number. Its handset rings (a short left and right shake) while a mouse is on it, and once each time it comes into view on a phone; when the hero's Call scrolls away, the Call in the phone bar rings once (Basha, 19 December). On a laptop, template 1's top bar holds one small Call that shows only while no other Call button or phone number is on screen (section 11).

**The hero** (`.hero`). The title on two lines; under it the years since 1985 in plain bold type ("41 years, still on" in 2026: a draft line, client-facing words need the founders' yes). Then one sentence, the two ways in (See the menu, Call) and where the restaurant is. On a phone the first screen is one piece: the film takes what is left between the header and the bar at the foot, so the title and both buttons show without a scroll. **No decorative photo bar under a title**: a trough of coals stood there in round 2 and Basha rejected it ("I don't like it at all", 19 December 2026).

**The hero film** (`#hero-mankal`). The restaurant's own reel, whole, playing from start to end and then again from the start (a founder's note of 18 December 2026: "make it play not boomarang"). No sound, no forward-and-back loop, nothing drawn over it. Cut above the film's logo mark and caption.

**The hearth** (`#embers`). The change from the yellow top to the page: the yellow heats down the ramp into a bed of charcoal, and the dark cools back up into the page. Basha, 19 December 2026 (evening, phone): the photo of coals "looks very out of place, make your own animated coals". **The coals are drawn in code now, no photo**: `assets/js/hearth.js` (its own file since 22 December 2026, so template 3 draws the same mankal; before that it was a part of `site.js`) draws the bed once, pixel by pixel, as packed lumps (each pixel belongs to the nearest of a scatter of points, so a cell is a lump and the seam between two cells is the fire showing through), seen in perspective (Basha, 19 December, evening: "make it look more deep, a bit more to it"): small and flat at the back, large at the front, the back hazed red by the heat. Each lump is lit as a rounded mass: ash grey where the air reaches its top, fire light on its underside, dark in the crevices, a scaly skin of fine cracks. Under the lumps lies a glowing floor that shows through the hollows between them and smoulders; now and then a patch flares and throws sparks, and a low glow wanders over the bed. **Small fires** (Basha, 19 December, evening: "how about we try a small fire emitting heat and fire"; this lifts round 2's "never a fake flame"): a few little fires along the bed, about one for every 1.7 bed-depths of width, each a stream of tongues of light born in a hot seam that rise, lean with the air, narrow and cool from white-gold through gold and orange to red. Each fire burns up and down on two slow waves of its own, so one dies down while another catches. Warm air rises off each one and fades before it reaches the yellow. **The mankal** (Basha, 19 December, evening: "like a mankal, a mankal is like a barbecue"): the bed lies in a steel trough drawn the same way, once. Its back wall stands behind the coals (dark steel lit orange from below, a rim along its top); a grate of three level rods runs across, thin at the back and heavier at the front, dark on top and lit by the fire underneath, each throwing a little shadow on the coals; the front wall hides the foot of the pile, hot along its rolled top edge, with a rolled rim at its foot, a faint brushed grain and a row of rounded air vents that glow with the fire inside and breathe with it. Drawing order: back wall, the glowing floor, the coals, their heat, the glow over the bed, flare-ups, the grate, the flames and the rising heat, then the front wall and its vents, then the sparks. The heat is three pictures of the same bed, each with its own idea of which lumps are hottest (seams, undersides, a crack across some lumps), breathing out of step (5.3 s, 7.1 s, 6.2 s), so the heat wanders; a few fine sparks rise and die before the yellow. The bed comes from a fixed seed, so it is the same on every visit; it is worked out about 8 ms per frame so the page never stalls, then fades in. Off screen it rests. Reduce Motion: the bed is drawn once and stays still. No script: the gradient alone. The old photo layers (`hearth-*.webp`) are unused and kept until a founder says they may go.

**The whole table** (`.sufra`). Three belts of round plates (dish photo, name, price). Each belt drifts sideways by itself, one way and the next the other way; a finger or a mouse can drag it and let it glide; under a mouse it stops and the plates near the pointer grow like a lens; the arrow keys move it; one button pauses all three (Basha, 19 December: "bigger, move across the screen, when hovered over they magnify"). Dish photos stay whole.

**The charcoal scene** (`#fire`, *proposed*). Four beats cut from Al Mankal's own film: coals, chicken, puri, sides. On a screen that can pin, the stage sticks under the header and the scroll walks through the beats: the film crossfades with a short flare, the ember travels along the coal line to the word on the fire, and that word's sentence shows. A tap on a word jumps to its beat. Each beat is one clip in `assets/video/fire-<name>.mp4` and `.webm`, a poster and a tiny blurred backdrop. The words are `film_*` in `content.js`.

**See it before you taste it** (`#kitchen`): the Instagram strip. Basha, 19 December 2026: "why are you making it so that the instagram part takes a whole page ... embed it naturally ... don't make it via scroll ... scroll on its own". Al Mankal's own posts and reels (`FEED` in `content.js`, pictures in `assets/img/feed/`) are one row on the page's own ground, about one tile high, between the charcoal scene and the branches. It moves by itself (`assets/js/strip.js`), stops under a mouse and under keyboard focus, a finger or a mouse can drag it, and a button stops it. A photo opens its post on Instagram; a reel plays without sound while it is on screen and has a sound button. Nothing pins and nothing waits for the scroll. In Arabic it moves the other way. With Reduce Motion it is a row that scrolls sideways by hand. The lines that once came in beside each reel are gone.

**Branches** (`branches.html`). Basha, 19 December 2026: "small lettering, phone number very small ... integrate the directions in a very clever way, make it stand on the same page as the first page"; "the inside al mankal, scroll the images ... all of these pages you could have made into one". One screen now holds everything: the title, the one number large (it calls), the two branches as two rows (the chosen one dark) each with a round red Directions control that opens the route in Google Maps, and the map of the chosen branch beside them (under them on a phone). Under that, the photos from inside the restaurant are a second strip that moves by itself (`INSIDE` in `content.js`). The same block stands on the home page. Phone round, 19 December 2026 ("I want the map to show for each branch in such an elegant and convenient way"; "the branches page can be compartmentalized a bit better"): three compartments with air between them. The second is one white card for each branch: its own map on top, then its name, street and hours with the round Directions control. Nothing is chosen any more, so nothing has to be pressed to see a map. On a touch screen a layer lies over each map (a thumb scrolling past is never caught inside it; a tap opens the branch in Google Maps); under a mouse the map is live. Templates 2 and 3 do the same on phones and keep the chosen-branch map on laptops. **The tours, in the branch cards** (Basha, 19 December 2026, evening: "merge it with the google maps box, make it minimal and easy on the eye"; "help SEO and GEO"). Each branch card holds its tour film beside its map (Gardens left, Sweifieh right; on a phone the film and map share the card half and half), then the branch name, its full address (an `address` element: street, area, Amman), hours and Directions. `branches.html` carries structured data: the restaurant, each branch as a Restaurant of its own with its address, map, phone and menu, and each branch's tour as a VideoObject tied to it. Earlier wording, kept for the record: **The tour** (Basha, 19 December 2026, evening: "there is a video strictly showing a tour of the branches, why didn't you put them in the branches section, a nice tour"): a fourth compartment under the photos, "Take the tour", with Al Mankal's own two walk-through films side by side (Gardens first: `reel-8`, the long bright hall behind the yellow sign; then Sweifieh: `reel-4`, two floors and a spiral stair; a founder's word, 19 December 2026). Each plays without sound while most of it is on screen, a tap stops it, the speaker turns its sound on. Each caption is the branch's name with one line on what the film shows.

**The foot** (`.foot`). *The small maps left the foot the same evening (section 13): each branch is now a pin, its street and a Directions button.* Basha, 19 December 2026: "very bland ... maintain the restaurant's brand identity ... maybe put an icon next to directions". The dark of the grill, entered through the fire gradient: the logo and name, the one number large in the brand yellow with its red handset disc, both branches each with a yellow Directions button that carries a turn arrow, and the socials as yellow buttons with their icons. Words on a yellow button are ink, never white. Phone round, 19 December 2026 ("Here too"): each branch in the foot carries a small map above its name and Directions button, fetched only when the foot comes near the screen.

**The phone bar** (`.bar`). On phones, a bar at the foot with the three pages (Menu, Branches, Franchising) and Call in red; it marks the page you are on. Every control on a phone is at least 44 px in both directions.

**Social links.** Drawn only for the accounts filled in `BUSINESS` in `content.js` (`instagram`, `facebook`, `tiktok`, `snapchat`, `youtube`, `whatsapp`): round icons at the top right of every page (Basha, 19 December 2026: "include all of their socials on the top right"), and named buttons in every foot. Instagram is `almankal` (a founder's word, 19 December 2026) and Facebook is `ALMANKAL`; the other four are empty until a founder gives the accounts. Paste the full `https://` address. An empty field draws nothing. Only accounts a founder or Al Mankal has given go in; never a guessed handle.

**The logo** is the restaurant's mark on its yellow disc.

## 7. Words and facts

Every word and fact lives in `assets/js/content.js`, English and Arabic. Nothing is invented: no reviews, hours, handles or claims that Al Mankal has not given or published. Never write "real" coals. Facts marked `CONFIRM` wait for Saif.

## 8. Before every pull request

1. `NODE_PATH=$(npm root -g) node tools/shoot.cjs <folder>` prints `no problems` (it also measures every change of ground for a line, switches the language on the page, walks the charcoal scene, checks the Instagram strip, the hearth, the Branches page, the Franchising page (its film, the four counting figures and both graphs) and the foot's pins, and checks the phone bar). `node tools/shoot-templates.cjs <folder>` prints `no problems` for templates 2 and 3. `node tools/shoot-form.cjs` prints `no problems` for the enquiry form in all three.
2. axe (WCAG 2 A, AA and 2.2 AA) reports no violations on every page, phone and laptop, English and Arabic, with every chapter revealed.
3. Phone 375 and laptop 1280 screenshots in English and Arabic are saved with the project's files. On a phone the first screen of every template shows its main button fully above the bottom bar, also on a short screen (667 high and 640 high, English and Arabic); `tools/shoot-templates.cjs` measures it for templates 2 and 3.
4. The `?v=` numbers on the CSS and JS links are bumped.
5. `noindex` stays until the launch is approved.
6. Sideways overflow is measured against the real screen width, in English and Arabic, at 320 to 430 px: a phone browser quietly widens its own window when something sticks out, which hides the fault from a plain overflow test (found 19 December 2026 in the top bar of templates 2 and 3). A moving strip is also tested in Arabic for empty stretches.
7. Basha reviews in Safari on a Mac. The cloud checks run in Chromium and in WebKitGTK (Safari's engine, but not Apple's own drawing code), so a fault that only Apple's drawing shows can still get through: say so in the hand-over, and never use a CSS mask with more than one layer.

## 9. Still to refine

The menu (Basha, 18 December: later, to match the page). Basha's verdict on round 3. The accounts for TikTok, Snapchat, YouTube and WhatsApp, and the opening hours, are still to come from Al Mankal. So is the destination of the Franchising form (a WhatsApp number or an inbox: a founder, 19 December 2026, left it open to discuss with Saif), and Al Mankal's word on whether and how it franchises: every line of that page is a draft.

## 10. The three templates (rebuilt 19 December 2026, put in order the same day)

Saif chooses one of three (a founder's note of 18 December 2026). The first build of templates 2 and 3 changed colours and type; Basha rejected it on 19 December 2026 ("not what I wanted at all ... don't just switch the colours ... different formats, nice structures, not the same thing different colour"). The rebuild keeps ONE look in all three and changes only the format.

Round 3 (Basha, 19 December 2026, midday): templates 2 and 3 were "extremely unorganized ... chaotic"; "first they see an introductory page, then they see like a menu with a small like side signature counter"; "you don't jump from on the coals to the signature"; "apply every single subtle change to all the templates"; "look at ready made templates and possibly apply ideas from it".

**One order in all three templates.** The introduction (the title, one sentence, See the menu, and Al Mankal's reel, which is an introductory reel), then the menu with the small signature counter at its side, then cooked over charcoal, then the Instagram strip, then the two branches, then the story, then franchising, then the foot. Each part has one job and nothing appears before it is introduced.

**What all three share** (sections 2 to 7 above): the brand colours (yellow leads, red for the one main action, cream, the dark table), the type (Lilita One, Rubik Black for Arabic headings, Rubik), 56 px buttons with a solid edge, the Call button that rings, the language button, the socials as round icons at the top, straight eased gradients between grounds and no masks, dish photos shown whole, films that play forward at their own speed, the Instagram strip that moves by itself, the branches block (the one number large, two rows, Directions, the map), the branded foot, one phone number, nothing that takes an order, and the same words, menu, prices and photos from `content.js` and `menu-data.js`. Templates 2 and 3 take these from `assets/css/tpl-base.css`, `assets/js/tpl-core.js` and `assets/js/strip.js`.

**What differs is the format.**

| | 1. The story (root) | 2. The counter (`t2/`) | 3. The chapters (`t3/`) |
| --- | --- | --- | --- |
| Format | One long page that unfolds scene by scene | A split: one side is a stage that stays, the other side scrolls | Full screens, one chapter each, that settle into place |
| First screen | The title and the restaurant's reel | The reel on the stage, the title and one sentence beside it | The title and one sentence, the reel beside them |
| The menu on the home page | Photo cards by section, then moving belts of plates | The nine sections as rows; the stage beside them is the signature counter (one plate with its price, chosen by six small ones) | A contents page: each section's name, a dotted leader, its count of dishes; the signature counter in a panel at its side |
| What the stage or side shows | (no stage) | One subject for each part: the reel, the signature plate, the grill film being read, a photo for Instagram, the map of the chosen branch, the storefront | The chapter names and the socials down the side |
| Instagram | A strip between two sections | A strip inside the scrolling side | A band between two chapters, not a screen of its own |
| Navigation | Top bar | Top row of four pages inside the scrolling side; bottom bar on phones | The chapter names down the side on laptops; bottom bar on phones |
| The menu page | Cards by section | Rows with prices, one sliding row of section names, the stage follows the row | Two columns of dishes, the section names down the side (a sliding row on phones), a dish opens large |
| Phones | One column, same order | The stage on top, then the page; the signature dishes are a small row, a tap opens one large | The reel over the title, one chapter after another, the films slide sideways |
| A phone's first screen | Title, years, one line, both buttons | The reel (it takes the height that is left, never under 150 px), the title, the years, one line, the button, then the places | The reel over the title, the years, one line, the button, then the places |
| Pages | Home, Menu, Branches, Franchising | Home, Menu, Branches, Franchising | One page of chapters, plus the Menu |

**Where the order and the formats come from.** Reading of 19 December 2026. The pages of the ready-made templates and guides could not be opened from the build machine (its network does not allow those sites), so this rests on search summaries of them, the October 2026 scores of 31 food sites in the project files, and Fuel's site. What the ready-made restaurant templates agree on, and where it is used here:

- A one-page restaurant site gives each section one role, in the order hero, specialities, menu, story, pictures, location, contact (Nicepage's guide to its one-page restaurant templates). Used: the one order above.
- A side list keeps the visitor aware of where they are in that order (the same guide; Framer lists a restaurant template under "Sidebar"). Used: template 3's list of chapters.
- The menu grouped by category with name, description and price (Framer's Restura and Restroo listings; Squarespace's Juniper). Used: both menu pages; the contents page with dish counts in template 3.
- A split layout where one half stays and the other scrolls (Lay Theme's split-screen tutorial; Designmodo's restaurant template). Used: template 2.
- Location details early, and a foot with location, contact and socials in columns (Squarespace's Hemlock, Auburn and Hill, as described in reviews). Used: the places line in the introduction, the branded foot.
- A locations block for several addresses with maps (Framer's The Burger and Bennys Burgers listings). Used: the branches block.
- An Instagram-style gallery strip (Framer's Restura listing). Used: the strip.
- One action that stays on screen (Framer's Ristorante listing: a floating reservation button). Used: Call, on the stage, in the side list, and in the phone bar.

Not taken, because the facts do not exist yet or the site must not do it: opening hours tables (hours are not confirmed), testimonials (no reviews are invented), reservations and online ordering (Saif: showcase only).

Template 3, the side list: each name takes the colour that reads on the ground behind it. The fire bands around the dark chapter and above the foot have a narrow strip where neither dark nor light words reach 4.5 to 1; a name crossing that strip steps out for that instant and returns in its other colour. The strip's position is measured from the gradients (`BAND_IN`, `BAND_OUT`, `BAND_FOOT` in `t3/t3.js`): change the gradient colours and those numbers must be measured again.

The names "The story", "The counter", "The chapters" and the lines on `templates.html` are drafts until all three founders approve them.

Kept in the repo, unused, until a founder says they may be deleted: the fonts of the first build (Young Serif, Markazi Text, Archivo, Rakkas; Figtree is still used by `templates.html`), the coal-bar and first embers pictures (`coalbar-*.webp`, `embers-*.webp`), and the reel-deck words (`reel_say_*`, `reel_note_*`).

## 11. The small details (19 December 2026)

A founder sent a reel, "10 small details that make a website feel expensive", with the words "Apply these where u seefit, not saying u must apply all but definitely use them and save them for future projects". The recording was read as still pictures only (no sound). The ten are kept in the project's notes for every later site. They sit under the rules above: one orchestrated moment per screen, transform and opacity only, hovers only for a mouse, nothing that sells.

What each one became here, in all three templates. The code is `assets/js/polish.js` and `assets/css/polish.css`, linked last on every page; without the script every page looks and works as it did before.

| # | The detail | On this site |
| --- | --- | --- |
| 1 | Button squeeze | Already on every button, tab, round control and bar item. Added where a press only faded: the big phone number, the top bar's links, template 2's section chips, template 3's section names and side list, the back-to-top disc, the sheets' close button, an unchosen branch row. |
| 2 | Loading shimmer | A frame whose picture is still on its way after a moment carries one light sweep, and the picture fades in when it lands. A picture the browser already has shows at once. After twelve seconds the sweep gives up, so no picture is ever left hidden. |
| 3 | Basket fly | Not used. The site is a showcase and nothing is bought on it (Saif). Kept for a site that sells. |
| 4 | Sticky Book bar | Phones already carry Call in the bottom bar, template 2 in its stage, template 3 in its side list. Template 1 on a laptop had Call only in the hero: now one small red Call stands in the top bar's free space and shows only while no other Call button or phone number is on screen, so the same button never stands twice in view. It keeps its place whether it shows or not, so the bar never shifts. Under 1100 px it is the red disc alone. |
| 5 | Instant form tick | In the Franchising form (section 12): a green tick lands in a field the moment its answer is good. A mistake is named only after the visitor leaves the field or presses Send, never while they are still typing. |
| 6 | Sliding tabs | One shape sits behind the chosen item and slides to the next: the red pill of the menu's categories (template 1, home and menu page), the dark pill of template 2's sections, the red line under template 3's section names on a phone, the dark ground of the chosen branch (templates 2 and 3 on a laptop; on phones, and in template 1, each branch is a card with its own map and nothing is chosen), the red ring on the six signature plates (templates 2 and 3). The pill is three pieces, two round ends and a middle that stretches, so only transform moves and the ends stay round. A row that is drawn again (a search, the other language) does not travel: the shape is simply there. Under a mouse the chosen tab no longer leans, so its name stays on its pill. |
| 7 | Count-up numbers | The year 1985 in the story counts up once as it comes into view, now in templates 2 and 3 as it already did in template 1. One number per page, never a row of counters. Mahmoud's rule of October 2026 (drop a count-up when the fact is said elsewhere) is the founders' to apply here. |
| 8 | Scroll reveal | Template 1's chapters already rise once. In templates 2 and 3 only a section's title and its first line rise once, and only those that start below the first screen. Not every element fades in: that is on the anti-generic list. |
| 9 | Send to sent | In the Franchising form (section 12): the red Send button turns to Sending with three dots, then to a dark Sent with a yellow tick, and then the confirmation takes the form's place. It only ever says Sent after the destination has accepted the enquiry. |
| 10 | Filling heart | Not used. Nothing is liked or saved on the site. Kept for a site with favourites. |

With Reduce Motion on nothing travels and nothing sweeps: the highlight is where it belongs, pictures appear, the year is the year and titles are simply there.

`tools/shoot.cjs` and `tools/shoot-templates.cjs` measure these on every run: each highlight sits on its chosen item, the top bar's Call shows only while no other Call is in view and stands clear of the name and the links, no title is left waiting to rise, the year reads 1985, and no picture is left behind its sweep.

## 12. The phone round (19 December 2026)

A founder walked the preview on an iPhone and sent seven notes ("Btw this round is on the phone"). What each became:

| The note | What changed |
| --- | --- |
| The fire band "still looks very unnatural ... animate the coals and fire, make it more subtle and more natural" | The hearth's glow is three layers cut from the coal picture, each breathing at its own pace; finer sparks; softer edges (section 6, The hearth). |
| The film: "drag a tad bit more down ... more transparent ... merge it with the solids" | On a phone the hero film reaches further down behind the title and fades out through a long wash of the brand yellow, so there is no edge between film and colour. The title keeps a yellow halo so it reads over the last of the film. |
| "I want the map to show for each branch" | Each branch is a card with its own map (section 6, Branches). |
| The foot: "Here too" | A small map for each branch in every foot. (Taken out again that evening on the founder's word: section 13.) |
| "The branches page can be compartmentalized a bit better" | Three compartments: the title and number, the two branch cards, the photos. |
| The franchise page: "a complete new organized and extremely convenient presentable way of allowing customers or leads to get in contact ... a form like we did with Beat FM ... what Al Mankal has to offer as well as calling for action" | The page is rebuilt around one action (below). |
| Template 2 on a phone: "integrate the yellow into the website and change the current yellow to the video" | The boxed film in a yellow block is gone: the picture runs edge to edge under the top bar and melts into the page, and the yellow lives in the top bar's wash and the melt. Every page of template 2 opens this way; its menu page opens without a picture. |

**The Franchising page.** One job: turn a reader into an enquiry. In order: the title and one sentence, one red button ("Send an enquiry", it goes to the form) with the phone number beside it for those who would rather talk; what a partner would carry, as three figures the site already holds (the years since 1985, the two branches, the dishes on the menu: never an invented fee, term or promise); how it goes, in three steps; the form. On a laptop the steps stay beside the form.

**The form** (`.enq-box`; `assets/css/enquiry.css`, `assets/js/enquiry.js`). Three answers are needed (name, phone, where the person would open) and two are optional (have they run a restaurant, anything else). Rules it keeps:

- Every field is at least 56 px tall with 16 px text, so iPhone Safari never zooms in; the phone field opens the number pad; Enter moves to the next field.
- A good answer gets its tick at once. A mistake is named under its field, in words, only after the visitor leaves the field or presses Send; the first wrong field then takes the cursor.
- Send, Sending, Sent, then a confirmation in the form's place. Sent is shown only when the destination has accepted. A refusal says so and leaves Send ready. With no destination set it says the form is not switched on yet and gives the phone number.
- Phone numbers typed in Arabic digits are accepted and passed on in Latin digits. An unseen field catches robots.
- Nothing is stored on the device. Nothing leaves the page today, because no destination is set (`ENQUIRY` in `content.js`).
- With Reduce Motion on, the tick and the button change without movement.

**Not verifiable from the build machine:** Google's map tiles (its network cannot reach Google, so the map boxes are empty in every capture here), how Google's own name card sits inside the small maps, and the look in Safari on an iPhone.

## 13. The evening round (19 December 2026)

A founder sent nine more notes from the phone that evening, with videos and photos from Al Mankal's Instagram (kept in the project files under `al-mankal/photos/founders-2026-12-19/`, with a README). Two sessions worked from those notes on this branch and their work was joined: one drew the hearth in code, put the two branch tours on the Branches page (first as a part of their own, "Take the tour", then inside each branch's card beside its map) and added the posts to the Instagram strip; the other did the rest of this table. What each note became, in all three templates unless the row says otherwise:

| The note | What changed |
| --- | --- |
| "In the franchise, make the numbers move, like when you enter it starts counting" | Every figure waits at 0 and counts up once, the first time it is on screen (`enquiry.js`, eased, at most 1.7 s). Screen readers get the final figure only; with Reduce Motion the figures stand still. |
| "Put more numbers up, use graphs if possible" | A fourth figure (the menu's sections) and two graphs drawn from facts the site already holds: the years from 1985 to this year as a line with a glowing ember at today, and the dishes in each of the nine menu sections as bars, longest first. No fee, term or forecast is shown, because Saif has given none. |
| "Match the enquiry box to the aesthetic of the website" | The form is a brand panel: yellow with a solid darker edge like the site's buttons, its title in the display face, white fields with an ink line, the red Send. On template 3's yellow chapter the panel is the dark of the grill with a yellow title (`.enq-box.dark`). |
| "I still don't like the coals here, try making them your own, cartoonish" (and, in the other session, "make your own animated coals") | The hearth under the home hero is drawn in code, not photographed: `site.js` draws a bed of packed charcoal lumps on the canvas, with ash on their tops and fire in the seams, and three heat pictures breathe out of step (section 6, The hearth). A second drawing made the same evening (flat cartoon lumps with flames, six small SVG files from a generator) is not on the page; it is kept in the project files under `al-mankal/alternatives/cartoon-coals-2026-12-19/` for a founder to choose between the two. The hearth photos stay in the repo, unused. Template 1 only (the other two have no hearth). |
| "Remove the Google Maps thing from the footer, just include it where it belongs ... or add a small indicator showing the location" | No map in any foot. Each branch there is a round red pin with its name and street (it leads to that branch's card and map: the Branches page, or the Branches chapter in template 3) and its Directions button. The maps live with the branches. |
| "Do the same thing we did but for the Arabic font ... try matching both styles of fonts" | Arabic headings are Rubik Black (section 4). |
| "For inside the restaurant make the images form continuity and make them bigger while they slide" | The band is one unbroken ribbon: no gaps, no rounded corners, taller than before, and each picture grows a little as it crosses the middle (`.strip.joined`, `strip.js`). Template 1's Branches page shows the two branch tours inside the branch cards, each beside its branch's map (`.place-tour`: a "Tour" tag, a play button and a sound button), so its band holds the nine photos. Template 2's cards have no film, so there the two tours play inside the band, without sound. Template 3 has no such band. |
| "I don't like this photo, maybe I find a reel on the franchise" | The Franchising page opens with a short silent film cut from the founders' two branch tours: the yellow shopfront, a dining room, the red shopfront, the other dining room (`assets/video/shop.mp4`, 9.7 s, loops). Templates 1 and 2 (template 3's Franchising chapter never had a picture). |
| "Menu photos strictly use the Google Drive ... videos will be very useful ... no need to use all" | See the rule below. Used: both branch tours (template 1's branch cards, template 2's band, the Franchising film), and in the Instagram strip 19 more posts (`ig-13` to `ig-31`) and two more reels (`reel-6`, a family table at home; `reel-8`, one of the tours). Not in the strip: `reel-7` (the family meal), because it ends on a price and Saif asked for a site that shows and does not sell; its files are in the repo and a founder may put it back. Not used at all: the reel of a man and a boy eating. |

**The menu photo rule.** A dish on the menu shows a photo only from the set Saif sent through Google Drive (`assets/img/menu/st-*`). A meal that has no photo of its own shows the Drive photo of its first dish; a dish with no fitting Drive photo shows the logo tile. Photos taken from Instagram or the delivery store never stand for a dish. Nine dishes have no photo today.

**Names to avoid in new parts.** `.band`, `.bar`, `.film` and `.in` already mean something on these pages (the home photo band, the phone's bottom bar, the hero film, a reveal). The new parts are `.joined`, `.mb*`, `.shopfilm` and `.drawn`.

**Words that are drafts** (a founder approves them before Saif reads them): the two graph titles and their lines, "sections on the menu" and its line, "A walk through Al Mankal", the "Tour" tag on the branch cards, the two full addresses ("Wasfi Al Tal Street, Amman", "Ali Al Sarayreh Street, Sweifieh, Amman"), and the labels of reels 6 to 8. ("Take the tour", its line and the two tour captions left the site when the tours moved into the cards.)

**The tours are named.** `reel-8` (one long, bright hall) is Gardens and `reel-4` (two floors and a spiral stair) is Sweifieh: a founder's word of 19 December 2026, given in the other session. Each tour stands in its own branch's card on template 1; template 2's band reads the names to screen readers.

**Open question.** Whether Al Mankal offers franchises at all, and on what terms (Saif).

**Not verifiable from the build machine:** the look in Safari on an iPhone (the drawn coals and the counting figures most of all), Google's map tiles, and the films as moving pictures with sound (they were checked as still frames).

## 14. The late-evening and night round (19 to 20 December 2026)

A founder walked template 1 on a Mac, in Safari, and sent one note at a time. Each note, in the founder's words, and what it became. Unless a line says otherwise, the change is in all three templates.

| The note | What it became |
|---|---|
| "The video does not ooze into the page in the desktop version" | Template 1's hero film on laptops has no frame: it fills the hero's far side and melts into the yellow on every edge with eased gradients (no mask). Templates 2 and 3 keep their film as a framed subject on laptops, because that frame is their format; on phones all three melt. |
| "I love the mankal, but ... too straight, too uniform, make it a tad more realistic", then "you just made the outlines wavy, that looks like an optical illusion, make it straight" | The trough is ruled straight: rims, five rods, vents of one size on one line, two rivets at each joint. The realism is in the coals: blocky lumps of charcoal with ash on their tops, some burning, after the restaurant's own film of its coals. **Lesson:** "more realistic" meant the material, never a bent outline. |
| "Use coals from Google or more inspiration" | No picture was taken from Google or any other site (they are not ours to use). The reference is Al Mankal's own film. |
| "This image isn't in the right layout" (Chicken Pouri) | The shop photo is shown whole inside its card. |
| "Add a logo on the inquiry of the franchise page", then "make this logo bigger and like on the corner ... a stamp" | The logo is a stamp on the enquiry box's corner: large, half over the edge, turned a few degrees, with a paper ring, a red line and a solid step shadow (`.enq-logo` in `enquiry.css`). The box keeps room above it wherever it follows other things in one column. |
| "This looks crooked" (the Branches pill in the top bar) | The pill sits exactly behind its word. |
| "This looks very robotic" (the Branches cards), with Beat FM's Shows page as the model; "make the location a bit smaller compared with the reel ... one right one left" | No cards. Each branch is a row: its tour film large on one side; its name, street, hours, a smaller map and Directions on the other. The second row mirrors the first. Nothing is chosen any more (`.place-pick` and `.on` are gone). Template 2 on a laptop plays the tour of the row being read on its stage. |
| "I want coal lines that we originally had running alongside the edges and remove the lines that separate", then "make this line like the coal line you had that was originally under the title" | The dividing hairlines are gone. Along each edge of the photo band runs the fire line (`.emberline`): a thin bed of coals that flickers, drawn once from end to end with a live ember at its tip, along the top and back along the bottom. **Lesson:** "the coal line we originally had" is the round-1 fire line that stood under the hero title, not a row of lumps. |
| "Place the number in a more convenient spot" | The one number stands large directly under the Branches title. |
| "Remember the Apollo review feature ... good reviews scroll past" | A strip of paper slips that passes by itself (`REVIEWS` in `content.js`; `Strip.says`). It stays hidden while `REVIEWS` is empty. Reviews go in word for word, with the guest's first name and where the review stands; none is ever made up. Filled on 20 December 2026 with seven five-star reviews from the two branches' Google listings (a founder's screenshots of Google). Google showed most of them cut short, so each stands from its first word to the end of a whole sentence and its slip ends with three dots (`more: true`). Left out on purpose: a review Google had translated, reviews cut in the middle of a sentence, one whose next words were a complaint, one by someone with the owner's family name, and reviews that name a member of staff (ask Al Mankal first). Both check tools now test the slips against `REVIEWS`. |
| "Make this icon the Al Mankal logo" | The tab icon is the logo (PNG, which Safari needs) on every page. |
| "What do you mean you don't know the hours" | Sweifieh: every day 11 AM to 11:30 PM (Google, 19 December 2026). Gardens: every day 1 PM to 11 PM (Google, a founder's screenshot of the week of hours, 20 December 2026). Both wait for Al Mankal's word before launch. |
| "This is a very cool idea, but unnecessary, try looking for a different statistic" (the bar chart of menu sections) | Each branch's rating on Google as five stars, with the number of reviews, the source and the date (`RATED` in `content.js`: Sweifieh 4.3, about 1,000 reviews; Gardens 4.1, about 3,000; read on 19 December 2026 from a founder's screenshot). To confirm before launch, and to refresh when the numbers change. |
| "Apply every note to the other templates ... fix the organisation and hierarchy first ... you can't jump straight to signatures without easing into the menu" | Template 2: the menu's sections come first, then a small row of signature dishes. Template 3 already read in that order. Both took the branch rows, the ratings, the stamp and the reviews strip. |
| "Put the reviews under the salads and sides" (20 December 2026) | Template 1: "What guests say" stands right under the whole table, whose last row is "Salads and sides", and before the charcoal scene. From 900px it lies on the same dark table (white slips, light title); on a phone it is on the page's cream, and the melt into the charcoal scene follows it. Templates 2 and 3 have no such row, so there the reviews close the menu part: after the signature dishes in template 2, across both columns under the menu chapter in template 3. Both check tools test the place. |
| "On the phone the reel isn't playing, the one you see when you enter", then "it does play but not all the time and not every time" (20 December 2026) | In the cloud's tests the opening film played at phone size in all three templates, so no single fault was found; what was missing is a second try. A phone may refuse to start a film by itself (an iPhone in Low Power Mode does, and so do some apps' own browsers), and it may stop one. Before, a refused or stopped film stayed still. Now: (1) a refused film asks again at the visitor's first touch, click or key, twice shortly after the page opens, and when the page comes back to the front (`polish.js` sends `filmwake`; each film listens only while it waits); (2) a film the phone stopped by itself starts again, four times at most by itself and after that at the next touch; (3) the opening film is fetched again if it broke off on a weak connection; (4) template 2's stage film stops while the stage is off screen and goes on when it is back (on a phone the stage scrolls away); (5) templates 2 and 3 load the lighter cut of the opening reel on phones, as template 1 does. With Reduce Motion on, the film still rests on its first picture by design. A real iPhone cannot be tested from the cloud: a founder checks it on the phone. |

**Names.** The fire line is `.emberline` (`.bed`, `.tip`, `.back`, `.wait`, `.on`). The stars are `.rated`, `.rt*`, `.st`, `.st-on`. `.coals`, `.mb*` and `.place-pick` no longer exist. `assets/img/s/coal-line.webp`, `coal-glow.webp` and `tools/coal-line.py` are no longer used; they stay in the repository until a founder says they may go.

**Words that are drafts** (a founder approves them before Saif reads them): "Rated by guests on Google", its line with the date, and "about {n} reviews". The choice of reviews on the slips is a draft too: Al Mankal agrees to the list before launch.

## 15. Template 3 is the one (21 to 22 December 2026)

A founder's word on 21 December 2026: Saif agreed on template 3, "The chapters". The ask: "bring it up, apply every single minor detail we have already agreed on in template 1 ... take a look at it, organize it, apply correct hierarchical principles so we can properly start reforming". Template 3 was opened at a phone and a laptop size, in English and Arabic, with Reduce Motion, and in WebKit (Safari's engine), and compared with template 1 part by part. Templates 1 and 2 and `templates.html` stay in the repository until a founder says they may go (deleting files needs a founder's yes); template 3 still lives in `t3/`.

**A fault found on the way, in all three templates.** Since 19 December the phone's bottom bar (the pages and Call) was not pinned to the window: it lay at the end of the page, so a visitor on a phone had no Call within reach until the very bottom. The cause: the gliding highlight (`polish.js`) gives every row it serves the class `.gl`, and `.gl { position: relative }` in `polish.css` overrode the bar's `position: fixed`. The fix is one rule, `.bar.gl { position: fixed; isolation: isolate; }`: a pinned box holds the gliding pill just as well. The checks did not catch it because they measured the bar wherever it stood. Both tools now test that the bar's foot is the window's foot, at the top of the page and after scrolling (`tools/shoot.cjs`, `tools/shoot-templates.cjs`). The lesson for every site: test a pinned thing against the window, not against itself.

**What template 3 took from template 1.**

| Part | Before | Now |
|---|---|---|
| The opening's title | Two plain lines of one size | Template 1's title: two lines, each fitted to the column's width by measuring (`fitTitle` in `t3.js` sets `--fit`; the size is `100cqi / --fit`), with the one lit word ("coals", "الفحم") in the fire's colours, breathing slowly (`litTitle`; the full sentence is the title's `aria-label`). It is the largest type on the page. |
| The opening's film | A framed panel with rounded corners on laptops; a band on phones | No frame. On laptops the reel fills the far side of the first screen and melts into the yellow on every edge with straight eased gradients (no mask); on phones it runs edge to edge under the top bar and the title stands on its soft lower edge, as in template 1. |
| The opening's button | "See the menu" opened `menu.html` | It goes down to the menu chapter on the same page (a down arrow), so the page is read in its order. The full menu page is one step further, from the menu chapter. |
| Between the opening and the menu | A plain melt from yellow to cream | The mankal (`#embers`), the same drawing as template 1 (`assets/js/hearth.js`): its top shows at the foot of the first screen (`--peek`), so the page asks to be scrolled: always on laptops; on phones as much as the words leave (a tall phone shows the glow and the first coals, a short one only reaches it). On laptops the chapter names stand down the side, so the drawing dissolves before that side: the band's `padding-inline-end` is the width to keep clear, and `hearth.js` erases the drawing toward it over a soft stretch (mirrored in Arabic; with no padding, as in template 1 and on phones, nothing changes). While the names pass over the dark bed they turn light (`on-dark`), and one that would stand on the changing colour steps out for that moment (`dip`); the two bands were measured for 4.5:1 (`HEARTH_IN`, `HEARTH_OUT` in `t3.js`). |
| The menu chapter | The contents list began without a title; the reviews stood on its first screen | A chapter title ("The menu") and one line under it, then the contents list (name, dotted leader on the baseline, count), then the signature counter at its side. On laptops the reviews are their own band under the chapter's first screen. |
| Inside Al Mankal | Three still photos | The ribbon of template 1: the photos joined edge to edge, moving by itself, with the fire line (`.emberline`) along both edges and one stop button. On phones it runs from edge to edge. |
| Branches | Branch names as large as the chapter's title | Branch names are a step under the chapter's title. Tour films are larger on phones. |

**The order of sizes** (written at the top of `t3.css`). One largest thing: the introduction's title. Then every chapter's title, one size for all (`.t`). Then the names inside a chapter: the branch names, the lines of the menu's contents, and the small red headings (`.k`: "Signature", "Inside Al Mankal"). Then text. `tools/shoot-templates.cjs` measures this order on a laptop and a phone, so a later change cannot turn it over without the check saying so.

**The ten details of 19 December** (section 11) in template 3: eight are there through the shared files (the press squeeze, the loading sweep, Call within reach, the form's instant tick, the gliding highlight, the count-up, titles that rise once, Send to Sent); the basket's flight and the heart do not fit a showcase.

**Still as built.** The charcoal films, the Instagram band, the story, franchising and the foot were looked at and left. `t3/menu.html` took only the shared fixes. Template 3 has no JSON-LD yet: it gets it before launch.

**Not checked by this round** (a founder looks): a real iPhone and Safari on a Mac (the cloud has WebKit, not Apple's Safari), the map's tiles, and where the enquiry form sends (left open on 19 December).

## 16. The menu follows Talabat, and the story questionnaire (22 December 2026)

**The menu.** A founder found repeated dishes on the menu and asked for the menu to be applied as Talabat lists it. The pages now draw Talabat's 9 sections and 53 dishes in Talabat's order (`TALABAT` in `assets/js/menu-data.js`), read from a screen recording of the English Talabat app of that day. The store's whole catalogue stays in the file as `MENU_ALL` and is not drawn. A dish keeps the store's own name, description and price in both languages; the five dishes only Talabat lists carry Talabat's name and regular price, a draft Arabic name and no description. No dish is drawn twice: Talabat lists each dish once, so the store's second copies (the Chicken Kebab Pouri beside the Chicken Kebab Sandwich, for one) are not drawn.

- Two of Talabat's sections hold a single dish ("AlMankal Diet Meal", "Jm3at offer"). A count of one reads "1 dish" (Arabic: one, two, three to ten, eleven and more each have their own word: `dishCountKey` in `content.js`), and on template 1 a long section name wraps while its count stays whole beside it.
- The signature row and the second belt of the sufra hold only dishes Talabat lists (the Giant Meal took the Family Meal's place; the Tarator sauce left the belt).
- The figures that count dishes (the Franchising page, a reel's caption) follow the menu by themselves: 53.
- Template 3's menu page on a phone: the top row (logo, socials, language) floated over the page title, as it does over the film on the cover. It now takes its own line and the title stands under it.
- Templates 2 and 3, the opening-hours line: while a branch is open its words were the bright green (`--open`, 4.27 to 1 on cream, under the 4.5 that small text needs). They now take a deeper green, `--open-ink` (5.53 to 1); the bright one stays for marks that are not text. Every check before this one had run while both branches were closed, so measure this line open and closed, whatever the time is.

**The questionnaire (`ask/`).** One job: collect the story of Al Mankal from its owner in about four minutes. The page is the brand in small: the yellow, one white card with a solid edge, Lilita One and Rubik, the red button for the one main action. Its one moving thing is the row of ten coals above the card: one catches with each question, a gentle glow, still with Reduce Motion.

- One question on the card at a time; a tap answers most; nothing is required; "Back" always goes back and the answers stay.
- Defaults that say where they come from: the founding year starts at the 1985 the site shows, marked "as the website says, not changed" until the owner touches it; a branch's opening year starts from question 1 when the owner said the first shop was that branch.
- Presets where the answer is usually one of a few (who founded it, why charcoal, what never changed, how the story should sound), sentence starters where it is a story, and "I would rather send a voice note".
- The answers are read back once, each with "Change", then leave through the phone's own share sheet as plain text in the language of the page. The page stores nothing on the site.
- Touch targets are 44 px or more, inputs 16 px, hovers only for a mouse. `axe`: 0 violations on every step, phone and laptop, both languages. Not checked: a real iPhone and its share sheet.

## 17. The founders' review of the chosen site (22 December 2026)

Two founders' words of that day. Prince Weezy's notes on the chosen site, relayed by Basha Kishtaini ("Do it so I start working on it"), and: "The only images we can use is from the Google drive". This round rewrote `t3/` (`index.html`, `menu.html`, `t3.css`, `t3.js`). Templates 1 and 2 took only what the shared files carry (the maps, the street numbers, the call sheet's words, the picture rule in `_headers`).

**The picture rule.** Every still picture on the chosen site is one of Saif's Drive photos (the `st-` files), the logo, or the opening frame of one of Al Mankal's own films. A dish shows its own Drive photo or none: no dish borrows another's (until that day seventeen dishes shared seven photos). `_headers` lets a page load pictures from this site only. Reading used: "images" means still pictures; the restaurant's films stay (a founder, 19 December: "Videos will be very useful"). Templates 1 and 2 still carry Instagram stills in their strips until a founder says to remove them.

| The review asked for | What the chosen site does |
| --- | --- |
| Keep "On the coals since 1985"; more of the finished food; two clear ways on | The title is unchanged. The picture beside it opens and closes on Al Mankal's own studio photo of the chicken tikka, with the reel between (`hero-plate`), and the same photo is the poster. Two buttons side by side: "Explore the menu" (red) and "Find a branch" (lined). On a phone both sit above the bottom bar from 320 by 568 up. |
| Fewer gradients between sections; charcoal transitions less repetitive; less empty space | One fire transition on the page: the mankal under the introduction. Every other chapter meets the next on the same warm white; the dark of the grill films and the yellow of the story are panels with round corners, not bands with melts. Chapters no longer fill a whole screen each. |
| Sidebar: keep it, more visible, clearer active item, Menu and Branches prominent | The chapter being read wears a filled pill (the others have none); Menu and Branches are larger and heavier at rest; each name takes the colour that reads on the ground behind it. On a phone the bottom bar carries Menu, Branches, Franchising and Call, and marks the chapter being read. |
| Signature dishes more prominent; categories easier to tell apart; a category goes to its section; the full menu easy to reach | The signature box holds one plate large with name, price and what is in it, chosen by six small plates; all six have their own photo. Each section in the contents has one line on what it holds (`MENU_HINT`, draft wording). A press opens `menu.html#section`, which lands on that section under the pinned bar. One red button: "Open the full menu". |
| Menu page: full descriptions, no shared photos, a search that forgives spelling, navigation always in reach, one way of writing, no shop feeling | Every description is shown whole; name and price share a line, the words run under them. A dish with its own photo is a button that opens it large; a dish without one is plain words (a section with no photos at all is set like a printed menu). `TIDY` in `menu-data.js` standardises how names and descriptions are written, never what they say. The search knows the usual other spellings in both languages and allows a slip of a letter; "water" finds the water only. The search and the section names are pinned. Nothing can be added, counted or ordered. |
| Reviews: keep the receipt slips; aligned, readable, no movement | The slips stand still, level and equally tall, in the reading font. A phone moves the row by hand; a laptop also has two arrows that rest at each end. Under the title: where the reviews come from and when they were read. Each slip names its branch. |
| "See it before you taste it": curated, food first, films must not compete | Four of Al Mankal's own films, each named, in one short row. Nothing plays by itself; a press plays one, a press on another stops the first, and all rest off screen. The four grill films above play one at a time. No Instagram still stands in the chapter; the account is one line under the title. |
| Branches: empty map boxes; tours kept; directions obvious; open or closed correct; right place on Google | Each map, tap layer and Directions link names the branch's own Google listing (`cid`, place id), read and opened on 22 December; asked by words, Google had answered Gardens with a zoomed-out map. Under each map stand a pin and the street, so a box is never blank. The open or closed line is worked out in Amman time and now follows the clock while the page stays open. |
| Story: more than a number; no counter that shows wrong years | The year stands still. Three dated lines: 1985, a guest's own memory from a real review (word for word, with name and branch), and today. The fuller story waits for Saif's answers (`ask/`). |
| Franchising: keep "Carry the fire"; commercial facts, simpler counters; form confirmation | Two plain figures that do not count (years, branches) and the two Google ratings with their date; the counts of dishes and sections are gone. The form already answers with a clear confirmation, and says plainly that it is not switched on while `ENQUIRY` is empty. |
| Arabic with the same care | Every new string exists in Arabic (draft, for a native read); the checks run in both languages at every size; rows, arrows and the pinned bar mirror. |
| SEO and GEO | `t3/index.html` carries structured data for the organisation and both branches from the verified facts (no rating and no review marked up), and share tags on both pages. Still `noindex`. For launch: the final address, a separate address for each language, the menu written into the page for readers that do not run scripts. |

**Two facts worth keeping.** `tpl-base.css` already owns the class `.still` (the line under the hero title), so the reviews row is `.steady`. A `position: sticky` item in a grid is held to the whole grid, not to its row: the signature box and the list share their own grid (`.menu-two`), and the reviews follow it.

**The side list over the mankal, measured at rest.** The slow contrast pass found Arabic names at 3.7 to 1 where they cross the top of the bed on a 1024-wide laptop. Two causes in `spy()` (`t3.js`): the band in which a name wears its own light ground (`.dip`) was a fixed 10 px either side, less than half the height of an Arabic word; and it was only looked for above and below the bed, so a name whose middle had just crossed into the bed lost its ground while its upper rows still lay on the heat. The band now follows each name's own height (`half`, measured in `measure()`), and both bands are looked for anywhere on the mankal. When the slow pass reports a low reading, measure that spot again after a settled wait before believing it: a name caught in the middle of its 180 ms colour change reads low and is not a fault.

**The check tools changed on purpose** (stricter, never weaker): `tools/shoot-templates.cjs` asks for the listing's own id in every map and Directions link, the street under each map, both hero buttons above the bar, reviews that stand still and arrows that work, four films that play one at a time, the still year and the guest's line word for word, every dish written in full with no shared photo, a section name that lands on its section, and a search that forgives spelling. `tools/shoot.cjs` asks template 1's maps for the same ids. `tools/shoot-form.cjs` reads the chosen site's years figure from its still figure and asks for two still figures and none that counts there, while templates 1 and 2 must still count. `PAGES=a,b` limits a run while working.

**Not checked by this round** (a founder looks): a real iPhone and Safari on a Mac; the maps' own tiles (outside requests are blocked in the checks; the four Google links were opened by hand on 22 December); the Arabic by a native reader.

## 18. Basha Kishtaini's round on the chosen site (23 December 2026)

Basha Kishtaini's notes of 23 December, 18:02, with two screenshots (the opening, the branches). Where they part from section 17 the newer word leads, and the older one is kept as far as both can stand; the table says how. `t3/t3.css`, `t3/t3.js` and `t3/index.html` were written again; `t3/menu.html` and `ask/` took the same skin. Templates 1 and 2 did not change to look at (they load the newer shared files).

**One skin.** Every ground is one of the brand's own: the yellow of the logo, the red enamel of the mankal (deep red under the branches and the foot) and charcoal. Paper is what the restaurant writes on: the menu, the reviews, the branch slips, the form, the questionnaire. There is no white ground left, and no edge between two chapters: one colour melts into the next.

| The note | What the page does |
| --- | --- |
| The film more prominent, play with opacity; the top left too yellow, too empty | `hero-wide` (a 1280 by 704 cut of the restaurant's own reels) fills the whole screen. Toward the words it thins into the yellow and stays there as a ghost, so no corner is a bare block of colour. The title starts at the top, with a second soft wash the shape of its two lines, so it stays readable over the film's darkest moment (read at many moments of the film, five laptop sizes and two phones). |
| The side list unified, "Watch" gone, Instagram in a corner on its own, better organised, more isolated; the logo bigger | A red panel of its own down the side with the yellow line of the mankal on its edge: the logo at up to 148 px, six names in one size, weight and colour, the yellow pill on the one being read, Call and the language, and Instagram alone in the bottom corner. Facebook stands in the foot. |
| Auto scroll back, for the reels and the reviews | Both pass by themselves (`strip.js`), slowly: 26 and 30 px a second. They stop under the mouse, a finger, the keyboard and a button. Kept from section 17: reviews in the reading font at 16 px and more, never cut off; one reel plays at a time (`data-solo`). |
| The mankal more realistic, the brand's, new coals, a realistic fire | A model of our own, built and lit in 3D for this page and saved as pictures (`assets/img/mankal/`): red enamel, the yellow line, straight steel rods, lump charcoal. `mankal.js` makes the coals breathe and moves a low flame between them on the graphics chip. Without fast graphics, or with Reduce Motion, the still picture of the same grill stands. |
| The specials turn by themselves; the signature cleaner | No box. Each of the six dishes is cut out of its own Drive photo (`cut-*.webp`) and stands on the yellow; they turn every 5 seconds, 10 after a tap, and wait under the mouse, the keyboard or the button. |
| The menu like a restaurant's menu, with the receipt idea of Beat FM | One long printed sheet with a torn foot: the logo, nine sections, all 53 dishes, a dotted line to each price. A dish with its own photo opens it. A phone opens a section at a tap. The menu page is the same sheet with every description. |
| Reviews: plainly reviews, more prominent | A chapter title of their own, both branches' Google ratings with stars and the day they were read, larger slips with larger stars and quotation marks. |
| The reels far too big | A third of the window's height at most (248 to 304 px), and small tiles. |
| The maps and all of that under one look | Two slips of the menu's paper on the deep red: tour, map, name, street, hours, Directions. The tour stands beside its map and no longer on it. |
| Too much white after the chapters | No white ground is left; the chapters follow each other with the melt as the only pause. |
| Charcoal as on template 1, pictures not isolated | One dark scene: the film of the lit word dissolves into the dark on every side, with its own colours glowing behind the whole scene (`fire-glow-*.webp`, laid over the dissolve, so no edge shows). The four words change by themselves or at a press. |
| "See it before you taste it" plainly from Instagram | The account with its ring and name, "Follow on Instagram", the line "Reels from the restaurant's own Instagram". Films only: the Drive rule of section 17 still holds for pictures. |
| The questionnaire's look | The same paper on the same yellow; the mankal at its head starts cold and catches a little more with every answer. No question changed. |
| Carry the fire as on template 1; numbers appear | The film of the two shops melting into the yellow, four figures that count up (41 years, 2 branches, 53 dishes, 9 sections), the line from 1985 to today, three steps, the form on paper. Kept from section 17: the year 1985 is never shown as another year; its four digits only rise into place. |
| Fix the scrolling | Three causes, all gone: the page-wide smooth scroll, three rows that snapped, and links that dragged the page past everything in between. The wheel and the finger are never touched. A near chapter is one short glide; a far one is a melt in that chapter's colour. |

**Worth keeping.** (1) A chapter that opens with a melt carries the melt's length as a negative `scroll-margin-top`; `t3.js` reads it both to land and to know which chapter is being read. (2) `ringCalls()` gives every `[data-call]` button the class `ring`: do not use that name for anything else. (3) A `legend` sits on its fieldset's border unless it floats (`ask.css`). (4) A film that dissolves needs its fall-off baked into a picture's own alpha: masks fail in Safari.

**The check tools changed on purpose**, because the design they described changed: `tools/shoot-templates.cjs` no longer asks template 3 for still reviews, still figures, films that wait for a press and two arrows. It now asks for: dishes that turn, stop and wait; reviews and reels that move, stop with their button and under the mouse, and one film at a time; the printed menu dish for dish against `menu-data.js`; one style in the side panel with Instagram apart; no smooth scroll and no snapping row anywhere on the page; a wheel that moves the page evenly and forward; a press on a name that lands on its chapter; and a tour that never lies on a map. `tools/shoot-form.cjs` asks the chosen site for four counting figures where it asked for two still ones.

**Not checked by this round** (a founder looks): Safari on a Mac and a real iPhone; the living mankal on a real graphics card (it was looked at through a software one); the maps' own tiles; the new Arabic words by a native reader.

## 19. The final refinement before the first delivery (24 December 2026)

Basha Kishtaini sent thirteen notes with pictures (09:17), the restaurant's Talabat menu in both languages with its dish pictures (09:36), and a final brief with twenty screenshots of the site (09:58): refine, do not reinvent. The brief sets the rule this round worked by: looks, spacing, type, motion and gradients are ours to settle; **anything that adds, removes or replaces a feature, or changes how a visitor moves through the site, is written up first and waits for Basha's yes**; facts, dish names and prices are flagged, never corrected by guess; search and AI-answer work belongs to Prince Weezy and Sultan Meedzer and is left as it was. What a note asked for in so many words was carried out. `t3/index.html`, `t3/menu.html`, `t3/t3.css` and `t3/t3.js` were written again; templates 1 and 2 did not change to look at, apart from the new Arabic dish names and the fuller lines under the dishes.

**The grounds are flat, and white is one of them.** The logo's yellow, white, charcoal and the sign's deep red, each one colour from edge to edge; no colour melts into another. White is the paper this restaurant writes on, and paper is torn off the roll: every white part ends in the teeth of a receipt, and nothing else does. Charcoal begins with a heap of glowing coals. This replaces section 18's "one colour melts into the next" (Basha, 24 December: the sunset gradients take away from the clean look; white may help). Food is shown clean: no haze, blur or darkening over a film or a photo, and no words on one.

| The note | What the page does |
| --- | --- |
| The mankal: no red, black; it looks 2D; ultra realistic coals and fire that fit the page | A black steel street mankal of our own, modelled and lit in 3D (`assets/img/k/`): legs, vent holes, wire handles, the logo as a plate on its side, lump charcoal burning in it. It stands at the opening's foot, half before the film and half on the white. `mankal.js` makes the coals breathe and moves the flames on the graphics chip; without one, or with Reduce Motion, the still picture stands. |
| The word "coals" with a coal and a flame inside it | COALS (الفحم in Arabic) is cut from cracked char with fire in the cracks (`k/word-*`), standing exactly on its letters; the same script lights it. For a reader and a search engine the title is still plain text. |
| The menu on the home page: too old for our times, more class | One printed card of four pages: index tabs, a red head in which the dish itself stands, every dish on a dotted line with its price. All 53 dishes are on it. |
| The menu and the signature swipe like photos on a phone | One row that is swiped, by finger, mouse, arrow keys or tab, and always comes to rest on a page (`swipe` in `t3.js`). The signature dishes and the large dish photos use the same row. |
| The full menu with template 1's pictures, classy, with their names | Every dish with its photo, its name and price on one line, and what is in it in full. 29 dishes show Al Mankal's studio photos, 14 its Talabat pictures; ten have none and are set in words on a slip. A press opens the photo large. |
| Arabic: دجاج, not تشكن; وجبة, not ميل | `WORDS` in `menu-data.js`. The restaurant's own name stays المنقل تشكن تكا. English names and all prices are untouched. |
| No needless sentences | About twenty lines left the pages. They stay in `content.js` (templates 1 and 2 use them), and Prince Weezy and Sultan Meedzer have the list. |
| Instagram: larger reels, a larger profile and Follow button | Reels 320 px high and more, the account's picture in a ring at up to 158 px, a 60 px button. Eight reels, so none is on the screen twice. |
| Branches on a laptop one under the other | Two slips, each with its tour, its words and its map in one row. |
| The timeline: original, fitting | A row of charcoal with one coal for every year since 1985. It catches fire from the left when it comes into view; under the mouse the coal of a year flares and says its number. The row runs out of the page: those coals are not lit yet. |
| The history | The lines on that row come from `HISTORY` in `content.js`. Until Saif's answers arrive it holds what is confirmed: 1985, one guest's own words about 1996, and today. |
| Life: the logo moves, dances | The man in the logo nods when the page opens and at every new chapter, and dances while a mouse is on him. |
| The gradients | See the grounds above. What is left on purpose: the short dark edge where the charcoal film meets the words. |

**Type and size.** One title size for all chapters (`.t`). The opening's title is one block of three lines of one width. On phones the whole opening, both buttons included, stands above the bottom bar from 320 x 568 up, in both languages: `--rest`, `--k` and `--most` in the opening's phone block hold the sums; change the words under the title and `--rest` has to follow.

**Worth keeping.** (1) A `vh` fallback for `svh` does not work inside a custom property (the whole property fails, not the line): use `--vh`, set once with `@supports`. (2) A look is not a check: the logo was missing from the phone's opening after a selector caught its new wrapper, and a full walk through the pictures did not notice. The tool now measures that it is there. (3) `:empty` rules keep the menu page from shifting while its script draws it (from 0.78 to 0.0007 on the browser's own scale). (4) An alternate spelling of three letters may only begin a word in the search, or "water" finds everything creamy in Arabic. (5) Pictures with transparency are saved with their colour bled past the edge, or a white line shows round them. (6) The Gardens tour (`reel-8`) was cut again from the founder's own file without its pink light flash. (7) When a living fire takes its pictures in another size (a phone turned on its side) it burns on until they are there; it used to go out first, and the word "coals" was gone for half a second. The tool turns the window and watches. (8) A window can be wide and low (a big phone on its side, a page magnified on a laptop). Under 560px of height the panel closes up, Call becomes its sign alone and a large photo stands beside its words instead of over them (the end of `t3.css`); `--side` keeps the panel, the text and the sheets clear of a phone's camera. The panel's names used to lie over Call there. (9) An iPhone that stopped at iOS 15 knows no `cqi`: a `cqi` written straight into a custom property makes every size built on it fail, and the opening's title stood there in 16px. `--full` (the title's whole width) carries the `cqi` inside `@supports` and a plain width outside it.

**The check tools changed on purpose**, because the design they described changed: `tools/shoot-templates.cjs` now asks the chosen site for flat grounds, the three-line title, the card's four pages by tab, key, finger and mouse, large photos that follow one another, one coal for every year, the nod and the dance, every photo on the menu page against `DISH_PHOTOS`, a phone's first screen at six window sizes with the whole logo in it, and three low windows (932 x 370, 1280 x 520, 844 x 390) in which nothing in the panel lies over anything else and no large photo's name touches its price. `RUNS=en-phone,ar-laptop` limits a run to some languages and sizes, so parts can run side by side.

**Not checked by this round** (a founder looks): Safari on a Mac and a real iPhone; the living mankal on a real graphics card; the maps' own tiles; the new Arabic by a native reader. **Waiting for Al Mankal:** the facts marked CONFIRM, the differences between its store and Talabat, real photos in place of the Talabat pictures that look computer-made, and Saif's story.

## 20. The coals, the pages that turn, and the main address (25 December 2026)

Basha Kishtaini's notes of that night, sent one by one from the phone, and a founder's yes ("Do both") to moving the chosen design to the main address and giving shared links a picture. Each part is a commit of its own, so each can be taken back alone.

| The note | What the page does |
| --- | --- |
| "redo the mankal. I dont want it to be literally like the inspo, i like the idea of it being at the bottom of the page with coal and fire and all that underneath in a clean suitable way" | The mankal runs along the whole foot of the first page, from one edge to the other: a straight black steel edge, the grill, and the coals and the fire under it. No legs, no handles, no box. It is part of the first screen on every size. |
| "Everything regarding the coals in the website isnt really perfected, play with volume, make it suitable ... adjust it to brand identity not a old video game" | One new family of coals everywhere, see below. |
| "in the phone version first ever page, make it opacity, just a bit so that it is seamless" | On a phone the film runs out into the yellow over its last 66 px (fewer on a short phone). Laptops keep the disc's clean edge. |
| "When flipping in the pages of the menu, transition seem laggy ish very minor. Make it smooth" | The menu card and the signature dishes are carried by the browser itself, as one sheet. |
| "In the open full menu take a bit of an idea how to make the images flip through and like walk through the page" | On the full menu a section's photos stand in one row that stays in the window while the list goes by, and turns to the dish that is being read. |

**The coals, one family.** All of them are models of our own, built and lit in 3D for this site: the mankal, the word COALS / الفحم, the heap on the edge of the charcoal chapter, the story's row of years, the ember line and the question page's grill. The rules that hold them together:

- few, large lumps with soft edges and plain light and shade, a little ash on top; no cracks, no scattered sparks, no small busy detail (that was the "old video game");
- the fire is always **under** the coals, and always stands in the dark of the mankal: it is seen in the gaps, as one smooth glow;
- its heat has the logo's colours and no others: black, deep red, the logo's red, orange, the logo's yellow, pale yellow at the hottest point (`ramp` in `mankal.js`);
- steel is straight. The lines of the mankal never bend (19 December: "optical illusion, make it straight").

Files: `assets/img/k/` (`mankal`, `coals`, `heap`, `row`; `sm-` is the phone's size). Each living one is three pictures: `-day` how it looks in daylight, `-light` the light its fire throws on it, `-heat` how hot each point is. `mankal.js` puts them together on the graphics chip and moves the low flames of `assets/video/mankal-fire`; without a graphics chip, with Reduce Motion, or while they load, the still picture stands. The drawings of 18 to 24 December stay in the folder, unused.

**The colour of a line under the opening.** The mankal's outline is black against yellow and nothing glows outside it, so the first page keeps two colours and one dark edge. On a phone the film gives a little of its height, so the coals show before the first scroll.

**Pages that turn (`swipe` in `main.js`).** Until 25 December a script pushed the row, and the red tab and the plate a moment after it. Now everything that is printed on a page travels with its page, the browser does the carrying, the next page's pictures are unpacked before they are needed, and the fires hold still while something turns. Measured here both ways run at 60 pictures a second, so the difference has to be felt on a phone.

**The photos that walk (`walkUp` in `main.js`).** On a phone the row stands over the list with the last and the next photo at its sides; on wider windows one large photo stands beside the list. The marked dish (the sign's yellow) is always the one in the photo. A finger or the mouse turns the photo and the list follows; a mouse or the keyboard on a dish calls its photo; a press opens it large. With Reduce Motion the photo changes without travelling. The row is for the eye alone: everything it does, the list does too, so a screen reader is not told twice.

**The move.** The design stands at `/` and `/menu`. A picture-by-picture comparison before and after showed the same pages dot for dot. `_redirects` forwards every old address; `/ask/` is never caught. Two faults were found on the way and mended: a press on the logo or on a chapter's name loaded the whole page again when the page had been opened at its short address (`here` in `core.js` now knows that `/`, `/index` and `/index.html` are one page), and the page for a lost address still had the old look (`404.html` is now drawn like the rest: the title, two ways on, the mankal at its foot).

**The picture a shared link shows** (`assets/img/s/link-1200x630.jpg`): the logo, Al Mankal's own chicken tikka on its board, the mankal along the foot, on the logo's flat yellow. No words but the logo's own, so one picture serves both languages. It is an image of 1200 by 630 under 300 KB, the shape the sharing apps ask for, and its address in the pages has to be the whole one.

**The check tools.** `tools/shoot.cjs` checks this one site (its older namesake checked template 1); it holds every check that `tools/shoot-templates.cjs` made of this design and adds the forwards, the lost page, the link picture, the sitemap, the `noindex` marks and that a link to the open page glides and does not load it again. `tools/pages.cjs` serves the site the way the host does.

**Worth keeping.** (1) A design that is loved in one place can still be wrong as a copy: the reference photo was a direction, not an order. (2) A solid white bar over a living picture made Chrome drop most of the picture on phones; the bar is `.997` white. (3) Two pictures that repeat side by side need to overlap by a hair, or a light line shows where they meet. (4) A check has to press the link, not read it: the reload was only seen when the logo was pressed at the short address. (5) New class names have to be looked up in all shared files first: a scratch page's `.fit` met the site's own.

**Not checked by this round** (a founder looks): Safari on a Mac and a real iPhone, above all how the menu card turns; the living fire on a real graphics card; how WhatsApp draws the link picture; the forwards on the real host. **Waiting for Al Mankal** as in section 19.

## 21. The mankal everywhere, reels that open, and moving from page to page (26 December 2026)

Two messages from a founder that night (read as Basha Kishtaini's), sent from the Mac. Each line of them is answered here.

| The note | What the page does |
| --- | --- |
| "refine all coal related animation. use textural features and realism" | Every coal on the site is drawn again as burnt wood: grain, broken edges, ash, small embers between the lumps. The heat creeps through the grain, and the ash lets go of it and takes it back. |
| "as well as an element of mankal in it" | No coal floats on its own any more. Each fire lies in a piece of the same black steel mankal, see the list below. |
| "add more bars on the mankal" | The grate has 37 bars across a laptop's width where it had 14, thinner and closer, and two long ones that carry them. |
| "make it so that when you press on the reel it takes you to that and make it functional" | A press on a reel opens that very reel on Instagram. The play and the sound button stay on the page. |
| "use transitional awareness, make the transitions from page to page smooth" | The menu comes in over the home page from its own side and goes back out by it. A chapter that is far comes over the open one from below, or from above on the way back up. |

**One family, six places.** All of them are our own models, built and lit in 3D for this site, no photo and no bought picture.

1. The mankal along the foot of the first page and of the page for a lost address: the full grate, and low flames that rise out of the coals that are the hottest.
2. The word COALS / الفحم in the title: letters of burnt wood that glow at their feet, standing in a slim steel trough. (The trough went away again the same day: section 22.)
3. The heap over the charcoal chapter: the grate is off, the coals lie heaped in the black trough, before the yellow of the reviews.
4. Beside the four words of that chapter: a slim mankal seen from above. Its fire reaches the word whose film is playing.
5. The years since 1985: one long mankal seen from above, a coal for every year and a bar for every second one. The fire runs along it up to today (how it is lit: section 22); the coals of the years to come lie there unlit. Under a mouse it goes back to the year it points at. On a phone it stands upright and the fire follows the reader down the page.
6. The question page (`ask/`): a piece of the first one; a tenth of it catches with every answer.

**The rules for coals, as they stand now.** Section 20 asked for few, plain lumps without cracks. Texture is wanted now, but only the texture of burnt wood:

- grain, splits along the grain, broken faces, ash that settles on the upper sides. Never glowing lines drawn on a smooth lump: that was "an old video game";
- the fire is under and between the coals. A lump glows at its edges and where it touches its neighbour, and stays black or ashen on top;
- the heat keeps the logo's colours: black, deep red, the logo's red, orange, the logo's yellow, pale yellow at the hottest point (`ramp` in `mankal.js`);
- steel is black, worn at the edges, and straight.

**How it moves (`mankal.js`).** Each picture is saved as `-day` (by daylight), `-light` (the light its fire throws) and `-heat` (how hot each point is), and the graphics chip puts them together about 30 times a second. New: the heat wanders through the grain (creep), a flame is light and not smoke, so the coals behind it stay visible, and in the two long mankals the fire travels: a fourth picture, `-cold`, is the unlit coal, and `M.reach(box, to, ms)` in `main.js` says how far the fire has come. Every coal catches at a ragged place of its own. The still picture stands first and stays where there is no graphics chip, with Reduce Motion, or when a file does not arrive; the two long ones then uncover the burning picture up to the same place (`.plain`). Nothing is drawn while a fire is off the screen, and all of them hold still while a page or a photo is turning. On a plain screen, or when a slow chip draws fewer points, the chip reads from smaller copies of each picture (WebGL 2 makes them), so the letters keep a smooth edge; a slow chip steps down in two steps, not in one.

**The way to each reel.** Every entry of `REELS` in `content.js` carries its `code`, the last part of its address on Instagram. The codes were found by comparing our films with the cover pictures of the restaurant's own posts, not by guessing. The two films of the branches keep their press: it plays them. A drag along the strip opens nothing.

**From page to page (`pages.js`, and the first part of `polish.css`).** The browser itself carries both pages (a view transition between two documents: Chrome from version 126, Safari from 18.2). The script says which way, by how deep a page lies in the site, and holds the old page still until the new one is drawn, at most a second, so nothing arrives half empty. The red panel and the phone's bar belong to both pages, so they stand still. The next page, and the photo the menu opens with, are fetched when the mouse or the finger comes to the link, so the menu comes in with its first photo on it. A browser that cannot do this opens the page as before, and with Reduce Motion on nothing travels. `_headers` lets a browser keep the files in `assets/` for a day and the two pages for a minute, which is what makes the second page quick; that is why **a changed file needs a new number after `?v=`, and a changed picture or film a new name**.

While a sheet travels, the browser shows the list of names and the phone's bar as pictures, and a picture takes no press: the second of two quick presses was simply lost. So a finger that comes down ends the move at once, and the press goes to the name that stands under it (`mankalMove` in `pages.js`). Only to the panel, the bar and the menu's pinned bar, which do not move: a press on the sheet itself only stops it. From chapter to chapter the names in the panel stand still and the mark moves on; from page to page, where the list is another one, the old names go first and the new ones come after.

**Tried in Safari's engine.** The founders look at the site in Safari, so this time it also ran in WebKitGTK, the Linux build of Safari's engine: a real mouse, both languages, a phone's and a laptop's window, and the size of every element on all four pages held against Chrome's. The chapters, two quick presses, the way to the menu and back, and the press on a reel go as they should. Three faults showed there and nowhere else, and are mended:

- the small flames of the mankal stood still. That engine never tells a page that a film has a new picture when the film is not in the page itself, so `mankal.js` now goes by the film's own clock;
- a film could stop after a while, see below;
- the round Instagram picture was an oval. A picture with `height: 100%` in a box with an edge and `aspect-ratio` is measured another way there, so the picture now has a ratio of its own.

**A film that stops (`keep` in `core.js`).** A browser may ask for a film in pieces. Cloudflare hands out whole files only: asked for the first two bytes of a film, the site's real address answers 200 with all of it (measured on 26 December 2026), and [Cloudflare's own page on static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) says the same and names Safari as a browser that needs the pieces. In Safari's engine films broke off over it. A film that breaks off is now fetched whole, once, and plays on from the browser's own memory (`blob:`, which is why `_headers` has it under `media-src`). The thorough cure is a small function on the host that hands out pieces. It would be a new part of the site, so it waits for a founder's yes.

**Worth keeping.** (1) A long thing seen from above can lie on a laptop and stand on a phone from one drawing. (2) A lamp that is turned towards the middle of a long object lights one end of it ten times brighter than the other: measure the brightness along the object, do not trust a look at its first part. (3) Smooth grey ash with mild heat over it turns pink, like raw meat: the heat needs a steep curve, dark first and then orange. (4) A test that presses with `element.click()` proves nothing about a finger: ours did, and hid the lost second press. Press where a finger would, with the mouse or the touch screen of the test browser. (5) A picture that carries its own soft shadow must have lost it before its edge. (6) A test machine without a graphics chip is slow, so the fires draw fewer points on it than on a real screen. Give the page a clock that never jumps before you judge how sharp a living picture is, and look at one slow phone as well: the word COALS had rough edges there, and nobody had looked.

**Not checked by this round.** The check tools run in Chrome; Safari's engine on Linux is not Safari itself. What only a real device can show: how smooth the fires and the slides feel on an iPhone and in Safari on a Mac, how much of a phone's battery the fires take, whether the laptop's opening film (2.8 MB, the largest one) plays on there after it broke off (in the Linux build films up to 1.7 MB did, this one did not), and whether each of the eight reels still stands on Instagram (this workshop cannot open Instagram).

## 22. COALS without its steel, and the years that are lit (26 December 2026)

One message from a founder at noon that day (read as Basha Kishtaini's), sent from the phone. Each line of it is answered here.

| The note | What the page does |
| --- | --- |
| "I don't like the mankal under the word "coals"" | The word COALS / الفحم stands on its own again: the same letters of burnt wood, embers at their feet, no steel. |
| "I like what I did with the actual mankal" | The grill along the foot of the first page stays exactly as it was. |
| "As for the timeline no I'd like it to have an animation of lighting it up then like going through with it" | The years lie there unlit. A burning match lights the first coal, 1985, and from there the fire goes through the years to today. |

**So the rule "no coal floats on its own" (section 21) has one exception:** the title. A word is read, not grilled on, and steel under it is one thing too many beside the real mankal a hand's breadth below.

**How the years are lit (`storyUp` in `main.js`).** The fire is always in one of four states:

1. *Cold.* Only 1985 and its title are written. The coals are black, no dated line is there yet.
2. *The match.* When the four digits have risen and the row stands well in the window, a long burning match reaches in, on a laptop from below, on a phone from the far side, and rests on the first coal. The coal catches with a flare, and the match goes back without its flame. That takes 1.7 seconds.
3. *Burning.* On a laptop the fire goes from dated line to dated line, slower where it arrives (0.42 seconds and 0.068 for every year: about 3.6 seconds to today). On a phone, where the row is longer than the window, it goes ahead of the reader and never further than they can see, 13 years a second at most, faster only when they have scrolled far past it. The year it stands at rides beside it. A dated line comes up when the fire has come to its coal, never before.
4. *Lit.* One low flame stays on today's coal. Under a mouse it goes back to the year the mouse points at.

Whoever leaves in the middle finds everything written when they come back; and every new visit to the chapter lights the row again, with the lines standing. (A phone's row is longer than its window: scrolled back up into from below, it is still lit.) On a phone turned on its side the match waits until the whole row stands above the bar. The big 1985 is never shown as another year, and the small year beside the fire is always the year of the coal it stands at.

**The match and the flames are our own.** The match is a 3D model like the coals (`match.webp`). The flame is a computed fire, kept as 48 small pictures on one sheet (`flame.webp`, 39 KB, two seconds without a seam) that say only how bright each point is; its colours are the logo's, from the same ramp as the heat of the coals. `M.flames` in `mankal.js` draws up to 14 of them at once, each from another moment on, so a moving fire is a body of flames and not one. Over the coals a flame is light, so they stay visible behind it. Over the white paper it covers, and its edges start at orange: thin flame over white turns pink.

**When something is missing.** Without a graphics chip, or when the chip gives up on the way, the still picture of the burning row is uncovered up to the same year, without a match. When the match or the flames do not arrive within 2.6 seconds, the fire starts without them. With Reduce Motion on, every coal up to today is lit from the start.

**Worth keeping.** (1) What is only invisible still takes room: the year that had ridden along to today stayed there unseen, 880 points out, and made the page too wide for a narrower window (a phone turned on its side). Put such things back where they came from. (2) Opened straight at a chapter, a page may reach it before its last script has run: the match was missing there at first. (3) Something that moves over a line of text must have left it before the text is written. (4) Put a canvas in its place with a transform, never with left and top. The browser counts every element whose corner moves as a jump of the page ("layout shift", one of the figures Google reads), even an empty, transparent one: the flames' canvas alone gave the Arabic page on a phone 0.23, where under 0.1 is good. It is 0 now. (5) An address that names a chapter (`/#story`) used to show the top of the page first, and then jumped down as soon as the menu above the chapter was built (0.86 on a laptop, older than this round). Such a page now stays unseen until it is built and stands at its chapter: the class `aimed` in `pages.js`, three seconds at the very most. Only when it is opened from outside, though. In a move from page to page the open page covers the new one anyway, and whatever is unseen at that moment is missing from the move: tried, and the phone's bar travelled along with the page instead of standing still. (6) The same happened by itself on a slow phone, now and then: the move began before the new page had been read as far as its bar (3 of 16 tries on a machine slowed down four times). So the head of each page asks for the bar before anything is shown (`<link rel="expect" href="#bar" blocking="render">`, Chrome and Edge), and the bar stands high up in the page, right after the panel: 16 of 16 now. Try every move on a slowed machine too; on a fast one none of this can be seen. (7) What must stay together is moved by one and the same means. The match is a picture, its flame is drawn on a canvas, and a canvas may be shown one picture later than the rest of the page: in Safari's engine the flame trailed up to 70 points behind the match while it came in. Now the match carries the whole canvas along with it (`carry` in `mankal.js`), and the flame only flickers on it. The check tool looks for (4) to (7).

**Not checked by this round.** As in section 21: a real iPhone, Safari on a Mac, and how much battery it takes. In Safari's engine on Linux it runs as it should, in both languages, on a laptop's and a phone's window.
