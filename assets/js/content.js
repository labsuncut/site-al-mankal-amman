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
  branches: [
    { key: 'gardens', map: 'https://www.google.com/maps/search/?api=1&query=Al+Mankal+Chicken+Tikka+Wasfi+Al+Tal+Street+Amman',
      embed: 'https://www.google.com/maps?q=Al+Mankal+Chicken+Tikka,+Wasfi+Al+Tal+Street,+Amman&output=embed' },
    { key: 'sweifieh', map: 'https://www.google.com/maps/search/?api=1&query=Al+Mankal+Chicken+Tikka+Ali+Al+Sarayreh+Street+Sweifieh+Amman',
      embed: 'https://www.google.com/maps?q=Al+Mankal+Chicken+Tikka,+Ali+Al+Sarayreh+Street,+Sweifieh,+Amman&output=embed' }
  ]
};

// CONFIRM with Al Mankal before launch. Per branch, per weekday (0 = Sunday): [open, close] in minutes after midnight;
// close may pass midnight (e.g. [660, 1500] is 11:00 to 01:00). While null, the branch cards say the hours are to be confirmed.
const HOURS = { gardens: null, sweifieh: null };

// The restaurant's own photos (assets/img/s, AVIF and WebP at 480 and 960 px), by MakanE dish id: the studio set Saif sent on 10 Dec 2026 ('st-'),
// then photos cut from its Instagram posts. Food only: promo posters are never dish photos. A dish without a line here uses its store photo, or a logo tile.
// Studio photos without a matching dish on the store, kept for later: st-chicken-thigh, st-chicken-masala, st-turkish-salad, st-pickles, st-hot-sauce.
const PHOTOS = {
  // Studio photos from the restaurant (10 Dec 2026, "st-" files): one per single dish, sauce and salad.
  23359335: 'st-half-chicken-tikka',   // 2 Pieces Chicken Tikka (half chicken)
  23359337: 'st-chicken-tikka-breast', // 1 Piece Breast Chicken Tikka
  34818925: 'st-chicken-tikka-breast', // Diet Meal (one breast)
  23359340: 'st-chicken-curry',        // Chicken Curry
  34818933: 'st-butter-chicken',       // Butter Chicken
  23359350: 'st-chicken-kebab',        // Chicken Kebab
  34818920: 'st-chicken-kebab',        // Chicken Kebab (chicken meals)
  34818921: 'st-chicken-kebab',        // Chicken Kebab Biryani
  34818922: 'st-chicken-kebab',        // Chicken Kebab with Fries
  34818919: 'st-shish-tawook',         // Shish Tawook
  34818913: 'st-shish-tawook',         // Biryani Shish Tawook Meal
  34818915: 'st-shish-tawook',         // Shish Tawook with Fries
  34818926: 'st-chicken-tikka-sandwich',  // Tikka Sandwich
  34818931: 'st-chicken-tikka-sandwich',  // Chicken Puri Tikka (meal)
  34815879: 'st-chicken-tikka-sandwich',  // Tikka Puri Meal
  34818928: 'st-chicken-kebab-sandwich',  // Chicken Kebab Sandwich
  31892686: 'st-chicken-kebab-sandwich',  // Chicken Kebab Pouri
  34818929: 'st-chicken-kebab-sandwich',  // Chicken Puri Chicken Kebab (meal)
  34818927: 'st-shish-tawook-sandwich',   // Shish Tawook Sandwich
  34818930: 'st-shish-tawook-sandwich',   // Chicken Puri Shish Tawook (meal)
  23359364: 'st-puri-bread',           // Bouri Bread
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
  27243904: 'st-tahini-sauce',         // Tarator Sauce (tahini)
  23504857: 'st-half-chicken-tikka',   // Single meal (half chicken)
  23505187: 'st-chicken-kebab',        // Rashmi Meal (1 kg kebab)
  31892625: 'st-chicken-kebab-sandwich',  // Kombo Rashmi Pouri (2 kebab sandwiches)
  23491157: 'st-chicken-tikka-sandwich',  // Ala Keefak Meal (2 sandwiches)
  34818932: 'st-chicken-tikka-sandwich',  // Chicken Puri Mix
  34802921: 'st-whole-chicken-tikka',  // Chicken & Fries Combo
  34818916: 'st-whole-chicken-tikka',  // Chicken Biryani Combo
  23506833: 'tikka-pieces',            // Chicken Carnival Meal
  // Instagram photos (cut from the restaurant's posts): the meals and spreads, until Saif sends studio shots of them.
  23503084: 'spread-marble',      // Family Meal
  34818924: 'chicken-lemon',      // Tikka Master
  23506487: 'spread-teal',        // Almankal Meal
  23513825: 'rice-legs',          // Double Meal
  23506593: 'tray-hands',         // Economic Meal
  34818917: 'chicken-board',      // Value Meal
  23598066: 'chicken-board-teal', // Giant Meal
  34818918: 'tikka-pieces',       // Chicken Carnival
  23506618: 'plate-rice'          // Employee Meal
};
// The same dish listed twice under two categories shares one photo.
const SAME_DISH = { 34818923: 23359340, 23359348: 34818919, 34815875: 34818926 };

