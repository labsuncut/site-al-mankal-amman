// AL MANKAL, the story questionnaire (ask/). NOT part of the public site.
// Ten questions about how the restaurant began, in English and Arabic, one on the card at a time. Most are answered with a tap; every one can be skipped.
// Nothing is sent to this website. The answers are kept on the visitor's own device (localStorage, key mankal-story-v1) so a closed page can be picked up again,
// and they leave only when the visitor presses Send: the phone's own share sheet opens with the answers as plain text (or, where a browser has no share sheet,
// the visitor copies them). No address, number or account is written here.
// The words are a DRAFT in both languages (the three founders approve them, and a native Arabic reader checks the Arabic, before the link goes to Al Mankal).
// The questions follow the story interview in the offer's execution pack: founder, first shop and whether 1985 is the founding or the opening, why tikka on
// charcoal, what has lasted, the branches, the people, one story, old photos and the right to show them, how it should sound, what stays private.
(function () {
  'use strict';
  const html = document.documentElement;
  const $ = (s, el) => (el || document).querySelector(s);
  const KEY = 'mankal-story-v1';
  const THIS_YEAR = new Date().getFullYear();
  const SITE_YEAR = 1985;                       // the founding year the website shows today (content.js: "since 1985"), the thing question 1 checks
  let lang = html.lang === 'ar' ? 'ar' : 'en';

  const UI = {
    en: {
      title: 'Al Mankal | Tell us your story', brand: 'Al Mankal', other: 'العربية', skip: 'Skip to the questions',
      coals_0: 'Ten questions', coals_n: 'Question {n} of 10', coals_end: 'All ten questions done',
      w_title: 'Tell us the Al Mankal story', w_lead: 'Ten quick questions about how it all started. Most are just a tap.',
      w_f1: 'About four minutes', w_f2: 'Skip any question', w_f3: 'Nothing is sent until you press Send',
      w_why: 'We write the story page of the new website from your answers, and show it to you before it goes on the website.',
      start: 'Start', resume: 'Continue where I stopped', again: 'Start again', again2: 'Tap again to clear every answer',
      count: '{n} of 10', back: 'Back', next: 'Next', review: 'See my answers', done: 'Done', optional: 'optional',
      minus: 'One year earlier', plus: 'One year later', year_ph: 'Year',
      s_title: 'Your answers', s_lead: 'Read them once. Change anything, then send.', change: 'Change', none: 'Skipped',
      send: 'Send my answers', send_note: 'Your phone asks where to send them. Choose the WhatsApp chat with the person who sent you this page.',
      copy: 'Copy the answers', copy_note: 'Then paste them into a message to the person who sent you this page.',
      copied: 'Copied. Now paste them into that message.', copy_fail: 'Copying did not work here. Select the text in the box and copy it.',
      box: 'Your answers as text',
      t_title: 'Thank you', t_lead: 'We write the story from your answers and show it to you before it goes on the website.',
      t_more: 'If something else comes to mind, open this page again: your answers are still here.', t_back: 'Back to my answers',
      foot: 'Your answers stay on this device until you send them.',
      sent_head: 'Al Mankal: the story, in the owner\'s words', as_site: '(as the website says, not changed)', from_q1: '(taken from question 1)'
    },
    ar: {
      title: 'المنقل | احكيلنا قصتك', brand: 'المنقل', other: 'English', skip: 'انتقل للأسئلة',
      coals_0: 'عشرة أسئلة', coals_n: 'السؤال {n} من 10', coals_end: 'خلصت الأسئلة العشرة',
      w_title: 'احكيلنا قصة المنقل', w_lead: 'عشرة أسئلة سريعة عن بداية الحكاية. أغلبها بكبسة وحدة.',
      w_f1: 'حوالي أربع دقايق', w_f2: 'تخطّى أي سؤال', w_f3: 'ما بينبعت إشي إلا لما تكبس إرسال',
      w_why: 'من أجوبتك بنكتب صفحة القصة بالموقع الجديد، وبنفرجيك إياها قبل ما تنزل عالموقع.',
      start: 'يلا نبدأ', resume: 'كمّل من وين وقفت', again: 'ابدأ من جديد', again2: 'اكبس كمان مرة عشان تمسح كل الأجوبة',
      count: '{n} من 10', back: 'رجوع', next: 'التالي', review: 'شوف أجوبتي', done: 'تم', optional: 'اختياري',
      minus: 'سنة أقل', plus: 'سنة أكثر', year_ph: 'السنة',
      s_title: 'أجوبتك', s_lead: 'اقرأها مرة. غيّر اللي بدك، وبعدين ابعت.', change: 'تعديل', none: 'بدون جواب',
      send: 'ابعت أجوبتي', send_note: 'تلفونك بيسألك وين تبعتها. اختار محادثة الواتساب مع الشخص اللي بعتلك هالصفحة.',
      copy: 'انسخ الأجوبة', copy_note: 'وبعدين الصقها برسالة للشخص اللي بعتلك هالصفحة.',
      copied: 'تم النسخ. هلأ الصقها بهالرسالة.', copy_fail: 'النسخ ما اشتغل هون. حدّد النص اللي بالمربع وانسخه.',
      box: 'أجوبتك كنص',
      t_title: 'شكراً إلك', t_lead: 'بنكتب القصة من أجوبتك، وبنفرجيك إياها قبل ما تنزل عالموقع.',
      t_more: 'إذا خطر عبالك إشي ثاني، افتح الصفحة كمان مرة: أجوبتك لسا موجودة.', t_back: 'ارجع لأجوبتي',
      foot: 'أجوبتك بتضل على جهازك لحد ما تبعتها.',
      sent_head: 'المنقل: القصة بكلمات صاحبها', as_site: '(زي ما مكتوب بالموقع، بدون تغيير)', from_q1: '(من السؤال الأول)'
    }
  };

  // The ten questions. A field is: year (a number between a minus and a plus), one (choose one), many (choose several), text, area (a few lines, with sentence
  // starters), check (one tick). "when" shows a field only for certain answers. "def" is the value a year shows before it is touched. "bare" marks a label
  // that is only an instruction, so the read-back shows the answer without it.
  const o = (v, en, ar) => ({ v, en, ar });
  const QS = [
    { id: 'start', en: 'When did Al Mankal first light the coals?', ar: 'متى ولّع المنقل أول فحمة؟',
      hint: { en: 'The website says 1985. Tell us if that is right.', ar: 'الموقع بيقول 1985. خبّرنا إذا صح.' },
      fields: [
        { k: 'y', type: 'year', en: 'The year', ar: 'السنة', def: () => ({ v: SITE_YEAR, note: 'as_site' }) },
        { k: 'what', type: 'one', en: 'What happened that year?', ar: 'شو صار بهديك السنة؟',
          opts: [o('shop', 'The first shop opened', 'فتح أول محل'), o('cook', 'The cooking began, the shop came later', 'بلّش الطبخ، والمحل إجا بعدين'), o('unsure', 'Not sure', 'مش متأكد')] }
      ] },
    { id: 'founder', en: 'Who started Al Mankal?', ar: 'مين أسّس المنقل؟',
      fields: [
        { k: 'name', type: 'text', en: 'The founder\'s name', ar: 'اسم المؤسس' },
        { k: 'rel', type: 'one', en: 'To you, the founder is', ar: 'المؤسس بالنسبة إلك',
          opts: [o('father', 'My father', 'أبوي'), o('grandfather', 'My grandfather', 'جدّي'), o('uncle', 'My uncle', 'عمّي أو خالي'), o('me', 'Me', 'أنا'), o('other', 'Someone else', 'حدا ثاني')] },
        { k: 'show', type: 'one', en: 'May we write the name on the website?', ar: 'بنقدر نكتب الاسم عالموقع؟',
          opts: [o('yes', 'Yes', 'آه'), o('no', 'No, keep it private', 'لا، خلّيه خاص'), o('ask', 'Ask me first', 'اسألوني قبل')] }
      ] },
    { id: 'first', en: 'Where was the very first shop?', ar: 'وين كان أول محل؟',
      fields: [
        { k: 'where', type: 'one', en: 'The place', ar: 'المكان',
          opts: [o('gardens', 'Gardens, Wasfi Al Tal Street', 'الجاردنز، شارع وصفي التل'), o('sweifieh', 'Sweifieh', 'الصويفية'), o('other', 'Somewhere else', 'مكان ثاني')] },
        { k: 'other', type: 'text', en: 'Where?', ar: 'وين؟', when: (a) => a['first.where'] === 'other' },
        { k: 'still', type: 'one', en: 'Is it still there?', ar: 'لسا موجود؟',
          opts: [o('yes', 'Yes, same spot', 'آه، بنفس المكان'), o('moved', 'It moved', 'انتقل'), o('closed', 'It closed', 'سكّر')] }
      ] },
    { id: 'why', en: 'Why chicken tikka on charcoal?', ar: 'ليش تكا الدجاج عالفحم؟',
      fields: [
        { k: 'why', type: 'many', bare: 1, en: 'Tap all that are true', ar: 'اختار كل اللي صح',
          opts: [o('family', 'A family recipe', 'وصفة العيلة'), o('abroad', 'Learned it abroad', 'تعلّمناها برّا'), o('first', 'Nobody in Amman was doing it', 'ما كان حدا بعمّان بيعملها'),
            o('cook', 'A cook brought the recipe', 'طبّاخ جاب الوصفة'), o('other', 'Something else', 'إشي ثاني')] },
        { k: 'tell', type: 'area', bare: 1, en: 'Tell it your way', ar: 'احكيها بطريقتك', opt: true }
      ] },
    { id: 'same', en: 'What has never changed since day one?', ar: 'شو اللي ما تغيّر من أول يوم؟',
      fields: [
        { k: 'same', type: 'many', bare: 1, en: 'Tap all that are true', ar: 'اختار كل اللي صح',
          opts: [o('marinade', 'The marinade', 'التتبيلة'), o('grill', 'The charcoal grill', 'الشوي عالفحم'), o('puri', 'The puri bread', 'خبز البوري'), o('garlic', 'The garlic dip', 'المثومة'),
            o('family', 'The family behind it', 'العيلة اللي وراه'), o('team', 'Some of the same team', 'ناس من نفس الفريق'), o('other', 'Something else', 'إشي ثاني')] },
        { k: 'changed', type: 'text', en: 'And what changed the most?', ar: 'وشو أكثر إشي تغيّر؟', opt: true }
      ] },
    { id: 'branches', en: 'When did each branch open?', ar: 'متى فتح كل فرع؟',
      fields: [
        { k: 'gardens', type: 'year', en: 'Gardens', ar: 'الجاردنز', def: (a) => firstShopYear(a, 'gardens') },
        { k: 'sweifieh', type: 'year', en: 'Sweifieh', ar: 'الصويفية', def: (a) => firstShopYear(a, 'sweifieh') },
        { k: 'more', type: 'text', en: 'Any other branch, open or closed?', ar: 'في فرع ثاني، مفتوح أو مسكّر؟', opt: true },
        { k: 'next', type: 'many', en: 'What comes next for Al Mankal?', ar: 'شو الجاي للمنقل؟',
          opts: [o('amman', 'More branches in Amman', 'فروع أكثر بعمّان'), o('jordan', 'Other cities in Jordan', 'مدن ثانية بالأردن'), o('abroad', 'Franchises abroad', 'فرنشايز برّا الأردن'),
            o('same', 'Staying just as we are', 'نضل زي ما إحنا')] }
      ] },
    { id: 'thanks', en: 'Who should the story thank?', ar: 'مين لازم القصة تشكر؟',
      fields: [
        { k: 'who', type: 'many', bare: 1, en: 'Tap all that fit', ar: 'اختار كل اللي بيناسب',
          opts: [o('family', 'Family', 'العيلة'), o('staff', 'Long-time staff', 'موظفين من زمان'), o('customers', 'Loyal customers', 'الزباين الأوفيا'), o('nobody', 'Nobody by name', 'بدون أسماء')] },
        { k: 'names', type: 'text', en: 'Names, if you like', ar: 'أسماء، إذا بتحب', opt: true,
          sub: { en: 'Only people who are happy to be named.', ar: 'بس الناس اللي ما عندهم مانع ينذكر اسمهم.' } }
      ] },
    { id: 'moment', en: 'One moment you still tell people about', ar: 'لحظة لسا بتحكيها للناس',
      fields: [
        { k: 'story', type: 'area', bare: 1, en: 'A few lines are enough', ar: 'كم سطر بكفّي',
          seeds: [{ en: 'The day we opened, ', ar: 'يوم ما فتحنا، ' }, { en: 'Our busiest night was ', ar: 'أكثر ليلة زحمة كانت ' }, { en: 'There was a customer who ', ar: 'كان في زبون ' },
            { en: 'A guest we never expected: ', ar: 'ضيف ما توقعناه: ' }] },
        { k: 'voice', type: 'check', en: 'I would rather send a voice note', ar: 'بفضّل أبعت تسجيل صوتي' }
      ] },
    { id: 'photos', en: 'Any old photos, signs or menus?', ar: 'في صور قديمة، لوحات أو منيوهات؟',
      fields: [
        { k: 'have', type: 'one', en: 'From the early years', ar: 'من السنين الأولى',
          opts: [o('yes', 'Yes, I will send them', 'آه، ببعتها'), o('maybe', 'Maybe, I will look', 'يمكن، بدوّر'), o('no', 'No', 'لا')] },
        { k: 'show', type: 'one', en: 'May we show them on the website?', ar: 'بنقدر نعرضها عالموقع؟', when: (a) => a['photos.have'] === 'yes' || a['photos.have'] === 'maybe',
          opts: [o('yes', 'Yes', 'آه'), o('each', 'Ask me photo by photo', 'اسألوني صورة صورة')] }
      ] },
    { id: 'sound', en: 'How should the story sound?', ar: 'كيف بدك القصة تنحكى؟',
      fields: [
        { k: 'tone', type: 'one', bare: 1, en: 'Choose one', ar: 'اختار وحدة',
          opts: [o('warm', 'Warm, a family story', 'دافية، قصة عيلة'), o('proud', 'Proud, Amman heritage', 'فخورة، من تراث عمّان'), o('short', 'Short and simple', 'قصيرة وبسيطة'), o('playful', 'Playful', 'خفيفة دم')] },
        { k: 'line', type: 'text', en: 'Al Mankal in one sentence, in your words', ar: 'المنقل بجملة وحدة، بكلماتك', opt: true },
        { k: 'private', type: 'text', en: 'Anything we should not publish?', ar: 'في إشي ما لازم ننشره؟', opt: true }
      ] }
  ];
  const N = QS.length;

  // A branch's opening year starts from question 1 when the visitor said the first shop was this branch and that year was the year the shop opened.
  function firstShopYear(a, branch) {
    if (a['first.where'] !== branch || a['start.what'] !== 'shop') return null;
    const y = yearOf(a, QS[0], QS[0].fields[0]);
    return y ? { v: y.v, note: 'from_q1' } : null;
  }

  // ---- what the visitor has answered ----
  let a = {};                // answers by "question.field"; a year the visitor set carries "question.field#" = 1
  let step = -1;             // -1 the welcome, 0 to 9 the questions, 10 the answers read back, 11 the thank you
  let editing = false;       // true while one question is open from the read-back, so its button goes straight back there
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
  if (saved && saved.a && typeof saved.a === 'object') a = saved.a;
  const resumeAt = saved && Number.isInteger(saved.step) && saved.step >= 0 && saved.step <= N ? saved.step : 0;
  const hasDraft = () => Object.keys(a).some((k) => a[k] !== '' && a[k] != null && !(Array.isArray(a[k]) && !a[k].length));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ a, step: Math.max(0, Math.min(step, N)) })); } catch (e) { /* private mode: the answers live as long as the page */ } };

  const t = (k, n) => String(UI[lang][k]).replace('{n}', n);
  const whole = (s) => s.replace(/Al Mankal/g, 'Al\u00A0Mankal');   // a title never breaks the name in two
  const key = (q, f) => q.id + '.' + f.k;
  const shown = (q, f) => !f.when || f.when(a);
  function yearOf(ans, q, f) {
    const k = key(q, f);
    if (ans[k + '#'] && ans[k]) return { v: ans[k], note: null };
    const d = f.def ? f.def(ans) : null;
    return d || null;
  }
  // One field's answer as words in the current language, or '' when it has none.
  function words(q, f) {
    const v = a[key(q, f)];
    if (f.type === 'year') { const y = yearOf(a, q, f); return y ? y.v + (y.note ? ' ' + t(y.note) : '') : ''; }
    if (f.type === 'one') { const hit = f.opts.find((x) => x.v === v); return hit ? hit[lang] : ''; }
    if (f.type === 'many') return (Array.isArray(v) ? f.opts.filter((x) => v.indexOf(x.v) >= 0).map((x) => x[lang]) : []).join(lang === 'ar' ? '، ' : ', ');
    if (f.type === 'check') return v ? f[lang] : '';
    return typeof v === 'string' ? v.trim() : '';
  }
  // A question's answers, one line a field: "The year: 1985". A label that is only an instruction (bare) is not repeated, and one that is itself a question
  // keeps its own mark instead of a colon: "Is it still there? Yes, same spot".
  function lines(q) {
    return q.fields.filter((f) => shown(q, f)).map((f) => {
      const w = words(q, f); if (!w) return '';
      if (f.type === 'check' || f.bare) return w;
      return f[lang] + (/[?\u061F]$/.test(f[lang]) ? ' ' : ': ') + w;
    }).filter(Boolean);
  }
  function asText() {
    const out = [t('sent_head'), ''];
    QS.forEach((q, i) => { const l = lines(q); out.push((i + 1) + '. ' + q[lang]); (l.length ? l : [t('none')]).forEach((x) => out.push('   ' + x)); out.push(''); });
    return out.join('\n').trim();
  }

  // ---- drawing ----
  const view = $('#view'), coals = $('#coals');
  function el(tag, props, kids) {
    const n = document.createElement(tag);
    if (props) Object.keys(props).forEach((k) => {
      if (k === 'class') n.className = props[k]; else if (k === 'text') n.textContent = props[k]; else if (k in n && k !== 'list' && k !== 'form') n[k] = props[k]; else n.setAttribute(k, props[k]);
    });
    (kids || []).forEach((c) => { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  const NS = 'http://www.w3.org/2000/svg';
  function icon(d, cls) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls);
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '2.4');
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); s.appendChild(p); return s;
  }
  const ARROW = 'M5 12h14M13 6l6 6-6 6', BACK = 'M15 6l-6 6 6 6', MINUS = 'M6 12h12', PLUS = 'M6 12h12M12 6v12';

  function chrome() {
    document.title = t('title');
    $('#brand').textContent = t('brand');
    const lb = $('#lang'); lb.textContent = t('other'); lb.lang = lang === 'ar' ? 'en' : 'ar';
    $('.skip').textContent = t('skip');
    $('#foot').textContent = t('foot');
    Array.prototype.forEach.call(coals.children, (c, i) => { c.className = step >= N ? 'on' : i < step ? 'on' : i === step ? 'now' : ''; });
    coals.setAttribute('aria-label', step < 0 ? t('coals_0') : step >= N ? t('coals_end') : t('coals_n', step + 1));
  }

  function field(q, f) {
    const k = key(q, f), id = 'f-' + q.id + '-' + f.k;
    const opt = f.opt ? el('span', { class: 'opt', text: t('optional') }) : null;
    let box;
    if (f.type === 'one' || f.type === 'many') {
      const chips = el('div', { class: 'chips' }, f.opts.map((x) => {
        const inp = el('input', { type: f.type === 'one' ? 'radio' : 'checkbox', name: id, value: x.v });
        inp.checked = f.type === 'one' ? a[k] === x.v : Array.isArray(a[k]) && a[k].indexOf(x.v) >= 0;
        inp.addEventListener('click', () => {
          if (f.type === 'one') {
            if (a[k] === x.v) { a[k] = null; inp.checked = false; } else a[k] = x.v;       // a second tap on the chosen answer takes it back
          } else {
            const cur = Array.isArray(a[k]) ? a[k].slice() : [], at = cur.indexOf(x.v);
            if (inp.checked && at < 0) cur.push(x.v); if (!inp.checked && at >= 0) cur.splice(at, 1);
            a[k] = cur;
          }
          save(); sync(q);
        });
        return el('label', { class: 'chip' }, [inp, el('span', { text: x[lang] })]);
      }));
      box = el('fieldset', { class: 'f' }, [el('legend', null, [f[lang], opt]), chips]);
    } else if (f.type === 'check') {
      const inp = el('input', { type: 'checkbox', name: id }); inp.checked = !!a[k];
      inp.addEventListener('click', () => { a[k] = inp.checked ? 1 : null; save(); });
      box = el('div', { class: 'f' }, [el('div', { class: 'chips' }, [el('label', { class: 'chip' }, [inp, el('span', { text: f[lang] })])])]);
    } else if (f.type === 'year') {
      const y = yearOf(a, q, f);
      const inp = el('input', { type: 'text', id, inputMode: 'numeric', autocomplete: 'off', maxLength: 4, placeholder: t('year_ph'), value: y ? String(y.v) : '' });
      inp.setAttribute('pattern', '[0-9]*'); inp.dir = 'ltr';
      const from = el('p', { class: 'from', text: y && y.note ? t(y.note) : '' }); from.hidden = !(y && y.note);
      const set = (v) => { a[k] = v; a[k + '#'] = 1; from.hidden = true; save(); };
      inp.addEventListener('input', () => {
        const d = inp.value.replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 0x6F0)).replace(/\D/g, '').slice(0, 4);
        if (d !== inp.value) inp.value = d;
        const v = +d;
        if (d.length === 4 && v >= 1900 && v <= THIS_YEAR) set(v); else { a[k] = null; a[k + '#'] = d ? 1 : null; from.hidden = true; save(); }
      });
      const move = (by) => { const cur = +inp.value || (y ? y.v : (yearOf(a, QS[0], QS[0].fields[0]) || { v: SITE_YEAR }).v) - by; const v = Math.max(1900, Math.min(THIS_YEAR, cur + by)); inp.value = String(v); set(v); };
      const minus = el('button', { type: 'button', class: 'yr-b' }, [icon(MINUS)]); minus.setAttribute('aria-label', t('minus')); minus.addEventListener('click', () => move(-1));
      const plus = el('button', { type: 'button', class: 'yr-b' }, [icon(PLUS)]); plus.setAttribute('aria-label', t('plus')); plus.addEventListener('click', () => move(1));
      box = el('div', { class: 'f' }, [el('label', { htmlFor: id }, [f[lang], opt]), el('div', { class: 'yr' }, [minus, inp, plus]), from]);
    } else {
      const area = f.type === 'area';
      const inp = el(area ? 'textarea' : 'input', area ? { id, rows: 4 } : { id, type: 'text', autocomplete: 'off' });
      inp.dir = 'auto'; inp.value = typeof a[k] === 'string' ? a[k] : '';
      inp.setAttribute('enterkeyhint', area ? 'enter' : 'next');
      inp.addEventListener('input', () => { a[k] = inp.value; save(); });
      const seeds = f.seeds ? el('div', { class: 'seeds' }, f.seeds.map((s) => {
        const b = el('button', { type: 'button', class: 'seed', text: s[lang].trim() + ' …' });
        b.addEventListener('click', () => {
          const cur = inp.value, starts = f.seeds.map((x) => x.en).concat(f.seeds.map((x) => x.ar));
          inp.value = !cur.trim() || starts.indexOf(cur) >= 0 ? s[lang] : cur.replace(/\s+$/, '') + '\n' + s[lang];
          a[k] = inp.value; save(); inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) { /* not a text field */ }
        });
        return b;
      })) : null;
      box = el('div', { class: 'f' }, [el('label', { htmlFor: id }, [f[lang], opt]), f.sub ? el('p', { class: 'sub', text: f.sub[lang] }) : null, seeds, inp]);
    }
    box.dataset.k = f.k;
    box.hidden = !shown(q, f);
    return box;
  }
  // After a tap: show or hide the fields that depend on it, and refresh a year that starts from another answer.
  function sync(q) {
    q.fields.forEach((f) => { const box = view.querySelector('[data-k="' + f.k + '"]'); if (box) box.hidden = !shown(q, f); });
  }

  function navRow(kids, end) { return el('div', { class: 'ask-nav' + (end ? ' end' : '') }, kids); }
  function primary(label, type) { return el('button', { type: type || 'submit', class: 'btn btn-red' }, [label, icon(ARROW, 'flip')]); }
  function backBtn() { const b = el('button', { type: 'button', class: 'ask-back' }, [icon(BACK), t('back')]); b.addEventListener('click', () => go(step - 1)); return b; }

  function draw(focus) {
    chrome();
    const s = el('div', { class: 'step in' });
    let h;
    if (step < 0) {
      h = el('h1', { class: 'ask-q d', text: whole(t('w_title')), tabIndex: -1 });
      s.appendChild(h);
      s.appendChild(el('p', { class: 'ask-lead', text: t('w_lead') }));
      s.appendChild(el('ul', { class: 'ask-facts' }, ['w_f1', 'w_f2', 'w_f3'].map((k) => el('li', { text: t(k) }))));
      s.appendChild(el('p', { class: 'ask-hint', text: t('w_why') }));
      if (hasDraft()) {
        const again = el('button', { type: 'button', class: 'ask-link', text: t('again') });
        again.addEventListener('click', () => {
          if (again.dataset.sure) { a = {}; try { localStorage.removeItem(KEY); } catch (e) { /* nothing kept */ } draw(true); return; }
          again.dataset.sure = '1'; again.textContent = t('again2');
        });
        s.appendChild(navRow([primary(t('resume')), again], true));
      } else s.appendChild(navRow([primary(t('start'))], true));
    } else if (step < N) {
      const q = QS[step];
      s.appendChild(el('p', { class: 'ask-count', text: t('count', step + 1) }));
      h = el('h1', { class: 'ask-q d', text: whole(q[lang]), tabIndex: -1 });
      s.appendChild(h);
      if (q.hint) s.appendChild(el('p', { class: 'ask-hint', text: q.hint[lang] }));
      q.fields.forEach((f) => s.appendChild(field(q, f)));
      s.appendChild(editing ? navRow([primary(t('done'))], true) : navRow([backBtn(), primary(step === N - 1 ? t('review') : t('next'))]));
    } else if (step === N) {
      h = el('h1', { class: 'ask-q d', text: t('s_title'), tabIndex: -1 });
      s.appendChild(h);
      s.appendChild(el('p', { class: 'ask-lead', text: t('s_lead') }));
      s.appendChild(el('ol', { class: 'sum' }, QS.map((q, i) => {
        const l = lines(q);
        const ch = el('button', { type: 'button', class: 'sum-e', text: t('change') }); ch.setAttribute('aria-label', t('change') + ': ' + q[lang]);
        ch.addEventListener('click', () => { editing = true; go(i); });
        return el('li', null, [el('div', { class: 'sum-h' }, [el('b', { text: (i + 1) + '. ' + q[lang] }), ch]), el('p', { class: 'sum-a' + (l.length ? '' : ' none'), dir: 'auto', text: l.length ? l.join('\n') : t('none') })]);
      })));
      const status = el('p', { class: 'ask-status', role: 'status' });
      const box = el('textarea', { class: 'ask-copybox', readOnly: true, rows: 8, value: asText() }); box.dir = 'auto'; box.setAttribute('aria-label', t('box'));
      const copy = el('button', { type: 'button', class: 'btn ' + (navigator.share ? 'btn-line' : 'btn-red'), text: t('copy') });
      copy.addEventListener('click', () => {
        const text = asText(), ok = () => { status.textContent = t('copied'); }, no = () => { box.hidden = false; box.value = text; box.focus(); box.select(); let done = false; try { done = document.execCommand('copy'); } catch (e) { done = false; } status.textContent = t(done ? 'copied' : 'copy_fail'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, no); else no();
      });
      const send = el('div', { class: 'ask-send' });
      if (navigator.share) {
        const share = primary(t('send'), 'button');
        share.addEventListener('click', () => { navigator.share({ text: asText() }).then(() => go(N + 1), (e) => { if (!e || e.name !== 'AbortError') status.textContent = t('copy_fail'), box.hidden = false; }); });
        send.appendChild(share); send.appendChild(el('p', { class: 'ask-note', text: t('send_note') })); send.appendChild(copy); box.hidden = true;
      } else { send.appendChild(copy); send.appendChild(el('p', { class: 'ask-note', text: t('copy_note') })); }
      send.appendChild(status); send.appendChild(box);
      s.appendChild(send);
      s.appendChild(navRow([backBtn()], true));
    } else {
      h = el('h1', { class: 'ask-q d', text: t('t_title'), tabIndex: -1 });
      s.appendChild(h);
      s.appendChild(el('p', { class: 'ask-lead', text: t('t_lead') }));
      s.appendChild(el('p', { class: 'ask-hint', text: t('t_more') }));
      const b = el('button', { type: 'button', class: 'btn btn-line', text: t('t_back') }); b.addEventListener('click', () => go(N));
      s.appendChild(navRow([b], true));
    }
    const old = view.querySelector('.step'); if (old) view.removeChild(old);
    view.appendChild(s);
    if (focus) { window.scrollTo(0, 0); try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
  }

  function go(to) {
    if (editing && to !== step) { if (to > step || to === N) { editing = false; to = N; } }
    step = Math.max(-1, Math.min(N + 1, to));
    if (step === N || step < 0) editing = false;
    save();
    draw(true);
  }

  view.addEventListener('submit', (e) => {
    e.preventDefault();
    if (step < 0) go(hasDraft() ? resumeAt : 0); else if (step < N) go(editing ? N : step + 1);
  });
  $('#lang').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('mankal-lang', lang); } catch (e) { /* the choice lasts as long as the page */ }
    draw(false);
  });
  draw(false);
})();
