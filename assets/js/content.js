// AL MANKAL: every word and fact on the site, English and Arabic. Facts marked CONFIRM wait for the restaurant.
// Nothing here is invented: names, addresses, phone and menu come from the restaurant's own store and posts.

const BUSINESS = {
  name: 'Al Mankal Chicken Tikka',
  nameAr: 'المنقل تشكن تكا',
  // CONFIRM: the store and every Instagram post show 06 554 0555; the old site's banner shows 06 553 1886.
  phone: '+96265540555',
  phoneDisplay: '06 554 0555',
  facebook: 'https://www.facebook.com/ALMANKAL',
  // Social links (round icons in the top right of every page, and named buttons under "Follow Al Mankal" in every foot): paste the full address of each account Al Mankal confirms,
  // starting with https:// (WhatsApp: https://wa.me/9627XXXXXXXX). An empty one, or one that is not a full address, is not drawn anywhere on the site.
  // Instagram: a founder gave the handle "almankal" on 19 December 2026. CONFIRM the other accounts with Al Mankal (TikTok, Snapchat, YouTube, WhatsApp).
  instagram: 'https://www.instagram.com/almankal/',
  tiktok: '',
  snapchat: '',
  youtube: '',
  whatsapp: '',
  email: '',
  // The two branches on Google Maps, by the listing itself and not by a search for its words. 22 December 2026: asked by words ("Al Mankal Chicken Tikka, Wasfi
  // Al Tal Street, Amman"), Google answered the Gardens branch with a zoomed-out map of several places in three tries out of four. cid and place are each listing's
  // own numbers and at is its position, all read from Google's own map of the listing that day: Gardens is "Al Mankal Restaurant", Wasfi Al Tal St 59; Sweifieh is
  // "Al Mankal", Ali As-Sarayra St. 13. map opens the listing, embed is the small map in the page, dir is a route to the listing (all four links opened and checked
  // that day). CONFIRM with Al Mankal that these two listings are theirs. Google's Gardens listing shows another phone number (+962 7 9333 5500): CONFIRM which
  // number each branch answers.
  branches: [
    { key: 'gardens', cid: '11640971857610912513', place: 'ChIJm6rQRDqgHBURAbM3XToKjaE', at: [31.984603, 35.8843997],
      map: 'https://www.google.com/maps/search/?api=1&query=Al+Mankal+Restaurant+Wasfi+Al+Tal+St+59+Amman&query_place_id=ChIJm6rQRDqgHBURAbM3XToKjaE',
      embed: 'https://www.google.com/maps?cid=11640971857610912513&output=embed',
      dir: 'https://www.google.com/maps/dir/?api=1&destination=Al+Mankal+Restaurant+Wasfi+Al+Tal+St+59+Amman&destination_place_id=ChIJm6rQRDqgHBURAbM3XToKjaE' },
    { key: 'sweifieh', cid: '12754282362964908827', place: 'ChIJk-K2mAChHBURG5uN6TtQALE', at: [31.95667, 35.8628277],
      map: 'https://www.google.com/maps/search/?api=1&query=Al+Mankal+Ali+As-Sarayra+St+13+Amman&query_place_id=ChIJk-K2mAChHBURG5uN6TtQALE',
      embed: 'https://www.google.com/maps?cid=12754282362964908827&output=embed',
      dir: 'https://www.google.com/maps/dir/?api=1&destination=Al+Mankal+Ali+As-Sarayra+St+13+Amman&destination_place_id=ChIJk-K2mAChHBURG5uN6TtQALE' }
  ]
};

// Per branch, per weekday (0 = Sunday): [open, close] in minutes after midnight; close may pass midnight (e.g. [660, 1500] is 11:00 to 01:00).
// While a branch is null, its line says the hours are to be confirmed.
// Sweifieh: every day 11:00 to 23:30, as Google's listing for the branch (Ali As-Sarayra St. 13) showed on 19 December 2026 (a founder's screenshot of it).
// Gardens: every day 13:00 to 23:00, as Google's listing for the branch (Wasfi Al Tal St 59) showed on 20 December 2026 (a founder's screenshot of its week of hours;
// Google marked Friday 25 December "hours might differ", a holiday note, not a different time).
// CONFIRM both with Al Mankal before launch.
const HOURS = { gardens: [[780, 1380], [780, 1380], [780, 1380], [780, 1380], [780, 1380], [780, 1380], [780, 1380]], sweifieh: [[660, 1410], [660, 1410], [660, 1410], [660, 1410], [660, 1410], [660, 1410], [660, 1410]] };

// Franchise enquiries: where the form on the Franchising page delivers. CONFIRM with Al Mankal, then fill in ONE of the two:
//   whatsapp: the number that should receive enquiries, digits only with the country code (9627XXXXXXXX). The form then opens WhatsApp with the enquiry written
//             and the visitor presses send there. The number is visible in that link, so it should be a business number.
//   endpoint: an address on this site that receives the form (for example /api/franchise, a function that keeps the enquiry or forwards it by email).
//             The form says "Sent" only when that address answers that it has the enquiry.
// While both are empty, the form checks the answers and then says plainly that it is not switched on yet. It never says Sent for something that was not sent.
const ENQUIRY = { whatsapp: '', endpoint: '' };