// The sufra: three rows, each a list of dish ids (single dishes with a studio photo), shown as plates with names and prices.
const SUFRA = [
  { key: 's1', ids: [23359335, 23359337, 34818919, 34818920, 34818933, 23359340] },
  { key: 's2', ids: [23359364, 23359396, 34802919, 23359398, 23359397, 27243904, 23359380] },
  { key: 's3', ids: [23359392, 23359384, 23359377, 23359386, 23359391, 23359382, 23359388, 23359360] }
];

// The signature plates: the first rail tab on the home page and the top row of the menu page, by MakanE id.
const SIGNATURE = [23503084, 23359335, 23359350, 34818924, 23359364, 34818926];

// The reels: the restaurant's own Instagram videos (assets/video); sec is each film's length in seconds. Sound is off until the visitor taps.
const REELS = [
  { file: 'reel-1', sec: 19, en: 'The grill', ar: 'المنقل' },
  { file: 'reel-2', sec: 20, en: 'Out the door', ar: 'من المطعم' },
  { file: 'reel-3', sec: 22, en: 'A full tray', ar: 'صينية كاملة' },
  { file: 'reel-4', sec: 25, en: 'The dining room', ar: 'صالة المطعم' },
  { file: 'reel-5', sec: 30, en: 'On air', ar: 'على الهوا' }
];

// The feed: Al Mankal's own Instagram posts and reels, in the order of the moving strip on the home page (a founder's note, 19 December 2026).
// A post is a photo saved from instagram.com/almankal, shown whole (assets/img/feed/<img>-400.webp and -720.webp, 4:5); code is the post's short code,
// so a tap opens that post (https://www.instagram.com/p/<code>/). CONFIRM that each link opens the right post: the short codes come from the saved files' names.
// A reel is one of REELS, by its file name.
const FEED = [
  { img: 'ig-01', code: 'DU8rQCaiBow' }, { reel: 'reel-1' }, { img: 'ig-02', code: 'DQzBLzHiMvS' }, { img: 'ig-03', code: 'DaXcKh-O-Rb' },
  { reel: 'reel-2' }, { img: 'ig-04', code: 'DdQ76Tzxovx' }, { img: 'ig-05', code: 'DVlBc9dCIu4' }, { reel: 'reel-3' },
  { img: 'ig-06', code: 'DRKpwe6iAQn' }, { img: 'ig-07', code: 'DZm7xM_oPQN' }, { reel: 'reel-4' }, { img: 'ig-08', code: 'DcdTXxOR0Vu' },
  { img: 'ig-09', code: 'DV_N9u1iDQ6' }, { reel: 'reel-5' }, { img: 'ig-10', code: 'DbdL2qMIQ4Y' }, { img: 'ig-11', code: 'DQjJJmCiLkR' }, { img: 'ig-12', code: 'De1OK8WR32Y' }
];

