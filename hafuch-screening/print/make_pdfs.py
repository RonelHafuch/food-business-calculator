import os
S=os.path.dirname(os.path.abspath(__file__))
OUT='/home/user/food-business-calculator/hafuch-screening/print/'
LOGO=open(S+'/logo.b64').read()
ERECH=open(S+'/erech.b64').read()
CSS='''<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@500;700;800&family=Assistant:wght@400;600;700&display=swap">
<style>
@page{size:A4;margin:13mm 14mm 24mm}
.foot{position:fixed;left:0;right:0;bottom:-18mm;height:14mm;display:flex;align-items:center;justify-content:center;gap:10px}
.foot:before,.foot:after{content:'';flex:1;height:1.5px;background:linear-gradient(to left,transparent,#17B0A7)}
.foot:after{background:linear-gradient(to right,transparent,#17B0A7)}
.foot img{height:12mm}
*{box-sizing:border-box}
body{margin:0;font-family:Assistant,Arial,sans-serif;font-size:11.5pt;color:#1B2547;direction:rtl;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.head{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #26398C;padding-bottom:6px;margin-bottom:10px}
.head img{height:40px}
.head .t{font-family:Rubik,Arial;font-weight:800;font-size:18pt;color:#1B2A6B}
.head .s{font-size:10pt;color:#5E6788;text-align:left}
h2{font-family:Rubik,Arial;font-size:13pt;color:#26398C;margin:12px 0 6px}
.fields{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 14px;margin-bottom:6px}
.f{border-bottom:1.5px solid #8A93B5;padding:14px 0 2px;font-weight:700;font-size:10.5pt}
.scenario{background:#FFF7E0;border:2px dashed #F8C12C;border-radius:10px;padding:9px 12px;font-weight:600;color:#5A4300;margin:6px 0 4px}
.q{font-weight:700;margin:12px 0 4px}
.lines{display:block}.lines i{display:block;height:8.5mm;border-bottom:1px solid #B9BFD8}
table{width:100%;border-collapse:collapse;font-size:10.5pt}
th,td{border:1px solid #C9CEE2;padding:5px 7px;vertical-align:middle}
th{background:#26398C;color:#fff;font-weight:700;font-size:10pt}
td.c{text-align:center;width:9%}
.box{display:inline-block;width:13px;height:13px;border:1.5px solid #26398C;border-radius:3px;vertical-align:-2px;margin-left:5px}
.num{display:inline-block;width:22px;height:22px;border:1.5px solid #26398C;border-radius:50%;text-align:center;line-height:20px;font-family:Rubik,Arial;font-weight:700;font-size:10pt}
.anch{font-size:9pt;color:#5E6788}
.crit b{display:block}
ol{margin:4px 0;padding-right:18px}ol li{margin-bottom:3px}
.small{font-size:9.5pt;color:#5E6788}
.pb{break-before:page}
.recs span{margin-left:22px;font-weight:700}
</style>'''
FOOT=f'<div class="foot"><img src="data:image/png;base64,{ERECH}" alt="ערך הדרך"></div>'
def head(t,s): return f'<div class="head"><div class="t">{t}</div><div class="s">{s}<br><img src="data:image/png;base64,{LOGO}"></div></div>'
CRIT=[('שירותיות וסבר פנים','נעים, מסביר פנים, כיף לעבוד איתו','קר, לא נעים או לא קשוב','חם, שירותי, נעים לעבוד איתו'),
('ניסיון וידע בהדרכה וב־ODT','אם אין ניסיון ב־ODT: נטייה ופוטנציאל','בלי ניסיון ובלי משיכה לתחום','ניסיון ODT משמעותי וידע אמיתי'),
('הובלה ונוכחות','מול קבוצה ומול צוות מדריכים','מהסס, בלי נוכחות','סוחף, בטוח, יודע להוביל אנשים'),
('ארגון ולוגיסטיקה','כולל משימת ההגעה','כללי, "יהיה בסדר"','חושב קדימה: רשימות, לו"ז, גיבוי'),
('אחריות ושמירה על ציוד','לוקח בעלות, מחזיר הכול שלם ומסודר','הציוד זה לא עניין שלו','בודק, סופר, מסדר ומדווח'),
('לויאליות ויציבות','נאמנות למקומות שעבד בהם','מקפץ בין מקומות, מדבר עליהם רע','יציב, נאמן, מדבר בכבוד')]
THR=['פרילנס מול חשבונית','ממוצע ימי שטח בחודש + יום משרד בכפר עציון','נסיעות והתחלות מוקדמות','תחילת עבודה מיידית']
INT=['רונאל','נפתלי','אברהם','אסף']

