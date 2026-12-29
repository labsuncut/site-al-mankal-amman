# Al Mankal: how the site is designed

The rules the pages follow since 29 December 2026. The design before that is in the history of this repository (last commit `0d4015f`); it no longer counts.

## 1. The idea

**From the fire to the family table, tied to one address in Amman.** Somebody who has known Al Mankal for years should feel at home. Somebody who has not should understand at first sight what began on Gardens Street in 1985. Somebody who is hungry should have the menu and the number at once.

- It has history and does not look old: today's daylight, today's food, the restaurant's own words. No sepia, no torn paper, no invented past.
- What makes it Al Mankal and nobody else: the founder's name and the street in the first lines, the song of the forty years with its cassette, the word «ذكريات» on the wall of the Gardens branch, the nine names drawn where the branches lie, and the many hands on one table.
- Three visitors, three short ways: menu and number (the opening, the bar under the thumb, the top of every page), the story (one scroll down, or its own page), franchising (its own page, straight from the navigation). They are never asked who they are.

## 2. Colour

| Name | Value | What it does |
| --- | --- | --- |
| Charcoal (`--ink`) | `#1D1411` | Films, the branches, the head and foot of every page; the text on cream |
| Cream (`--cream`) | `#F5EBD9` | The story and the menu; the text on charcoal and red |
| Linen (`--linen`) | `#E9DAC0` | The franchise, the guest's words, the branch or dish a link has led to |
| Deep red (`--red`, `--red-2`) | `#BD2029`, `#9E1A22` | What is pressed, the sentence that counts, the number's page |
| Ember gold (`--gold`) | `#E0A236` | A thin line on charcoal, the dot of a branch, the small signs. Never a ground, never a big word |

Contrast, measured: charcoal on cream 15.3 to 1, cream on red 5.2, red on cream 5.2, the quiet brown on cream 7.1, gold on charcoal 8.1. **Red on linen is 4.5 and gold on red 2.8:** small red text on linen therefore takes `--red-2`, and nothing gold stands on red.

A page changes its ground with a straight edge. No gradients between sections, no waves, no shadows, corners of 3 px.

## 3. Letters

| Voice | Arabic | Latin |
| --- | --- | --- |
| Headings | Aref Ruqaa Bold, close to the hand of the framed words on the restaurant's walls | Alegreya Black |
| Reading | Markazi Text | Markazi Text |
| Small things: buttons, labels, prices, addresses | IBM Plex Sans Arabic | IBM Plex Sans Arabic |

- Arabic is set first and has its own sizes and its own, larger line height. It is never letter-spaced and never made to copy the English line breaks.
- The year is never parted from its word: «من عام ١٩٨٥» stays in one piece.
- Digits are lining figures of one height everywhere. Prices, portions, hours and phone numbers use Latin digits in both languages; the years, 40+ and 9 use Arabic-Indic digits in Arabic.
- The phone number always keeps its own left-to-right order inside an Arabic line (`words()`, `plain()` and `held()` in `tools/build.cjs`).
- Nothing is smaller than 15 px.
- Every Arabic word set in Aref Ruqaa is drawn as one piece, so its letters climb the same way in every browser (README, "Fonts").
- The width at which the laptop's layout begins is counted in letters (56.25em, 900 px at the usual size). Whoever has set larger letters gets the roomier layout of the phone, and the map of names becomes a list.

## 4. Photographs

They do the talking, so each has one job, stands once, and shows its food whole.

- **People and hands at a table** carry the site. A plate alone is for the menu.
- A recent photograph is never given a date it does not have, and the caption of a picture of today says "today".
- A picture shows its own branch or none. A branch without a picture of its own is listed without one.
- Only cropped and made lighter. No filter, no retouching, no text laid over food.
- A photograph may use the page's margin; the words keep to the columns. A photograph and the logo are never mirrored in Arabic, and neither is the map of names.
- Every picture has a phone crop where the wide one would lose the gesture (`-sm`), and one line in each language that says what is on it.

## 5. The page

- Twelve columns with two margins on a laptop, one column on a phone. The second column of a section always begins at the middle line, so the eye finds it again.
- Each part has the shape of its purpose: the story reads like two facing pages, the menu like a menu (name, dotted line, price), the branches like a list that can be compared, the franchise like a letter and a form. No row of three cards, no small label above a title.
- The dotted line between a name and its price is the one ornament. It begins after the last word of the name, also when the name takes two lines. It returns in the three facts and under the reasons to become a partner.
- On the map a name stands on the side of its dot where no line runs, and the first branch has a ring of air around it: the lines start outside the ring and never leave crumbs beside a name.
- The logo hangs a little below the band at the top, as the sign does over the restaurant's door.

## 6. What answers a finger

- Buttons are red with cream words (cream with red words on red), 52 px tall and more; everything else that can be pressed is at least 44 px.
- A link in the text is underlined, red on cream and gold on charcoal.
- A link to a part of a page stops exactly where that part begins, at the edge of the band. On a phone a branch shows its directions and its call button in that same view.
- Focus is a 3 px frame: red on light grounds, gold on charcoal, cream on red.
- On a phone three ways stay under the thumb: menu, nearest branch, call. On the home page they come when the opening's own two links have left the screen.
- The band at the top steps aside while somebody reads down and returns on the way up.
- Everything works without JavaScript: the menu, the branches, the directions, the number and the language are links and words in the page.

## 7. Films, sound and movement

- The opening film is silent, loops, and lies over its own first picture, which is there at once. If it cannot play, or the visitor asked for less motion or to save data, the picture stays. It has a pause button.
- **The song never starts by itself.** It plays after a press, goes on when the visitor opens another page of the site, and its button then stands at the top. The 40-year film plays after a press with the browser's own controls. One sound at a time.
- No film is 2 MB or more, and each has its index in front: Safari's engine loses a heavier one half way (seen on 27 December 2026).
- Movement only shows that something changed. Nothing waits for the scroll to appear, nothing follows the pointer, nothing counts up.

## 8. When something changes

Look at it in Arabic on a phone first, then in English on a laptop, then the other two. Hide the logo and the headline for a moment: if the page could belong to any other grill, it is not finished.