// Inside Al Mankal: the restaurant's own photos of the place and the table, in the order of the moving strip on the Branches page
// (assets/img/s/<img>-480 and -960, .avif and .webp); w and h are each photo's shape. No photo says which branch it shows.
const INSIDE = [
  { img: 'storefront', w: 720, h: 800 }, { img: 'dining-1', w: 720, h: 900 }, { img: 'grill-rows', w: 720, h: 720 }, { img: 'tray-hands', w: 960, h: 890 },
  { img: 'dining-2', w: 720, h: 900 }, { img: 'rice-legs', w: 960, h: 889 }, { img: 'kebab-hand', w: 960, h: 890 }, { img: 'kibbeh', w: 960, h: 888 }, { img: 'dip-hand', w: 960, h: 890 }
];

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
    film_2_w: 'Chicken', film_2_p: 'Chicken tikka by the piece: a quarter, a half, or a family meal.',
    film_3_w: 'Puri', film_3_p: 'Fried puri bread, in the sandwiches and with the meals.',
    film_4_w: 'Sides', film_4_p: 'Garlic dip, hummus, salad and biryani rice.',

    reels_eyebrow: 'From the kitchen', reels_title: 'See it before you taste it',
    reels_lead: "The restaurant's own reels: the grill, the trays, the dining room.",
    reels_follow: 'Follow Al Mankal', reels_sound_on: 'Sound on', reels_sound_off: 'Sound off', reels_play: 'Play',
    reels_aria: 'Reels', reels_prev: 'Previous reel', reels_next: 'Next reel',
    // The feed strip (home) and the photo strip (Branches). DRAFT words, a founder's yes is needed before the client sees them.
    feed_on: 'on Instagram', feed_aria: "Posts and reels from Al Mankal's Instagram", feed_post: 'Open this post on Instagram', feed_reel: 'A reel from Al Mankal',
    feed_pause: 'Stop the photos', feed_play: 'Move the photos', reels_sound: 'Sound', inside_aria: 'Photos of Al Mankal',
    // What each reel says about Al Mankal while it plays: a big line and a small one, in the order of REELS. {n} = dishes on the menu, counted by site.js.
    // DRAFT wording from facts already on the site; Al Mankal and the founders approve it before launch.
    reel_say_1: 'Puri and garlic', reel_note_1: 'Fried puri bread and garlic dip go with the chicken.',
    reel_say_2: 'Two branches', reel_note_2: 'Gardens and Sweifieh, both in Amman.',
    reel_say_3: 'Made to share', reel_note_3: 'From one piece of chicken to a meal for the family.',
    reel_say_4: 'Tikka. Kebab. Tawook.', reel_note_4: 'All three come off the charcoal.',
    reel_say_5: '{n} dishes', reel_note_5: 'Every one is on the menu, with its price.',
    soc_instagram: 'Instagram', soc_facebook: 'Facebook', soc_tiktok: 'TikTok', soc_snapchat: 'Snapchat', soc_youtube: 'YouTube', soc_whatsapp: 'WhatsApp',

    br_eyebrow: 'Branches', br_title: 'Two grills in Amman',
    br_gardens: 'Gardens', br_gardens_addr: 'Wasfi Al Tal Street',
    br_sweifieh: 'Sweifieh', br_sweifieh_addr: 'Ali Al Sarayreh Street',
    br_dir: 'Directions', br_all: 'All branch details', br_inside: 'Inside Al Mankal',
    hours_tbc: 'Opening hours: to confirm', open_now: 'Open now · until {t}', closed_now: 'Closed now · opens {t}',

    st_eyebrow: 'The story', st_title: 'Grilling for Amman',
    st_p1: 'Al Mankal has served charcoal-grilled chicken in Amman since 1985.',
    st_p2: 'Today it has two branches, in Gardens and in Sweifieh.',
    st_draft: 'Draft: the full story will be written with Al Mankal.',

    fr_eyebrow: 'Franchising', fr_title: 'Carry the fire',
    fr_lead: 'Al Mankal is looking for partners who want to bring charcoal tikka to their own corner of the map.',
    fr_cta: 'Talk to us about a franchise',

    sheet_title: 'Call Al Mankal', sheet_lead: 'One number for both branches. Say which branch when they answer.', close: 'Close', one_number: 'One number for both branches', ft_one: '· both branches',

    ft_made: 'Powered by FellowFlow', ft_preview: 'Preview, not yet public',
    bar_aria: 'Quick actions',

    mn_eyebrow: 'Gardens · Sweifieh', mn_title: 'The menu',
    mn_lead: "Everything on the grill, at the restaurant's own prices.",
    mn_search: 'Search the menu', mn_empty: 'Nothing matches. Try another word.', mn_count: '{n} dishes',
    mn_note: 'Prices in Jordanian dinars.',
    mn_top: 'Back to top',

    bp_eyebrow: 'Branches', bp_title: 'Find your grill',
    bp_lead: 'Two branches in Amman, both on charcoal.',
    bp_map: 'Open in Google Maps',
    bp_map_title: 'Map of the {b} branch',
    bp_show: 'Show {b} on the map',

    fp_eyebrow: 'Franchising', fp_title: 'Carry the fire',
    fp_lead: 'Charcoal chicken tikka in Amman since 1985. The next grill could be yours.',
    fp_why_t: 'Why Al Mankal',
    fp_1_t: 'A name Amman knows', fp_1_p: 'Since 1985, two branches, one reputation built plate by plate.',
    fp_2_t: 'A simple menu', fp_2_p: 'Chicken tikka, sandwiches, meals and mezze.',
    fp_3_t: 'Charcoal craft', fp_3_p: 'The grill is the brand, and it travels.',
    fp_talk_t: "Let's talk", fp_talk_p: "Tell us who you are and where you'd open. Everything else is a conversation.",
    fp_call: 'Call', fp_fb: 'Message us on Facebook',
    fp_note: 'Figures and terms are discussed in person.',

    nf_title: "This plate isn't on the menu.", nf_home: 'Back to Al Mankal'
  },
  ar: {
    lang_btn: 'English',
    title_home: 'المنقل تشكن تكا | دجاج على الفحم في عمّان من 1985',
    title_menu: 'القائمة والأسعار | المنقل تشكن تكا',
    title_branches: 'الفروع | المنقل تشكن تكا',
    title_franchise: 'الامتياز التجاري | المنقل تشكن تكا',
    skip: 'روح للقائمة', skip_main: 'روح للمحتوى',
    brand: 'المنقل', brand_sub: 'تشكن تكا · عمّان',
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
    film_2_w: 'دجاج', film_2_p: 'تشكن تكا بالقطعة: ربع، نص، أو وجبة عائلية.',
    film_3_w: 'بوري', film_3_p: 'خبز بوري مقلي، بالساندويشات ومع الوجبات.',
    film_4_w: 'مقبلات', film_4_p: 'مثومة، حمص، سلطة ورز برياني.',

    reels_eyebrow: 'من المطبخ', reels_title: 'شوفها قبل ما تدوقها',
    reels_lead: 'ريلز المطعم نفسه: المنقل، الصواني، والصالة.',
    reels_follow: 'تابع المنقل', reels_sound_on: 'الصوت شغّال', reels_sound_off: 'الصوت مسكّر', reels_play: 'شغّل',
    reels_aria: 'الريلز', reels_prev: 'الريل السابق', reels_next: 'الريل التالي',
    feed_on: 'على انستغرام', feed_aria: 'منشورات وريلز من انستغرام المنقل', feed_post: 'افتح المنشور على انستغرام', feed_reel: 'ريل من المنقل',
    feed_pause: 'وقّف الصور', feed_play: 'حرّك الصور', reels_sound: 'الصوت', inside_aria: 'صور من المنقل',
    reel_say_1: 'بوري ومثومة', reel_note_1: 'خبز البوري المقلي والمثومة مع الدجاج.',
    reel_say_2: 'فرعين', reel_note_2: 'الجاردنز والصويفية، والاثنين في عمّان.',
    reel_say_3: 'للعيلة كلها', reel_note_3: 'من قطعة دجاج وحدة لوجبة عائلية.',
    reel_say_4: 'تكا. كباب. طاووق.', reel_note_4: 'الثلاثة من على الفحم.',
    reel_say_5: '{n} طبق', reel_note_5: 'كلها على القائمة، وكل طبق بسعره.',
    soc_instagram: 'انستغرام', soc_facebook: 'فيسبوك', soc_tiktok: 'تيك توك', soc_snapchat: 'سناب شات', soc_youtube: 'يوتيوب', soc_whatsapp: 'واتساب',

    br_eyebrow: 'الفروع', br_title: 'منقلين في عمّان',
    br_gardens: 'الجاردنز', br_gardens_addr: 'شارع وصفي التل',
    br_sweifieh: 'الصويفية', br_sweifieh_addr: 'شارع علي الصرايرة',
    br_dir: 'الاتجاهات', br_all: 'تفاصيل الفروع', br_inside: 'جوّا المنقل',
    hours_tbc: 'مواعيد الدوام: قيد التأكيد', open_now: 'مفتوح هلأ · لحد {t}', closed_now: 'مسكّر هلأ · بيفتح {t}',

    st_eyebrow: 'القصة', st_title: 'نشوي لأهل عمّان',
    st_p1: 'يقدّم المنقل الدجاج المشوي على الفحم في عمّان منذ عام ١٩٨٥.',
    st_p2: 'واليوم للمنقل فرعان، في الجاردنز والصويفية.',
    st_draft: 'مسودة: القصة الكاملة رح تنكتب مع المنقل.',

    fr_eyebrow: 'الامتياز التجاري', fr_title: 'احمل الشعلة',
    fr_lead: 'المنقل بدور على شركاء بدهم يوصّلوا تكا الفحم لزاويتهم على الخريطة.',
    fr_cta: 'احكي معنا عن الامتياز',

    sheet_title: 'اتصل بالمنقل', sheet_lead: 'رقم واحد للفرعين. قول لهم أي فرع لما يردّوا.', close: 'إغلاق', one_number: 'رقم واحد للفرعين', ft_one: '· للفرعين',

    ft_made: 'Powered by FellowFlow', ft_preview: 'معاينة، غير منشور بعد',
    bar_aria: 'اختصارات',

    mn_eyebrow: 'الجاردنز · الصويفية', mn_title: 'القائمة',
    mn_lead: 'كل اللي على المنقل بأسعار المطعم نفسها.',
    mn_search: 'ابحث في القائمة', mn_empty: 'ما في نتائج. جرّب كلمة ثانية.', mn_count: '{n} طبق',
    mn_note: 'الأسعار بالدينار الأردني.',
    mn_top: 'لفوق',

    bp_eyebrow: 'الفروع', bp_title: 'لاقي منقلك',
    bp_lead: 'فرعين في عمّان، الاثنين على الفحم.',
    bp_map: 'افتح في خرائط جوجل',
    bp_map_title: 'خريطة فرع {b}',
    bp_show: 'اعرض {b} على الخريطة',

    fp_eyebrow: 'الامتياز التجاري', fp_title: 'احمل الشعلة',
    fp_lead: 'تشكن تكا على الفحم في عمّان من سنة ١٩٨٥. المنقل الجاي ممكن يكون إلك.',
    fp_why_t: 'ليش المنقل',
    fp_1_t: 'اسم عمّان بتعرفه', fp_1_p: 'منذ ١٩٨٥، فرعين، وسمعة انبنت طبق ورا طبق.',
    fp_2_t: 'قائمة بسيطة', fp_2_p: 'تشكن تكا، ساندويشات، وجبات ومقبلات.',
    fp_3_t: 'صنعة الفحم', fp_3_p: 'المنقل هو العلامة، وبيسافر.',
    fp_talk_t: 'خلينا نحكي', fp_talk_p: 'احكيلنا مين إنت ووين بدك تفتح. الباقي حديث بيناتنا.',
    fp_call: 'اتصل', fp_fb: 'راسلنا على فيسبوك',
    fp_note: 'الأرقام والشروط بتنحكى بالمقابلة.',

    nf_title: 'هذا الطبق مش على القائمة.', nf_home: 'ارجع للمنقل'
  }
};
