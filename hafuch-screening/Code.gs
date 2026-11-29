/**
 * הפוך! שאלון סינון לרכז/ת שטח והדרכה
 * כל תשובה נכנסת לגיליון "מועמדים", עם ציון התאמה אוטומטי, ונשלח עליה מייל.
 */

var SHEET_NAME = 'מועמדים';
var SEND_EMAIL = true; // אם לא רוצים מייל על כל פנייה, משנים ל-false
var SPREADSHEET_ID = '1-1oc1cORSjE5wSMAsEM2NpkxcmOBzEcgFQxuyGxrg8I'; // הגיליון שאליו נכנסות התשובות
function ss_() { return SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet(); }

var COLUMNS = [
  ['ts', 'תאריך'],
  ['score', 'ציון התאמה (מתוך 8)'],
  ['flags', 'שימו לב'],
  ['name', 'שם'],
  ['phone', 'טלפון'],
  ['town', 'יישוב'],
  ['area', 'אזור'],
  ['license', 'רישיון'],
  ['expYears', 'ניסיון בהדרכה'],
  ['odt', 'ניסיון ODT'],
  ['odtText', 'ODT: איפה ועם מי'],
  ['status', 'סטטוס'],
  ['notes', 'הערות שלי']
];

// ---- יום הראיונות ----
var BOARD_KEY = 'ca34a2e4f689'; // מפתח ללוח ולטופס המראיינים. מי שיש לו את הקישור עם המפתח רואה הכול.
var TASK_SHEET = 'משימת הגעה';
var SCORE_SHEET = 'ציוני מראיינים';
var CRITERIA = [
  { key: 'service', short: 'שירותיות', label: 'שירותיות וסבר פנים', desc: 'נעים, מסביר פנים, כיף לעבוד איתו', low: 'קר, לא נעים או לא קשוב', high: 'חם, שירותי, נעים לעבוד איתו' },
  { key: 'odt', short: 'הדרכה ו־ODT', label: 'ניסיון וידע בהדרכה וב־ODT', desc: 'אם אין ניסיון ב־ODT: כמה נטייה ופוטנציאל יש', low: 'בלי ניסיון ובלי משיכה לתחום', high: 'ניסיון ODT משמעותי וידע אמיתי' },
  { key: 'lead', short: 'הובלה', label: 'הובלה ונוכחות', desc: 'איך יעמוד מול קבוצה ומול צוות מדריכים', low: 'מהסס, בלי נוכחות', high: 'סוחף, בטוח, יודע להוביל אנשים' },
  { key: 'org', short: 'ארגון', label: 'ארגון ולוגיסטיקה', desc: 'כולל משימת ההגעה', low: 'כללי, "יהיה בסדר"', high: 'חושב קדימה: רשימות, לו"ז, תוכנית גיבוי' },
  { key: 'gear', short: 'אחריות וציוד', label: 'אחריות ושמירה על ציוד', desc: 'לוקח בעלות, מחזיר הכול שלם ומסודר', low: 'הציוד זה לא עניין שלו', high: 'בודק, סופר, מסדר ומדווח' },
  { key: 'loyal', short: 'לויאליות', label: 'לויאליות ויציבות', desc: 'כמה נשאר ונאמן למקומות שעבד בהם', low: 'מקפץ בין מקומות, מדבר עליהם רע', high: 'יציב, נאמן, מדבר בכבוד על מקומות קודמים' }
];

function doGet(e) {
  var p = (e && e.parameter && e.parameter.p) || '';
  var k = (e && e.parameter && e.parameter.k) || '';
  if (p === 'task') return page_('Task', 'הפוך! משימה קצרה לפני הראיון', {});
  if (p === 'score' || p === 'board') {
    if (k !== BOARD_KEY) return HtmlService.createHtmlOutput('<p dir="rtl" style="font-family:Arial;padding:24px">אין גישה לדף הזה.</p>');
    return page_(p === 'score' ? 'Score' : 'Board', p === 'score' ? 'הפוך! טופס מראיין' : 'הפוך! לוח מועמדים',
      { key: JSON.stringify(BOARD_KEY), criteriaJson: JSON.stringify(CRITERIA) });
  }
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('הפוך! | רכז/ת שטח והדרכה')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function page_(file, title, vars) {
  var t = HtmlService.createTemplateFromFile(file);
  for (var v in vars) t[v] = vars[v];
  return t.evaluate().setTitle(title)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(name) { return HtmlService.createHtmlOutputFromFile(name).getContent(); }

function sheetWith_(name, headers) {
  var ss = ss_(), sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.setRightToLeft(true);
    sh.getRange(1, 1, 1, headers.length).setValues([headers])
      .setFontWeight('bold').setBackground('#26398C').setFontColor('#FFFFFF').setWrap(true);
    sh.setFrozenRows(1);
    sh.setColumnWidths(1, headers.length, 140);
  }
  return sh;
}

function submitTask(d) {
  d = d || {};
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    sheetWith_(TASK_SHEET, ['תאריך', 'שם', 'טלפון', 'מרגע הסגירה ועד שהלקוח מרוצה', 'הודעת וואטסאפ ללקוח', 'מה קורה עם הציוד'])
      .appendRow([new Date(), clean_(d.name), clean_(d.phone), clean_(d.plan), clean_(d.wa), clean_(d.eq)]);
  } finally { lock.releaseLock(); }
  return { ok: true };
}

