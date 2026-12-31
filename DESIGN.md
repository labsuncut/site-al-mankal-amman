# Al Mankal: how the site is designed

The rules the pages follow since 31 December 2026. Everything older is in the history of this repository: one page under one fire (30 December, commit `cc71205`, with its own notes) and a set of still pages (29 December, commit `b13b74d`).

## 1. The idea

**Everything at Al Mankal is round.** The plate, the bread, the table the family sits at, the dial of the old telephone, the sign of the house, and the ring of the ٥ in ١٩٨٥. So every chapter opens out of a circle and closes back into one, and that circle is always a real thing of the restaurant.

| From | Through the circle | To |
| --- | --- | --- |
| The fire of the opening | closes into the ring of the ٥ (in English, of the 9) | the dark page on which the story is told |
| The story | the small round picture beside "shared memories" grows | the family table, over the whole screen |
| The table | closes on the plate in its middle, which stays and turns | the signature, on deep red |
| The red ground | shrinks into one ember on Gardens Street, where it began in 1985 | the streets of Amman at night |
| The ember of the last branch | opens | the bright room with the round table of eight dishes |
| The bright room | closes into the middle film | the reels |
| The wall behind the telephone | opens, fills the screen, and closes on the dial | the number, which lights up figure by figure |
| Deep red with a round edge | rises, and closes | the round sign of the house, at the end |

**Old by what it is, new by how it moves.** The age comes from true things: the year, the street, the founder, the telephone, the song, the Arabic hand of the titles. Nothing is made to look old: no sepia, no torn or stained paper, no seals, no gold foil, no invented past. The movement is of today: quick to open, exact under the finger, never in the way.

**One picture, one sentence at a time.** A dark page with one lit sentence, a plate, a name. The space around a thing is what makes it valuable. Nothing competes with the food.

Three visitors, three short ways: the hungry one (the menu and the call are always in reach, in the bar on a phone and in the row on a laptop), the curious one (scroll), the partner (Franchise, straight from the names).

## 2. The order

Al Mankal's own order. The six names are chapters of the one page; the full menu is a page of its own.

| Chapter | Ground | What happens in it |
| --- | --- | --- |
| Opening `#cover` | coal | The title in live letters over the fire, two ways on |
| Our Story `#story` | coal | Four short passages that light up word by word as they are read, with small round pictures of the dishes they name; the song's film; a guest who has been coming since 1996 |
| Our Signature `#charcoal` | deep red | The family table, then one plate and three short thoughts beside it |
| Our Locations `#branches` | coal | The city drawn in its own streets; it glides from ember to ember as the nine names pass |
| Our Menu `#menu` | cream | Eight dishes on a round table that turns under the finger, the nine sections as names, the way to the full menu |
| The reels `#watch` | coal | Eight round films; the middle one runs, without sound |
| What guests say `#guests` | coal | One voice at a time, and how guests rate two branches |
| Contact Us `#contact` | coal | The telephone, and one number in large figures |
| Franchise `#franchise` | deep red | Four passages, three facts, the reasons, the inquiry in a round window of its own |
| The end `#foot` | coal | The sign, the closing line |

The menu page is a printed menu with one round table that stays beside it: the dish that is being read stands on the table. The page for a wrong address turns the 0 of 404 into the fire (in Arabic, the round ٠ glows as an ember).

A chapter is built from what it has to say, not from a pattern. There is no row of three equal cards, no small label above a title, no "title, subtitle, paragraph, button" repeated down the page.

## 3. Colour

| Name | Value | What it does |
| --- | --- | --- |
| Coal (`--coal`) | `#140F0B` | The ground of the evening: the opening, the story, the city, the films, the telephone, the end |
| Deep red (`--wine`) | `#5B0D17` | The ground of the signature, the franchise and its form |
| Cream (`--cream`) | `#F5EAD7` | The menu; words on dark grounds |
| Ink (`--ink`) | `#2B1B12` | Words on cream |
| Ember gold (`--gold`) | `#E3AE4F` | What is pressed or chosen, and a few chosen words on dark grounds. Never a ground |
| Quiet (`--dim`) | `#C9B79C`, on cream `#6B5240` | Second lines |
| The menu's red | `#8A1C22` | Prices and what is chosen on the menu page |

Yellow belongs to the sign alone. Measured contrast: cream on coal 16.0 to 1, cream on deep red 11.6, gold on coal 9.5, gold on deep red 6.9, quiet on coal 9.7, quiet on deep red 7.1, ink on cream 13.9, ink on gold 8.2, the menu's red on cream 7.8, quiet brown on cream 6.1. **Gold on cream (1.7) is not used for words.**

Grounds are flat. No colour melts into another: one ground gives way to the next only through a circle.

## 4. Letters

