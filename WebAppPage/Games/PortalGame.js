(() => {
'use strict';

const STORAGE_KEY = 'madkhal_campus_iq_v1';
const EXPORT_IMAGE_PATH = '../Images/Logo22.png';
const EXPORT_TEMPLATE_PATH = './share-card-template.webp';

const WEEKS = Object.freeze([
  { week: 11, date: '2026-11-01' },
  { week: 12, date: '2026-11-08' },
  { week: 13, date: '2026-11-15' },
  { week: 14, date: '2026-11-29' },
  { week: 15, date: '2026-12-06' }
]);

const START_WEEK = 11;
const START_DATE = '2026-11-01';
const AUTUMN_BREAK_START = '2026-11-20';
const AUTUMN_BREAK_END = '2026-11-28';
const CHALLENGE_LAST_DAY = '2026-12-12';
const RECOVERY_QUESTION = 'w15q3';
const RECOVERY_START = '2026-12-07';
const POINTS_BY_QUESTION = Object.freeze({ 1: 60, 2: 120, 3: 175 });
const TOTAL_POSSIBLE_POINTS = WEEKS.length * 300;

const QUESTION_BANK = [
  { week: 11, questions: [
    { id: 'w11q1', tag: 'خدمات مدخل', question: 'وش المبادرة الطلابية اللي وفرت منصة رهيبه؟🚀', hint: 'من اربع حروف', answer: 'مدخل' },
    { id: 'w11q2', tag: 'حياة الجامعة', question: 'كم سعر وجبة الافطار الرمضاني بميز الكلية؟', hint: 'رقم بفواصل', answer: '2.30' },
    { id: 'w11q3', tag: 'حياة الجامعة', question: 'في اي فصل دراسي صار السكن بدون تأمين؟', hint: 'رقم فقط', answer: '471' }
  ]},
  { week: 12, questions: [
    { id: 'w12q1', tag: 'اختبارات', question: 'وش يسمون اختبار منتصف الفصل باللغة الطلابية؟', hint: 'ثلاث حروف', answer: 'ميد' },
    { id: 'w12q2', tag: 'خدمات مدخل', question: 'وش اسم قسم المستندات في منصة مدخل؟', hint: 'تبدا بـ ال', answer: 'الموسوعة' },
    { id: 'w12q3', tag: 'الطالبات', question: 'في اي فصل دراسي طبقوا اليونيفورم للبنات؟👧🏻', hint: 'رقم الفصل الدراسي', answer: '481' }
  ]},
  { week: 13, questions: [
    { id: 'w13q1', tag: 'تخرج', question: 'ايش اسم اخر مقرر قبل التخرج؟', hint: 'ماتاخذ شهادتك الا لما تخلصه', answer: 'التدريب التعاوني' },
    { id: 'w13q2', tag: 'حياة الجامعة', question: 'ايش هو اسم عميد الكلية ؟', hint: 'الاسم الاول فقط', answer: 'سرحان' },
    { id: 'w13q3', tag: 'الدراسة', question: 'حرفين اجنبية يخاف منها كل الطلاب؟👀', hint: 'من حرفين', answer: 'DN' }
  ]},
  { week: 14, questions: [
    { id: 'w14q1', tag: 'المجلس الطلابي', question: 'من هو رئيس المجلس الطلابي الحالي؟🏃🏻‍♀️', hint: 'الاسم الاول والاخير', answer: 'محمد حيدره' },
    { id: 'w14q2', tag: 'تحويل', question: 'كم هو ادنى معدل للتحويل من دبلوم هندسي لبكالوروس هندسي؟', hint: 'رقم بفواصل', answer: '3.75' },
    { id: 'w14q3', tag: 'مباني', question: 'كم هو عدد مباني الاسكان الفردية بالكلية؟', hint: 'رقم', answer: '3' }
  ]},
  { week: 15, questions: [
    { id: 'w15q1', tag: 'مدخل', question: 'اسم المصمم والمسؤول عن مبادرة مدخل الطلابية؟👀', hint: 'الاسم الاول والاخير', answer: 'رائد الزهراني' },
    { id: 'w15q2', tag: 'الدراسة', question: 'وش يسمون الطلاب الفصل الدراسي بالعادة؟', hint: 'مايبيلها هنتات', answer: 'سمستر' },
    { id: 'w15q3', tag: 'اندية طلابية', question: 'اكثر نادي نشيط في منصة مدخل؟', hint: 'اكتب : نادي الاستدامة', answer: 'نادي الاستدامة' }
  ]}
];

const REMARKS = [
  'شكلك مغبر 👀',
  'يا رهيب! 🔥',
  'شكلك معمر بالكلية🧓🏻',
  'ماتوقعتك تجيبها😮‍💨',
  'ماطفشت من الكلية؟',
  'اشوف لو تقدم لعمادة الكلية👀'
];

const $ = (id) => document.getElementById(id);
const shell = document.querySelector('.mg-shell');
if (!shell) return;

const allQuestions = QUESTION_BANK.flatMap(weekObj => weekObj.questions.map((q, i) => ({ ...q, week: weekObj.week, number: i + 1 })));
const questionById = new Map(allQuestions.map(q => [q.id, q]));

let profile = loadProfile();
initializeRecovery();
let selectedQuestion = null;
let answerLocked = false;

function loadProfile() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      name: typeof raw.name === 'string' ? raw.name : '',
      results: raw.results && typeof raw.results === 'object' ? raw.results : {},
      recovery: raw.recovery || null
    };
  } catch {
    return { name: '', results: {}, recovery: null };
  }
}

