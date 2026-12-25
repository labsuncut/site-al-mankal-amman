// AL MANKAL menu: the catalogue as the restaurant's online store (almankal.com, Gardens branch) showed it on 28 October 2026.
// Names, descriptions and prices are the restaurant's own words; nothing here is invented. Prices in JOD, to be confirmed by Al Mankal before launch.
// The site only shows the menu: nothing here links to a store page or takes an order. Each dish's old store address is kept in the project's
// menu register (offer/menu-register-2026-12-16.csv), for the redirects at launch.
// label: the portion note shown on the store (e.g. 300 g). img: the store's own photo, or '' when the store shows only the logo (the site then shows the logo plate).
// THE STORE'S WHOLE CATALOGUE STAYS HERE AS MENU_ALL (73 entries); THE PAGES DRAW MENU, WHICH FOLLOWS TALABAT (22 December 2026). A founder that day:
// "Sooo many repeated items", then "Please apply the menu like talabats". TALABAT, under the catalogue, is Al Mankal's menu on Talabat as a founder's screen
// recording showed it that morning: which dishes, in which sections, in what order. Each dish is drawn from the store's own entry for it (its name, words and
// price in both languages), so nothing here is retyped from Talabat except the five dishes only Talabat lists (TALABAT_ONLY). A store entry Talabat does not
// list is not drawn (the repeats, the old offers, Tikka Master and others); it stays in MENU_ALL. To draw the whole store catalogue again: MENU = MENU_ALL.
// Read against the store again on 22 December 2026: its 72 products are all in MENU_ALL at the same prices; Tikka Master is no longer on the store.

