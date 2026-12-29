// AL MANKAL: what the build adds to the menu (assets/js/menu-data.js holds the dishes, the portions and the prices).
'use strict';

// The photo of each dish: assets/img/m/<name>-480 and -960 (.avif and .webp), all 4:3. A dish that is not named here has no photo of its own yet: it is listed by name,
// never with a borrowed picture.
const PHOTOS = {
  // Al Mankal's studio photos
  23359335: 'half-chicken', 23359337: 'breast', 34818923: 'chicken-curry', 34818933: 'butter-chicken', 34818920: 'chicken-kebab', 34818919: 'shish-tawook',
  34818926: 'tikka-sandwich', 34818928: 'kebab-sandwich', 34818927: 'tawook-sandwich', 23359364: 'puri-bread', 23359360: 'biryani-rice', 23359377: 'french-fries',
  23359368: 'fried-kibbeh', 23359370: 'cheese-sambousek', 23359382: 'turkish-salad', 23359384: 'fattoush', 23359386: 'tabbouleh', 23359387: 'rocca-salad',
  23359388: 'coleslaw', 23359390: 'baqdounsieh', 23359391: 'mutabbal', 27194244: 'beetroot', 23359392: 'hummus', 23359393: 'cucumber-yoghurt', 23359380: 'curry-sauce',
  23359396: 'garlic-dip', 23359397: 'spicy-garlic', 23359398: 'smoked-garlic', 34802919: 'sumac-garlic',
  // the restaurant's own pictures of its meals
  23504857: 'meal-single', 23598066: 'meal-giant', 34818918: 'meal-carnival', 23513825: 'meal-double', 34818917: 'meal-value', 34818916: 'meal-combo',
  34818931: 'meal-tikka'
};

// The four dishes the home page shows, in this order (names in content/copy.cjs: own.four). spot = where that dish lies in the photograph of the table
// (parts of the picture: centre across, centre down, width, height), so that pointing at a name lights the dish itself.
const FOUR = [
  { id: 23359335, spot: [0.304, 0.566, 0.676, 0.714] },
  { id: 23359360, spot: [0.628, 0.168, 0.338, 0.408] },
  { id: 34818923, spot: [0.243, 0.087, 0.270, 0.276] },
  { id: 23359364, spot: [0.838, 0.714, 0.486, 0.694] }
];

module.exports = { PHOTOS, FOUR };