function saveProfile() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {}
}

function localToday() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const obj = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return `${obj.year}-${obj.month}-${obj.day}`;
}

function normalize(text) {
  return String(text || '')
    .trim()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function weekDate(weekNumber) {
  return WEEKS.find(w => w.week === weekNumber)?.date || '';
}

function hasStarted() {
  return localToday() >= START_DATE;
}

function isAutumnBreak() {
  const today = localToday();
  return today >= AUTUMN_BREAK_START && today <= AUTUMN_BREAK_END;
}

function challengeEnded() {
  return localToday() > CHALLENGE_LAST_DAY;
}

function exportUnlocked() {
  return allQuestions.every(q => status(q) !== 'open');
}

function initializeRecovery() {
  if (profile.recovery || localToday() < RECOVERY_START) return;
  const result = profile.results[RECOVERY_QUESTION];
  const eligible = !!result && !result.correct && Number(result.attempts) >= 3
    && (!result.lastAttemptDate || result.lastAttemptDate === '2026-12-06');
  profile.recovery = { eligible, used: false };
  saveProfile();
}

function hasRecovery(id) {
  return id === RECOVERY_QUESTION && !!profile.recovery?.eligible && !profile.recovery.used;
}

function attemptLimit(id) {
  return id === RECOVERY_QUESTION && profile.recovery?.eligible ? 4 : 3;
}

function currentWeek() {
  const today = localToday();
  const opened = WEEKS.filter(w => w.date <= today);
  return opened.length ? opened[opened.length - 1].week : START_WEEK - 1;
}

function getResult(id) {
  return profile.results[id] || null;
}

function attempts(id) {
  const result = getResult(id);
  if (!result) return 0;
  return Math.max(0, Math.min(attemptLimit(id), Number(result.attempts) || 0));
}

function status(question) {
  const result = getResult(question.id);
  if (result?.correct) return 'solved';
  if (attempts(question.id) >= attemptLimit(question.id)) return 'failed';
  return 'open';
}

function reward(question) {
  return POINTS_BY_QUESTION[question.number] || 0;
}

function solvedQuestions() {
  return allQuestions.filter(q => getResult(q.id)?.correct);
}

function totalPoints() {
  return solvedQuestions().reduce((sum, q) => sum + reward(q), 0);
}

function percentage() {
  return (totalPoints() / TOTAL_POSSIBLE_POINTS) * 100;
}

function rank() {
  const pct = percentage();
  if (pct >= 80) return 'شايب الكلية';
  if (pct >= 60) return 'نقال علوم';
  if (pct >= 40) return 'مغبر';
  if (pct >= 20) return 'فرشمان';
  return 'تحضيري';
}

function rankDescription() {
  const current = rank();
  const descriptions = {
    'تحضيري': '😴 يا انك صدق تحضيري او انك راقد ومضيع ههه',
    'فرشمان': '💀 اذا انت خريج ف وضعك كارثي',
    'مغبر': '🫠 غالباً انت شخص خلص كل مواده بالونقات',
    'نقال علوم': '🫣 الله يستر منك لو انك تحضيري',
    'شايب الكلية': '🧓 بشر تخرجت ولا باقي تحفّر؟'
  };
  return descriptions[current] || '';
}

function formatPercent(value) {
  const rounded = Number(value.toFixed(1));
  return `${String(rounded).replace(/\.0$/, '')}٪`;
}

function availableQuestionsCount() {
  const today = localToday();
  return allQuestions.filter(q => weekDate(q.week) <= today).length;
}

function questionOpenByDate(question) {
  return hasStarted() && localToday() >= weekDate(question.week) && !challengeEnded();
}

function updateExportButton() {
  const button = $('mgExportCard');
  const note = $('mgExportNote');
  if (!button || !note) return;
  const open = exportUnlocked();
  button.disabled = !open;
  button.setAttribute('aria-disabled', String(!open));
  button.textContent = open ? 'حفظ صورة التهنئة' : '🔒 متاح بعد إنهاء جميع الأسئلة';
  note.textContent = open
    ? 'جاهزة للحفظ على جهازك ومشاركتها.'
    : `أكملت ${allQuestions.filter(q => status(q) !== 'open').length} من ${allQuestions.length} سؤالاً. يتفعّل الحفظ بعد إنهائها جميعاً.`;
}

function screen(name) {
  shell.querySelectorAll('.mg-view').forEach(view => {
    view.hidden = view.dataset.view !== name;
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startGame() {
  const field = $('mgPlayerName');
  const name = field.value.trim().replace(/\s+/g, ' ');
  if (name.length < 2) {
    $('mgNameError').textContent = 'اكتب اسمًا من حرفين على الأقل.';
    return;
  }
  $('mgNameError').textContent = '';
  profile.name = name.slice(0, 24);
  saveProfile();
  renderHub();
}

function renderHub() {
  $('mgDisplayName').textContent = profile.name;
  $('mgTotalScore').textContent = totalPoints().toLocaleString('en-US');
  $('mgSolved').textContent = solvedQuestions().length;
  $('mgAvailableCount').textContent = `من ${availableQuestionsCount()}`;
  $('mgRank').textContent = rank();
  $('mgPercentage').textContent = `${formatPercent(percentage())} من ${TOTAL_POSSIBLE_POINTS} نقطة`;

  const currentWeekBadge = $('mgWeekNow');
  if (!hasStarted()) currentWeekBadge.textContent = 'لم يبدأ التحدي';
  else if (challengeEnded()) currentWeekBadge.textContent = 'انتهى التحدي';
  else if (isAutumnBreak()) currentWeekBadge.textContent = '🍂 بريك الخريف';
  else currentWeekBadge.textContent = `الأسبوع ${currentWeek()}`;

  updateExportButton();

  const container = $('mgWeeks');
  container.replaceChildren();

  QUESTION_BANK.forEach(weekObj => {
    if (weekObj.week === 14) {
      container.append(createBreakCard());
    }
    container.append(createWeekCard(weekObj));
  });

  const nextText = $('mgNextUnlock');
  if (!hasStarted()) {
    nextText.textContent = `بداية التحدي يوم ${START_DATE}، وتُفتح 3 ألغاز جديدة كل أسبوع.`;
  } else if (challengeEnded()) {
    nextText.textContent = 'انتهى وقت الإجابات. تقدر تستعرض نتائجك وتحفظ بطاقة التهنئة إذا أنهيت جميع الأسئلة.';
  } else if (isAutumnBreak()) {
    nextText.textContent = 'نحن في اجازة الخريف. لا توجد ألغاز جديدة خلال الإجازة، لكن تقدر ترجع للأسابيع السابقة.';
  } else {
    const nextWeek = WEEKS.find(w => w.date > localToday());
    nextText.textContent = nextWeek
      ? `الأسبوع القادم يفتح يوم ${nextWeek.date} بتوقيت السعودية.`
      : `آخر أسبوع نشط الآن هو الأسبوع 15، وآخر يوم للإجابات هو ${CHALLENGE_LAST_DAY}.`;
  }

  screen('hub');
}

function createBreakCard() {
  const article = document.createElement('article');
  article.className = 'mg-week-card mg-break-card';

  const icon = document.createElement('span');
  icon.className = 'mg-break-icon';
  icon.textContent = '🍂';

  const textWrap = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = 'اجازة الخريف';
  const note = document.createElement('small');
  note.textContent = 'من 20 إلى 28 نوفمبر — بدون ألغاز جديدة';

  textWrap.append(title, note);
  article.append(icon, textWrap);
  return article;
}

function createWeekCard(weekObj) {
  const weekOpened = hasStarted() && localToday() >= weekDate(weekObj.week);
  const completed = weekObj.questions.filter(q => status(q) === 'solved').length;

  const article = document.createElement('article');
  article.className = `mg-week-card${weekOpened ? '' : ' mg-locked-week'}`;

  const head = document.createElement('div');
  head.className = 'mg-week-card-head';

  const info = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = `الأسبوع ${weekObj.week}`;
  const sub = document.createElement('small');
  sub.textContent = weekOpened
    ? `فتح ${weekDate(weekObj.week)} • ${completed}/3 صحيحة`
    : `يفتح ${weekDate(weekObj.week)}`;
  info.append(title, sub);

  const count = document.createElement('span');
  count.className = 'mg-week-count';
  count.textContent = weekOpened ? `${completed}/3` : '🔒 مغلق';

  head.append(info, count);

  const list = document.createElement('div');
  list.className = 'mg-question-list';

  weekObj.questions.forEach((question, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mg-question-link';

    const questionStatus = status(question);
    const usableNow = questionOpenByDate(question) || questionStatus === 'solved' || questionStatus === 'failed';
    button.disabled = !usableNow;

    if (questionStatus === 'solved') button.classList.add('mg-done');
    if (questionStatus === 'failed') button.classList.add('mg-failed');

    const main = document.createElement('span');
    main.textContent = `لغز ${index + 1}`;

    const small = document.createElement('small');
    if (!weekOpened) small.textContent = 'مغلق';
    else if (questionStatus === 'solved') small.textContent = `✓ ${reward(question)} نقطة`;
    else if (questionStatus === 'failed') small.textContent = '✕ انتهت المحاولات';
    else if (challengeEnded()) small.textContent = 'انتهى الوقت';
    else if (hasRecovery(question.id)) small.textContent = '🎁 محاولة تعويضية';
    else small.textContent = `${attemptLimit(question.id) - attempts(question.id)} محاولات`;

    button.append(main, small);
    button.addEventListener('click', () => openQuestion(question.id));
    list.append(button);
  });

  article.append(head, list);
  return article;
}

function openQuestion(questionId) {
  const question = questionById.get(questionId);
  if (!question) return;

  const state = status(question);
  if (!questionOpenByDate(question) && state === 'open') return;

  selectedQuestion = question;
  answerLocked = false;

  if (state === 'solved') {
    renderReveal(true, reward(question), true);
    return;
  }

  if (state === 'failed') {
    renderReveal(false, 0, true);
    return;
  }

  showQuestion();
}

function showQuestion() {
  $('mgQuestionWeek').textContent = `الأسبوع ${selectedQuestion.week} / اللغز ${selectedQuestion.number}`;
  $('mgQuestionTag').textContent = selectedQuestion.tag;
  $('mgQuestionText').textContent = selectedQuestion.question;
  $('mgQuestionHint').textContent = selectedQuestion.hint ? `تلميح: ${selectedQuestion.hint}` : '';
  $('mgQuestionPoints').textContent = `${reward(selectedQuestion)} نقطة`;
  $('mgFeedback').textContent = '';
  $('mgAttempts').textContent = hasRecovery(selectedQuestion.id) ? '🎁 محاولة تعويضية واحدة' : `المحاولات المتبقية: ${attemptLimit(selectedQuestion.id) - attempts(selectedQuestion.id)} من ${attemptLimit(selectedQuestion.id)}`;
  const input = $('mgAnswerInput');
  input.value = '';
  input.disabled = challengeEnded();
  input.focus();
  screen('play');
}

function shakeInput() {
  const input = $('mgAnswerInput');
  input.classList.remove('mg-shake');
  void input.offsetWidth;
  input.classList.add('mg-shake');
  window.setTimeout(() => input.classList.remove('mg-shake'), 450);
}

function submitAnswer() {
  if (!selectedQuestion || answerLocked) return;
  if (challengeEnded()) {
    $('mgFeedback').textContent = 'انتهى وقت التحدي.';
    return;
  }

  const input = $('mgAnswerInput');
  const typed = input.value;
  if (!typed.trim()) {
    $('mgFeedback').textContent = 'اكتب إجابتك أول.';
    input.focus();
    return;
  }

  const limit = attemptLimit(selectedQuestion.id);
  const previous = attempts(selectedQuestion.id);
  if (previous >= limit || getResult(selectedQuestion.id)?.correct) return;
  if (hasRecovery(selectedQuestion.id)) profile.recovery.used = true;
  if (normalize(typed) === normalize(selectedQuestion.answer)) {
    answerLocked = true;
    profile.results[selectedQuestion.id] = {
      attempts: previous + 1,
      lastAttemptDate: localToday(),
      correct: true,
      points: reward(selectedQuestion)
    };
    saveProfile();
    input.blur();
    renderReveal(true, reward(selectedQuestion), false);
    return;
  }

  const used = previous + 1;
  profile.results[selectedQuestion.id] = { attempts: used, correct: false, points: 0, lastAttemptDate: localToday() };
  saveProfile();
  shakeInput();
  input.value = '';
  $('mgAttempts').textContent = `المحاولات المتبقية: ${limit - used} من ${limit}`;

  if (used >= limit) {
    answerLocked = true;
    input.disabled = true;
    $('mgFeedback').textContent = 'خلصت المحاولات.';
    window.setTimeout(() => {
      if (selectedQuestion) renderReveal(false, 0, false);
    }, 500);
  } else {
    $('mgFeedback').textContent = `مو صحيحة! باقي لك ${limit - used} ${limit - used === 1 ? 'محاولة' : 'محاولات'}.`;
    input.focus();
  }
}

function renderReveal(correct, points, revisit) {
  const seed = selectedQuestion?.id || 'x';
  const remark = REMARKS[Math.abs(Array.from(seed).reduce((sum, ch) => sum + ch.charCodeAt(0), 0)) % REMARKS.length];

  $('mgRevealKicker').textContent = correct ? 'إجابة صحيحة' : 'انتهت المحاولات';
  $('mgRevealSymbol').textContent = correct ? '✳' : '✕';
  $('mgRevealTitle').textContent = correct ? (revisit ? 'جاوبتها من قبل' : remark) : (revisit ? 'محسوبة من قبل' : 'خلصت محاولاتك');
  $('mgRevealDetail').textContent = correct
    ? `أحسنت! الجواب صحيح، ورصيدك الحالي ${totalPoints()} نقطة.`
    : `الجواب الصحيح: ${selectedQuestion.answer}. خذها معلومة للجولة الجاية.`;
  $('mgRevealPoints').textContent = correct ? `+${points} نقطة` : '0 نقطة';
  screen('reveal');
}

async function loadImage(src) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawSoftShape(ctx, x, y, radius, color) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEmoji(ctx, emoji, x, y, size, alpha, rotate) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotate);
  ctx.globalAlpha = alpha;
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 0, 0);
  ctx.restore();
}

async function exportCard() {
  if (!exportUnlocked()) return;

  const button = $('mgExportCard');
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = 'جاري تجهيز الصورة...';

  try {
    await document.fonts.ready;

    const template = await loadImage(EXPORT_TEMPLATE_PATH);
    if (!template) throw new Error('template_missing');

    const canvas = document.createElement('canvas');
    canvas.width = template.width || 1080;
    canvas.height = template.height || 1378;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(template, 0, 0, canvas.width, canvas.height);

    const playerName = (profile.name || 'لاعب مدخل').trim();
    const currentRank = rank();
    const currentDescription = rankDescription();
    const pointsText = `${totalPoints().toLocaleString('en-US')} نقطة`;

    ctx.direction = 'rtl';
    ctx.textBaseline = 'alphabetic';

    function fitFont(textValue, maxWidth, initial, weight = '700') {
      let size = initial;
      while (size > 26) {
        ctx.font = `${weight} ${size}px Tajawal, sans-serif`;
        if (ctx.measureText(textValue).width <= maxWidth) return size;
        size -= 2;
      }
      return size;
    }

    // player name
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${fitFont(playerName, 240, 34)}px Tajawal, sans-serif`;
    ctx.fillText(playerName, 190, 506);

    // rank title inside white card
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(32, 25, 120, 0.18)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#2e3192';
    ctx.font = `900 ${fitFont(currentRank, 620, 90)}px Tajawal, sans-serif`;
    ctx.fillText(currentRank, 540, 712);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // description under rank
    ctx.fillStyle = '#35359d';
    ctx.font = `600 ${fitFont(currentDescription, 620, 22)}px Tajawal, sans-serif`;
    ctx.fillText(currentDescription, 540, 782);

    // points bottom-left inside the white card
    ctx.textAlign = 'left';
    ctx.fillStyle = '#35359d';
    ctx.font = `700 ${fitFont(pointsText, 180, 23)}px Tajawal, sans-serif`;
    ctx.fillText(pointsText, 162, 855);

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('no_blob');

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `تهنئة-مدخل-${playerName.replace(/[\/:*?"<>|]/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch (error) {
    alert('صار خطأ أثناء تجهيز صورة التهنئة.');
  } finally {
    button.disabled = !exportUnlocked();
    button.textContent = exportUnlocked() ? originalText : '🔒 متاح بعد إنهاء جميع الأسئلة';
  }
}

function bindEvents() {
  $('mgBegin')?.addEventListener('click', startGame);
  $('mgPlayerName')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') startGame();
  });
  $('mgChangeName')?.addEventListener('click', () => {
    $('mgPlayerName').value = profile.name;
    screen('welcome');
  });
  $('mgBack')?.addEventListener('click', renderHub);
  $('mgSkip')?.addEventListener('click', renderHub);
  $('mgSubmit')?.addEventListener('click', submitAnswer);
  $('mgNext')?.addEventListener('click', renderHub);
  $('mgExportCard')?.addEventListener('click', exportCard);
  $('mgAnswerInput')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      submitAnswer();
    }
  });
}

function init() {
  bindEvents();
  if ($('mgPlayerName')) $('mgPlayerName').value = profile.name;
  if (profile.name) renderHub();
  else screen('welcome');
}

init();
})();