// The menu's photos (assets/img/s, AVIF and WebP at 480 and 960 px), by MakanE dish id. EVERY photo here is from the studio set Saif sent on Google Drive on
// 10 Dec 2026 (the 'st-' files): a founder's rule of 19 December 2026, "Menu photos strictly use the Google Drive". Photos cut from Instagram posts are never dish
// photos (they stay in the feed, the photo band and the page pictures). A dish without a line here shows a logo tile.
// A meal has no studio photo of its own, and since 22 December 2026 it borrows none (see PHOTOS below).
// Studio photos without a dish of their own on the menu, kept for later: st-whole-chicken-tikka (the chosen site's opening screen shows it, as the picture of
// Al Mankal's chicken tikka, not as a dish), st-chicken-thigh, st-chicken-masala, st-turkish-salad, st-pickles, st-hot-sauce.
// What guests say: the reviews that pass by on the home page of every template (a founder, 19 December 2026: "the best reviews ... in a way where it automatically
// scrolls", as on the site we built for Apollo). ONLY real reviews go here: word for word as the guest wrote them, in the language they wrote them, with the guest's
// first name and where the review stands (Google, Facebook), so anyone can check it. Never write one, never tidy one up, never translate one.
// While this list is empty the part does not show at all.
// One review: { text: 'the review, word for word', name: 'first name', stars: 5, source: 'Google', branch: 'gardens' or 'sweifieh' (or leave out), lang: 'en' or 'ar',
//               more: true when the guest wrote more than stands here (the slip then ends with the three dots of an omission, which are ours, not the guest's) }
// These seven are five-star reviews on the two branches' Google listings, read on 20 December 2026 from a founder's screenshots of Google. Google showed most of them
// cut short ("More"), so each stands here from its first word to the end of a whole sentence that could be read, and carries more: true. Not used, on purpose: a review
// Google had translated (not the guest's own words), reviews cut in the middle of a sentence, a review whose next words were a complaint (half a review would mislead),
// a review by someone with the owner's family name, and reviews that name a member of staff (ask Al Mankal first whether the staff want their names on the site).
// CONFIRM the list with Al Mankal before launch, and open each review in full on Google before adding to it.
const REVIEWS = [
  { text: 'Since 1996 i am visiting this restaurant in Amman (Gardens Street). It is still keeping up the atmosphere with the best in town chicken tekka to eat.', name: 'Haitham', stars: 5, source: 'Google', branch: 'gardens', lang: 'en', more: true },
  { text: 'Amazing food and service, also I like their new place, I recommend the boori bread a lot. Also their portions are generous.', name: 'Samer', stars: 5, source: 'Google', branch: 'sweifieh', lang: 'en', more: true },
  { text: 'Outstanding service from start to finish\u2014warm welcome and impressively fast. The staff were genuinely friendly and attentive. The food was exceptional\u2014ultra delicious.', name: 'Wasef', stars: 5, source: 'Google', branch: 'gardens', lang: 'en', more: true },
  { text: 'What can I say. The food is out of this world. The chicken was moist and seasoned to the best.', name: 'Geneva', stars: 5, source: 'Google', branch: 'sweifieh', lang: 'en', more: true },
  { text: 'Very good customer service from the owners. They take care of the customers when they have issues. The charcoal chicken is really good. The garlic sauce is amazing. I really love the bread the boury one.', name: 'Afif', stars: 5, source: 'Google', branch: 'gardens', lang: 'en', more: true },
  { text: 'staff is very welcoming and helpful. great food.', name: 'Jana', stars: 5, source: 'Google', branch: 'sweifieh', lang: 'en', more: true },
  { text: 'It was great experience and it\u2019s a must try, fresh stuff and clean chicken!', name: 'Big Ham', stars: 5, source: 'Google', branch: 'sweifieh', lang: 'en', more: true }
];
// The story on the chosen site: the lines that stand at their years along the row of coals, oldest first (t3.js draws one coal for every year since 1985). Only facts Al Mankal has
// confirmed: Saif's answers to the story questions go here, one line each, for example { y: 1998, say: { en: '...', ar: '...' } }. say may also be the name of a line in the words
// below. y: the year, or 'now' for today. guest: the year and the sentence come from the review above that begins with "Since", word for word and in its own language.
const HISTORY = [{ y: 1985, say: 'st_then' }, { guest: true }, { y: 'now', say: 'st_now' }];

// How guests rate each branch on Google: what the branch's own Google listing showed on 19 December 2026 (a founder's screenshot of Google that day; Google wrote the
// counts as "1K" and "3K", so they are "about"). These move with time: read them again and CONFIRM with Al Mankal before launch, and change the date in the words
// (fq_g_rated_s) with them. Drawn on the Franchising part of every template. A branch left out of this list is not drawn; an empty list hides the graph.
// Read again on 22 December 2026 from Google's own map of each listing: Sweifieh 4.3 on 1,015 reviews, Gardens 4.1 on 2,990 reviews.
const RATED = { by: 'Google', on: '2026-12-22', branches: [{ key: 'sweifieh', stars: 4.3, about: 1000 }, { key: 'gardens', stars: 4.1, about: 3000 }] };

