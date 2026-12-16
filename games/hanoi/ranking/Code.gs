/* 하노이의 탑 랭킹. 구글 시트의 확장 프로그램 → Apps Script에 붙여 넣고 웹 앱으로 배포한다.
   게임이 보낸 옮긴 순서를 처음부터 다시 둬 보고, 맞을 때만 '기록' 시트에 한 줄 적는다. */
const SHEET = '기록', RINGS = 5, TOP = 50;
/* 시트에서 바로 연 스크립트면 비워 두고, 따로 만든 스크립트면 시트 주소의 /d/ 뒤 ID를 넣는다 */
const SHEET_ID = '';

function sheet_() {
  const ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(['완성 시각', '닉네임', '이름', '옮긴 횟수', '걸린 시간(초)', '도전자 번호']);
    sh.setFrozenRows(1);
  }
  return sh;
}

/* 한 사람마다 가장 좋은 기록 하나. 적은 횟수가 먼저, 같으면 먼저 끝낸 사람 */
function list_() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const best = {};
  rows.forEach(([at, nick, name, m, t, id]) => {
    nick = String(nick).trim(); id = String(id || nick); m = Number(m); t = Number(t);
    if (!nick || !(m > 0) || !(at instanceof Date)) return;
    /* 이름은 랭킹에 내보내지 않는다 */
    const r = { id, nick, m, t, at: at.toISOString() }, b = best[id];
    if (!b || m < b.m || (m === b.m && r.at < b.at)) best[id] = r;
  });
  return Object.values(best)
    .sort((a, b) => a.m - b.m || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
    .slice(0, TOP);
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* 60명이 20초마다 읽어도 시트를 매번 열지 않게 목록을 잠깐 기억해 둔다 */
function cached_() {
  const c = CacheService.getScriptCache(), hit = c.get('list');
  if (hit) return JSON.parse(hit);
  const l = list_(); c.put('list', JSON.stringify(l), 30);
  return l;
}

function doGet() {
  return out_({ ok: true, list: cached_() });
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

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: '형식이 맞지 않아요' }); }
  const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);
  const nick = clean(d.nick, 16), name = clean(d.name, 20), id = clean(d.id, 40) || nick, t = Number(d.t);
  if (!nick || !name) return out_({ ok: false, error: '닉네임과 이름을 적어 주세요' });
  if (!solved_(d.log)) return out_({ ok: false, error: '끝나지 않은 기록이에요' });
  if (!(t > 0 && t < 3600000)) return out_({ ok: false, error: '시간이 맞지 않아요' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    /* 수식으로 읽히지 않게 이름 앞에 ' */
    sheet_().appendRow([new Date(), "'" + nick, "'" + name, d.log.length, Math.round(t / 100) / 10, "'" + id]);
    SpreadsheetApp.flush();
    var l = list_();
    CacheService.getScriptCache().put('list', JSON.stringify(l), 30);
  } finally { lock.releaseLock(); }
  return out_({ ok: true, list: l });
}
