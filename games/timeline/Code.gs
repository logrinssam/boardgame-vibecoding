/**
 * 그때 그 시절 - 순서 맞추기 게임 (구글시트 + 앱스스크립트)
 * 처음 한 번: 함수 목록에서 setup을 고르고 [실행]을 누르세요.
 * 그 뒤에는 시트의 '게임자료' 탭에서 카드를, '게임설정' 탭에서 제목과 단위를 고치면 게임에 반영됩니다.
 * @OnlyCurrentDoc
 */
const HEAD = ['카드 이름', '숫자', '그림', '설명'];
const CARDS = [
  ["경인선 철도 개통",1899,"🚂","인천과 노량진을 잇는 구간이 먼저 열렸어요."],
  ["남산 케이블카 운행 시작",1962,"🚠","우리나라 최초의 여객용 케이블카예요."],
  ["삼양라면 출시",1963,"🍜","우리나라 최초의 인스턴트 라면이에요."],
  ["경부고속도로 완공",1970,"🛣️","서울과 부산을 잇는 고속도로예요."],
  ["새우깡 출시",1971,"🦐","그해 12월에 나왔어요."],
  ["서울어린이대공원 개장",1973,"🎠","어린이날에 문을 열었어요."],
  ["서울 지하철 1호선 개통",1974,"🚇","서울역과 청량리 사이를 처음 달렸어요."],
  ["용인자연농원 개장",1976,"🦁","지금의 에버랜드예요."],
  ["컬러 텔레비전 방송 시작",1980,"📺","그해 12월에 컬러 방송이 시작됐어요."],
  ["야간 통행금지 폐지",1982,"🌙","1월부터 대부분 지역에서 밤에도 다닐 수 있게 됐어요."],
  ["프로야구 첫 시즌",1982,"⚾","여섯 팀으로 시작했어요."],
  ["이산가족 찾기 특별 생방송",1983,"🤝","KBS에서 138일 동안 방송했어요."],
  ["63빌딩 완공",1985,"🏙️","서울 여의도에 세워졌어요."],
  ["신라면 출시",1986,"🌶️","매운맛 라면으로 나왔어요."],
  ["서울 올림픽",1988,"🏅","마스코트는 호돌이였어요."],
  ["롯데월드 어드벤처 개장",1989,"🎡","서울 잠실에 문을 연 실내 놀이공원이에요."],
  ["대전 엑스포",1993,"🚀","마스코트는 꿈돌이였어요."],
  ["인천국제공항 개항",2001,"✈️","영종도에 문을 열었어요."],
  ["한일 월드컵",2002,"⚽","우리나라가 4강에 올랐어요."],
  ["KTX 개통",2004,"🚄","그해 4월에 첫 운행을 했어요."],
  ["청계천 복원",2005,"🌊","덮여 있던 물길을 다시 열었어요."],
  ["오만 원권 발행",2009,"💵","신사임당이 그려져 있어요."],
  ["카카오톡 출시",2010,"💬","그해 3월에 나왔어요."],
  ["평창 동계올림픽",2018,"⛷️","마스코트는 수호랑이었어요."]
];
const SETTINGS = [
  ['항목', '내용', '도움말'],
  ['제목', '그때 그 시절', '게임 맨 위에 나와요.'],
  ['단위', '년', '숫자 뒤에 붙어요. 예: 년, 원, kg'],
  ['작은 쪽', '먼저', '숫자가 작은 쪽의 이름이에요. 예: 싸요, 가벼워요'],
  ['큰 쪽', '나중', '숫자가 큰 쪽의 이름이에요. 예: 비싸요, 무거워요'],
  ['질문', '언제 있었던 일일까요?', '카드를 놓을 때 나와요. 예: 얼마일까요?']
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('순서 맞추기 게임')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** 탭이 없을 때만 만듭니다. 이미 고친 내용은 건드리지 않습니다. */
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  addTab_(book, '게임자료', [HEAD].concat(CARDS));
  addTab_(book, '게임설정', SETTINGS);
}

function addTab_(book, name, rows) {
  if (book.getSheetByName(name)) return;
  const sheet = book.insertSheet(name);
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.getRange(1, 1, 1, rows[0].length).setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, rows[0].length);
}

function read_(name, width) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet || sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, width).getDisplayValues()
    .map(function (r) { return r.map(function (c) { return c.trim(); }); });
}

/** '1,200', '1200원', '-57'은 읽고, '3만'처럼 뜻이 달라질 수 있는 값은 읽지 않습니다. */
function number_(text, unit) {
  let t = text.replace(/[,\s]/g, '');
  if (unit && t.slice(-unit.length) === unit) t = t.slice(0, -unit.length);
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

function getGame() {
  const s = {};
  read_('게임설정', 2).forEach(function (r) { s[r[0]] = r[1]; });
  SETTINGS.slice(1).forEach(function (r) { if (s[r[0]] === undefined || (!s[r[0]] && r[0] !== '단위')) s[r[0]] = r[1]; });
  const cards = [], skipped = [];
  read_('게임자료', HEAD.length).forEach(function (r, i) {
    if (!r.join('')) return;
    const n = number_(r[1], s['단위']);
    if (!r[0] || n === null) skipped.push(i + 2);
    else cards.push([r[0], n, r[2], r[3]]);
  });
  return {
    set: { title: s['제목'], unit: s['단위'], low: s['작은 쪽'], high: s['큰 쪽'], ask: s['질문'] },
    cards: cards,
    skipped: skipped
  };
}