const PHOTOS = {
  // 22 December 2026, a founder: "The only images we can use is from the Google drive", and the review of the chosen site the same day: no identical picture for
  // different meals. So each line here is a dish's OWN studio photo from the set Saif sent on Google Drive (10 Dec 2026, the 'st-' files), and nothing is borrowed:
  // until that day a meal showed the photo of the first dish its description names (seventeen dishes shared seven photos). A dish without a line here shows no
  // photo: the menu lists it by name, and the menu-check PDF of 22 December asks Al Mankal for the missing ones (the fourteen meals, Chicken Puri Mix, the Diet
  // Meal and the Jm3at offer).
  23359335: 'st-half-chicken-tikka',   // 2 Pieces Chicken Tikka (half chicken)
  23359337: 'st-chicken-tikka-breast', // 1 Piece Breast Chicken Tikka
  34818923: 'st-chicken-curry',        // Chicken Curry
  34818933: 'st-butter-chicken',       // Butter Chicken
  34818920: 'st-chicken-kebab',        // Chicken Kebab
  34818919: 'st-shish-tawook',         // Shish Tawook
  34818926: 'st-chicken-tikka-sandwich',  // Tikka Sandwich
  34818928: 'st-chicken-kebab-sandwich',  // Chicken Kebab Sandwich
  31892686: 'st-chicken-kebab-sandwich',  // Chicken Kebab Pouri: the same sandwich under its other name (not drawn since the menu follows Talabat)
  34818927: 'st-shish-tawook-sandwich',   // Shish Tawook Sandwich
  23359364: 'st-puri-bread',           // Puri Bread
  23359360: 'st-plain-biryani-rice',   // Plain Biryani Rice
  23359377: 'st-french-fries',         // French Fries
  23359368: 'st-fried-kibbeh',         // Fried Kibbeh
  23359370: 'st-cheese-sambousek',     // Cheese Sambousek
  23359372: 'st-vegetable-sambousek',  // Vegetable Sambousek
  23359382: 'st-spicy-turkish-salad',  // Spicy Turkish Salad
  23359384: 'st-fattoush',             // Fattoush
  23359386: 'st-tabbouleh',            // Tabbouleh
  23359387: 'st-rocca-salad',          // Rocca Salad
  23359388: 'st-coleslaw',             // Coleslaw Salad
  23359390: 'st-baqdounieh',           // Baqdounsieh
  23359391: 'st-eggplant-mutabbal',    // Mutabbal
  27194244: 'st-beetroot-mutabbal',    // Beetroot Mutabbal
  23359392: 'st-hummus',               // Hummus
  23359393: 'st-cucumber-yogurt',      // Cucumber With Yoghurt
  23359380: 'st-curry-sauce',          // Curry Sauce
  23359396: 'st-garlic-dip',           // Garlic Dip
  23359397: 'st-spicy-garlic-dip',     // Spicy Garlic Dip
  23359398: 'st-smoked-garlic-dip',    // Smoked Garlic Dip
  34802919: 'st-sumac-garlic-dip',     // Sumakye (sumac garlic)
  27243904: 'st-tahini-sauce'          // Tarator Sauce (tahini)
};
// THE CHOSEN SITE'S DISH PHOTOS (template 3; assets/img/m/<name>-480 and -960, .avif and .webp, every one 4:3 with the plate at the same size, so the menu reads evenly).
// Two sources, and only these two: Al Mankal's own studio photos from the Drive set of 10 December 2026, and, for the dishes that set does not have, the restaurant's
// Talabat pictures that a founder sent on 24 December 2026 for exactly this ("all the missing items so i can screenshot it from talabat and send it to you").
// CONFIRM with Al Mankal that its Talabat pictures may stand on its own site, and ask for the studio photos: the Rashmi Meal picture carries the mark of an AI
// picture tool, and four of the meals on the wooden table look computer-made too.
// STILL WITHOUT A PHOTO (listed by name, never with a borrowed picture): Jm3at Offer, Chicken Puri Mix, Mixed Tikka & Shish Puri Meal, and the seven drinks.
const DISH_PHOTOS = {
  // Al Mankal's studio photos (Drive)
  23359335: 'half-chicken', 23359337: 'breast', 34818923: 'chicken-curry', 34818933: 'butter-chicken', 34818920: 'chicken-kebab', 34818919: 'shish-tawook',
  34818926: 'tikka-sandwich', 34818928: 'kebab-sandwich', 34818927: 'tawook-sandwich', 23359364: 'puri-bread', 23359360: 'biryani-rice', 23359377: 'french-fries',
  23359368: 'fried-kibbeh', 23359370: 'cheese-sambousek', 23359382: 'turkish-salad', 23359384: 'fattoush', 23359386: 'tabbouleh', 23359387: 'rocca-salad',
  23359388: 'coleslaw', 23359390: 'baqdounsieh', 23359391: 'mutabbal', 27194244: 'beetroot', 23359392: 'hummus', 23359393: 'cucumber-yoghurt', 23359380: 'curry-sauce',
  23359396: 'garlic-dip', 23359397: 'spicy-garlic', 23359398: 'smoked-garlic', 34802919: 'sumac-garlic',
  // Al Mankal's Talabat pictures (sent by a founder, 24 December 2026)
  23504857: 'meal-single', 23505187: 'meal-rashmi', 23598066: 'meal-giant', 34818918: 'meal-carnival', 23513825: 'meal-double', 34818917: 'meal-value',
  34818916: 'meal-combo', 34818915: 'meal-tawook-fries', 34818913: 'meal-tawook-biryani', 34818922: 'meal-kebab-fries', 34818921: 'meal-kebab-biryani',
  90000001: 'meal-thigh', 34818931: 'meal-tikka', 34818925: 'meal-diet'
};
// Dishes with no photo in the Drive set and no fitting one to borrow show the photo from Al Mankal's own online shop: on the menu since 22 December 2026 these
// are five drinks (the two diet Kinza cans, which the shop does not list, show the logo tile). Chicken Pouri is no longer drawn (Talabat does not list it).
// A shop photo is shown whole on white, so a can or a bottle is never cut. A shop photo that is a photograph of the plate fills its frame like the Drive photos:
// its dish id is listed here. A founder, 19 December 2026, of the Chicken Pouri card, where the photo sat small between white bars: "this image isnt in the right layout".
// 22 December 2026, a founder: "The only images we can use is from the Google drive". The shop's photos are no longer handed to the pages at all (menu-data.js
// leaves "img" out of what it draws), so this list is at rest; it stays for the day the rule changes.
const SHOP_FILL = [23508397];   // Chicken Pouri
// The same dish under two names shares one photo. (Since 22 December 2026 the menu follows Talabat's list, which holds each dish once: see menu-data.js.)
const SAME_DISH = { 34815875: 34818926 };

// The sufra: three rows, each a list of dish ids (single dishes with a studio photo), shown as plates with names and prices.
const SUFRA = [
  { key: 's1', ids: [23359335, 23359337, 34818919, 34818920, 34818933, 34818923] },
  { key: 's2', ids: [23359364, 23359396, 34802919, 23359398, 23359397, 23359380] },   // Tarator Sauce left this row on 22 December 2026: Talabat does not list it
  { key: 's3', ids: [23359392, 23359384, 23359377, 23359386, 23359391, 23359382, 23359388, 23359360] }
];

// The signature plates: the first rail tab on the home page and the top row of the menu page, by MakanE id. Six dishes, six different Drive photos
// (19 December 2026: Shish Tawook took Tikka Master's place. 22 December 2026: the Giant Meal took the Family Meal's place and its photo, because Talabat does
// not list the Family Meal and marks the Giant Meal "Top rated". Later that day the Giant Meal left: it has no photo of its own, and a signature plate without
// its own picture is not one. Chicken tikka leads; Garlic Dip took the sixth place). CONFIRM the six with Al Mankal.
const SIGNATURE = [23359335, 34818919, 34818920, 34818926, 23359364, 23359396];

// The reels: the restaurant's own Instagram videos (assets/video); sec is each film's length in seconds. Sound is off until the visitor taps.
const REELS = [
  { file: 'reel-1', sec: 19, en: 'The grill', ar: 'المنقل' },
  { file: 'reel-2', sec: 20, en: 'Out the door', ar: 'من المطعم' },
  { file: 'reel-3', sec: 22, en: 'A full tray', ar: 'صينية كاملة' },
  { file: 'reel-4', sec: 25, en: 'The dining room', ar: 'صالة المطعم' },
  { file: 'reel-5', sec: 30, en: 'On air', ar: 'على الهوا' },
  // Reels 6 to 8: sent by a founder on 19 December 2026 (Instagram reels DhDxNXDxhYY, DgXrxSuxYPg, DH008SJMapP). DRAFT labels, CONFIRM with a founder.
  { file: 'reel-6', sec: 21, en: 'Ready to take home', ar: 'جاهز للبيت' },
  { file: 'reel-7', sec: 12, en: 'The table fills up', ar: 'السفرة تكمل' },
  { file: 'reel-8', sec: 24, en: 'The way in', ar: 'المدخل' },
  // reel-7a is reel-7 up to the moment before its price appears; reel-9 is the film a founder sent on 19 December 2026 of a guest and a boy at the table.
  { file: 'reel-7a', sec: 7, en: 'The table fills up', ar: 'السفرة تكمل' },
  { file: 'reel-9', sec: 11, en: 'At the table', ar: 'عالسفرة' },
  // reel-10 and reel-11: two more of the restaurant's own reels (Instagram Da5lpfyxEs8, DTmx0yCCHlf), from the films a founder put in the project folder on 19 December
  // 2026; each ends just before its own fade to black. DRAFT labels, CONFIRM with a founder.
  { file: 'reel-10', sec: 5, en: 'The secret', ar: 'السرّ' },
  { file: 'reel-11', sec: 14, en: 'The family table', ar: 'سفرة العيلة' }
];