import re as _re
def L(html):
    return _re.sub(r'<div class="lines" style="height:(\d+)mm"></div>',lambda m:'<div class="lines">'+'<i></i>'*int(int(m.group(1))/8.5)+'</div>',html)
# 1. task
task=CSS+head('משימה קצרה לפני הראיון','רכז/ת שטח והדרכה')+'''
<p>עד שנתחיל, משימה קצרה של כ־10 דקות. אין תשובות נכונות. אנחנו רוצים לראות איך אתם חושבים ומתארגנים, ועל מה שתכתבו נדבר בראיון.</p>
<div class="fields" style="grid-template-columns:2fr 1fr"><div class="f">שם מלא:</div><div class="f">טלפון:</div></div>
<div class="scenario">האירוע נסגר! יום כיף ל־120 עובדים של חברה, ביום חמישי הבא, ביער ליד בית שמש. יש לכם 4 מדריכים. מעכשיו האירוע באחריותכם.</div>
<div class="q">1. מה אתם עושים מרגע שהאירוע נסגר ועד שהלקוח מרוצה? <span class="small">רשימה בנקודות זה מצוין</span></div>
<div class="lines" style="height:150mm"></div>
<div class="pb"></div>'''+head('משימה קצרה לפני הראיון','המשך')+'''
<div class="q">2. כתבו ללקוח הודעת וואטסאפ: תזכורת שהפעילות מתחילה ב־9:00, ובקשה למספר משתתפים סופי.</div>
<div class="lines" style="height:80mm"></div>
<div class="q">3. היום נגמר והמשתתפים עלו לאוטובוס. מה קורה עכשיו עם הציוד?</div>
<div class="lines" style="height:80mm"></div>
<p style="text-align:center;font-family:Rubik;font-weight:700;color:#26398C;margin-top:14px">תודה! עוד כמה דקות נקרא לכם לראיון.</p>'''
open(S+'/p_task.html','w').write(L(task))

