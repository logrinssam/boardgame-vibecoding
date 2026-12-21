/* 하노이의 탑 랭킹 (Apps Script 판)
   구글 시트 → 확장 프로그램 → Apps Script에 이 Code.gs와 Index.html 두 파일을 넣고 웹 앱으로 배포하면 끝이다.
   웹 앱 주소(/exec)를 열면 게임이 나오고, 끝낸 기록은 이 시트의 '기록' 탭에 한 줄씩 쌓인다.
   게임이 보낸 옮긴 순서를 처음부터 다시 둬 보고, 맞을 때만 적는다. */
const SHEET = '기록', RINGS = 5, TOP = 100;

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('하노이의 탑 랭킹 도전')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(['완성 시각', '닉네임', '이름', '옮긴 횟수', '걸린 시간(초)', '도전자 번호']);
    sh.setFrozenRows(1);
  }
  return sh;
}

/* 한 사람마다 가장 좋은 기록 하나. 적은 횟수가 먼저, 같으면 더 빨리 끝낸 사람(같으면 먼저 올린 사람) */
function list_() {
  const range = sheet_().getDataRange(), rows = range.getValues().slice(1), shown = range.getDisplayValues().slice(1);
  const best = {};
  rows.forEach(([at, nick, name, m, t, id], i) => {
    nick = String(nick).trim(); id = String(id || nick); m = Number(m); t = Number(t);
    if (!nick || !(m > 0) || !(at instanceof Date)) return;
    /* 이름은 랭킹에 내보내지 않는다. 완성 시각은 시트 칸에 보이는 글자 그대로 보낸다(시간대가 달라도 시트와 같게) */
    const hms = (String(shown[i][0]).match(/\d{1,2}:\d{2}(:\d{2})?/) || [''])[0];
    const r = { id, nick, m, t, at: at.toISOString(), time: hms }, b = best[id];
    if (!b || m < b.m || (m === b.m && (t < b.t || (t === b.t && r.at < b.at)))) best[id] = r;
  });
  return Object.values(best)
    .sort((a, b) => a.m - b.m || a.t - b.t || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
    .slice(0, TOP);
}

/* 여러 명이 15~25초마다 읽어도 시트를 매번 열지 않게 목록을 30초 기억해 둔다 */
function cached_() {
  const c = CacheService.getScriptCache(), hit = c.get('list');
  if (hit) return JSON.parse(hit);
  const l = list_(); c.put('list', JSON.stringify(l), 30);
  return l;
}

/* 게임 화면이 랭킹을 읽을 때 부른다 */
function getRanking() {
  return { ok: true, list: cached_() };
}

/* 옮긴 순서가 규칙에 맞고 모두 오른쪽 기둥에 모였는지 확인한다 */
function solved_(log) {
  if (!Array.isArray(log) || log.length < 2 ** RINGS - 1 || log.length > 1000) return false;
  const at = Array(RINGS).fill(0), top = p => at.indexOf(p);
  for (const mv of log) {
    if (!Array.isArray(mv) || mv.length !== 2) return false;
    const [a, b] = mv.map(Number);
    if (![0, 1, 2].includes(a) || ![0, 1, 2].includes(b) || a === b) return false;
    const k = top(a), q = top(b);
    if (k < 0 || (q >= 0 && q < k)) return false;
    at[k] = b;
  }
  return at.every(p => p === 2);
}

/* 게임 화면이 다 옮긴 기록을 보낼 때 부른다 */
function submitRecord(d) {
  d = d || {};
  const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);
  const nick = clean(d.nick, 16), name = clean(d.name, 20), id = clean(d.id, 40) || nick, t = Number(d.t);
  if (!nick || !name) return { ok: false, error: '닉네임과 이름을 적어 주세요' };
  if (!solved_(d.log)) return { ok: false, error: '끝나지 않은 기록이에요' };
  /* 3초 안에 31번을 옮길 수는 없다 */
  if (!(t >= 3000 && t < 3600000)) return { ok: false, error: '시간이 맞지 않아요' };
  /* 여러 명이 한꺼번에 적으면 줄이 덮어써질 수 있어서, 한 줄 적는 동안만 잠근다. 너무 붐비면 게임이 잠시 뒤 다시 보낸다 */
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, retry: true, error: '사람이 많아요. 잠시 뒤 다시 보낼게요' };
  try {
    /* 바로 앞사람이 적은 줄이 몇 초 동안 안 보일 수 있어서, 1분 안에 적은 줄 번호를 따로 기억해 늘 새 줄에 적는다.
       1분이 지나면 시트의 마지막 줄을 따르니, 선생님이 줄을 지워도 빈 줄이 생기지 않는다 */
    const sh = sheet_(), p = PropertiesService.getScriptProperties();
    let r = sh.getLastRow() + 1;
    try { const n = JSON.parse(p.getProperty('next') || 'null'); if (n && Date.now() - n.at < 60000) r = Math.max(r, n.r); } catch (err) {}
    if (r > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
    /* 수식으로 읽히지 않게 글자 앞에 ' */
    sh.getRange(r, 1, 1, 6).setValues([[new Date(), "'" + nick, "'" + name, d.log.length, Math.round(t / 100) / 10, "'" + id]]);
    /* 시트에서도 날짜와 시각이 함께 보이게 */
    sh.getRange(r, 1).setNumberFormat('yyyy. mm. dd hh:mm:ss');
    SpreadsheetApp.flush();
    p.setProperty('next', JSON.stringify({ r: r + 1, at: Date.now() }));
  } finally { lock.releaseLock(); }
  const l = list_();
  CacheService.getScriptCache().put('list', JSON.stringify(l), 30);
  return { ok: true, list: l };
}
