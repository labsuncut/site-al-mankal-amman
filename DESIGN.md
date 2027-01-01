# Al Mankal: how the site is designed

The rules the pages follow since 1 January 2027. Everything older is in the history of this repository: every chapter a circle (31 December, commit `5f3bb76`), one page under one fire (30 December, commit `cc71205`) and a set of still pages (29 December, commit `b13b74d`), each with its own notes.

## 1. The idea

**Everything that moves on this site is one of Al Mankal's own things.** The yellow sign over the shop, the long grill with its coals, the plate with the gold rim, the printed menu card, the order slip, the cassette, the dial telephone, the streets of Amman by night. Words stand still and are clear from the first moment; only the things move, and each one moves the way it does in the restaurant.

| The thing | Where it stands | What it does |
| --- | --- | --- |
| The shop sign | the top of every page | Now and then its lamps go out and on again, one after the other, and the logo in its middle turns over like a coin |
| The grill, filmed | the opening | Fills the window; with the page it closes into the plate that is the 9 of 1985 (in Arabic, the ٥ of ١٩٨٥) |
| A match and the long grill | the story | The match lights the coals at 1985. The fire comes along with the reader to today, and goes on burning behind them |
| The plate with the gold rim | the signature, the four dishes, the head of the menu page, the franchise and its form | Turns under the finger, and a little by itself every few seconds; rolls in when its turn comes; in the form it turns one notch with every answer |
| The cassette | the story | Opens Al Mankal's own film and song, with sound, only after a press |
| The printed menu card | Our Menu | Four pages with tabs, leafed through by a press or a finger |
| The name board with its lamps | the branches | Stands in for a photograph that does not exist yet |
| The map by night | the branches | Glides from light to light as a name is chosen |
| The order slip | guests, contact, the franchise form | Carries what a guest wrote, the telephone number, and the questions to a future partner |
| The dial telephone | contact | One wide picture, and a receiver that rings on the button beside it |
| The coal | the reasons to become a partner, the end of every page | Catches fire, one reason after the other; the fire of the grill burns under the last line |

**The one detail that comes back is the gold rim of the house's own plates.** Round, it turns around the food, the year and the small pictures. Laid straight, it is the border between two grounds (`assets/img/r/rim-20.svg`, `rim-36.svg`, `band.svg`).

**Old by what it is, new by how it moves.** The age comes from true things: the year, the street, the founder, the telephone, the song. Nothing is made to look old: no sepia, no stains, no seals, no invented past.

**Three visitors, three short ways.** Somebody hungry has the menu, the branches and a call in the first window, and the first button leads past the whole story, straight to the full menu. Somebody curious scrolls. A partner reaches the franchise and its inquiry straight from the names.

## 2. The order

The six names stand in Al Mankal's own order, in the sign on a laptop and in the list on a phone. Most of them are chapters of the one page; the full menu is a page of its own.

| Chapter | Ground | What it shows |
| --- | --- | --- |
| Opening `#cover` | the film, then coal | The title, one line, two ways on, a button that stops the film |
| Our Story `#story` | coal | The introduction; 1985 with the first branch as it is today; the dishes it began with; a guest since 1996; the song; the family table; today, with the three figures |
| The signature `#charcoal` | deep red | One large plate and three points beside it |
| The reels `#watch` | deep red | A strip that goes along by itself; the one in the middle plays without sound |
| Our Menu `#menu` | yellow with teeth, like the printed card | The card with every dish and price, and beside it the four dishes of the house |
| Our Locations `#branches` | coal | The map, the nine names, and everything one needs for the chosen branch |
| What guests say `#guests` | coal | A table with a backgammon board, the slips, how guests rate two branches |
| Contact Us `#contact` | the telephone's own wall | One number on the order slip |
| Franchise `#franchise` | deep red | The invitation, the kitchen at work, the vision, the reasons, the inquiry |
| The end `#foot` | coal | The mark, the name, the six names again, the number, the living grill |

The menu page is the printed menu: a yellow head with turning plates, a yellow bar with the search and the sections, every dish on its dotted line, and its photograph walking along beside the list. On the page for a wrong address the 0 of 404 is an empty plate; the Arabic nought is a dot, and there it is an ember.

A chapter is built from what it has to say, not from a pattern. A sentence of the house is never set as a grey paragraph: small words lead to the large ones, a list stands as a list, and a dish that is named can be pressed (`SET` in `tools/write.cjs`; together the pieces are the approved sentence, word for word, and the tool stops when they are not).

## 3. Colour

| Name | Value | What it does |
| --- | --- | --- |
| Yellow (`--yellow`) | `#F5C518` | The sign, the bar, the menu, the main button, titles on coal and red |
| Red (`--red`) | `#C8102E` | The buttons for the menu and the call, the chosen name |
| Deep red (`--deep`) | `#A00C24` | The signature and the franchise; titles and prices on cream |
| Dark red (`--edge`) | `#7C0A1D` | Words on yellow |
| Coal (`--coal`) | `#1A1410` | The ground of the evening |
| Cream (`--cream`), card (`--card`) | `#FFF6DC`, `#FCF1CD` | Words on dark grounds; the card, the slips and the menu page |
| Ink (`--ink`) | `#241B15` | Words on cream and on yellow |
| Quiet (`--dim`) | `#CDBB98` | Second lines on coal |
| Ember (`--ember`) | `#FF8A2A` | Fire only |

