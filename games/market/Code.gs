/**
 * 전통시장 한 바퀴 (구글시트 + 앱스스크립트)
 * 처음 한 번: 함수 목록에서 setup을 고르고 [실행]을 누르세요.
 * 그 뒤에는 시트의 '게임자료' 탭에서 문제만 고치면 게임에 반영됩니다.
 * @OnlyCurrentDoc
 */
const HEAD = ['문제', '보기1', '보기2', '보기3', '보기4', '정답번호', '해설'];
const QUESTIONS = [
  ["김장할 때 배추를 절이는 데 쓰는 것은?","설탕","소금","식초","참기름",2,"소금에 절이면 배추의 물기가 빠져요."],
  ["참기름은 무엇으로 짤까요?","참깨","들깨","콩","땅콩",1,"들깨로 짠 기름은 들기름이에요."],
  ["두부를 만드는 재료는?","쌀","감자","콩","밀",3,"콩을 갈아 만든 콩물을 굳혀요."],
  ["떡국에 썰어 넣는 떡은?","인절미","시루떡","송편","가래떡",4,"길게 뽑은 가래떡을 어슷하게 썰어요."],
  ["동짓날에 먹는 음식은?","팥죽","송편","떡국","삼계탕",1,"붉은 팥이 나쁜 기운을 막는다고 여겼어요."],
  ["정월 대보름에 깨물어 먹는 것은?","엿","부럼","약과","곶감",2,"호두, 땅콩, 밤 같은 부럼을 깨물어요."],
  ["추석에 빚는 떡은?","백설기","가래떡","송편","경단",3,"솔잎을 깔고 쪄서 송편이라고 해요."],
  ["명태를 말린 것은?","굴비","과메기","멸치","북어",4,"말린 명태를 북어라고 해요."],
  ["조기를 소금에 절여 말린 것은?","굴비","북어","자반","황태",1,"전남 영광의 굴비가 유명해요."],
  ["고등어 한 손은 몇 마리일까요?","1마리","2마리","5마리","10마리",2,"큰 것과 작은 것을 합쳐 2마리예요."],
  ["북어 한 쾌는 몇 마리일까요?","5마리","10마리","20마리","50마리",3,"북어는 20마리를 한 쾌로 세요."],
  ["마른오징어 한 축은 몇 마리일까요?","5마리","10마리","12마리","20마리",4,"오징어는 20마리를 한 축으로 세요."],
  ["마늘 한 접은 몇 개일까요?","100개","50개","30개","10개",1,"채소나 과일 100개를 한 접이라고 해요."],
  ["달걀 한 판은 몇 개일까요?","20개","30개","40개","50개",2,"한 줄은 10개, 한 판은 30개예요."],
  ["김 한 톳은 몇 장일까요?","10장","50장","100장","200장",3,"김은 100장을 한 톳으로 세요."],
  ["물건값을 깎는 일을 뜻하는 말은?","외상","덤","도매","에누리",4,"에누리는 순우리말이에요."],
  ["산 물건에 조금 더 얹어 주는 것은?","덤","외상","거스름돈","도매",1,"덤은 시장 인심이지요."],
  ["닷새마다 열리는 장은?","삼일장","오일장","칠일장","보름장",2,"5일에 한 번 서서 오일장이에요."],
  ["인절미에 흔히 묻히는 것은?","고춧가루","밀가루","콩고물","소금",3,"볶은 콩을 빻은 가루예요."],
  ["생일에 주로 먹는 국은?","콩나물국","뭇국","북엇국","미역국",4,"아이를 낳은 뒤에도 미역국을 먹어요."]
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('전통시장 한 바퀴')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** '게임자료' 탭이 없을 때만 만듭니다. 이미 고친 문제는 건드리지 않습니다. */
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (book.getSheetByName('게임자료')) return;
  const sheet = book.insertSheet('게임자료');
  sheet.getRange(1, 1, QUESTIONS.length + 1, HEAD.length).setValues([HEAD].concat(QUESTIONS)).setWrap(true);
  sheet.getRange(1, 1, 1, HEAD.length).setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.setColumnWidths(1, 1, 320);
}

/** 문제와 보기 두 개 이상, 올바른 정답번호가 있는 줄만 보냅니다. 빠진 줄의 행 번호도 알려 줍니다. */
function getQuestions() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('게임자료');
  const quiz = [], skipped = [];
  if (!sheet || sheet.getLastRow() < 2) return { quiz: quiz, skipped: skipped };
  sheet.getRange(2, 1, sheet.getLastRow() - 1, HEAD.length).getDisplayValues()
    .map(function (r) { return r.map(function (c) { return c.trim(); }); })
    .forEach(function (r, i) {
      if (!r.join('')) return;
      const answer = Number(r[5]);
      const ok = r[0] && r.slice(1, 5).filter(String).length >= 2 && [1, 2, 3, 4].indexOf(answer) >= 0 && r[answer];
      if (ok) quiz.push(r); else skipped.push(i + 2);
    });
  return { quiz: quiz, skipped: skipped };
}
