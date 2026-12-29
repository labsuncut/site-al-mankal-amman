// AL MANKAL: every word of the website, in English and in Arabic, in one place.
// Change a line here, then run:  node tools/build.cjs   (it writes the pages again; README.md says how the site is put together).
// Lines under "own" are the restaurant's own wording (its website concept, December 2026). Change those only when Al Mankal asks for it.
// The menu's dishes and prices are not here: they stand in assets/js/menu-data.js. The branches stand in content/branches.cjs.
'use strict';

const PHONE = { show: '079 333 5500', tel: '+962793335500' };   // the one central number

const SOCIAL = {
  instagram: 'https://www.instagram.com/almankal/',
  facebook: 'https://www.facebook.com/ALMANKAL',
  youtube: 'https://www.youtube.com/@almankal'
};

// Where a franchise inquiry goes. Empty = the form checks the answers, keeps them, and says plainly that it is not open yet. Nothing is sent anywhere.
const INQUIRY = { endpoint: '' };

const en = {
  lang: 'en', dir: 'ltr', locale: 'en_JO', other: { lang: 'ar', name: 'العربية' },
  brand: 'Al Mankal Chicken Tikka',
  names: ['Rasem Khuffash', 'Gardens Street'],   // set in bold in the first line of the story

  // ---- the restaurant's own wording ----
  own: {
    nav: { home: 'Home', story: 'Our Story', locations: 'Our Locations', menu: 'Our Menu', contact: 'Contact Us', franchise: 'Franchise' },
    lockup: ['THE ORIGINAL.', 'SINCE 1985.'],
    line: 'Born in Amman. Grilled over charcoal. Loved for generations.',
    hinge: 'An authentic taste that has brought people together since 1985.',
    cta_menu: 'Explore Our Menu', cta_branch: 'Find Your Nearest Branch',
    story_title: 'Our Story', story_line: 'More than a restaurant. A story across generations.',
    story: [
      'In 1985, in the heart of Amman, Jordan, Rasem Khuffash founded Al Mankal on Gardens Street with a simple vision: to serve authentic food, maintain consistent quality, and create an experience worth coming back for.',
      'The journey began with our signature skinless chicken tikka, grilled over charcoal and prepared with our distinctive marinade, alongside timeless favourites such as biryani, curry, and poori bread.',
      'Over the years, Al Mankal became more than a dining destination. It became part of family traditions, shared memories, and a taste passed down from one generation to the next.',
      'Today, more than four decades later, we carry forward the identity, flavours, and values that started it all.'
    ],
    story_end: ['Much has changed since 1985.', 'Our commitment to authentic taste hasn’t.'],
    facts: [['Established', '1985'], ['Years of heritage', '40+'], ['Branches in Jordan', '9']],
    sig_title: 'Our Signature',
    sig: ['The Art of Charcoal Grilling', 'A Signature Recipe', 'Authenticity in Every Bite'],
    loc_title: 'Our Locations', loc_line: 'One taste. Many destinations.',
    loc_text: 'From our original home on Gardens Street to neighbourhoods across Jordan, Al Mankal brings its signature taste closer to you.',
    menu_title: 'Our Menu', menu_line: 'The taste you know. The taste you come back for.',
    menu_text: 'Discover the signature dishes that have defined Al Mankal for generations. From our charcoal-grilled chicken tikka to aromatic biryani, rich curries and freshly prepared sides.',
    four: ['Signature Chicken Tikka', 'Biryani', 'Curry', 'Poori Bread'],
    cta_full: 'View Full Menu',
    contact_title: 'Contact & Orders', contact_line: 'Good food is one call away.', contact_for: 'For orders and inquiries', call: 'Call Us',
    fr_title: 'Franchise', fr_line: ['A Jordanian legacy.', 'A global ambition.'],
    fr_text: [
      'Since 1985, Al Mankal has built its reputation on authentic flavours, operational experience, and a strong connection with its customers.',
      'Today, we are looking beyond borders, bringing our distinctive dining concept to new communities and markets through strategic franchise partnerships.',
      'We are seeking ambitious partners who share our commitment to quality, consistency, and long-term growth.',
      'Our franchise vision is built around a distinctive product, an established brand identity, decades of restaurant experience, and a commitment to supporting sustainable expansion.'
    ],
    fr_end: 'Join us in taking a taste born in Amman to the world.',
    why_title: 'Why Al Mankal?',
    why: ['Established since 1985', 'Distinctive signature products', 'Established customer loyalty', 'Decades of operational experience', 'Long-term growth vision'],
    form_title: 'Franchise Inquiry Form',
    form: { name: 'Full Name', company: 'Company Name', place: 'Country & City', email: 'Email', phone: 'Phone Number', experience: 'Previous Business Experience', budget: 'Estimated Investment Budget' },
    cta_partner: 'Become Our Partner',
    foot_line: 'Born in Amman. Made for generations.', foot_since: 'Jordan · Est. 1985', foot_c: '© 2026 Al Mankal. All rights reserved.'
  },

  // ---- the site's working words ----
  skip: 'Skip to the content', home_a: 'Al Mankal Chicken Tikka, home page', nav_a: 'Main pages', pages: 'Pages', pages_open: 'Open the list of pages', close: 'Close', lang_a: 'اعرض هذه الصفحة بالعربية',
  call_a: 'Call Al Mankal on 079 333 5500', bar_a: 'Quick actions', bar: { menu: 'Menu', branch: 'Nearest branch', call: 'Call' },
  film_pause: 'Pause the film', film_play: 'Play the film',
  open_alt: 'Skewers of marinated chicken over glowing charcoal at Al Mankal.',
  link_alt: 'The Al Mankal logo and the words "The original. Since 1985." beside skewers of chicken over charcoal.',
  song: 'Wal Shu Zaman', song_sub: 'Al Mankal’s song for its 40 years', song_play: 'Play the song', song_pause: 'Pause the song', song_fail: 'The song did not start. Hear it on YouTube', song_yt: 'https://www.youtube.com/watch?v=88X_bWXsLzg',
  tape_alt: 'A cream-coloured cassette printed in red with the word ORIGINAL and the song’s name in Arabic, held in one hand.',
  story_more: 'Read the whole story', serve_alt: 'Two hands set a plate of chicken tikka on puri bread down in the middle of a full table.',
  reel_text: 'Al Mankal’s film for its 40 years, with the song made for Al Mankal.', reel_go: 'Watch the film', reel_time: '52 seconds, with sound', reel_cap: 'From the film, outside the Gardens branch.', reel_fail: 'The film did not start. See it on YouTube',
  reel_desc: 'What the film shows: a young man finds an old cassette in a wooden box and takes it to his old blue car. He picks up a friend and they drive through Amman. A woman knits at home, children play marbles, and a man and a woman have coffee in a garden. The car stops outside Al Mankal. The two friends carry the yellow bags home, where the whole family eats around one table. Small Arabic words run along the foot of the picture.',
  reel_alt: 'A classic car parked outside Al Mankal’s Gardens branch, under its yellow sign and its row of lights.',
  sig_text: ['A distinctive flavour that begins with the charcoal and is completed by the marinade and the way we prepare it.', 'A special marinade, and a flavour that has been tied to the Al Mankal name for decades.', 'Complete dishes that bring rich flavours and an authentic experience together.'],
  sig_alt: ['A skewer of marinated chicken in the smoke above the grill.', 'Two hands pull a piece of charcoal-grilled chicken tikka apart.', 'Six hands reach over one table: chicken tikka, grills, puri bread, salad, pickles and dips.'],
  sig_go: 'Chicken tikka on the menu',
  map_a: 'The nine branches, placed as they lie on the map', map_note: 'The branches as they lie on the map.', map_original: 'The Original Branch', map_south: 'In the south of Jordan',
  four_sub: ['2 pieces, half a chicken', 'Biryani rice with curry sauce, 350 g', 'Chicken curry with biryani rice', 'Fried puri bread'], prices: 'Prices in Jordanian dinars.', jod: 'JOD',
  spread_alt: 'From above, on patterned tiles: chicken tikka with lime, biryani rice, curry sauce, puri bread, hummus, salad, fries and garlic dips.',
  dial_alt: 'A hand lifts the receiver of a black dial telephone beside plates of sambousek, kibbeh, fries and dips.',
  runner_alt: 'A long table set for several people: chicken tikka, grills, puri bread, salad, pickles and dips on a pale runner.',
  fr_more: 'Read about franchising',
  plate_alt: 'Chicken tikka with lime on puri bread, beside biryani rice, curry sauce and hummus.',
  games_alt: 'Biryani rice, curry sauce and puri bread beside a backgammon board on patterned tiles.',
  memories_alt: 'A framed piece of red Arabic lettering on the wall of the Gardens branch, above set tables. It reads: memories.', memories_cap: 'On the wall of the Gardens branch, one word: memories.',
  tear_alt: 'A guest tears a sheet of puri bread by hand over a full table.', linen_alt: 'Chicken tikka, puri bread, pickles and garlic dip on a pale linen runner.',
  gardens_cap: 'The Gardens branch today.', gardens_alt: 'The Al Mankal sign on the yellow front of the Gardens branch.', sweifieh_alt: 'The red and yellow front of the Sweifieh branch, with the name in English and Arabic.',
  guest: { text: 'Since 1996 i am visiting this restaurant in Amman (Gardens Street). It is still keeping up the atmosphere with the best in town chicken tekka to eat.', by: 'Haitham, in a Google review of the Gardens branch' },

  choose: 'Choose the area closest to you', near: 'Sort by distance from me', near_note: 'Optional. Your position stays on your device: it is not sent and not kept.', near_busy: 'Finding your position…',
  near_done: 'Sorted by straight-line distance from you. The road is longer.', near_no: 'Your position is not available. Choose an area on the map or in the list: every branch is here.', near_rough: 'Your device knows its position only to within about {n} km, so this order is a rough one.', near_reset: 'Back to the usual order', near_far: 'about {n} km in a straight line', near_you: 'You',
  original: 'The Original Branch', maps: 'Google Maps', maps_a: 'The {name} branch on Google Maps', central_b: 'Central number', call_b_a: '079 333 5500, central number: call about {name}', central: 'One central number answers for every branch: 079 333 5500.', show_map: 'Show the map', hide_map: 'Hide the map', map_t: 'Map of {name}', hours_call: 'Call for today’s hours', all_nine: 'All nine branches',

  search: 'Search the menu', search_eg: 'Tikka, hummus, kebab…', search_clear: 'Clear the search', none: 'Nothing matches. Try another word.', found: '{n} found', sections: 'Sections of the menu', to_sections: 'Back to the sections', spicy: 'Can be made spicy', photo_a: 'Larger photo: {name}', order: 'To order, call 079 333 5500.', order_go: 'Call to order',

  come: 'Or come to us', follow: 'Follow Al Mankal', social: { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' }, bag_alt: 'A hand lifts a wrapped sandwich out of a yellow Al Mankal bag.', dips_alt: '',

  f: { optional: 'optional', budget_hint: 'Write the amount and its currency.', check: 'These answers need another look:', sending: 'Sending…',
    err: { name: 'Write your full name.', place: 'Write your country and city.', email: 'Write an email address, for example name@example.com.', phone: 'Write a phone number with its country code.' },
    off: 'This form is not open yet, so nothing was sent. Please call 079 333 5500. Your answers are still here.', fail: 'Your inquiry did not reach us. Your answers are still here: try again, or call 079 333 5500.',
    without: 'To send an inquiry without this form, call 079 333 5500.',
    done: 'Your inquiry has reached Al Mankal.', done_text: 'Thank you. For anything more, call 079 333 5500.' },

  lost: 'This page is not here.', lost_text: 'The address may have changed. These will help:',

  heads: {
    home: ['Al Mankal Chicken Tikka | Charcoal chicken in Amman since 1985', 'Al Mankal Chicken Tikka: chicken tikka, kebab and tawook over charcoal in Amman since 1985. See the menu with prices, and find the Gardens and Sweifieh branches.'],
    menu: ['Menu and prices | Al Mankal Chicken Tikka', 'The Al Mankal Chicken Tikka menu with prices: chicken tikka, kebab, tawook, sandwiches, meals, appetizers and dips. Gardens and Sweifieh, Amman.'],
    story: ['Our Story | Al Mankal Chicken Tikka', 'In 1985 Rasem Khuffash founded Al Mankal on Gardens Street in Amman. The story of its chicken tikka over charcoal, and of the families who grew up with it.'],
    locations: ['Our Locations | Al Mankal Chicken Tikka', 'Al Mankal’s nine branches in Jordan: Gardens, Sweifieh, Tabarbour, Hay Nazzal, Abu Alanda, Marj Al Hamam, Sweileh, Jabal Al Nasr and Aqaba.'],
    contact: ['Contact & Orders | Al Mankal Chicken Tikka', 'Call Al Mankal Chicken Tikka on 079 333 5500 for orders and inquiries, or find the branch closest to you.'],
    franchise: ['Franchise | Al Mankal Chicken Tikka', 'A Jordanian legacy since 1985. Read about franchising with Al Mankal and send your inquiry.'],
    lost: ['Not found | Al Mankal Chicken Tikka', 'This page is not here.']
  }
};

const ar = {
  lang: 'ar', dir: 'rtl', locale: 'ar_JO', other: { lang: 'en', name: 'English' },
  brand: 'المنقل تشكن تكا',
  names: ['راسم الخفش', 'شارع الجاردنز'],

  // ---- كلام المنقل نفسه ----
  own: {
    nav: { home: 'الرئيسية', story: 'قصتنا', locations: 'فروعنا', menu: 'قائمة الطعام', contact: 'تواصل معنا', franchise: 'الامتياز التجاري' },
    lockup: ['الأصل', 'من عام ١٩٨٥'],
    line: 'من عمّان بدأت الحكاية، وعلى الفحم صنعنا نكهتنا، وعبر الأجيال أصبحنا جزءاً من موائدكم.',
    hinge: 'طعم أصيل يجمعنا منذ عام ١٩٨٥.',
    cta_menu: 'اكتشف قائمة الطعام', cta_branch: 'أقرب فرع إليك',
    story_title: 'حكاية المنقل', story_line: 'أكثر من مطعم، حكاية أجيال.',
    story: [
      'في عام ١٩٨٥، ومن قلب العاصمة الأردنية عمّان، وتحديداً في شارع الجاردنز، أسّس راسم الخفش مطعم المنقل، انطلاقاً من فكرة بسيطة: تقديم طعام بطعم أصيل، وجودة ثابتة، وتجربة تستحق العودة إليها.',
      'بدأت الحكاية مع دجاج التشكن تكا المشوي على الفحم، بتتبيلته المميزة وطريقة تحضيره الخاصة، إلى جانب مجموعة من الأطباق التي أصبحت جزءاً من هوية المنقل، من البرياني والكاري إلى خبز البوري.',
      'ومع مرور السنوات، لم يعد المنقل مجرد مكان لتناول الطعام، بل أصبح جزءاً من ذكريات العائلات الأردنية، ووجهة يتناقلها جيل بعد جيل.',
      'اليوم، وبعد أكثر من أربعة عقود، نواصل رحلتنا محافظين على هويتنا، ونكهتنا، والمبادئ التي بدأت معها الحكاية.'
    ],
    story_end: ['تغيّرت الكثير من الأشياء منذ عام ١٩٨٥،', 'لكن التزامنا بالطعم الأصيل لم يتغيّر.'],
    facts: [['عام التأسيس', '١٩٨٥'], ['عاماً من الأصالة', '٤٠+'], ['فروع في الأردن', '٩']],
    sig_title: 'سرّ نكهتنا',
    sig: ['فن الشواء على الفحم', 'وصفة تحمل هويتنا', 'الأصالة في كل لقمة'],
    loc_title: 'فروع المنقل', loc_line: 'نكهة واحدة، وين ما كنت.',
    loc_text: 'من فرعنا الأول في شارع الجاردنز إلى مختلف مناطق المملكة، نحرص دائماً أن نكون أقرب إليكم.',
    menu_title: 'قائمة الطعام', menu_line: 'الطعم اللي بتعرفه، واللي دايماً بترجعله.',
    menu_text: 'اكتشفوا الأطباق التي صنعت هوية المنقل عبر الأجيال، من دجاج التشكن تكا المشوي على الفحم إلى البرياني الغني بالنكهات، وأطباق الكاري والمقبلات.',
    four: ['دجاج التشكن تكا', 'البرياني', 'الكاري', 'خبز البوري'],
    cta_full: 'تصفح قائمة الطعام',
    contact_title: 'التواصل والطلبات', contact_line: 'نكهتك المفضلة على بُعد اتصال.', contact_for: 'للطلبات والاستفسارات', call: 'اتصل بنا',
    fr_title: 'الامتياز التجاري', fr_line: ['إرث أردني،', 'وطموح عالمي.'],
    fr_text: [
      'منذ عام ١٩٨٥، استطاع المنقل بناء مكانته من خلال نكهته الأصيلة، وخبرته التشغيلية الممتدة لعقود، وعلاقته الراسخة مع زبائنه.',
      'واليوم، نتطلع إلى ما وراء الحدود، لننقل تجربتنا المميزة إلى مجتمعات وأسواق جديدة من خلال شراكات استراتيجية في مجال الامتياز التجاري.',
      'نسعى للتعاون مع شركاء طموحين يشاركوننا التزامنا بالجودة، وثبات المعايير، والرؤية طويلة الأمد للنمو.',
      'تستند رؤيتنا للتوسع إلى منتج مميز، وهوية تجارية راسخة، وخبرة متراكمة في قطاع المطاعم، والتزام بالنمو المستدام.'
    ],
    fr_end: 'كن شريكاً في رحلة بدأت من عمّان، وطموحها الوصول إلى العالم.',
    why_title: 'لماذا المنقل؟',
    why: ['علامة تجارية منذ عام ١٩٨٥', 'منتجات ذات هوية مميزة', 'قاعدة عملاء وولاء عبر الأجيال', 'عقود من الخبرة التشغيلية', 'رؤية نمو طويلة الأمد'],
    form_title: 'نموذج طلب الامتياز التجاري',
    form: { name: 'الاسم الكامل', company: 'اسم الشركة', place: 'الدولة والمدينة', email: 'البريد الإلكتروني', phone: 'رقم الهاتف', experience: 'الخبرة التجارية', budget: 'الميزانية الاستثمارية' },
    cta_partner: 'كن شريكنا',
    foot_line: 'من عمّان بدأت الحكاية، وللأجيال تستمر.', foot_since: 'الأردن · منذ عام ١٩٨٥', foot_c: '© ٢٠٢٦ المنقل. جميع الحقوق محفوظة.'
  },

  // ---- كلمات الموقع ----
  skip: 'انتقل إلى المحتوى', home_a: 'المنقل تشكن تكا، الصفحة الرئيسية', nav_a: 'الصفحات الرئيسية', pages: 'الصفحات', pages_open: 'افتح قائمة الصفحات', close: 'إغلاق', lang_a: 'Show this page in English',
  call_a: 'اتصل بالمنقل على 079 333 5500', bar_a: 'روابط سريعة', bar: { menu: 'قائمة الطعام', branch: 'أقرب فرع', call: 'اتصل' },
  film_pause: 'أوقف الفيديو', film_play: 'شغّل الفيديو',
  open_alt: 'أسياخ دجاج متبّل فوق الجمر في المنقل.',
  link_alt: 'شعار المنقل وعبارة «الأصل من عام ١٩٨٥» إلى جانب أسياخ دجاج فوق الفحم.',
  song: 'وال شو زمان', song_sub: 'أغنية المنقل، ٤٠ سنة', song_play: 'شغّل الأغنية', song_pause: 'أوقف الأغنية', song_fail: 'لم تعمل الأغنية. اسمعها على يوتيوب', song_yt: 'https://www.youtube.com/watch?v=88X_bWXsLzg',
  tape_alt: 'شريط كاسيت بلون كريمي، مطبوع عليه بالأحمر اسم الأغنية «وال شو زمان»، في يد واحدة.',
  story_more: 'اقرأ الحكاية كاملة', serve_alt: 'يدان تضعان طبق دجاج تكا على خبز البوري وسط مائدة عامرة.',
  reel_text: 'فيلم المنقل بمناسبة ٤٠ سنة، مع الأغنية التي صُنعت للمنقل.', reel_go: 'شاهد الفيلم', reel_time: '٥٢ ثانية، مع صوت', reel_cap: 'من الفيلم، أمام فرع الجاردنز.', reel_fail: 'لم يعمل الفيلم. شاهده على يوتيوب',
  reel_desc: 'ما يظهر في الفيلم: شاب يجد شريط كاسيت قديماً في صندوق خشبي ويأخذه إلى سيارته الزرقاء القديمة، ثم يمرّ بصديقه ويتجوّلان في عمّان. سيدة تحيك الصوف في بيتها، وأولاد يلعبون بالقلول، ورجل وامرأة يشربان القهوة في حديقة. تقف السيارة أمام المنقل، ويحمل الصديقان الأكياس الصفراء إلى البيت حيث تأكل العائلة كلها حول مائدة واحدة. وتمرّ كلمات عربية صغيرة أسفل الصورة.',
  reel_alt: 'سيارة كلاسيكية أمام فرع المنقل في الجاردنز، تحت اليافطة الصفراء وصفّ الأضواء.',
  sig_text: ['نكهة مميزة تبدأ من الفحم، وتكتمل مع التتبيلة وطريقة التحضير.', 'تتبيلة خاصة ونكهة ارتبطت باسم المنقل منذ عقود.', 'أطباق متكاملة تجمع بين النكهات الغنية والتجربة الأصيلة.'],
  sig_alt: ['سيخ دجاج متبّل وسط الدخان فوق المنقل.', 'يدان تفصلان قطعة دجاج تكا مشوية على الفحم.', 'ست أيادٍ تمتد إلى مائدة واحدة: دجاج تكا ومشاوي وخبز بوري وسلطة ومخلل وصوصات.'],
  sig_go: 'دجاج التكا في قائمة الطعام',
  map_a: 'الفروع التسعة كما تقع على الخريطة', map_note: 'الفروع كما تقع على الخريطة.', map_original: 'الفرع الرئيسي', map_south: 'في جنوب الأردن',
  four_sub: ['قطعتان، نصف دجاجة', 'رز برياني مع صوص الكاري، 350 غرام', 'دجاج بالكاري مع رز برياني', 'خبز بوري مقلي'], prices: 'الأسعار بالدينار الأردني.', jod: 'دينار',
  spread_alt: 'من الأعلى على بلاط منقوش: دجاج تكا مع الليمون، رز برياني، صوص الكاري، خبز بوري، حمص، سلطة، بطاطا ومثومة.',
  dial_alt: 'يد ترفع سماعة هاتف أسود بقرص دوّار، بجانب أطباق السمبوسك والكبة والبطاطا والصوصات.',
  runner_alt: 'مائدة طويلة لعدة أشخاص: دجاج تكا ومشاوي وخبز بوري وسلطة ومخلل وصوصات على مفرش فاتح.',
  fr_more: 'اقرأ عن الامتياز التجاري',
  plate_alt: 'دجاج تكا مع الليمون على خبز البوري، بجانب رز برياني وصوص الكاري والحمص.',
  games_alt: 'رز برياني وصوص الكاري وخبز البوري بجانب طاولة زهر، على بلاط منقوش.',
  memories_alt: 'لوحة بخط عربي أحمر على جدار فرع الجاردنز، فوق الطاولات، مكتوب فيها: ذكريات.', memories_cap: 'على جدار فرع الجاردنز، كلمة واحدة: ذكريات.',
  tear_alt: 'ضيف يقطّع رغيف بوري بيديه فوق مائدة عامرة.', linen_alt: 'دجاج تكا وخبز بوري ومخلل ومثومة على مفرش كتّان فاتح.',
  gardens_cap: 'فرع الجاردنز اليوم.', gardens_alt: 'يافطة المنقل على واجهة فرع الجاردنز الصفراء.', sweifieh_alt: 'واجهة فرع الصويفية بالأحمر والأصفر، وعليها الاسم بالعربية والإنجليزية.',
  guest: null,

  choose: 'اختر المنطقة الأقرب إليك', near: 'رتّب الفروع حسب قربها مني', near_note: 'اختياري. موقعك يبقى على جهازك، لا يُرسل ولا يُحفظ.', near_busy: 'نبحث عن موقعك…',
  near_done: 'الفروع مرتّبة حسب بُعدها عنك بخط مستقيم. مسافة الطريق أطول.', near_no: 'تعذّر الوصول إلى موقعك. اختر منطقتك من الخريطة أو من القائمة، فكل الفروع هنا.', near_rough: 'جهازك يعرف موقعه بدقة {n} كم تقريباً فقط، لذلك هذا الترتيب تقريبي.', near_reset: 'الترتيب المعتاد', near_far: 'حوالي {n} كم بخط مستقيم', near_you: 'أنت',
  original: 'الفرع الرئيسي', maps: 'خرائط جوجل', maps_a: 'فرع {name} على خرائط جوجل', central_b: 'الرقم المركزي', call_b_a: '079 333 5500، الرقم المركزي: اتصل بخصوص فرع {name}', central: 'رقم مركزي واحد لكل الفروع: 079 333 5500.', show_map: 'اعرض الخريطة', hide_map: 'أخفِ الخريطة', map_t: 'خريطة فرع {name}', hours_call: 'اتصل لمعرفة ساعات العمل اليوم', all_nine: 'كل الفروع',

  search: 'ابحث في قائمة الطعام', search_eg: 'تكا، حمص، كباب…', search_clear: 'امسح البحث', none: 'لا توجد نتائج. جرّب كلمة أخرى.', found: 'عدد النتائج: {n}', sections: 'أقسام قائمة الطعام', to_sections: 'العودة إلى الأقسام', spicy: 'بتقدر تطلبها حارّة', photo_a: 'صورة أكبر: {name}', order: 'للطلب، اتصل على 079 333 5500.', order_go: 'اتصل للطلب',

  come: 'أو زورونا', follow: 'تابعوا المنقل', social: { instagram: 'انستغرام', facebook: 'فيسبوك', youtube: 'يوتيوب' }, bag_alt: 'يد تُخرج ساندويشاً ملفوفاً من كيس المنقل الأصفر.', dips_alt: '',

  f: { optional: 'اختياري', budget_hint: 'اكتب المبلغ والعملة.', check: 'هذه الإجابات تحتاج إلى مراجعة:', sending: 'جارٍ الإرسال…',
    err: { name: 'اكتب اسمك الكامل.', place: 'اكتب الدولة والمدينة.', email: 'اكتب بريداً إلكترونياً صحيحاً، مثل name@example.com.', phone: 'اكتب رقم الهاتف مع رمز الدولة.' },
    off: 'النموذج غير مفعّل بعد، ولم يُرسل أي شيء. يرجى الاتصال على 079 333 5500. إجاباتك ما زالت هنا.', fail: 'لم يصلنا طلبك. إجاباتك ما زالت هنا: حاول مرة أخرى، أو اتصل على 079 333 5500.',
    without: 'لإرسال طلبك من دون هذا النموذج، اتصل على 079 333 5500.',
    done: 'وصل طلبك إلى المنقل.', done_text: 'شكراً لك. لأي استفسار، اتصل على 079 333 5500.' },

  lost: 'هذه الصفحة غير موجودة.', lost_text: 'قد يكون العنوان تغيّر. هذه الصفحات قد تساعدك:',

  heads: {
    home: ['المنقل تشكن تكا | دجاج على الفحم في عمّان من 1985', 'المنقل تشكن تكا: دجاج تكا وكباب وطاووق على الفحم في عمّان منذ عام 1985. قائمة الطعام بالأسعار، والفروع في الأردن.'],
    menu: ['القائمة والأسعار | المنقل تشكن تكا', 'قائمة طعام المنقل تشكن تكا بالأسعار: دجاج تكا، كباب، طاووق، ساندويشات، وجبات، مقبلات وصوصات.'],
    story: ['حكاية المنقل | المنقل تشكن تكا', 'في عام 1985 أسّس راسم الخفش المنقل في شارع الجاردنز في عمّان. حكاية دجاج التكا على الفحم، والعائلات التي كبرت معه.'],
    locations: ['فروعنا | المنقل تشكن تكا', 'فروع المنقل التسعة في الأردن: الجاردنز، الصويفية، طبربور، حي نزال، أبو علندا، مرج الحمام، صويلح، جبل النصر والعقبة.'],
    contact: ['التواصل والطلبات | المنقل تشكن تكا', 'اتصل بالمنقل تشكن تكا على 079 333 5500 للطلبات والاستفسارات، أو اختر الفرع الأقرب إليك.'],
    franchise: ['الامتياز التجاري | المنقل تشكن تكا', 'إرث أردني منذ عام 1985. اقرأ عن الامتياز التجاري مع المنقل وأرسل طلبك.'],
    lost: ['الصفحة غير موجودة | المنقل تشكن تكا', 'هذه الصفحة غير موجودة.']
  }
};

module.exports = { PHONE, SOCIAL, INQUIRY, en, ar };
