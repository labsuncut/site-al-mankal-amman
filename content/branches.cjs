// AL MANKAL: the nine branches, one record each. The build (tools/build.cjs) writes the Locations page, the map of names and the search engines' data from here.
//   id      the branch's own address on the page (/locations#sweifieh) in both languages. Never change one: links and shared addresses use it.
//   at      its position (latitude, longitude): places the name on the drawn map and measures how far a visitor is, only when the visitor asks.
//   place   the exact Google Maps listing (place id), cid the same listing's number, for the map that opens inside the page.
//   hours   [opens, closes] in 24-hour time, the same every day. null = not confirmed yet: the page then says to call, it never guesses.
//   street  the street, in both languages, or null: the page then gives the area and the city, and the exact spot stands on Google Maps.
//   photo   a picture of THIS branch (assets/img/h/<photo>-…), or null. A picture never stands for another branch.
//   side    where the name stands at its dot on the drawn map (right, a little higher or lower; over it; under it), so that no two names meet and its own line reaches the dot in one piece.
// Every Call button uses the one central number (content/copy.cjs, PHONE).
'use strict';

module.exports = [
  { id: 'gardens', original: true, en: 'Gardens', ar: 'الجاردنز', city: { en: 'Amman', ar: 'عمّان' }, at: [31.984603, 35.8843997], place: 'ChIJm6rQRDqgHBURAbM3XToKjaE', cid: '11640971857610912513', ask: 'Al Mankal Restaurant Wasfi Al Tal St 59 Amman',
    street: { en: 'Wasfi Al Tal Street 59 (Gardens Street)', ar: 'شارع وصفي التل 59 (شارع الجاردنز)' }, hours: ['13:00', '23:00'], photo: 'gardens', side: 'right' },
  { id: 'sweifieh', en: 'Sweifieh', ar: 'الصويفية', city: { en: 'Amman', ar: 'عمّان' }, at: [31.95667, 35.8628277], place: 'ChIJk-K2mAChHBURG5uN6TtQALE', cid: '12754282362964908827', ask: 'Al Mankal Ali As-Sarayra St 13 Amman',
    street: { en: 'Ali Al Sarayreh Street 13', ar: 'شارع علي الصرايرة 13' }, hours: ['11:00', '23:30'], photo: 'sweifieh', side: 'right down' },
  { id: 'tabarbour', en: 'Tabarbour', ar: 'طبربور', city: { en: 'Amman', ar: 'عمّان' }, at: [32.0030092, 35.9389642], place: 'ChIJnYG26EBgGxUR6sL7-vDeesg', cid: '14446103881328607978', ask: 'مطعم المنقل فرع طبربور', street: null, hours: null, photo: null, side: 'over' },
  { id: 'hay-nazzal', en: 'Hay Nazzal', ar: 'حي نزال', city: { en: 'Amman', ar: 'عمّان' }, at: [31.9290467, 35.9090747], place: 'ChIJc90NPaKgHBURgvgPnAMtjL4', cid: '13730398857472243842', ask: 'AlMankal Restaurant Hay Nazzal Amman', street: null, hours: null, photo: null, side: 'right' },
  { id: 'abu-alanda', en: 'Abu Alanda', ar: 'أبو علندا', city: { en: 'Amman', ar: 'عمّان' }, at: [31.9050607, 35.9670647], place: 'ChIJef0sddteGxURNWjm9hwuibY', cid: '13153094888648501301', ask: 'Al Manqal Chicken Tikka Restaurant Abu Alanda', street: null, hours: null, photo: null, side: 'under' },
  { id: 'marj-al-hamam', en: 'Marj Al Hamam', ar: 'مرج الحمام', city: { en: 'Amman', ar: 'عمّان' }, at: [31.8922796, 35.8431795], place: 'ChIJOTfj44mmHBURs206psNaIdA', cid: '14997368030474431923', ask: 'Mankal Chicken Tikka Marj Al Hamam', street: null, hours: null, photo: null, side: 'right down' },
  { id: 'sweileh', en: 'Sweileh', ar: 'صويلح', city: { en: 'Amman', ar: 'عمّان' }, at: [32.0250393, 35.8561545], place: 'ChIJTS2UlmyfHBURWsKIBLOmq5s', cid: '11217242584701780570', ask: 'مطعم المنقل تشكن تكا صويلح', street: null, hours: null, photo: null, side: 'right up' },
  { id: 'aqaba', en: 'Aqaba', ar: 'العقبة', city: null, south: true, at: [29.5308894, 35.0037432], place: 'ChIJcV4FBTdwABUROsVpvKWsssU', cid: '14245638399156929850', ask: 'المنقل تشكن تكا العقبة', street: null, hours: null, photo: null, side: 'right down' },
  { id: 'jabal-al-nasr', en: 'Jabal Al Nasr', ar: 'جبل النصر', city: { en: 'Amman', ar: 'عمّان' }, at: [31.9594358, 35.9691826], place: 'ChIJjXNWXBRfGxUR7KvasqDz9L0', cid: '13687833039006772204', ask: 'مطاعم المنقل تشكن تكا جبل النصر', street: null, hours: null, photo: null, side: 'under' }
];
