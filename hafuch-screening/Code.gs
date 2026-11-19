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
  ['score', 'ציון התאמה (מתוך 13)'],
  ['flags', 'שימו לב'],
  ['name', 'שם'],
  ['phone', 'טלפון'],
  ['town', 'יישוב'],
  ['area', 'אזור'],
  ['license', 'רישיון'],
  ['early', 'נסיעות והתחלות מוקדמות'],
  ['freelance', 'פרילנס'],
  ['expYears', 'ניסיון בהדרכה'],
  ['odt', 'ניסיון ODT'],
  ['odtText', 'ODT: איפה ועם מי'],
  ['hafuch', 'קשר להפוך'],
  ['bored', 'שטח: הקבוצה משועממת'],
  ['whatsapp', 'הודעת וואטסאפ ללקוח'],
  ['why', 'למה התפקיד'],
  ['start', 'מתי יכול/ה להתחיל'],
  ['status', 'סטטוס'],
  ['notes', 'הערות שלי']
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('הפוך! | רכז/ת שטח והדרכה')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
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
  if (d.early === 'אין בעיה, זה חלק מהכיף') s += 2;
  else if (d.early === 'מתאים לי ברוב הפעמים') s += 1;
  else flags.push('קשה עם נסיעות/בקרים');
  s += ({ 'יותר משלוש שנים': 3, 'שנה עד שלוש': 2, 'עד שנה': 1 })[d.expYears] || 0;
  if (d.expYears === 'עוד לא הדרכתי') flags.push('בלי ניסיון הדרכה');
  s += ({ 'הדרכתי בהפוך': 2, 'השתתפתי בפעילות של הפוך': 1 })[d.hafuch] || 0;
  if (d.odt === 'כן') s += 2;
  if (d.area === 'הר חברון' || d.area === 'גוש עציון') s += 1;
  if (d.start === 'מיד') s += 1;
  if (d.freelance === 'זה לא מתאים לי') flags.push('לא מתאים לו/ה פרילנס');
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
    ['odtText', 'bored', 'whatsapp', 'why'].forEach(function (k) { sh.setColumnWidth(col(k), 300); });
    var statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['חדש', 'לראיון', 'במעקב', 'לא מתאים', 'התקבל/ה'], true).build();
    sh.getRange(2, col('status'), 1000, 1).setDataValidation(statusRule);
    sh.getRange(2, 1, 1000, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  }
  return sh;
}

function colorScore_(range, s) {
  range.setFontWeight('bold').setHorizontalAlignment('center')
    .setBackground(s >= 9 ? '#D3F2EE' : s >= 5 ? '#FFF3C8' : '#FBDAD3');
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
    '<p style="margin:0 0 12px;font-size:16px">ציון התאמה: <b>' + scored.score + '/13</b>' +
    (scored.flags.length ? ' · <span style="color:#C8372A">' + esc(scored.flags.join(' · ')) + '</span>' : '') + '</p>' +
    '<table style="border-collapse:collapse;font-size:14px">' + rows + '</table>' +
    '<p style="margin-top:14px"><a href="' + ss_().getUrl() + '">לגיליון המועמדים</a></p></div>';
  MailApp.sendEmail({
    to: to,
    subject: 'הפוך | פנייה לרכז/ת שטח: ' + (d.name || '') + ' (' + scored.score + '/13)',
    htmlBody: html,
    name: 'הפוך! שאלון מועמדים'
  });
}
