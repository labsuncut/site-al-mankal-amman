# Al Mankal: how the site is designed

One restaurant, one set of words, prices, branches and pictures, and **two layouts** of it, to choose from:

- **A, the evening** (`/`): the first branch at night. Film over the whole window, a cream wall that slides over it, deep red, a map.
- **B, the shop front** (`/b/`): the same house by day. A red panel with the names, yellow, large letters in capitals, everything one press away.

The notes of the earlier versions are in the history of this repository: gold rims and a long grill (1 January 2027, commit `4e7691b`), every chapter a circle (31 December, `5f3bb76`), one page under one fire (30 December, `cc71205`), a set of still pages (29 December, `b13b74d`).

## 1. Where the look comes from

From the restaurant itself, as its own films and photographs show it.

| In the house | On the site |
| --- | --- |
| The walls of the first branch: cream above, stone tiles below, **one thin straight line** between them | The one line of A: it comes in from the side, turns, and goes down along the years. No other ornament |
| Thin black frames, each with **one handwritten word in red** | One short title in that hand for each chapter, red on cream |
| The front on Gardens Street: a plain yellow band with the red sign | The yellow of the menu (A), the opening and the panel (B), every main button |
| The front in Sweifieh: a square red portal, square lamps | Square corners everywhere; the red panel of B |
| The plaster wall, the dial telephone, the patterned tiles, the table full of hands | Contact, and the table between the story and the signature |
| The long grill | The mankal at the foot of every page; in B it stands in the opening too. Its fire is alive |
| The 40-years film with the song | One press away, from the story |

**The age comes from true things**: the year, the street, the founder, the telephone, the song. Nothing is made to look old: no sepia, no stains, no seals, no crowns, no invented past. A picture of today says "today" when it stands beside 1985.

**One part, one thing.** A title of one to three words, one quiet line, one picture, one thing to do. What is longer stands one press away, whole.

## 2. The order, the same in both

The opening, Our Story, the signature, Our Locations, Our Menu, what guests say, Contact Us, Franchise, the foot. The six names in the navigation stand in Al Mankal's own order. The full menu is a page of its own. The names of the chapters in the address (`#story`, `#branches` …) are the same in both layouts.

## 3. Layout A, the evening

| Chapter | Ground | What it shows |
| --- | --- | --- |
| Opening `#cover` | film, charcoal | THE ORIGINAL. / SINCE 1985. over a skewer lifted out of the smoke, the glowing coals, the grill, a plate and the table. The words are placed so that the food stays free |
| Our Story `#story` | cream | Three years on one thin line: 1985 with the framed word in the Gardens branch, 40+ with the cassette (the film and the song), 9 with the Sweifieh front |
| The table | photograph | Opens to the full width; the deep red wall slides over it |
| The story's last words, the signature `#charcoal` | deep red | The families, the closing line, and three names with one large photograph. It goes once round by itself, seven seconds for each, and then rests on the first; a press on a name stops it |
| Our Locations `#branches` | cream | Nine names beside a drawn map of Amman; Aqaba has its own small map. A press opens the branch and lights its pin |
| Our Menu `#menu` | yellow | Four dishes with their prices and the way to the whole menu |
| A guest `#guests`, Contact Us `#contact` | cream, the plaster wall | One guest's words, on a laptop beside hands that tear the bread; the telephone and the number |
| Franchise `#franchise` | deep red | The invitation, five reasons, the house's own paper bag going out of the door; the inquiry in a sheet |
| The foot `#foot` | charcoal | The mark, the closing line, the number, the names, the living grill, uncovered by the page |

What moves: **one sheet slides over the next scene**, and a square door opens onto a picture. That is all. The menu page is a list on dotted lines; the photograph beside it (on a phone above it) turns to the dish that is being read.

## 4. Layout B, the shop front

