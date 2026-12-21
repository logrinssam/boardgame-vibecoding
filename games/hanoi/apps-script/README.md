# 하노이의 탑 랭킹 (Apps Script 판)

구글 시트 하나에 `Code.gs`, `Index.html` 두 파일만 넣으면 랭킹 게임이 생겨요. GitHub나 다른 주소를 고칠 필요가 없어요.

**가장 쉬운 방법:** 코드가 들어 있는 시트의 사본을 만들고(https://docs.google.com/spreadsheets/d/10Ddnnhhr9tGPjATrxOafM3WObxlNN3lyZPFE9HOSzbk/copy) 4~5번만 하면 돼요.

직접 넣으려면:

1. 새 구글 시트 → 확장 프로그램 → Apps Script
2. `Code.gs` 내용을 지우고 이 폴더의 `Code.gs`를 붙여 넣기
3. 파일 옆 ＋ → HTML → 이름 `Index` → 이 폴더의 `Index.html`을 붙여 넣고 저장
4. 배포 → 새 배포 → 웹 앱. 실행 `나`, 액세스 `모든 사용자`
5. 권한 승인 후 나온 `/exec` 주소를 학생들에게 나눠 주기

기록은 시트의 `기록` 탭에 쌓여요. 랭킹은 15~25초마다 저절로 새로 고쳐져요(실시간 아님).
상품 문구는 `Index.html`의 `class="prize"` 줄에서 바꿔요.