| Voice | English | Arabic |
| --- | --- | --- |
| Titles, names, large figures | Gloock | Gulzar, a flowing Nastaliq hand |
| Everything that is read | Newsreader | Noto Naskh Arabic |
| Buttons and small lines | Figtree | IBM Plex Sans Arabic |

- The Arabic titles are the voice of the house. Not every browser follows all the rules of such a hand, so each word is set once by `tools/letters.py` and stands in the font as one finished shape. In the page it stays text that can be read aloud, searched and copied.
- Every chapter has one title of one size (`.big`). Every sentence of a title begins on its own line.
- Arabic is never letter-spaced, has its own sizes and larger line heights, and is never made to copy the English line breaks. The years and counts use Arabic-Indic digits in Arabic; telephone numbers and prices use Latin digits in both.
- A telephone number keeps its own left-to-right order inside an Arabic line, also in the form's field.
- Capitals only where a word begins. The one exception is THE ORIGINAL. SINCE 1985., which Al Mankal wrote that way.

## 5. Moving

- **Every movement answers something**: the scroll, a press, a finger, or a film that is ready. Only `transform` and `opacity` move, on layers that are already finished, so a phone draws it without effort.
- **A scene is short.** Each circle opens or closes within less than one screen of scrolling, and the page never stops answering the finger. The reader is never held.
- What is drawn follows the scroll by a few hundredths of a second, so the steps of a mouse wheel become one movement.
- **A round window has no ground of its own.** A disc larger than the screen is drawn in tiles, and Safari's engine can leave one of them as it was: a dark corner stays. So only the clip is round; the ground lies on a sheet of the screen's size inside it (`.back`).
- **From name to name** nothing rushes past: the chapter opens as a circle out of the name that was pressed. From page to page it is the same circle, and on the way back it closes. An address that names a chapter, a branch or a dish shows exactly that from the first picture on.
- **The finger**: what it holds follows it exactly. Let go, it glides on from the finger's own speed and comes to rest. One swipe is one step, for the round table, the reels and the large photographs. In Arabic everything goes the other way round.
- On the round table the dishes go round, and the words of the dish in front stand still where they are read.
- What moves by itself (the reels, the voices of the guests) rests when it is not on the screen, and has its own stop button.
- Films play forward at their real speed, never back and forth. Films with sound wait for a press.
- **Reduce Motion, or no JavaScript**: nothing travels, every circle is open, everything is lit and readable from the start.
- **The keyboard** opens a chapter as the scroll does. What waits inside a closed circle is see-through (`opacity`), never hidden (`visibility`): hidden things cannot be reached with the Tab key, and a screen reader does not find them.
- What a phone can carry sets the limit. Measured on 31 December 2026 on a processor slowed down four times: no frame longer than a twentieth of a second on a phone's screen from the top of the home page to its end. Measure again when a scene is added.

## 6. The city

The streets are the real ones of Amman and of Aqaba, drawn from OpenStreetMap: the larger the road, the brighter it glows, and Gardens Street, where the first branch stands, is the brightest. The nine embers stand at the places of the branches' own map listings (`at` in `content.js`). The window glides over one large picture; it is no map that has to load, and it asks nobody outside for anything. "Directions" opens the listing itself.

No first branch in the list is ever called the nearest. "Sort by distance from me" asks for the position only after a press, works on the visitor's device, says that the distances are straight lines, and leaves the list as it is when the answer is no.

## 7. Pictures and films

- Food is shown whole and clean: no haze, no darkening and no words over it. The one place where words lie on a picture is the opening, on the dark side of the fire.
- People and hands at a table carry the story; a plate alone belongs to the signature and the menu.
- A meal that has no photograph of its own is laid on the menu's table from the photographs of the things it is made of. A dish without any photograph is listed with none.
- A recent photograph is never given a date it does not have. A picture shows its own branch or none: two branches have a film of their own, the other seven show their place in the city.
- Photographs, films and the logo are never mirrored in Arabic. The names, the arrows and the direction of swiping are.
- The logo stays exactly as it is, on its yellow disc.

## 8. Buttons and fields

- One gold button per place is the main way; the second one is a line. The same button never stands twice in one place.
- Everything that can be pressed is 44 px or more. Fields use text of at least 16 px, labels stand above them, a mistake is pointed out only after the visitor has left the field or pressed the button, and the answers stay when the sending fails or the window is closed.
- Focus is always visible, and what has it never lies under the row of names, the bar or a picture.
- The box of a line of Gulzar is far larger than its letters. Where such a line stands close to something that can be pressed, it lets the press through (`pointer-events: none`).
- The number is a link everywhere it stands, and it is always the central one.

## 9. Before something is shown

Look at it in Arabic on a phone first, then in English on a laptop, then the other two, then a tablet held both ways (768 and 1024) and a large screen. Scroll slowly from top to bottom and ask at every border: does the next thing come out of this one? Hide the logo and the headline: if the page could belong to any other grill, it is not finished.
