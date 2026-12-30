# Al Mankal: how the site is designed

The rules the pages follow since 30 December 2026. Everything older is in the history of this repository: the page of chapters this version grew out of (commit `0d4015f`, with its long notes on how each part was tuned) and a set of still pages that was tried in between and not taken (commit `b13b74d`).

## 1. The idea

**One walk under one fire.** The visitor goes from the grill at the door to the family table without a cut, and the same fire goes with them.

The fire is the thread, and it is always the restaurant's own thing, a black mankal with charcoal in it:

1. It burns in the word ORIGINAL and in the mankal at the foot of the opening.
2. A match brings it to the coal of 1985, and it runs through one coal for every year up to today.
3. The coals lie heaped at the door of the signature scene, and stand on the slim mankal beside the three names there.
4. One live coal lies beside the branch that is chosen, and glides to the next one.
5. The mankal burns once more at the very end, on the home page and under the menu.

**Classic, not old.** It is warm and has history, and it does not look like an old restaurant: today's films, today's food, the restaurant's own words. No sepia, no torn or stained paper, no seals, no invented past.

**Seamless.** Nothing is a separate block that was put under another one. Every chapter hands something to the next: the film melts into the charcoal, the paper of the story is torn over the mankal's foot, the heap of coals closes the story and opens the signature, what guests say stands on the same red as the branches. Section 5 has the rules for moving.

Three visitors, three short ways: the hungry one (the menu button in the opening, the menu and the number always in the panel or the bar), the curious one (scroll), the partner (Franchise, straight from the navigation).

## 2. The order

Al Mankal's own order. The six names of the navigation are chapters of the one page; the full menu is a page of its own.

| Chapter | Ground | What happens in it |
| --- | --- | --- |
| Opening `#cover` | charcoal | The film, the title in one block (ORIGINAL burns), two buttons, the mankal along the foot |
| Our Story `#story` | cream | 1985, the match, the years, four short passages, two closing lines beside the 40-year film, the photographs gliding by |
| Our Signature `#charcoal` | charcoal | Three films in one dark scene, chosen by name; then the reels on cream |
| Our Locations `#branches` | deep red | Nine names, a slip for each branch that is swiped; how guests rate two of them, and what guests say |
| Our Menu `#menu` | cream | The menu printed on a card of four pages that turn, the four signature dishes beside it, the way to the full menu |
| Contact Us `#contact` | the photograph of a telephone | One number in large figures, and the accounts |
| Franchise `#franchise` | deep red | Three facts, the reasons, the inquiry on a slip |
| Foot | charcoal | The mankal once more, the closing line, the six names, the number |

A chapter is built from what it has to say, not from a pattern. There is no row of three equal cards, no small label above a title, no "title, subtitle, paragraph, button" repeated down the page.

## 3. Colour

| Name | Value | What it does |
| --- | --- | --- |
| Charcoal (`--night`) | `#1A1410` | The ground wherever there is fire: the opening, the signature, the foot |
| Deep red (`--deep`) | `#7B0D1D` | The ground of the branches and the franchise |
| Cream (`--cream`), paper (`--paper`) | `#F6EAD3`, `#FFFAEF` | The story and the menu; the slips and the cards |
| The panel's red (`--red-d`) | `#8E1022` | The side panel, titles on cream |
| Red (`--red`) | `#B1152A` | What is pressed |
| Ember gold (`--yellow`) | `#EFB23C` | Titles on dark grounds, and the one thing that is chosen. Never a ground |
| The sign's yellow (`--sign`) | `#F5C518` | Only the disc behind the logo |
| Ink (`--ink`), quiet brown (`--muted`) | `#241811`, `#64503F` | Text on cream |

Measured contrast: ink on cream 14.5 to 1, quiet brown on cream 6.4, red on cream 5.9, cream on the red button 6.5, light text on deep red 8.6, gold on deep red 5.8, gold on the panel 4.9, light text on charcoal 13.4, gold on charcoal 9.6, ink on gold 9.1. **Gold on cream (1.6) and red on gold (3.7) are not used for words.**

Grounds are flat. No colour melts into another colour: a cream part ends in the teeth of a receipt (13 px high, `--tear-dn`, `--tear-up`; 9 px on the slips), and that is the only drawn edge. Only a film melts, and only into the charcoal around it.

## 4. Letters

