# 바이브코딩으로 나만의 온라인 보드게임 만들기

게임 모음: https://logrinssam.github.io/boardgame-vibecoding/

- `maker/`: 보드게임 공작소(프롬프트 메이커)
- `games/`: 온라인 보드게임. 게임마다 `index.html` 하나에 코드가 모두 들어 있어요.

`Code.gs`가 있는 폴더는 구글시트에 연결해 내용을 바꿀 수 있어요. 시트의 확장 프로그램 > Apps Script에 `Code.gs`와 `index.html`(파일 이름은 `Index`)을 붙여넣고, `setup`을 한 번 실행한 뒤 웹 앱으로 배포하세요.

고피쉬, 셈셈 스피드 사칙연산, 셈셈 피자가게는 컴퓨터와 하거나, 교실에서 선생님 화면이 방을 열고 학생이 휴대폰으로 들어와 함께 할 수 있어요. 방 모드는 블리츠 함께하기와 같은 Firebase(flags-duel) 프로젝트를 써요. 처음 한 번, 각 폴더의 `firebase-rules.json` 안에 있는 규칙(`gofish`, `semsem-speed`, `semsem-pizza`)을 Firebase 콘솔의 Realtime Database 규칙에 기존 규칙과 함께 넣어 게시하세요. 주소 끝에 `?test`를 붙이면 Firebase 없이 한 컴퓨터의 탭끼리 시험해 볼 수 있어요.

`games/blitz-official/`은 행복한바오밥 한국판 공식 규칙(무늬 6가지 × 9장 + 와일드카드 6장, 모두 60장)에 맞춘 블리츠예요. `games/blitz/`와 블리츠 함께하기는 수업용으로 줄인 규칙(24장 + 와일드카드 3장)이에요.

블리츠, 스트림스 메트로, 컬러로, 블라인드 잭, 셈셈 눈썰매장, 셈셈 스피드 사칙연산, 셈셈 피자가게, 고피쉬는 행복한바오밥 보드게임의 규칙을 수업용으로 옮긴 것이에요. 공식 제품은 아니에요.