| Chapter | Ground | What it shows |
| --- | --- | --- |
| Opening `#cover` | yellow and film | The statement in red letters, the shop front and the fire in the film, the grill at the foot, the logo's disc between them |
| Our Story `#story` | cream, ending on charcoal | 1985 as large as a sign, the founding sentence, two figures, a strip that begins with the 40-years film and its song and then goes along by itself, and the story's closing line |
| The signature `#charcoal` | charcoal | Three films: one large, two narrow beside it. When the large one has run twice, the next takes its place; a press or the mouse chooses. On a phone one film, and each text under its own name |
| Our Locations `#branches` | deep red with a cream board | Nine rows, each with Directions and Call; the two fronts with their tours |
| Our Menu `#menu` | cream and yellow | A large dish that goes once round the four, with small ones to choose from, and the printed card with four tabs |
| What guests say `#guests` | yellow | Seven guests in a strip that goes along. On a phone one guest at a time: the words stand still until they can have been read, then the next one comes |
| Contact Us `#contact` | red | The number as wide as the wall |
| Franchise `#franchise` | yellow | The reasons, hands carrying the full plate (not on a phone), and the inquiry beside them on a card with the logo |
| The foot `#foot` | deep red | The closing line and the number, large |

What moves: **sideways**. A yellow block glides behind the names and always says where one is; strips follow the finger. On a phone the red panel lies across the top with the logo hanging over it, and a bar with four names comes after the opening. The menu page has its index in the panel; on a phone it is a set of printed cards.

**The two are kept apart on purpose.** A change to one is not copied into the other for the sake of likeness. What they share is listed in the next parts.

## 5. Colour

| Name | Value | What it does |
| --- | --- | --- |
| Yellow (`--yellow`) | `#F5C518` | The sign of the house: buttons, the menu, the year over the film, the ground of half of B |
| The logo's own yellow | `#FAD409` | The menu page of A, where the logo lies on the ground itself |
| Red (`--red`) | `#C8102E` | The handwritten words on cream and yellow; the panel of B |
| Deep red (`--deep`, `--brick`) | `#A00C24`, `#8C0B1F` | Prices and links on light grounds; branches and foot of B |
| Wine (`--wine`) | `#5B0D17` | The wall of A: the story's last words, the signature, the franchise |
| Cream (`--wall`, `--day`) | `#F7EAD1`, `#FDF4E1` | The walls, in A and in B |
| Charcoal (`--night`) | `#14100D` | The film's ground, the foot of A, the films of B |
| Ink (`--ink`), quiet (`--soft`) | `#211712`, `#5E4B3E` | Words on light grounds |
| Pale (`--pale`), stone (`--dim`) | `#FBF0DA`, `#C9B799` | Words on dark grounds |

Measured contrast: ink on cream 14.8 to 1, quiet on cream 6.9, red on cream 4.9, deep red on cream 6.9, ink on yellow 10.8, pale on charcoal 16.7, yellow on charcoal 11.6, pale on wine 12.3, yellow on wine 8.5, cream on red 5.5, cream on deep red 9.0. **Red on yellow and yellow on red (3.6) are for large letters only.** Words over a film are measured through the whole film, several times a second.

Grounds are flat. No sunset, no glow, no glass.

## 6. Letters

| Voice | English | Arabic |
| --- | --- | --- |
| Titles, years, the closing line, the large number | Aref Ruqaa | Gulzar |
| Everything else | Rubik | Rubik |

- Both title hands are handwriting, like the words on the walls of the first branch. Gulzar was made for Urdu: its hamza, its doubling sign and a few joins are corrected for Arabic readers in `tools/letters.py`, which draws exactly the title lines of this site (`content/titles.json`) into one small font. **A new Arabic title needs the tool to run once more.**
- Gulzar's letters reach far above and below their line, and its dots hang low: an Arabic title needs about two thirds of the air an English one has above it, measured from the ink, and no box may cut it.
- In B the English titles stand in capitals, like a sign. The statement of the opening is in capitals in both.
- The two sentences of the opening break between their parts, never in the middle of a thought (`lead` in `tools/write.cjs`).
- Arabic is never letter-spaced, is set a little larger, and does not copy the English line breaks. Years and counts use Arabic digits in Arabic; the telephone number, prices, hours and house numbers use the digits of the house's own printed menu.
- A telephone number keeps its left-to-right order inside an Arabic line and never breaks over two lines.