const MENU_ALL = [
  { key: "collection-9877883", en: "Offers", ar: "عروض", items: [
    {"id": 23491157, "en": "Ala Keefak Meal", "ar": "على كيفك Meal", "price": 5.0, "den": "2sandwich, 1fries, 1 kinza cola", "dar": "2 ساندويش، بصوص السماقية، 1 بطاطا، 1كولا"},
    {"id": 31892625, "en": "Kombo Rashmi Pouri", "ar": "كومبو رشمي بوري", "price": 4.5, "den": "2 Chicken Kebab Sandwich With Sumakea in Pouri Bread . Fries . Cola", "dar": "2 ساندويش كباب الدجاج بصوص السماقية بخبز البوري . بطاطا . كوكا كولا"},
  ] },
  { key: "collection-1460895", en: "Meals", ar: "وجبات", items: [
    {"id": 23503084, "en": "Family Meal", "ar": "الوجبة العائلية", "price": 23.0, "den": "Eight pieces of chicken (two chickens), 1 biryani rice, 1 hummus, 1 pickie, 1 fries, 4 garlic dip, 6 bouri bread, 4 matrix cola", "dar": "ـ(8) قطع دجاج تكا (دجاجتين)، 1 رز برياني، 2حمص، 1 كولسلو، 4 مثومة، 1 بطاطا كبير، 6 خبز بوري، 4 كولا", "spicy": true},
    {"id": 23504857, "en": "Single meal", "ar": "الوجبة الفردية", "price": 6.0, "den": "Two pieces of chicken(Half chicken), 1 garlic dip, 1 fries, 1 bouri bread, 1 matrix cola", "dar": "قطعتين دجاج (نصف دجاجة)، 1 مثومة، 1 بطاطا، 1 خبز بوري، 1 علبة كولا", "spicy": true},
    {"id": 23505187, "en": "Rashmi Meal", "ar": "رشمي ميل", "price": 17.2, "den": "1kg Chicken Kebab, 4 Puri Breads, 3 Sumac Garlic Sauces, 4 Kinza Colas", "dar": "1 كيلو كباب دجاج، 4 خبز بوري، 3 مثومة سماقية، 4 كنزا كولا", "spicy": true},
    {"id": 23505872, "en": "Super Meal", "ar": "وجبة السوبر", "price": 38.0, "den": "chicken tikka( 12 pieces) (3 chicken ), 2 beryani rice, 2hummus, , 2 fries, 6 garlic dip, 10 buri bread, 6 matrix cola", "dar": "12 قطعة دجاج (3 دجاجات), 2 رز برياني سادة, 2 مخلل, 2 حمص, 6 مثومة, 2 بطاطا كبير, 10 خبز بوري, 6 علب كولا", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23505872/03963636.jpg", "spicy": true},
    {"id": 23506487, "en": "Almankal Meal", "ar": "وجبة المنقل", "price": 32.0, "den": "chicken tikka (10pieces) (2 chicken and half ), 2 biryani rice, 2 hummus, 5 garlic dip, 1 mutabal, 1 pickle, 10 bouri bread, 1 fries, 5 matrix cola", "dar": "10قطع دجاج ( دجاجتين ونصف ), 2 رز برياني سادة, 2 حمص, 5 مثومة, 2 كولسلو, 10 حبز بوري, 1 بطاطا كبير, 5 علب كولا", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23506487/75688038.jpg", "spicy": true},
    {"id": 23506593, "en": "Economic Meal", "ar": "الوجبة الاقتصادية", "price": 18.0, "den": "chicken tikka (6 pieces ) (1 chicken and half ), 1 biryani rice, 1 hummus, 3 garlic dip, 3 bouri bread, 2 fries, 3 matrix cola", "dar": "6 قطع دجاج تكا ( دجاجة ونصف ), 1 رز برياني سادة, 1 حمص, 3 مثومة, 3 خبز بوري, 2 بطاطا, 3 علب كولا"},
    {"id": 23506608, "en": "Healthy Meal", "ar": "الوجبة الصحية", "price": 6.0, "den": "2 Chicken Tikka Breasts, 1 Biryani Rice, 1 Curry Sauce", "dar": "2 صدر تشكن تكا، 1 رز برياني، 1 كاري صوص", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23506608/91077099.jpg", "spicy": true},
    {"id": 23506618, "en": "Employee Meal", "ar": "وجبة الموظف", "price": 4.5, "den": "chicken tikka (1 piece), 1 biryani rice, 1 garlic dip, 1 bouri bread, 1 cola", "dar": "1 قطعة دجاج تكا (ربع دجاجة), 1 رز برياني سادة, 1 مثومة, 1 خبز بوري, 1 علبة كولا"},
    {"id": 23506833, "en": "Chicken Carnival Meal", "ar": "وجبة الكرنفال", "price": 7.5, "den": "chicken tikka ( 1 piece ), 100 g sheesh tawook, 100 g chicken kabab, 1 bouri bread, 1pickels, 1 garlic dip, 1 matrix cola", "dar": "1 قطعة دجاج, 100 غم شيش طاووق, 100 غم كباب دجاج, 1 خبز بوري, 1 مخلل, 1 ثومة مدخنة, 1 علبة كولا ماتركس", "spicy": true},
    {"id": 23513825, "en": "Double Meal", "ar": "دبل ميل", "price": 13.75, "den": "one chicken (4) Pieces chicken tikka, 1 biryani rice, 1 coleslaw, 2 garlic dip, 3 bouri bread, 2 matrix cola", "dar": "دجاجة كاملة (4) قطع دجاج تكا، 1 رز برياني، 1 كولسلو، 2 مثومة، 3 خبز بوري، 2 علب كولا", "spicy": true},
    {"id": 23598066, "en": "Giant Meal", "ar": "الوجبة العملاقة", "price": 27.0, "den": "4 Chicken Tikka Pieces (Whole Chicken), 500g Shish Tawook, 500g Chicken Kebab, 1 Hummus, 1 Coleslaw, 5 Puri Breads, 2 Garlic Sauces, 2 Sumac Garlic Sauces, 4 Cans of Cola", "dar": "4 قطع تشكن تكا ( دجاجة كاملة )، 500 غرام شيش طاووق، 500 كباب دجاج، 1 حمص، 1 سلطة ملفوف، 5 خبز بوري، 2 مثومة، 2 مثومة سماقية، 4 كولا كينزا", "spicy": true},
    {"id": 34802921, "en": "Chicken & Fries Combo", "ar": "كومبو دجاج بطاطا", "price": 24.0, "den": "6 Chicken Tikka Pieces (1½ Whole Chickens), 500g Shish Tawook, 1 Hummus, 3 Garlic Sauces, 5 Puri Breads, 3 Fries, 1 Pickles, 4 Cans of Cola", "dar": "6 قطع تشكن تكا ( دجاجة و نصف )، 500 غرام شيش طاووق، 1 حمص، 3 مثومة، 5 خبز بوري، 3 بطاطا، 1 مخلل، 4 كولا كينزا"},
    {"id": 34818913, "en": "Biryani Shish Tawook Meal", "ar": "وجبة برياني طاووق", "price": 6.5, "den": "300g Shish Tawook, 1 Biryani Rice, 1 Curry Sauce, 1 Garlic Sauce, 1 Puri Bread", "dar": "300 غرام شيش طاووق، 1 برياني، 1 كاري صوص، 1 مثومة، 1 خبز بوري"},
    {"id": 34818915, "en": "Shish Tawook with Fries", "ar": "بطاطا طاووق", "price": 6.5, "den": "300g Shish Tawook, 1 Garlic Sauce, 1 Puri Bread, 1 Fries", "dar": "300 غرام شيش طاووق، 1 مثومة، 1 خبز بوري، 1 بطاطا"},
    {"id": 34818916, "en": "Chicken Biryani Combo", "ar": "كومبو دجاج برياني", "price": 24.0, "den": "6 Chicken Tikka Pieces (1½ Whole Chickens), 500g Shish Tawook, 1 Hummus, 3 Garlic Sauces, 5 Puri Breads, 1 Biryani Rice, 1 Curry Sauce, 1 Pickles, 4 Cans of Cola", "dar": "6 قطع تشكن تكا ( دجاجة و نصف )، 500 غرام شي طاووق، 1 حمص، 3 مثومة، 5 خبز بوري، 1 رز برياني، 1 كاري صوص، 1 مخلل، 4 كولا كينزا"},
    {"id": 34818917, "en": "Value Meal", "ar": "وجبة التوفير", "price": 20.0, "den": "6 Chicken Tikka Pieces (1½ Chickens), 1 Hummus, 2 Garlic Sauces, 1 Sumac Garlic Sauce, 4 Puri Breads, 2 Fries, 1 Pickles, 3 Kinza Colas", "dar": "6 قطع تشكن تكا ( دجاجة و نصف )، 1 حمص، 2 مثومة، 1 مثومة سماقية، 4 خبز بوري، 2 بطاطا، 1 مخلل، 3 كولا كينزا"},
  ] },
  { key: "chicken-meals", en: "Chicken Meals", ar: "وجبات الدجاج", items: [
    {"id": 34818918, "en": "Chicken Carnival", "ar": "تشكن كرنفال", "price": 7.5, "den": "1 Chicken Tikka Piece (Quarter Chicken), 100g Shish Tawook, 100g Chicken Kebab, 1 Puri Bread, 1 Pickles, 1 Sumac Garlic Sauce, 1 Kinza Cola", "dar": "قطعة تشكن تكا (ربع دجاجة)، 100 غرام شيش طاووق، 100 غرام كباب دجاج، خبز بوري، مخلل، مثومة سماقية وكولا كنزا"},
    {"id": 34818919, "en": "Shish Tawook", "ar": "شيش طاووق", "price": 5.0, "den": "300g Shish Tawook with Fries", "dar": "300 غرام شيش طاووق مع بطاطا"},
    {"id": 34818920, "en": "Chicken Kebab", "ar": "كباب دجاج", "price": 5.0, "den": "300g Chicken Kebab with Fries", "dar": "300 غرام كباب دجاج مع بطاطا"},
    {"id": 34818921, "en": "Chicken Kebab Biryani", "ar": "برياني كباب دجاج", "price": 6.5, "den": "300g Chicken Kebab, Biryani Rice, Curry Sauce, Garlic Sauce, and Puri Bread", "dar": "300 غرام كباب دجاج، رز برياني، كاري صوص، مثومة وخبز بوري"},
    {"id": 34818922, "en": "Chicken Kebab with Fries", "ar": "بطاطا كباب دجاج", "price": 6.5, "den": "300g Chicken Kebab, Fries, Garlic Sauce, and Puri Bread", "dar": "300 غرام كباب دجاج، بطاطا، مثومة وخبز بوري"},
    {"id": 34818923, "en": "Chicken Curry", "ar": "دجاج بالكاري", "price": 6.7, "den": "Spicy Chicken Curry with Biryani Rice", "dar": "دجاج بالكاري الحار مع رز برياني"},
    {"id": 34818924, "en": "Tikka Master", "ar": "تكا ماستر", "price": 12.0, "den": "6 Chicken Tikka Pieces, 2 Garlic Sauces, 3 Puri Breads, and Pickles", "dar": "6 قطع تشكن تكا، مثومتان، 3 أرغفة خبز بوري ومخلل"},
    {"id": 34818925, "en": "Diet Meal", "ar": "وجبة الدايت", "price": 5.0, "den": "1 Chicken Breast, Rice, Cucumber Yogurt, Pickles, and 1 Kinza Cola", "dar": "قطعة صدر دجاج، رز، لبن بخيار، مخلل وكولا كنزا"},
    {"id": 34818933, "en": "Butter Chicken", "ar": "بتر تشكن", "price": 6.7, "den": "Butter Chicken with Biryani Rice", "dar": "بتر تشكن مع رز برياني"},
  ] },
  { key: "sandwiches", en: "Sandwiches", ar: "ساندويشات", items: [
    {"id": 23508397, "en": "Chicken Pouri", "ar": "تشكن بوري", "price": 2.3, "den": "Chicken sandwich with Sumakea and pickles in puori bread", "dar": "ساندويش دجاج مسحب مع سماقية ومخلل بخبز البوري", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23508397/14762089.jpg"},
    {"id": 31892686, "en": "Chicken Kebab Pouri", "ar": "كباب دجاج بوري", "price": 2.3, "den": "Chicken Kebab Sandwich With Sumakea IN Pouri Bread", "dar": "ساندويش كباب الدجاج بالسماقية بخبز البوري"},
    {"id": 34815875, "en": "Tikka Puri Sandwich", "ar": "ساندويش تكا دجاج بوري", "price": 2.3, "den": "", "dar": "ساندويش دجاج التكا بالمثومة و خبز البوري"},
    {"id": 34815879, "en": "Tikka Puri Meal", "ar": "وجبة دجاج تكا بوري", "price": 5.0, "den": "", "dar": "2 ساندويش دجاج تكا بالمثومة و خبز البوري - علبة بطاطا - مخلل صغير - مشروب غازي"},
    {"id": 34818926, "en": "Tikka Sandwich", "ar": "ساندويش تكا", "price": 2.3, "den": "Boneless chicken thigh with mayonnaise, served in fried Puri bread.Cheese or spicy option can be added", "dar": "دجاج مسحب من فخذ الدجاج مع المايونيز، بخبز بوري مقلي.يمكن إضافة الجبنة أو الحار"},
    {"id": 34818927, "en": "Shish Tawook Sandwich", "ar": "ساندويش شيش طاووق", "price": 2.3, "den": "Shish Tawook with mayonnaise, served in fried Puri bread.Cheese or spicy option can be added", "dar": "شيش طاووق مع المايونيز، بخبز بوري مقلي.يمكن إضافة الجبنة أو الحار"},
    {"id": 34818928, "en": "Chicken Kebab Sandwich", "ar": "ساندويش كباب دجاج", "price": 2.3, "den": "200g Chicken Kebab with mayonnaise, served in fried Puri bread.Cheese or spicy option can be added", "dar": "200 غرام كباب دجاج مع المايونيز، بخبز بوري مقلي.يمكن إضافة الجبنة أو الحار"},
    {"id": 34818929, "en": "Chicken Puri Chicken Kebab", "ar": "تشكن بوري كباب دجاج", "price": 5.0, "den": "2 Chicken Kebab Sandwiches with Fries, Pickles, and 1 Small Kinza Cola", "dar": "ساندويشان كباب دجاج مع بطاطا، مخلل وكولا كنزا صغيرة"},
    {"id": 34818930, "en": "Chicken Puri Shish Tawook", "ar": "تشكن بوري شيش طاووق", "price": 5.0, "den": "2 Shish Tawook Sandwiches with Fries, Pickles, and 1 Small Kinza Cola", "dar": "ساندويشان شيش طاووق مع بطاطا، مخلل وكولا كنزا صغيرة"},
    {"id": 34818931, "en": "Chicken Puri Tikka", "ar": "تشكن بوري تكا", "price": 5.0, "den": "2 Tikka Sandwiches with Fries, Pickles, and 1 Small Kinza Cola", "dar": "ساندويشان تكا مع بطاطا، مخلل وكولا كنزا صغيرة"},
    {"id": 34818932, "en": "Chicken Puri Mix", "ar": "تشكن بوري مكس", "price": 5.0, "den": "2 Sandwiches of Your Choice, with Fries, Pickles, and 1 Small Kinza Cola", "dar": "ساندويشان من اختيارك، مع بطاطا، مخلل وكولا كنزا صغيرة"},
  ] },
  { key: "main-dishes", en: "Main Dishes", ar: "الأطباق الرئيسية", items: [
    {"id": 23359335, "en": "2 Pieces Chicken Tikka", "ar": "قطعتين تشيكن تكا", "price": 4.0, "den": "", "dar": "", "label": {"ar": "نصف دجاجة", "en": "Half Chicken"}, "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359335/08048339.jpg", "spicy": true},
    {"id": 23359337, "en": "1 Piece Breast Chicken Tikka", "ar": "قطعة صدر تشيكن تكا", "price": 2.95, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359337/94884895.jpg", "spicy": true},
    {"id": 23359340, "en": "Chicken Curry", "ar": "دجاج بالكاري", "price": 6.7, "den": "Spicy Chicken Breast Cubes Cooked In Curry, Served With Basmati Rice", "dar": "مكعبات صدور دجاج حارة مطبوخة بالكاري، يقدم مع أرز بسمتي", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359340/07473923.jpg"},
    {"id": 23359348, "en": "Shish Tawook", "ar": "شيش طاووق", "price": 5.0, "den": "", "dar": "", "label": {"ar": "300 غرام", "en": "300 Gm"}},
    {"id": 23359350, "en": "Chicken Kebab", "ar": "كباب دجاج", "price": 5.0, "den": "", "dar": "", "label": {"ar": "300 غرام", "en": "300 Gm"}, "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359350/60399050.jpg"},
    {"id": 23359360, "en": "Plain Biryani Rice", "ar": "أرز برياني سادة", "price": 2.25, "den": "Served With Curry Sauce", "dar": "يقدم مع صوص الكاري", "label": {"ar": "350 غرام", "en": "350 Gm"}, "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359360/39832601.jpg"},
  ] },
  { key: "hot-appetizers", en: "Hot Appetizers", ar: "المقبلات الساخنة", items: [
    {"id": 23359364, "en": "Bouri Bread", "ar": "خبز بوري", "price": 0.5, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359364/11911966.jpg"},
    {"id": 23359368, "en": "Fried Kibbeh", "ar": "كبة مقلية", "price": 2.86, "den": "", "dar": "", "label": {"ar": "3 حبات", "en": "3 Pieces"}, "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359368/32466222.jpg"},
    {"id": 23359370, "en": "Cheese Sambousek", "ar": "سمبوسك جبنة", "price": 2.86, "den": "", "dar": "", "label": {"ar": "3 حبات", "en": "3 Pieces"}, "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359370/75949447.jpg"},
    {"id": 23359372, "en": "Vegetable Sambousek", "ar": "سمبوسك خضار", "price": 2.86, "den": "", "dar": "", "label": {"ar": "3 حبات", "en": "3 Pieces"}, "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359372/08813937.jpg"},
    {"id": 23359377, "en": "French Fries", "ar": "فرنش فرايز", "price": 1.5, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359377/26529528.jpg"},
    {"id": 23359380, "en": "Curry Sauce", "ar": "صوص كاري", "price": 0.85, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359380/35274929.jpg"},
  ] },
  { key: "cold-appetizers", en: "Cold Appetizers", ar: "المقبلات الباردة", items: [
    {"id": 23359382, "en": "Spicy Turkish Salad", "ar": "سلطة تركية حارة", "price": 2.0, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359382/78235781.jpg"},
    {"id": 23359384, "en": "Fattoush", "ar": "فتوش", "price": 2.0, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359384/03211180.jpg"},
    {"id": 23359386, "en": "Tabbouleh", "ar": "تبولة", "price": 2.0, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359386/88382526.jpg"},
    {"id": 23359387, "en": "Rocca Salad", "ar": "سلطة جرجير", "price": 2.0, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359387/96693438.jpg"},
    {"id": 23359388, "en": "Coleslaw Salad", "ar": "سلطة ملفوف", "price": 2.0, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359388/62131296.jpg"},
    {"id": 23359390, "en": "Baqdounsieh", "ar": "بقدونسية", "price": 2.0, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359390/32992121.jpg"},
    {"id": 23359391, "en": "Mutabbal", "ar": "متبل", "price": 2.0, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359391/26939405.jpg"},
    {"id": 23359392, "en": "Hummus", "ar": "حمص", "price": 2.0, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359392/43037915.jpg"},
    {"id": 23359393, "en": "Cucumber With Yoghurt", "ar": "خيار باللبن", "price": 2.0, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359393/22002913.jpg"},
    {"id": 27194244, "en": "Beetroot Mutabbal", "ar": "متبل شمندر", "price": 2.0, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/27194244/11052596.jpg"},
  ] },
  { key: "beverages", en: "Beverages", ar: "المشروبات", items: [
    {"id": 23359399, "en": "Coca Cola", "ar": "مشروب غازي", "price": 0.85, "den": "", "dar": ""},
    {"id": 23359400, "en": "Kinza Lemon", "ar": "كنزا ليمون", "price": 0.85, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359400/Sprite-143-57963761.jpg"},
    {"id": 23359401, "en": "Fanta", "ar": "فانتا", "price": 0.85, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359401/88323460.jpg"},
    {"id": 23359402, "en": "Shaneeneh Yoghurt", "ar": "لبن شنينة", "price": 0.85, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359402/80433322.webp"},
    {"id": 23359403, "en": "Mineral Water", "ar": "مياه معدنية", "price": 0.4, "den": "", "dar": "", "label": {"ar": "صغيرة", "en": "Small"}, "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359403/59686240.jpg"},
    {"id": 32509051, "en": "Kinza Cola", "ar": "كنزا كولا", "price": 0.85, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/32509051/matrix-cola-060547-86863520.jpg"},
    {"id": 32509700, "en": "Matrix Up", "ar": "ماتركس اب", "price": 0.85, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/32509700/Unnamed-Product-rand-5167-4848-58970589.jpg"},
    {"id": 32576567, "en": "Kinza Orange", "ar": "كنزا اورنج", "price": 0.85, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/32576567/Kinza-Orange-0513060-73506634.jpg"},
  ] },
  { key: "dips", en: "Dips", ar: "صوصات", items: [
    {"id": 23359396, "en": "Garlic Dip", "ar": "مثومة", "price": 0.5, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359396/99564531.jpg"},
    {"id": 23359397, "en": "Spicy Garlic Dip", "ar": "مثومة حارة", "price": 0.5, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359397/74937197.jpg"},
    {"id": 23359398, "en": "Smoked Garlic Dip", "ar": "مثومة مدخنة", "price": 0.5, "den": "", "dar": "", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/23359398/16426659.jpg"},
    {"id": 27243904, "en": "Tarator Sauce", "ar": "طرطور صوص", "price": 0.5, "den": "50 gm", "dar": "50 غرام", "img": "https://cdn-v2.makane.com/cdn-cgi/image/width=640,quality=82,fit=cover,format=auto/20221102-store-arz3/products/27243904/70750063.jpg"},
    {"id": 34802919, "en": "Sumakye", "ar": "سماقية", "price": 0.5, "den": "", "dar": ""},
  ] },
];

// THE FIVE DISHES ONLY TALABAT LISTS. The price is Talabat's regular price, not that day's discount. Their words stand in WORDS below. CONFIRM all five with Al Mankal.
const TALABAT_ONLY = [
  {"id": 90000001, "en": "Thigh Meal", "ar": "فخد ميل", "price": 35.0, "den": "", "dar": ""},
  {"id": 90000002, "en": "Mixed Tikka & Shish Bori Meal", "ar": "وجبة مكس تكا شيش بوري", "price": 5.4, "den": "", "dar": ""},
  {"id": 90000003, "en": "Jm3at offer", "ar": "وجبة الجمعات", "price": 46.3, "den": "", "dar": ""},
  {"id": 90000004, "en": "Kinza Cola Diet", "ar": "كينزا دايت كولا", "price": 0.9, "den": "", "dar": ""},
  {"id": 90000005, "en": "Kinza Diet Lemon White", "ar": "كينزا دايت ابيض ليمون", "price": 0.9, "den": "", "dar": ""},
];

// TALABAT'S MENU, 22 December 2026 (53 dishes, 9 sections; its "Offers" row is only that day's discounted dishes, each listed again in its own section).
// Each id is the store entry that is the same dish; the note beside it is Talabat's name where it differs. Which store entry matches is a reading, not Al
// Mankal's word: CONFIRM. The side-by-side list with both names and both prices is in the project files (al-mankal/photos/talabat-vs-drive-2026-12-22.md).
// The Arabic section names are Talabat's own Arabic page's (a founder's screenshots, 24 December 2026), with "المنقل وجبة دايت" written "وجبة الدايت".
const TALABAT = [
  { key: "meals", en: "Meals", ar: "الوجبات", ids: [
    23504857,   // Individual Meal (the store: Single meal)
    23505187,   // Rashmi Meal
    23598066,   // Giant Meal
    34818918,   // Chicken Carnaval (the store: Chicken Carnival)
    23513825,   // Double Meal
    34818917,   // Tawfeer Meal (the store: Value Meal)
    34818916,   // Chicken combo (the store: Chicken Biryani Combo)
    34818915,   // Shish Tawook with Fries Meal
    34818913,   // Shish Tawooq Biryani Meal
    34818922,   // Chicken Kebab Meal (the store: Chicken Kebab with Fries)
    34818921,   // Chicken Kebab Biryani Meal
    90000001,   // Thigh Meal (Talabat only)
    34818931,   // Tikka Meal (the store: Chicken Puri Tikka)
    90000002,   // Mixed Tikka & Shish Bori Meal (Talabat only)
  ] },
  { key: "chicken", en: "Chicken", ar: "الدجاج", ids: [
    23359335,   // 2 Piece Chicken
    23359337,   // 1 Piece Breast
    34818919,   // 300g Sheesh Tawouk
    34818920,   // 300g Chicken Kebab
    23359360,   // Biryani Rice
    34818923,   // Chicken Curry
    34818933,   // Butter Chicken
  ] },
  { key: "sandwiches", en: "Sandwiches", ar: "الساندويشات", ids: [
    34818932,   // Chicken Boori Meal: two sandwiches, fries, a drink (the store: Chicken Puri Mix)
    34818926,   // Tikka Sandwich
    34818928,   // Chicken Kebab With Boori Bread (the store: Chicken Kebab Sandwich; its Chicken Kebab Pouri is the same sandwich: a founder, "Merge them into one")
    34818927,   // Sheesh Tawouk With Boori Bread (the store: Shish Tawook Sandwich)
  ] },
  { key: "diet-meal", en: "AlMankal Diet Meal", ar: "وجبة الدايت", ids: [
    34818925,   // Diet Meal
  ] },
  { key: "jm3at-offer", en: "Jm3at offer", ar: "وجبة الجمعات", ids: [
    90000003,   // Jm3at offer (Talabat only)
  ] },
  { key: "hot-appetizers", en: "Hot Appetizers", ar: "المقبلات الساخنة", ids: [
    23359364,   // Boori Bread
    23359368,   // Fried Kubba 3 Pc
    23359370,   // Sambosek cheese 3 Pieces
    23359377,   // Fries
    23359380,   // Curry Sauce
  ] },
  { key: "cold-appetizers", en: "Cold Appetizers", ar: "المقبلات الباردة", ids: [
    23359392,   // Hummus
    23359393,   // Yogurt With Cucumber
    23359391,   // Mutabal Eggplant
    27194244,   // Mutabal Beetroot
    23359382,   // Turkish Salad (the store: Spicy Turkish Salad)
    23359384,   // Fattoush
    23359387,   // Rocca Salad
    23359390,   // Baqdonseyeh
    23359388,   // Coleslaw
    23359386,   // Tabouleh
  ] },
  { key: "drinks", en: "Drinks", ar: "المشروبات", ids: [
    32509051,   // Kinza Cola
    32576567,   // Kinza Orange
    23359400,   // Kinza Lemon
    90000004,   // Kinza Cola Diet (Talabat only)
    90000005,   // Kinza Diet Lemon White (Talabat only)
    23359402,   // Fresh Shanina Laban (the store: Shaneeneh Yoghurt)
    23359403,   // Water (the store: Mineral Water)
  ] },
  { key: "sauces", en: "Sauces", ar: "الصوصات", ids: [
    23359396,   // Garlic Sauce
    23359397,   // Spicy Garlic Sauce
    23359398,   // Smoked Garlic Sauce
    34802919,   // Summac Garlic Sauce (the store: Sumakye)
  ] },
];

// HOW THE WORDS ARE WRITTEN (22 December 2026, the founders' review of the chosen site: "Standardize dish names, capitalization, descriptions and price
// formatting"). TIDY changes how the store's words are written and never what they say; MENU_ALL above keeps every word exactly as the store has it.
//   names: each word starts with a capital, small joining words do not ("Single meal" becomes "Single Meal", "Cucumber With Yoghurt" "Cucumber with Yoghurt").
//   one spelling for the fried bread, "puri": the store writes Bouri, Bori, Pouri and Puri for the same Arabic word (بوري).
//   one name for the garlic dip: the menu sells "Garlic Dip", and the meals' lists called the same thing "garlic sauce" (Arabic: مثومة in both).
//   descriptions read as one plain list: a capital only at the start, at a new sentence and on the brand names Kinza and Matrix; a space between a number and
//   its unit ("500 g", "1 kg"); a space after a full stop; "yoghurt" everywhere.
//   Arabic: no spaces inside brackets, "شيش طاووق" where one entry had "شي طاووق", "كينزا" (as the can itself writes it) for "كنزا", "ونصف" for "و نصف".
// FIXES holds the one place where a word was missing rather than written differently, with its reason.
// CONFIRM all of this with Al Mankal on the menu check: the names "Puri Bread" (store: Bouri Bread), "Jm3at Offer" and "Mixed Tikka & Shish Puri Meal" most of all.
const TIDY = (function () {
  const SMALL = /^(with|and|of|or|in|the|a)$/i;
  const PURI = /\b(bouri|boori|pouri|bori)\b/gi;
  const BRANDS = ['Kinza', 'Matrix'];
  const name = (s) => String(s || '').replace(PURI, 'Puri').split(' ').map((w, i) => (i && SMALL.test(w) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
  const en = (s) => {
    if (!s) return '';
    let t = String(s).replace(PURI, 'puri')
      .replace(/(\d)\s*(kg|gm|g)\b/gi, (m, d, u) => d + ' ' + (u.toLowerCase() === 'kg' ? 'kg' : 'g'))
      .replace(/\byogurt\b/gi, 'yoghurt').replace(/\bgarlic sauce(s?)\b/gi, 'garlic dip$1')
      .replace(/\s*\(\s*/g, ' (').replace(/\s+\)/g, ')')
      .replace(/([.,])(?=[A-Za-z])/g, '$1 ')
      .replace(/\s{2,}/g, ' ').trim().toLowerCase();
    t = t.replace(/(^|\.\s+)([a-z])/g, (m, a, c) => a + c.toUpperCase());
    BRANDS.forEach((b) => { t = t.replace(new RegExp('\\b' + b + '\\b', 'gi'), b); });
    return t;
  };
  const ar = (s) => (s ? String(s).replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')
    .replace(/شي طاووق/g, 'شيش طاووق').replace(/كنزا/g, 'كينزا').replace(/و نصف/g, 'ونصف')
    .replace(/\.(?=\S)/g, '. ').replace(/\s{2,}/g, ' ').trim() : '');
  return { name, en, ar };
})();
const FIXES = {
  // Giant Meal: the Arabic list says "500 كباب دجاج" with no unit; the English of the same entry says "500g Chicken Kebab".
  23598066: { dar: [['500 كباب دجاج', '500 غرام كباب دجاج']] }
};
// Section names as the pages show them, where Talabat's own wording is not a plain name (Talabat: "AlMankal Diet Meal", "Jm3at offer").
const SECTION_EN = { 'diet-meal': 'Diet Meal', 'jm3at-offer': 'Jm3at Offer' };

// THE ARABIC NAMES AND THE LINES UNDER THE DISHES (24 December 2026).
// A founder that day: Talabat and the store write some dishes with English words in Arabic letters ("رشمي ميل", "تشكن كرنفال", "بتر تشكن"), and nobody types "ميل":
// they write "وجبة", and chicken is "دجاج". So the Arabic names here are written in Arabic: "وجبة" for a meal, "دجاج" for chicken, one spelling each for "شيش طاووق",
// "تكا", "رز", "صوص" and "ساندويش", and "ة" where it belongs. The restaurant's own name stays "المنقل تشكن تكا": that is its name, on its sign and its accounts.
// THE ENGLISH NAMES ARE NOT TOUCHED: they are the store's own (tidied by TIDY). A better name for a dish is a question for Al Mankal, not a change for us.
// THE LINES say what a dish holds, from Al Mankal's own two lists: its store, and its Talabat pages in English and Arabic (a founder's screenshots, 24 December 2026).
//   Where the store has a line, its facts stand, only told more plainly. Where the store has none and Talabat does, the line is Talabat's.
//   WHERE THE TWO DISAGREE NOTHING IS CORRECTED HERE; the difference is on the list for Al Mankal (the menu check of 24 December 2026): Double Meal (the store: coleslaw;
//   Talabat and the restaurant's own Instagram menu: hummus), Single Meal (Talabat's has no fries), Tikka Sandwich (the store: mayonnaise; Talabat: garlic), Value Meal
//   (2 fries or 1), Diet Meal (Talabat adds curry sauce and a diet drink), Turkish salad ("spicy" only in the store).
//   No line for Baqdounsieh (Talabat's words, a parsley salad, do not fit its photo, a white sauce) nor for the smoked garlic dip (Talabat repeats the spicy one's words).
// PRICES ARE UNCHANGED: a founder chose the store's prices on 22 December 2026. A field left out keeps the store's own word (tidied).
const WORDS = {
  23504857: { ar: 'الوجبة الفردية', den: '2 chicken tikka pieces (half a chicken), fries, puri bread, garlic dip, 1 cola', dar: 'قطعتين دجاج تكا (نصف دجاجة)، بطاطا، خبز بوري، مثومة، علبة كولا' },
  23505187: { ar: 'وجبة رشمي', dar: 'كيلو كباب دجاج، 4 خبز بوري، 3 مثومة سماقية، 4 كينزا كولا' },
  23598066: { ar: 'الوجبة العملاقة', den: '4 chicken tikka pieces (a whole chicken), 500 g shish tawook, 500 g chicken kebab, hummus, coleslaw, 5 puri breads, 2 garlic dips, 2 sumac garlic dips, 4 colas', dar: '4 قطع دجاج تكا (دجاجة كاملة)، 500 غرام شيش طاووق، 500 غرام كباب دجاج، حمص، سلطة ملفوف، 5 خبز بوري، 2 مثومة، 2 مثومة سماقية، 4 كولا' },
  34818918: { ar: 'وجبة كرنفال الدجاج', den: '1 chicken tikka piece (a quarter chicken), 100 g shish tawook, 100 g chicken kebab, puri bread, pickles, sumac garlic dip, 1 Kinza cola', dar: 'قطعة دجاج تكا (ربع دجاجة)، 100 غرام شيش طاووق، 100 غرام كباب دجاج، خبز بوري، مخلل، مثومة سماقية، كينزا كولا' },
  23513825: { ar: 'وجبة دبل', den: '4 chicken tikka pieces (a whole chicken), biryani rice, coleslaw, 3 puri breads, 2 garlic dips, 2 colas', dar: '4 قطع دجاج تكا (دجاجة كاملة)، رز برياني، سلطة ملفوف، 3 خبز بوري، 2 مثومة، 2 كولا' },
  34818917: { ar: 'وجبة التوفير', den: '6 chicken tikka pieces (1½ chickens), hummus, 2 garlic dips, 1 sumac garlic dip, 4 puri breads, 2 fries, pickles, 3 Kinza colas', dar: '6 قطع دجاج تكا (دجاجة ونصف)، حمص، 2 مثومة، مثومة سماقية، 4 خبز بوري، 2 بطاطا، مخلل، 3 كينزا كولا' },
  34818916: { ar: 'كومبو دجاج برياني', den: '6 chicken tikka pieces (1½ chickens), 500 g shish tawook, biryani rice, curry sauce, hummus, 3 garlic dips, 5 puri breads, pickles, 4 colas', dar: '6 قطع دجاج تكا (دجاجة ونصف)، 500 غرام شيش طاووق، رز برياني، صوص الكاري، حمص، 3 مثومة، 5 خبز بوري، مخلل، 4 كولا' },
  34818915: { ar: 'وجبة شيش طاووق مع بطاطا', den: '300 g shish tawook, fries, garlic dip, puri bread', dar: '300 غرام شيش طاووق، بطاطا، مثومة، خبز بوري' },
  34818913: { ar: 'وجبة شيش طاووق مع برياني', den: '300 g shish tawook, biryani rice, curry sauce, garlic dip, puri bread', dar: '300 غرام شيش طاووق، رز برياني، صوص الكاري، مثومة، خبز بوري' },
  34818922: { ar: 'وجبة كباب دجاج مع بطاطا', den: '300 g chicken kebab, fries, garlic dip, puri bread', dar: '300 غرام كباب دجاج، بطاطا، مثومة، خبز بوري' },
  34818921: { ar: 'وجبة كباب دجاج مع برياني', den: '300 g chicken kebab, biryani rice, curry sauce, garlic dip, puri bread', dar: '300 غرام كباب دجاج، رز برياني، صوص الكاري، مثومة، خبز بوري' },
  90000001: { ar: 'وجبة الأفخاذ', den: '10 chicken tikka thigh pieces (2½ chickens), 2 biryani rice, 2 curry sauces, 2 coleslaws, 6 puri breads, 1 large fries, 5 garlic dips, 5 soft drinks', dar: '10 قطع فخذ دجاج تكا (دجاجتين ونصف)، 2 رز برياني، 2 صوص الكاري، 2 سلطة ملفوف، 6 خبز بوري، بطاطا كبيرة، 5 مثومة، 5 مشروب غازي' },
  34818931: { ar: 'وجبة تكا', den: '2 tikka sandwiches, fries, pickles, 1 small Kinza cola', dar: '2 ساندويش دجاج تكا، بطاطا، مخلل، كينزا كولا صغيرة' },
  90000002: { ar: 'وجبة بوري مشكل تكا وشيش', den: '1 tikka sandwich with garlic, 1 shish tawook sandwich with mayonnaise, both in puri bread, fries, 1 Kinza cola', dar: 'ساندويش تكا مع مثومة وساندويش شيش طاووق مع مايونيز، بخبز البوري، بطاطا، كينزا كولا' },

  23359335: { ar: 'قطعتين دجاج تكا' },
  23359337: { ar: 'قطعة صدر دجاج تكا', den: 'A quarter chicken', dar: 'ربع دجاجة' },
  34818919: { ar: 'شيش طاووق', den: '300 g, with fries', dar: '300 غرام، مع بطاطا' },
  34818920: { ar: 'كباب دجاج', den: '300 g, with fries', dar: '300 غرام، مع بطاطا' },
  23359360: { ar: 'رز برياني سادة', den: 'With curry sauce', dar: 'مع صوص الكاري' },
  34818923: { ar: 'دجاج بالكاري' },
  34818933: { ar: 'دجاج بالزبدة', den: 'Chicken cubes in creamy butter sauce, with biryani rice', dar: 'مكعبات دجاج بصلصة الزبدة الكريمية، مع رز برياني' },

  34818932: { ar: 'وجبة دجاج بوري', den: '2 sandwiches of your choice, fries, pickles, 1 small Kinza cola', dar: '2 ساندويش من اختيارك، بطاطا، مخلل، كينزا كولا صغيرة' },
  34818926: { ar: 'ساندويش دجاج تكا', den: 'Boneless chicken thigh with mayonnaise, in fried puri bread. Cheese or spicy can be added', dar: 'دجاج مسحب من فخذ الدجاج مع مايونيز، بخبز بوري مقلي. يمكن إضافة الجبنة أو الحار' },
  34818928: { ar: 'ساندويش كباب دجاج', den: '200 g chicken kebab with mayonnaise, in fried puri bread. Cheese or spicy can be added', dar: '200 غرام كباب دجاج مع مايونيز، بخبز بوري مقلي. يمكن إضافة الجبنة أو الحار' },
  34818927: { ar: 'ساندويش شيش طاووق', den: 'Shish tawook with mayonnaise, in fried puri bread. Cheese or spicy can be added', dar: 'شيش طاووق مع مايونيز، بخبز بوري مقلي. يمكن إضافة الجبنة أو الحار' },

  34818925: { ar: 'وجبة الدايت', den: '1 chicken breast, rice, cucumber yoghurt, pickles, 1 Kinza cola', dar: 'قطعة صدر دجاج، رز، لبن بخيار، مخلل، كينزا كولا' },
  90000003: { ar: 'وجبة الجمعات', den: '16 chicken tikka pieces, 2 hummus, 2 pickles, 4 small fries, 10 puri breads, 4 garlic dips, 2 smoked garlic dips, 8 Kinza drinks', dar: '16 قطعة دجاج تكا، 2 حمص، 2 مخلل، 4 بطاطا صغيرة، 10 خبز بوري، 4 مثومة، 2 مثومة مدخنة، 8 عبوات كينزا' },

  23359364: { ar: 'خبز بوري', den: 'Fried bread', dar: 'خبز مقلي' },
  23359368: { ar: 'كبة مقلية', den: 'Filled with meat', dar: 'محشية باللحم' },
  23359370: { ar: 'سمبوسك جبنة', den: 'Filled with cheese', dar: 'محشية بالجبنة' },
  23359377: { ar: 'بطاطا مقلية' },
  23359380: { ar: 'صوص الكاري' },

  23359392: { ar: 'حمص', den: 'Chickpeas, olive oil', dar: 'حمص، زيت زيتون' },
  23359393: { den: 'Yoghurt, cucumber, a touch of garlic', dar: 'لبن، خيار، لمسة ثوم' },
  23359391: { ar: 'متبل باذنجان', den: 'Grilled aubergine, tahini, lemon', dar: 'باذنجان مشوي، طحينية، ليمون' },
  27194244: { ar: 'متبل شمندر', den: 'Beetroot, tahini, lemon', dar: 'شمندر، طحينية، ليمون' },
  23359382: { ar: 'سلطة تركية حارة', den: 'Finely chopped vegetables, Turkish spices', dar: 'خضار مفرومة، بهارات تركية' },
  23359384: { ar: 'فتوش', den: 'Vegetables, crisp bread, sumac', dar: 'خضار، خبز مقرمش، سماق' },
  23359387: { ar: 'سلطة جرجير', den: 'Rocca, lemon, olive oil', dar: 'جرجير، ليمون، زيت زيتون' },
  23359388: { ar: 'سلطة ملفوف' },

  32509051: { ar: 'كينزا كولا' },
  32576567: { ar: 'كينزا برتقال' },
  23359400: { ar: 'كينزا ليمون' },
  90000004: { ar: 'كينزا كولا دايت' },
  90000005: { ar: 'كينزا ليمون دايت' },

  34802919: { ar: 'مثومة سماقية' }
};

// What the pages draw: Talabat's sections and order, each dish from the store's own entry. An id that matches nothing is skipped, and so is an empty section.
// A dish reaches the pages WITHOUT the store's photo ("img" is left out here; MENU_ALL keeps it): what it shows is one of the photos in this repository, or none
// (a founder, 22 December 2026: "The only images we can use is from the Google drive"; since 24 December also the Talabat pictures a founder sent for the dishes
// the Drive folder does not have). The two lists stand in content.js: PHOTOS and DISH_PHOTOS.
const MENU = (function () {
  const all = {};
  MENU_ALL.forEach((c) => c.items.forEach((d) => { all[d.id] = d; }));
  TALABAT_ONLY.forEach((d) => { all[d.id] = d; });
  const draw = (d) => {
    const o = Object.assign({}, d, { en: TIDY.name(d.en), den: TIDY.en(d.den), dar: TIDY.ar(d.dar) });
    delete o.img;
    if (d.label) o.label = { en: TIDY.en(d.label.en), ar: d.label.ar };
    ((FIXES[d.id] || {}).dar || []).forEach((f) => { o.dar = o.dar.replace(f[0], f[1]); });
    return Object.assign(o, WORDS[d.id]);
  };
  return TALABAT.map((c) => ({ key: c.key, en: SECTION_EN[c.key] || TIDY.name(c.en), ar: c.ar, items: c.ids.map((id) => all[id]).filter(Boolean).map(draw) })).filter((c) => c.items.length > 0);
})();