| Voice | English | Arabic |
| --- | --- | --- |
| Titles, names, buttons of the panel | Rakkas, a display letter drawn with an Arabic pen | Marhey, bold |
| Everything that is read | Rubik | Rubik |
| Telephone numbers and prices | Rakkas | Rakkas, so a price looks the same in both languages |

- The opening's title is one block: every line is set to the same width (`main.js` measures it), so the block is square at both ends in both languages. It is the largest thing on the page. The word in char is a picture lying exactly on live letters.
- Every chapter has one title of one size (`.t`); names inside a chapter are always smaller (`.k`).
- Arabic is never letter-spaced, has its own sizes and larger line heights, and is never made to copy the English line breaks. The years and counts use Arabic-Indic digits in Arabic; phone numbers and prices use Latin digits in both.
- A telephone number keeps its own left-to-right order inside an Arabic line.
- Capitals only where a word begins. The one exception is the word ORIGINAL in char.

## 5. Moving

This is what makes the page feel like one piece. When something is added, it has to follow the same rules.

- **Every movement answers something**: the scroll, a press, a finger, or a film that is ready. Only `transform` and `opacity` move (and the living fire on its canvas).
- **From chapter to chapter** (`main.js`): a near chapter is reached by a short glide, a far one through a short change of colour, never by racing past everything between. The chosen name on the panel and in the bar changes with the chapter, one gold shape gliding from name to name.
- **From page to page** (`pages.js`): the menu lies one step further in, so it slides in over the home page and out the same way, while the panel or the bar stands still. An address that names a chapter shows that chapter from the first picture on.
- **Swiping** (`swipe` in `main.js`): the menu card, the branches, the signature dishes, the large photos and the reels all answer a finger the way photos on a phone do: the thing follows the finger, and lets go with its speed.
- **Changing the language** keeps the place: the same chapter, branch, dish or section stays where it stood.
- **The match**: it comes in once, when the row of coals is on the screen; on a laptop the fire then runs along the row, on a phone it goes down the row ahead of the reader. The large 1985 never shows another year; only the small figure that rides beside the fire counts. Whoever leaves while the match is on its way leaves no flame behind.
- **The photographs, the reels and the reviews** drift by themselves, stop under a mouse or a finger, and each has its own stop button.
- Films play forward at their real speed, never back and forth. A film that is not on the screen rests.
- **Reduce Motion**: nothing travels, everything is lit and readable from the start, films wait for a press.
- Nothing is hidden until a script runs: without JavaScript the pages can be read.

## 6. The fire itself

- It is a mankal as it stands in the kitchen: a long black steel tray with slots in its side, bars across it (two of them long), and lump charcoal, grey with ash, that glows from inside. No legs, no box around it, never red steel.
- The glow comes from cracks and undersides, not from the whole lump. The heat rises and falls slowly, and the pointer passing over fans it.
- Flames are small and thin and stand on the hottest coals. Nothing glows without a coal under it, and no glow lies over words.
- Stills first: the page shows a picture of the same thing at once, and the living one takes over when the device can draw it.

## 7. Pictures and films

- Food is shown whole and clean. No haze, no darkening and no words over it; words stand beside pictures. In the opening the words stand on the charcoal the film runs out into, and stay readable over every moment of the film (the weakest 2% of the ground measured 5.2 to 1).
- People and hands at a table carry the story; a plate alone belongs to the menu.
- A recent photograph is never given a date it does not have. A picture shows its own branch or none: two branches have a tour of their own, the other seven show their map.
- Photographs, films and the logo are never mirrored in Arabic. The panel, the arrows and the direction of swiping are.
- The logo stays exactly as it is, on its yellow disc. The man in it nods when a chapter changes.

## 8. Buttons and fields

- A button is a solid plate with a solid edge under it, pressed down when it is pressed. One red one per place is the main way; the others are gold or a line.
- Everything that can be pressed is 44 px or more. Fields use 16 px text, labels stand above them, a mistake is pointed out only after the visitor has left the field or pressed the button, and the answers stay when the sending fails or the language changes.
- Focus is always visible.
- The number is a link everywhere it stands, and it is always the central one.
- "Sort by distance from me" asks for the position only after a press, works on the visitor's device, says that the distances are straight lines, and leaves the list as it is when the answer is no. The list by name comes first.

## 9. Before something is shown

Look at it in Arabic on a phone first, then in English on a laptop, then the other two, then a tablet held both ways (768 and 1024) and a large screen. Scroll slowly from top to bottom and ask at every border: does the next thing come out of this one? Hide the logo and the headline: if the page could belong to any other grill, it is not finished.