Measured contrast: cream on coal 16.9 to 1, yellow on coal 11.2, quiet on coal 9.7, cream on deep red 7.6, cream on red 5.5, yellow on deep red 5.0, dark red on yellow 6.7, ink on yellow 10.4, ink on cream 15.7, deep red on cream 7.6. **Red on yellow (3.6) is for large letters only, brass on cream (2.8) for no words at all.**

Grounds are flat. Where one ends and the next begins lies the gold border, the teeth of the card, or a picture.

## 4. Letters

| Voice | English | Arabic |
| --- | --- | --- |
| Titles, names, figures, prices | Lilita One | Rubik, its heaviest weight |
| The story, what guests wrote | Newsreader | Noto Naskh Arabic |
| Buttons, dishes, small lines | Rubik | Rubik |

- The fat letters are the ones of the brand's own sign. They speak in few words; whatever takes longer than a line is read in the quiet hand. Every word of 26 pixels or more stands in them, and `tools/shoot.cjs` looks.
- Arabic is never letter-spaced, has its own sizes and larger line heights, and does not copy the English line breaks. Years and counts use Arabic-Indic digits in Arabic; telephone numbers and prices use Latin digits in both.
- A telephone number keeps its own left-to-right order inside an Arabic line, also in the form's field, and never breaks over two lines.

## 5. Moving

- **Words never wait.** Every sentence can be read before, during and after any movement. `tools/shoot.cjs` walks down every page and stops at a word that is see-through.
- **Nobody is held.** The page scrolls the way the browser scrolls. Nothing is pinned, no screen has to be got through, and no chapter is longer than what stands in it.
- Only `transform`, `opacity` and the one round clip of the opening move, on layers that are already finished.
- **From name to name**: what lies near is scrolled to; what lies far comes as the next sheet, from below or from above, whichever way it lies, and the sign stands still. The menu page lies beside the home page: it slides in from the side and back out the same way. The other language takes the place of this one without a movement, at the same chapter, branch or dish.
- **A sheet** (the list of names, a film, a dish, the inquiry) comes up and goes away in a third of a second. Its way out has its own keyframes: a browser does not begin the same movement a second time.
- **The finger**: what it holds follows it exactly; let go, it glides on from the finger's own speed and comes to rest. One swipe is one step. In Arabic everything goes the other way round.
- What moves by itself (the film of the opening, the reels, the guests, the four dishes) rests when it is out of sight, while a mouse or the keyboard is in it, and after its own button said stop.
- Films play forward at their real speed. Films with sound wait for a press.
- **The fire** is drawn from noise by the phone's own graphics chip (`assets/js/fire.js`) over coals that are pictures. Where that chip is missing, a film of the same fire takes its place.
- **Less movement asked for, or no JavaScript**: nothing travels, every sentence and every branch is there, the grill burns as a picture.
- **The place is kept**: when the page is loaded again, when the visitor comes back from the menu, and when a phone is turned on its side and back.
- **No pause**: a picture that a script works on is taken apart away from the page (`bitmap` in `round.js`) and handed over in small pieces, so scrolling never stops for it. What turns is drawn once and then only turned (`will-change` on the large plate), and where many plates lie at once their rims are finished pictures (`rim-20-480.webp`, `rim-20-720.webp`).
- **The keyboard** reaches everything, sees where it is, and never makes the page jump. The arrow keys go along the strip of the guests' slips.

## 6. The city

The streets are the real ones of Amman and of Aqaba, drawn from OpenStreetMap: the larger the road, the brighter it glows. The nine lights stand at the places of the branches' own map listings (`at` in `content.js`). It is no map that has to load, and it asks nobody outside for anything. "Directions" opens the listing itself.

No first branch in the list is ever called the nearest. "Sort by distance from me" asks for the position only after a press, works on the visitor's device, says that the distances are straight lines, and leaves the list as it is when the answer is no.

## 7. Pictures and films

- Food is shown whole and clean: no haze, no darkening and no words over it.
- Round belongs to plates, the year, the dial and the small pictures of the vision. Every other photograph is a rectangle.
- A meal that has no photograph of its own is laid on deep red from the photographs of the things it is made of. A dish without any photograph is listed with none.
- A recent photograph is never given a date it does not have: the first branch is shown "today". A picture shows its own branch or none; a branch without one shows its name board.
- Photographs, films and the logo are never mirrored in Arabic. The names, the arrows and the direction of swiping are.
- The logo stays exactly as it is, on its yellow disc. It turns over; it is never rolled or tilted.

## 8. Buttons and fields

- One strong button per place. The same button never stands twice in one place: while a phone's opening shows its own two ways, the bar at the foot steps aside and the call stands in the sign.
- Everything that can be pressed is 44 px or more. Fields use text of at least 16 px, labels stand above them, a mistake is pointed out only after the visitor has left the field or pressed the button, and the answers stay when the sending fails or the window is closed.
- Focus is always visible, and what has it never lies under the sign, the bar or a picture.
- The number is a link everywhere it stands, and it is always the central one.

## 9. Before something is shown

Look at it in Arabic on a phone first, then in English on a laptop, then the other two, then a tablet held both ways (768 and 1024) and a large screen. Scroll slowly from top to bottom and ask at every chapter: which of Al Mankal's own things is this? Hide the logo and the headline: if the page could belong to any other grill, it is not finished.