var SCORE_COLS = [['ts', 'תאריך'], ['candidate', 'מועמד/ת'], ['interviewer', 'מראיין'],
  ['thrFreelance', 'סף: פרילנס'], ['thrDays', 'סף: ימי שטח ומשרד'], ['thrEarly', 'סף: התחלות מוקדמות'], ['thrStart', 'סף: התחלה מיידית']]
  .concat(CRITERIA.map(function (c) { return [c.key, c.label]; }))
  .concat([['mean', 'ממוצע'], ['rec', 'המלצה'], ['flags', 'דגלים אדומים'], ['notes', 'דוגמאות והערות']]);

function submitScore(d) {
  d = d || {};
  if (d.key !== BOARD_KEY) throw new Error('אין גישה');
  var sum = 0; CRITERIA.forEach(function (c) { sum += Number(d[c.key]) || 0; });
  d.mean = Math.round(sum / CRITERIA.length * 10) / 10;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    sheetWith_(SCORE_SHEET, SCORE_COLS.map(function (c) { return c[1]; })).appendRow(SCORE_COLS.map(function (c) {
      if (c[0] === 'ts') return new Date();
      if (CRITERIA.some(function (x) { return x.key === c[0]; }) || c[0] === 'mean') return Number(d[c[0]]);
      return clean_(d[c[0]]);
    }));
  } finally { lock.releaseLock(); }
  return { ok: true };
}

function norm_(n) { return String(n || '').replace(/^'/, '').replace(/\s+/g, ' ').trim(); }

function rows_(name) {
  var sh = ss_().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues();
}

function getCandidates(k) {
  if (k !== BOARD_KEY) throw new Error('אין גישה');
  var seen = {}, out = [];
  rows_(TASK_SHEET).forEach(function (r) { var n = norm_(r[1]); if (n && !seen[n]) { seen[n] = 1; out.push(n); } });
  rows_(SHEET_NAME).forEach(function (r) { var n = norm_(r[3]); if (n && !seen[n]) { seen[n] = 1; out.push(n); } });
  return out;
}

function getBoard(k) {
  if (k !== BOARD_KEY) throw new Error('אין גישה');
  var map = {}, order = [];
  function get(n) { var key = n.toLowerCase(); if (!map[key]) { map[key] = { name: n, q: null, task: null, scores: [] }; order.push(key); } return map[key]; }
  rows_(SHEET_NAME).forEach(function (r) {
    var n = norm_(r[3]); if (!n) return;
    get(n).q = { town: norm_(r[5]), area: r[6], license: r[7], expYears: r[8], odt: r[9], odtText: r[10] };
  });
  rows_(TASK_SHEET).forEach(function (r) {
    var n = norm_(r[1]); if (!n) return;
    get(n).task = { plan: r[3], wa: r[4], eq: r[5] };
  });
  rows_(SCORE_SHEET).forEach(function (r) {
    var o = {}; SCORE_COLS.forEach(function (c, i) { o[c[0]] = r[i]; });
    var n = norm_(o.candidate); if (!n) return;
    o.mean = Number(o.mean);
    get(n).scores.push(o);
  });
  var list = order.map(function (key) {
    var c = map[key];
    c.avg = {}; c.recs = []; c.thrIssues = []; c.flags = [];
    CRITERIA.forEach(function (x) {
      var v = c.scores.map(function (s) { return Number(s[x.key]); }).filter(function (v) { return v > 0; });
      c.avg[x.key] = v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null;
    });
    var means = c.scores.map(function (s) { return s.mean; }).filter(function (v) { return v > 0; });
    c.overall = means.length ? means.reduce(function (a, b) { return a + b; }, 0) / means.length : null;
    c.scores.forEach(function (s) {
      c.recs.push({ who: s.interviewer, rec: s.rec });
      [['thrFreelance', 'פרילנס'], ['thrDays', 'ימי שטח/משרד'], ['thrEarly', 'התחלות מוקדמות'], ['thrStart', 'התחלה מיידית']].forEach(function (t) {
        if (s[t[0]] === 'לא מתאים' && c.thrIssues.indexOf('לא מתאים: ' + t[1]) < 0) c.thrIssues.push('לא מתאים: ' + t[1]);
      });
      String(s.flags || '').split(' · ').forEach(function (f) { if (f && c.flags.indexOf(f) < 0) c.flags.push(f); });
    });
    return c;
  });
  // מי שעוד לא קיבל ציון אבל הגיע (מילא משימה) קודם, אחר כך לפי ציון
  list.sort(function (a, b) {
    var sa = a.overall == null ? -1 : a.overall, sb = b.overall == null ? -1 : b.overall;
    if (sa !== sb) return sb - sa;
    return (b.task ? 1 : 0) - (a.task ? 1 : 0);
  });
  return { criteria: CRITERIA, candidates: list };
}

function submitApplication(d) {
  d = d || {};
  if (d._hp) return { ok: true }; // בוט

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet_();
    var scored = score_(d);
    var row = COLUMNS.map(function (c) {
      var key = c[0];
      if (key === 'ts') return new Date();
      if (key === 'score') return scored.score;
      if (key === 'flags') return scored.flags.join(' · ');
      if (key === 'status') return 'חדש';
      if (key === 'notes') return '';
      return clean_(d[key]);
    });
    sheet.appendRow(row);
    var r = sheet.getLastRow();
    colorScore_(sheet.getRange(r, 2), scored.score);
  } finally {
    lock.releaseLock();
  }

  if (SEND_EMAIL) {
    try { notify_(d, scored); } catch (e) { console.error(e); }
  }
  return { ok: true };
}

/* ציון התאמה גס, רק כדי למיין. ההחלטה שלך. */
function score_(d) {
  var s = 0, flags = [];
  if (d.license === 'כן') s += 2; else flags.push('אין רישיון');
  s += ({ 'יותר משלוש שנים': 3, 'שנה עד שלוש': 2, 'עד שנה': 1 })[d.expYears] || 0;
  if (d.expYears === 'עוד לא הדרכתי') flags.push('בלי ניסיון הדרכה');
  if (d.odt === 'כן') s += 2;
  if (d.area === 'הר חברון' || d.area === 'גוש עציון') s += 1;
  return { score: s, flags: flags };
}

function getSheet_() {
  var ss = ss_();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME, 0);
    sh.setRightToLeft(true);
    sh.getRange(1, 1, 1, COLUMNS.length)
      .setValues([COLUMNS.map(function (c) { return c[1]; })])
      .setFontWeight('bold').setBackground('#26398C').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
    sh.setColumnWidths(1, COLUMNS.length, 150);
    var col = function (k) { return COLUMNS.map(function (c) { return c[0]; }).indexOf(k) + 1; };
    ['odtText'].forEach(function (k) { sh.setColumnWidth(col(k), 300); });
    var statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['חדש', 'לראיון', 'במעקב', 'לא מתאים', 'התקבל/ה'], true).build();
    sh.getRange(2, col('status'), 1000, 1).setDataValidation(statusRule);
    sh.getRange(2, 1, 1000, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  }
  return sh;
}