# 2. scorecard
rows=''.join(f'<tr><td class="crit"><b>{n}</b><span class="anch">{d}<br>1: {lo} · 5: {hi}</span></td>'+''.join(f'<td class="c"><span class="num">{i}</span></td>' for i in range(1,6))+'</tr>' for n,d,lo,hi in CRIT)
thr=''.join(f'<tr><td>{t}</td><td class="c" style="width:14%"><span class="box"></span>מתאים</td><td class="c" style="width:16%"><span class="box"></span>לא מתאים</td><td class="c" style="width:14%"><span class="box"></span>לא נבדק</td></tr>' for t in THR)
score=CSS+head('טופס מראיין','רכז/ת שטח והדרכה · ראיון 20 דקות')+'''
<div class="fields"><div class="f">מראיין:</div><div class="f">מועמד/ת:</div><div class="f">תאריך ושעה:</div></div>
<h2>מהלך הראיון</h2>
<ol>
<li><b>פתיחה (2 דק'):</b> מי אנחנו ומה מבנה הראיון.</li>
<li><b>תנאי סף (4 דק'):</b> מציגים את מבנה התפקיד ובודקים את הטבלה למטה.</li>
<li><b>שאלות ליבה (11 דק'), לשאול את כולן:</b><br>
א. ספר/י על הדרכה או פעילות שהובלת ושאת/ה גאה בה. מה עשית שם בפועל? (אם אין ניסיון ב־ODT: מה מושך אותך לתחום?)<br>
ב. ספר/י על פעם שלקוח, משתתף או מנהל לא היה מרוצה. מה עשית?<br>
ג. ספר/י על מקום העבודה שהיית בו הכי הרבה זמן. מה החזיק אותך שם, ולמה עזבת?<br>
ד. על משימת ההגעה: מה הדבר הראשון שעשית ברשימה, ולמה? ומה עם הציוד?</li>
<li><b>השאלות שלהם וסגירה (3 דק'):</b> מה השלב הבא ומתי נחזור.</li>
</ol>
<h2>תנאי סף</h2>
<table>'''+thr+'''</table>
<h2>ציונים <span class="small" style="font-family:Assistant;font-weight:400">· מקיפים מספר. 1 = חלש, 3 = סביר, 5 = מצוין</span></h2>
<table><tr><th>מרכיב</th>'''+''.join(f'<th class="c">{i}</th>' for i in range(1,6))+'</tr>'+rows+'''</table>
<div class="pb"></div>'''+head('טופס מראיין','המשך')+'''
<div class="fields"><div class="f">מראיין:</div><div class="f">מועמד/ת:</div><div class="f">ממוצע הציונים:</div></div>
<h2>דגלים אדומים</h2>
<p><span class="box"></span>איחר בלי להודיע &nbsp;&nbsp; <span class="box"></span>דיבר רע על מקומות עבודה קודמים &nbsp;&nbsp; <span class="box"></span>לא שאל אף שאלה &nbsp;&nbsp; <span class="box"></span>לא הביא אף דוגמה אמיתית</p>
<h2>דוגמאות והערות <span class="small" style="font-family:Assistant;font-weight:400">· מה אמר או עשה שתומך בציונים</span></h2>
<div class="lines" style="height:120mm"></div>
<h2>ההמלצה שלך</h2>
<p class="recs"><span><span class="box"></span>ממשיכים</span><span><span class="box"></span>אולי</span><span><span class="box"></span>לא מתאים</span></p>
<p class="small" style="margin-top:14px">ממלאים מיד בסוף הראיון ולפני שמדברים עם השאר.</p>'''
open(S+'/p_score.html','w').write(L(score))

# 3. summary per candidate
srows=''.join(f'<tr><td><b>{n}</b></td>'+'<td></td>'*5+'</tr>' for n,_,_,_ in CRIT)
summ=CSS+head('סיכום מועמד/ת','מרכזים את הציונים של כל המראיינים')+'''
<div class="fields"><div class="f">מועמד/ת:</div><div class="f">טלפון:</div><div class="f">תאריך הראיון:</div></div>
<div class="fields"><div class="f">אזור:</div><div class="f">רישיון: כן / לא</div><div class="f">ניסיון ODT: כן / לא</div></div>
<h2>ציונים</h2>
<table style="height:auto"><tr><th style="width:34%">מרכיב</th>'''+''.join(f'<th class="c" style="width:13%">{i}</th>' for i in INT)+'<th class="c" style="width:14%">ממוצע</th></tr>'+srows.replace('<td></td>','<td style="height:9.5mm"></td>')+'''
<tr><td><b>ממוצע המראיין</b></td>'''+'<td style="height:9.5mm"></td>'*5+'''</tr>
<tr><td><b>המלצה</b> <span class="anch">ממשיכים / אולי / לא</span></td>'''+'<td style="height:9.5mm"></td>'*4+'''<td style="background:#EEF1FB"></td></tr>
</table>
<h2>תנאי סף שלא התאימו ודגלים אדומים</h2>
<div class="lines" style="height:20mm"></div>
<h2>נקודות חוזקה</h2>
<div class="lines" style="height:20mm"></div>
<h2>נקודות לבדיקה</h2>
<div class="lines" style="height:20mm"></div>
<h2>החלטה</h2>
<p class="recs"><span><span class="box"></span>לשלב הבא</span><span><span class="box"></span>רשימת המתנה</span><span><span class="box"></span>לא מתאים</span> &nbsp; <span class="small">מי מעדכן את המועמד/ת: ____________</span></p>'''
open(S+'/p_summary.html','w').write(L(summ))

open(S+'/footer.html','w').write('<div style="width:100%;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 14mm;-webkit-print-color-adjust:exact"><span style="flex:1;height:1.5px;background:linear-gradient(to left,#17B0A7,transparent)"></span><img style="height:11mm" src="data:image/png;base64,'+ERECH+'"><span style="flex:1;height:1.5px;background:linear-gradient(to right,#17B0A7,transparent)"></span></div>')