// The feed: Al Mankal's own Instagram posts and reels, in the order of the moving strip on the home page (a founder's note, 19 December 2026).
// A post is a photo saved from instagram.com/almankal, shown whole (assets/img/feed/<img>-400.webp and -720.webp, 4:5); code is the post's short code,
// so a tap opens that post (https://www.instagram.com/p/<code>/). CONFIRM that each link opens the right post: the short codes come from the saved files' names.
// A reel is one of REELS, by its file name.
const FEED = [
  { img: 'ig-01', code: 'DU8rQCaiBow' }, { reel: 'reel-1' }, { img: 'ig-02', code: 'DQzBLzHiMvS' }, { img: 'ig-03', code: 'DaXcKh-O-Rb' },
  { reel: 'reel-2' }, { img: 'ig-04', code: 'DdQ76Tzxovx' }, { img: 'ig-05', code: 'DVlBc9dCIu4' }, { reel: 'reel-3' },
  { img: 'ig-06', code: 'DRKpwe6iAQn' }, { img: 'ig-07', code: 'DZm7xM_oPQN' }, { reel: 'reel-4' }, { img: 'ig-08', code: 'DcdTXxOR0Vu' },
  { img: 'ig-09', code: 'DV_N9u1iDQ6' }, { reel: 'reel-5' }, { img: 'ig-10', code: 'DbdL2qMIQ4Y' }, { img: 'ig-11', code: 'DQjJJmCiLkR' }, { img: 'ig-12', code: 'De1OK8WR32Y' },
  // ig-13 to ig-31 and reels 6 and 8: a founder's second batch, 19 December 2026, newest post first. reel-7 (the family meal) is not in the strip: it ends on a price,
  // and Saif asked for a site that shows and does not sell. Its files stay in the repo; a founder may put it back.
  { img: 'ig-13', code: 'DhIKwFDo65x' }, { img: 'ig-14', code: 'DhA-H8sRnh4' }, { reel: 'reel-6' }, { img: 'ig-15', code: 'Dg8JoZPRoCe' },
  { img: 'ig-16', code: 'Dg2-f58xuaV' }, { img: 'ig-17', code: 'DgzvpLbxQ4e' }, { img: 'ig-18', code: 'DgaMzQcRydE' },
  { img: 'ig-19', code: 'DgQANRlRDOr' }, { img: 'ig-20', code: 'DgKiSAVxC0s' }, { img: 'ig-21', code: 'DfMyQ55ROCy' }, { img: 'ig-22', code: 'DfHXa7oRomM' },
  { img: 'ig-23', code: 'DejEi5aRKBo' }, { img: 'ig-24', code: 'Degne0MxutS' }, { reel: 'reel-8' }, { img: 'ig-25', code: 'DeYp4pQRGca' },
  { img: 'ig-26', code: 'DeYpvcux2ZI' }, { img: 'ig-27', code: 'DeYpFWfxbVI' }, { img: 'ig-28', code: 'Dd_TyhiR0E4' }, { img: 'ig-29', code: 'Dd6L_mdRvfS' },
  { img: 'ig-30', code: 'DdrdIBYx4mR' }, { img: 'ig-31', code: 'DcvW73JR-Ut' }
];

// The chosen site (template 3), "See it before you taste it": the reels from Al Mankal's own Instagram that pass by in the moving strip, in this order (Basha Kishtaini,
// 23 December 2026: "bring back the auto scroll like they used to be", "show that its from instagram"). Films only, no Instagram photo: a founder, 22 December, "The only
// images we can use is from the Google drive". Left out: reel-5 (a seasonal greeting), reel-7 (it ends on a price; reel-7a is its opening), and the two branch tours
// (reel-4, reel-8), which stand with their branches. CONFIRM the choice and the order with a founder.
// Eight since 24 December 2026, so that no reel is on the screen twice at once.
const WATCH = ['reel-1', 'reel-9', 'reel-3', 'reel-10', 'reel-7a', 'reel-6', 'reel-11', 'reel-2'];

// Inside Al Mankal: the restaurant's own photos of the place and the table, in the order of the moving strip on the Branches page
// (assets/img/s/<img>-480 and -960, .avif and .webp); w and h are each photo's shape. No photo says which branch it shows.
// A film is one of Al Mankal's two branch tours (its Instagram reels of 30 March 2025; reel-4 was on the site already, reel-8 came from a founder on 19 December 2026):
// assets/video/<film>.mp4 with its first picture at assets/img/s/<film>.webp, played in the band without sound. Template 1's Branches page shows the two tours in a part of its own
// ("Take the tour"), so its band leaves the films out (strip.js); template 2's band keeps them. reel-8 is Gardens and reel-4 is Sweifieh (a founder's word, 19 December 2026); say is the name read to screen readers.
const INSIDE = [
  { img: 'storefront', w: 720, h: 800 }, { film: 'reel-8', say: 'tour_gardens_a' }, { img: 'dining-1', w: 720, h: 900 }, { img: 'grill-rows', w: 720, h: 720 }, { img: 'tray-hands', w: 960, h: 890 },
  { film: 'reel-4', say: 'tour_sweifieh_a' }, { img: 'dining-2', w: 720, h: 900 }, { img: 'rice-legs', w: 960, h: 889 }, { img: 'kebab-hand', w: 960, h: 890 }, { img: 'kibbeh', w: 960, h: 888 }, { img: 'dip-hand', w: 960, h: 890 }
];

// The words for a count of dishes: "1 dish", not "1 dishes" (Talabat's menu has sections with a single dish). Arabic counts its own way: one, two,
// three to ten, eleven and more. Returns the TEXT key; the pages fill {n}.
function dishCountKey(n, lang) {
  if (n === 1) return 'mn_count_1';
  if (lang !== 'ar') return 'mn_count';
  return n === 2 ? 'mn_count_2' : (n % 100 >= 3 && n % 100 <= 10 ? 'mn_count_few' : 'mn_count');
}