## 7. Moving

- **Words never wait.** Every sentence can be read before, during and after any movement. `tools/shoot.cjs` walks down every page and stops at a word that is see-through.
- **Nobody is held.** The page scrolls the way the browser scrolls.
- Only `transform`, `opacity` and a clip move. The one exception is a ground that turns to yellow.
- **From name to name**: what lies near is scrolled to; what lies far comes as the next sheet, from below or from above, whichever way it lies, and the head stands still. The menu page lies beside the home page and slides in from the side. The other language takes the place of this one without a movement, at the same chapter, branch or dish.
- **A sheet** comes up and goes away in a third of a second. It is a step in the browser's history: Back closes it.
- **The finger**: what it holds follows it exactly; let go, it glides on and comes to rest. One swipe is one step. In Arabic everything goes the other way round.
- **What moves by itself comes to rest.** The signature and the dishes go round once each time they come into sight. Strips and films have a sign that stops them. The sign in the opening stops everything on the page at once: film, strips, signature, dishes, fire. All of it also rests when it is out of sight, under a mouse, or while the keyboard is in it. What stands first is given its time: the strip with the song waits five seconds before it sets off.
- Films play forward at their real speed. The film with sound waits for a press.
- **The fire** is drawn by the device's own graphics chip (`assets/js/fire.js`) over a picture of the grill. Where that chip is missing or too slow, the still picture of the same grill stays, with its own flames.
- **Less movement asked for, or no JavaScript**: nothing travels, every sentence, branch and price is there, and what was a moving strip is a plain row with a thin bar, for the mouse, the finger and the arrow keys.
- **The place is kept**: when the page is loaded again, when the visitor comes back, when the language changes, and when a phone is turned.
- **The keyboard** reaches everything, sees where it is, and never makes the page jump.

## 8. The city (A)

The streets are the real ones of Amman and of Aqaba, drawn from OpenStreetMap in the colours of the plaster wall. The one red line is Gardens Street, where the first branch stands. The nine pins stand at the places of the branches' own map listings (`at` in `content.js`). It is a picture: nothing has to load, and nobody outside is asked for anything. "Directions" opens the listing itself.

No branch is ever called the nearest before the visitor asked. "Nearest to me" asks for the position only after a press, works on the visitor's device, says that the distances are straight lines, and leaves the list as it is when the answer is no.

## 9. Pictures and films

- Food is shown clean: no haze and no words over it, except in the opening, where the place of the words is measured.
- Every photograph is a rectangle. Round belongs to the logo and the dial.
- A meal that has no photograph of its own is laid from the photographs of the things it is made of. A dish without any photograph is listed with none.
- A picture shows its own branch or none. Photographs, films and the logo are never mirrored in Arabic; the names, the arrows and the direction of swiping are.
- No photograph stands twice on one page.
- The logo stays exactly as it is, on its yellow disc.
- Each layout has an opening film of its own, cut from Al Mankal's own films: A is over the coals and at the table, B begins at the shop front. The first picture of a film is a sharp one: it is the one that everybody sees, and for some visitors the only one.

## 10. Buttons and fields

- One strong button per place, with the words of what it does. The same button never stands twice in one window.
- Everything that can be pressed is 44 px or more. Fields use text of at least 16 px, labels stand above them, a mistake is pointed out only after the visitor has left the field or pressed the button, and the answers stay (in this browser tab only) when the sending fails, when the sheet is closed, when the language changes and when the page is loaded again.
- The ring of the keyboard has the colour of the letters on the same ground.
- The number is a link everywhere it stands, and it is always the central one.

## 11. Before something is shown

Look at it in Arabic on a phone first, then in English on a laptop, then the other two, then a tablet held both ways, a phone held sideways and a large screen. Scroll slowly from top to bottom and ask at every chapter: which of Al Mankal's own things is this? Hide the logo and the headline: if the page could belong to any other grill, it is not finished.