function colorScore_(range, s) {
  range.setFontWeight('bold').setHorizontalAlignment('center')
    .setBackground(s >= 6 ? '#D3F2EE' : s >= 3 ? '#FFF3C8' : '#FBDAD3');
}

function clean_(v) {
  if (v === undefined || v === null) return '';
  v = String(v).slice(0, 2000);
  if (/^[=+\-@0]/.test(v)) v = "'" + v; // שומר על 0 בטלפון ומונע נוסחאות
  return v;
}

function notify_(d, scored) {
  var to = Session.getEffectiveUser().getEmail();
  if (!to) return;
  var esc = function (t) { return String(t || '—').replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
  var rows = COLUMNS.filter(function (c) { return ['ts', 'score', 'flags', 'status', 'notes'].indexOf(c[0]) < 0; })
    .map(function (c) {
      return '<tr><td style="padding:6px 10px;color:#5E6788;white-space:nowrap;vertical-align:top">' + c[1] +
        '</td><td style="padding:6px 10px;color:#1B2547">' + esc(d[c[0]]) + '</td></tr>';
    }).join('');
  var html = '<div dir="rtl" style="font-family:Arial,sans-serif">' +
    '<h2 style="color:#26398C;margin:0 0 6px">מועמד/ת חדש/ה: ' + esc(d.name) + '</h2>' +
    '<p style="margin:0 0 12px;font-size:16px">ציון התאמה: <b>' + scored.score + '/8</b>' +
    (scored.flags.length ? ' · <span style="color:#C8372A">' + esc(scored.flags.join(' · ')) + '</span>' : '') + '</p>' +
    '<table style="border-collapse:collapse;font-size:14px">' + rows + '</table>' +
    '<p style="margin-top:14px"><a href="' + ss_().getUrl() + '">לגיליון המועמדים</a></p></div>';
  MailApp.sendEmail({
    to: to,
    subject: 'הפוך | פנייה לרכז/ת שטח: ' + (d.name || '') + ' (' + scored.score + '/8)',
    htmlBody: html,
    name: 'הפוך! שאלון מועמדים'
  });
}