const TEXT = {
  en: {
    lang_btn: 'عربي',
    title_home: 'Al Mankal Chicken Tikka | Charcoal chicken in Amman since 1985',
    title_menu: 'Menu and prices | Al Mankal Chicken Tikka',
    title_branches: 'Branches | Al Mankal Chicken Tikka',
    title_franchise: 'Franchising | Al Mankal Chicken Tikka',
    skip: 'Skip to the menu', skip_main: 'Skip to content',
    brand: 'Al Mankal', brand_sub: 'Chicken tikka · Amman',
    nav_menu: 'Menu', nav_branches: 'Branches', nav_franchise: 'Franchising', nav_story: 'Story',
    still_on: 'still on',

    hero_eyebrow: 'Gardens · Sweifieh · Amman',
    hero_title: 'On the coals since 1985',
    // The home title on two lines ("|" is the line break) and the words beside the coal bar ({n} = years since 1985, counted by site.js).
    hero_lines: 'On the coals|since 1985',
    years_on: '{n} years, still on',
    lead: 'Chicken tikka, kebab and tawook over charcoal, with puri bread and garlic.',

    see_menu: 'See the menu', call: 'Call',

    menu_eyebrow: 'The menu', menu_title: "What's on the coals today?",
    rail_aria: 'Menu categories', sig: 'Signature',
    full_menu: 'Full menu with search',
    photo_note: "Photos are Al Mankal's own. Dishes without one yet show the logo.",
    nophoto: 'Photo coming soon',
    jd: 'JD',
    mn_spicy: 'Can be made spicy', mn_legend: 'can be made spicy, just ask.',

    sufra_eyebrow: 'The sufra', sufra_title: 'The whole table',
    sufra_lead: 'Chicken off the coals, puri bread and dips, salads and sides.',
    sufra_s1: 'The chicken', sufra_s2: 'Bread and dips', sufra_s3: 'Salads and sides',
    belt_pause: 'Pause the plates', belt_play: 'Move the plates',

    film_eyebrow: 'The mankal', film_title: 'Cooked over charcoal',
    film_1_w: 'Coals', film_1_p: 'In Amman since 1985.',
    film_2_w: 'Chicken', film_2_p: 'Chicken tikka by the piece, chicken kebab and shish tawook.',
    film_3_w: 'Puri', film_3_p: 'Fried puri bread, in the sandwiches and with the meals.',
    film_4_w: 'Sides', film_4_p: 'Garlic dip, hummus, salad and biryani rice.',

    reels_eyebrow: 'From the kitchen', reels_title: 'See it before you taste it',
    reels_lead: "The restaurant's own reels: the grill, the trays, the dining room.",
    reels_follow: 'Follow Al Mankal', reels_sound_on: 'Sound on', reels_sound_off: 'Sound off', reels_play: 'Play',
    reels_aria: 'Reels', reels_prev: 'Previous reel', reels_next: 'Next reel',
    // The feed strip (home) and the photo strip (Branches). DRAFT words, a founder's yes is needed before the client sees them.
    feed_on: 'on Instagram', feed_aria: "Posts and reels from Al Mankal's Instagram", feed_post: 'Open this post on Instagram', feed_reel: 'A reel from Al Mankal',
    says_title: 'What guests say', says_aria: 'Reviews from guests', says_pause: 'Stop the reviews', says_play: 'Move the reviews',
    stars5: '5 out of 5 stars', stars4: '4 out of 5 stars', stars3: '3 out of 5 stars', stars2: '2 out of 5 stars', stars1: '1 out of 5 stars',
    feed_pause: 'Stop the photos', feed_play: 'Move the photos', reels_sound: 'Sound', inside_aria: 'Photos of Al Mankal', inside_film: 'A walk through Al Mankal',
    // What each reel says about Al Mankal while it plays: a big line and a small one, in the order of REELS. {n} = dishes on the menu, counted by site.js.
    // DRAFT wording from facts already on the site; Al Mankal and the founders approve it before launch.
    reel_say_1: 'Puri and garlic', reel_note_1: 'Fried puri bread and garlic dip go with the chicken.',
    reel_say_2: 'Two branches', reel_note_2: 'Gardens and Sweifieh, both in Amman.',
    reel_say_3: 'Made to share', reel_note_3: 'From one piece of chicken to a meal for the family.',
    reel_say_4: 'Tikka. Kebab. Tawook.', reel_note_4: 'All three come off the charcoal.',
    reel_say_5: '{n} dishes', reel_note_5: 'Every one is on the menu, with its price.',
    soc_instagram: 'Instagram', soc_facebook: 'Facebook', soc_tiktok: 'TikTok', soc_snapchat: 'Snapchat', soc_youtube: 'YouTube', soc_whatsapp: 'WhatsApp',

    br_eyebrow: 'Branches', br_title: 'Two grills in Amman',
    br_gardens: 'Gardens', br_gardens_addr: 'Wasfi Al Tal Street 59',
    br_sweifieh: 'Sweifieh', br_sweifieh_addr: 'Ali Al Sarayreh Street 13',
    br_dir: 'Directions', br_all: 'All branch details', br_inside: 'Inside Al Mankal',
    // The branch tours (in each branch's card). Which film is which: a founder's word, 19 December 2026 (DH019FTsqHT is Sweifieh, the other Gardens).
    tour_chip: 'Tour', tour_play: 'Play the tour', tour_sweifieh_a: 'A tour of the Sweifieh branch', tour_gardens_a: 'A tour of the Gardens branch',
    br_gardens_full: 'Wasfi Al Tal Street, Amman', br_sweifieh_full: 'Ali Al Sarayreh Street, Sweifieh, Amman',
    hours_tbc: 'Opening hours: to confirm', open_now: 'Open now · until {t}', closed_now: 'Closed now · opens {t}',
    open_daily: 'Open now · every day {a} to {b}', closed_daily: 'Closed now · every day {a} to {b}', am: 'AM', pm: 'PM',

    st_eyebrow: 'The story', st_title: 'Grilling for Amman',
    st_p1: 'Al Mankal has served charcoal-grilled chicken in Amman since 1985.',
    st_p2: 'Today it has two branches, in Gardens and in Sweifieh.',
    st_draft: 'Draft: the full story will be written with Al Mankal.',

    fr_eyebrow: 'Franchising', fr_title: 'Carry the fire',
    fr_lead: 'Al Mankal is looking for partners who want to bring charcoal tikka to their own corner of the map.',
    fr_cta: 'Talk to us about a franchise',

    sheet_title: 'Call Al Mankal', sheet_lead: 'For any question, or to reach either branch. One number for both.', close: 'Close', one_number: 'One number for both branches', ft_one: '· both branches',

    ft_made: 'Powered by FellowFlow', ft_preview: 'Preview, not yet public',
    bar_aria: 'Quick actions',

    mn_eyebrow: 'Gardens · Sweifieh', mn_title: 'The menu',
    mn_lead: "Everything on the grill, at the restaurant's own prices.",
    mn_search: 'Search the menu', mn_empty: 'Nothing matches. Try another word.', mn_count: '{n} dishes', mn_count_1: '{n} dish',
    mn_note: 'Prices in Jordanian dinars.',
    mn_top: 'Back to top',

    bp_eyebrow: 'Branches', bp_title: 'Find your grill',
    bp_lead: 'Two branches in Amman, both on charcoal.',
    bp_map: 'Open in Google Maps',
    bp_map_title: 'Map of the {b} branch',
    bp_show: 'Show {b} on the map',
    bp_open: 'Open {b} in Google Maps',

    fp_eyebrow: 'Franchising', fp_title: 'Carry the fire',
    fp_lead: 'Charcoal chicken tikka in Amman since 1985. The next grill could be yours.',
    fp_fb: 'Message us on Facebook',
    fp_note: 'Figures and terms are discussed in person.',
    // The Franchising page: one call to action, three true figures, three steps, and the enquiry form. DRAFT words: Al Mankal confirms them (above all "gets back to you"
    // and the line on how the details are used) before the site goes public.
    fq_cta: 'Send an enquiry', fq_or_call: 'or call',
    fq_carry_t: 'What you would carry',
    fq_f1_k: 'years on the coals', fq_f1_p: 'Grilling in Amman since 1985.',
    fq_f2_k: 'branches today', fq_f2_p: 'Gardens and Sweifieh, with one number for both.',
    fq_f3_k: 'dishes on one menu', fq_f3_p: 'Tikka, kebab and tawook over charcoal, with puri bread and garlic.',
    // The fourth figure and the two graphs (19 December 2026). DRAFT words; the figures themselves are counted from the facts by enquiry.js.
    fq_f4_k: 'sections on the menu', fq_f4_p: 'From meals for the family to dips and drinks.',
    fq_g_since_t: 'From 1985 to today', fq_g_since_s: 'The years Al Mankal has been on the coals.',
    fq_g_rated_t: 'Rated by guests on Google', fq_g_rated_s: 'Each branch on its own Google listing, out of 5. Read on 22 December 2026.', fq_rated_n: 'about {n} reviews', fq_rated_a: '{v} out of 5',
    fq_how_t: 'How it goes',
    fq_s1: 'You tell us who you are and where you would open.',
    fq_s2: 'Al Mankal reads your enquiry and gets back to you.',
    fq_form_t: 'Tell us about you', fq_form_p: 'Three short answers, and a message if you like.',
    fq_name: 'Your name', fq_phone: 'Phone number', fq_phone_hint: 'With the country code if you are outside Jordan.',
    fq_where: 'Where would you open?', fq_where_ph: 'City and country',
    fq_exp: 'Have you run a restaurant before?', fq_exp_yes: 'Yes', fq_exp_no: 'Not yet', fq_opt: 'Optional',
    fq_msg: 'Anything else?',
    fq_send: 'Send enquiry', fq_sending: 'Sending', fq_sent: 'Sent',
    fq_e_name: 'Please write your name.', fq_e_phone: 'Please write a phone number we can reach you on.', fq_e_where: 'Please write the city you have in mind.',
    fq_fail: 'This did not send. Please try again, or call',
    fq_off: 'This form is not switched on yet, so nothing was sent. For now, please call',
    fq_privacy: 'Your details are used only to answer this enquiry.',
    fq_done_t: 'Sent. Thank you.', fq_done_p: 'Al Mankal has your enquiry.',
    fq_wa_t: 'WhatsApp is open with your enquiry written', fq_wa_p: 'Press send there to deliver it.',
    fq_alt: 'Prefer to talk?',

    // The chosen site (template 3), 22 December 2026: the words added with the founders' review of that day. DRAFT wording: all three founders approve the
    // client-facing text before launch.
    explore_menu: 'Explore the menu', find_branch: 'Find a branch', whole_menu: 'Open the full menu',
    watch_p: "Reels from the restaurant's own Instagram: the grill, the trays, the table.", watch_aria: "Reels from Al Mankal's Instagram", watch_film: 'Film: {n}', watch_pause: 'Stop the reels', watch_play: 'Move the reels',
    ig_name: 'Al Mankal Chicken Tikka', ig_follow: 'Follow on Instagram', ig_corner: 'Al Mankal on Instagram',
    sig_pause: 'Stop the dishes', sig_play: 'Let the dishes move', mn_foot: 'On the coals since 1985', mn_see: 'Tap to see the dish', says_rated: 'about {n} Google reviews, Dec 2026',
    says_src: "Five-star reviews from the two branches' Google listings, word for word. Read on 20 December 2026, the ratings on 22 December 2026.",
    film_on_menu: '{s} on the menu',
    // The printed menu on the home page: four pages, swiped like photos (24 December 2026). The short names stand on the tabs, the full ones on the pages.
    mn_pages: 'Pages of the menu', mn_tab_1: 'Meals', mn_tab_2: 'Chicken', mn_tab_3: 'Appetizers', mn_tab_4: 'Drinks',
    mn_page_1: 'Meals', mn_page_2: 'Chicken & sandwiches', mn_page_3: 'Appetizers', mn_page_4: 'Drinks & sauces', sig_title: 'Signature dishes', dish_photos: 'Photos of the dishes',
    map_open: 'Open in Google Maps',
    st_then: 'Al Mankal opens in Amman, grilling chicken over charcoal.', st_guest: '{name}, on Google',
    st_today: 'Today', st_now: 'Two branches in Amman: Gardens and Sweifieh.',
    photo_note3: "Photos are Al Mankal's own. A dish without one is listed by name.",
    mn_found: '{n} found', mn_clear: 'Clear the search',

    nf_title: "This plate isn't on the menu.", nf_home: 'Back to Al Mankal'
  },
  ar: {
    lang_btn: 'English',
    title_home: 'المنقل تشكن تكا | دجاج على الفحم في عمّان من 1985',
    title_menu: 'القائمة والأسعار | المنقل تشكن تكا',
    title_branches: 'الفروع | المنقل تشكن تكا',
    title_franchise: 'الامتياز التجاري | المنقل تشكن تكا',
    skip: 'روح للقائمة', skip_main: 'روح للمحتوى',
    brand: 'المنقل', brand_sub: 'دجاج تكا · عمّان',
    nav_menu: 'القائمة', nav_branches: 'الفروع', nav_franchise: 'الامتياز', nav_story: 'القصة',
    still_on: 'لليوم',

    hero_eyebrow: 'الجاردنز · الصويفية · عمّان',
    hero_title: 'على الفحم من سنة ١٩٨٥',
    hero_lines: 'على الفحم|من سنة ١٩٨٥',
    years_on: '{n} سنة ولسّا مولّع',
    lead: 'تكا وكباب وطاووق على الفحم، مع خبز البوري والمثومة.',

    see_menu: 'شوف القائمة', call: 'اتصل',

    menu_eyebrow: 'القائمة', menu_title: 'شو على المنقل اليوم؟',
    rail_aria: 'أقسام القائمة', sig: 'المميّزة',
    full_menu: 'القائمة كاملة مع البحث',
    photo_note: 'الصور من المنقل نفسه. الأطباق اللي لسا ما إلها صورة بيظهر مكانها الشعار.',
    nophoto: 'الصورة قريباً',
    jd: 'د.أ',
    mn_spicy: 'بتقدر تطلبها حارّة', mn_legend: 'بتقدر تطلبها حارّة، بس اطلب.',

    sufra_eyebrow: 'السفرة', sufra_title: 'السفرة كاملة',

    sufra_lead: 'دجاج من على الفحم، خبز بوري وصوصات، سلطات ومقبلات.',

    sufra_s1: 'الدجاج', sufra_s2: 'الخبز والصوصات', sufra_s3: 'السلطات والمقبلات',
    belt_pause: 'وقّف الصحون', belt_play: 'حرّك الصحون',

    film_eyebrow: 'المنقل', film_title: 'مشوي على الفحم',
    film_1_w: 'فحم', film_1_p: 'في عمّان من سنة ١٩٨٥.',
    film_2_w: 'دجاج', film_2_p: 'دجاج تكا بالقطعة، كباب دجاج وشيش طاووق.',
    film_3_w: 'بوري', film_3_p: 'خبز بوري مقلي، بالساندويشات ومع الوجبات.',
    film_4_w: 'مقبلات', film_4_p: 'مثومة، حمص، سلطة ورز برياني.',

    reels_eyebrow: 'من المطبخ', reels_title: 'شوفها قبل ما تدوقها',
    reels_lead: 'ريلز المطعم نفسه: المنقل، الصواني، والصالة.',
    reels_follow: 'تابع المنقل', reels_sound_on: 'الصوت شغّال', reels_sound_off: 'الصوت مسكّر', reels_play: 'شغّل',
    reels_aria: 'الريلز', reels_prev: 'الريل السابق', reels_next: 'الريل التالي',
    feed_on: 'على انستغرام', feed_aria: 'منشورات وريلز من انستغرام المنقل', feed_post: 'افتح المنشور على انستغرام', feed_reel: 'ريل من المنقل',
    says_title: 'شو بيحكوا ضيوفنا', says_aria: 'آراء الضيوف', says_pause: 'وقّف الآراء', says_play: 'حرّك الآراء',
    stars5: '5 من 5 نجوم', stars4: '4 من 5 نجوم', stars3: '3 من 5 نجوم', stars2: '2 من 5 نجوم', stars1: 'نجمة من 5 نجوم',
    feed_pause: 'وقّف الصور', feed_play: 'حرّك الصور', reels_sound: 'الصوت', inside_aria: 'صور من المنقل', inside_film: 'جولة داخل المنقل',
    reel_say_1: 'بوري ومثومة', reel_note_1: 'خبز البوري المقلي والمثومة مع الدجاج.',
    reel_say_2: 'فرعين', reel_note_2: 'الجاردنز والصويفية، والاثنين في عمّان.',
    reel_say_3: 'للعيلة كلها', reel_note_3: 'من قطعة دجاج وحدة لوجبة عائلية.',
    reel_say_4: 'تكا. كباب. طاووق.', reel_note_4: 'الثلاثة من على الفحم.',
    reel_say_5: '{n} طبق', reel_note_5: 'كلها على القائمة، وكل طبق بسعره.',
    soc_instagram: 'انستغرام', soc_facebook: 'فيسبوك', soc_tiktok: 'تيك توك', soc_snapchat: 'سناب شات', soc_youtube: 'يوتيوب', soc_whatsapp: 'واتساب',

    br_eyebrow: 'الفروع', br_title: 'منقلين في عمّان',
    br_gardens: 'الجاردنز', br_gardens_addr: 'شارع وصفي التل ٥٩',
    br_sweifieh: 'الصويفية', br_sweifieh_addr: 'شارع علي الصرايرة ١٣',
    br_dir: 'الاتجاهات', br_all: 'تفاصيل الفروع', br_inside: 'جوّا المنقل',
    tour_chip: 'جولة', tour_play: 'شغّل الجولة', tour_sweifieh_a: 'جولة بفرع الصويفية', tour_gardens_a: 'جولة بفرع الجاردنز',
    br_gardens_full: 'شارع وصفي التل، عمّان', br_sweifieh_full: 'شارع علي الصرايرة، الصويفية، عمّان',
    hours_tbc: 'مواعيد الدوام: قيد التأكيد', open_now: 'مفتوح هلأ · لحد {t}', closed_now: 'مسكّر هلأ · بيفتح {t}',
    open_daily: 'مفتوح هلأ · كل يوم من {a} لـ {b}', closed_daily: 'مسكّر هلأ · كل يوم من {a} لـ {b}', am: 'ص', pm: 'م',

    st_eyebrow: 'القصة', st_title: 'نشوي لأهل عمّان',
    st_p1: 'يقدّم المنقل الدجاج المشوي على الفحم في عمّان منذ عام ١٩٨٥.',
    st_p2: 'واليوم للمنقل فرعان، في الجاردنز والصويفية.',
    st_draft: 'مسودة: القصة الكاملة رح تنكتب مع المنقل.',

    fr_eyebrow: 'الامتياز التجاري', fr_title: 'احمل الشعلة',
    fr_lead: 'المنقل بدور على شركاء بدهم يوصّلوا تكا الفحم لزاويتهم على الخريطة.',
    fr_cta: 'احكي معنا عن الامتياز',

    sheet_title: 'اتصل بالمنقل', sheet_lead: 'لأي سؤال، أو لتحكي مع أي فرع. رقم واحد للفرعين.', close: 'إغلاق', one_number: 'رقم واحد للفرعين', ft_one: '· للفرعين',

    ft_made: 'Powered by FellowFlow', ft_preview: 'معاينة، غير منشور بعد',
    bar_aria: 'اختصارات',

    mn_eyebrow: 'الجاردنز · الصويفية', mn_title: 'القائمة',
    mn_lead: 'كل اللي على المنقل بأسعار المطعم نفسها.',
    mn_search: 'ابحث في القائمة', mn_empty: 'ما في نتائج. جرّب كلمة ثانية.', mn_count: '{n} طبق', mn_count_1: 'طبق واحد', mn_count_2: 'طبقان', mn_count_few: '{n} أطباق',
    mn_note: 'الأسعار بالدينار الأردني.',
    mn_top: 'لفوق',

    bp_eyebrow: 'الفروع', bp_title: 'لاقي منقلك',
    bp_lead: 'فرعين في عمّان، الاثنين على الفحم.',
    bp_map: 'افتح في خرائط جوجل',
    bp_map_title: 'خريطة فرع {b}',
    bp_show: 'اعرض {b} على الخريطة',
    bp_open: 'افتح فرع {b} في خرائط جوجل',

    fp_eyebrow: 'الامتياز التجاري', fp_title: 'احمل الشعلة',
    fp_lead: 'دجاج تكا على الفحم في عمّان من سنة ١٩٨٥. المنقل الجاي ممكن يكون إلك.',
    fp_fb: 'راسلنا على فيسبوك',
    fp_note: 'الأرقام والشروط بتنحكى بالمقابلة.',
    fq_cta: 'ابعت استفسارك', fq_or_call: 'أو اتصل',
    fq_carry_t: 'شو بتحمل معك',
    fq_f1_k: 'سنة على الفحم', fq_f1_p: 'نشوي في عمّان من سنة ١٩٨٥.',
    fq_f2_k: 'فروعنا اليوم', fq_f2_p: 'الجاردنز والصويفية، ورقم واحد للفرعين.',
    fq_f3_k: 'طبق على قائمة واحدة', fq_f3_p: 'تكا وكباب وطاووق على الفحم، مع خبز البوري والمثومة.',
    fq_f4_k: 'أقسام في القائمة', fq_f4_p: 'من وجبات العيلة للمقبلات والمشروبات.',
    fq_g_since_t: 'من ١٩٨٥ لليوم', fq_g_since_s: 'سنين المنقل على الفحم.',
    fq_g_rated_t: 'تقييم الضيوف على جوجل', fq_g_rated_s: 'كل فرع على صفحته في جوجل، من ٥. بتاريخ ٢٢ كانون الأول ٢٠٢٦.', fq_rated_n: 'حوالي {n} تقييم', fq_rated_a: '{v} من ٥',
    fq_how_t: 'كيف بتمشي الأمور',
    fq_s1: 'بتحكيلنا مين إنت ووين بدك تفتح.',
    fq_s2: 'المنقل بيقرأ استفسارك وبيرجعلك.',
    fq_form_t: 'احكيلنا عنك', fq_form_p: 'ثلاث إجابات قصيرة، ورسالة إذا بتحب.',
    fq_name: 'اسمك', fq_phone: 'رقم التلفون', fq_phone_hint: 'مع مفتاح الدولة إذا كنت خارج الأردن.',
    fq_where: 'وين بدك تفتح؟', fq_where_ph: 'المدينة والدولة',
    fq_exp: 'شغّلت مطعم قبل هيك؟', fq_exp_yes: 'نعم', fq_exp_no: 'لسّا', fq_opt: 'اختياري',
    fq_msg: 'في شي تاني؟',
    fq_send: 'ابعت الاستفسار', fq_sending: 'عم ينبعت', fq_sent: 'انبعت',
    fq_e_name: 'اكتب اسمك لو سمحت.', fq_e_phone: 'اكتب رقم تلفون نقدر نوصلك عليه.', fq_e_where: 'اكتب المدينة اللي ببالك.',
    fq_fail: 'ما انبعت. جرّب مرة تانية، أو اتصل على',
    fq_off: 'هذا النموذج لسّا مش مفعّل، فما انبعت شي. هلأ اتصل على',
    fq_privacy: 'بياناتك بتنستخدم بس للرد على هذا الاستفسار.',
    fq_done_t: 'انبعت. شكراً إلك.', fq_done_p: 'استفسارك صار عند المنقل.',
    fq_wa_t: 'الواتساب انفتح واستفسارك مكتوب', fq_wa_p: 'اكبس إرسال هناك ليوصل.',
    fq_alt: 'بتفضّل تحكي؟',

    // The chosen site (template 3), 22 December 2026. DRAFT wording: a native read, and all three founders approve the client-facing text before launch.
    explore_menu: 'شوف القائمة', find_branch: 'وين فروعنا', whole_menu: 'افتح القائمة كاملة',
    watch_p: 'ريلز من انستغرام المطعم نفسه: المنقل، الصواني، والسفرة.', watch_aria: 'ريلز من انستغرام المنقل', watch_film: 'فيلم: {n}', watch_pause: 'وقّف الريلز', watch_play: 'حرّك الريلز',
    ig_name: 'المنقل تشكن تكا', ig_follow: 'تابعنا على انستغرام', ig_corner: 'المنقل على انستغرام',
    sig_pause: 'وقّف حركة الأطباق', sig_play: 'خلّي الأطباق تتحرّك', mn_foot: 'على الفحم من سنة ١٩٨٥', mn_see: 'اكبس لتشوف الطبق', says_rated: 'حوالي {n} تقييم على جوجل، كانون الأول ٢٠٢٦',
    says_src: 'تقييمات بخمس نجوم من صفحتي الفرعين على جوجل، بكلمات أصحابها. بتاريخ ٢٠ كانون الأول ٢٠٢٦، والتقييم العام بتاريخ ٢٢ كانون الأول ٢٠٢٦.',
    film_on_menu: '{s} على القائمة',
    mn_pages: 'صفحات القائمة', mn_tab_1: 'الوجبات', mn_tab_2: 'الدجاج', mn_tab_3: 'المقبلات', mn_tab_4: 'المشروبات',
    mn_page_1: 'الوجبات', mn_page_2: 'الدجاج والساندويشات', mn_page_3: 'المقبلات', mn_page_4: 'المشروبات والصوصات', sig_title: 'الأطباق المميّزة', dish_photos: 'صور الأطباق',
    map_open: 'افتح بخرائط جوجل',
    st_then: 'المنقل بيفتح في عمّان، وبيشوي الدجاج على الفحم.', st_guest: '{name}، على جوجل',
    st_today: 'اليوم', st_now: 'فرعين في عمّان: الجاردنز والصويفية.',
    photo_note3: 'الصور من المنقل نفسه. الطبق اللي ما إله صورة مكتوب باسمه.',
    mn_found: '{n} نتيجة', mn_clear: 'امسح البحث',

    nf_title: 'هذا الطبق مش على القائمة.', nf_home: 'ارجع للمنقل'
  }
};
