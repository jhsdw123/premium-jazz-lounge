# 프리미엄 수익 추적 (2026-12-05)
유튜브가 12-04부터 "완전 AI 곡"을 구독(프리미엄) 수익에서 빼기 시작 → PJL에 적용되는지 확인용.
1. `ego-browser nodejs < 1-open-studio.mjs` : authuser=1 쿠키 재동기화 후 PJL 수익 화면 열고 get_cards 요청 헤더 캡처(스크립트 안 경로·taskSpace 번호는 실행 때 맞출 것, yt-base.json 저장 단계는 yt3 방식 참고).
2. `2-daily-earnings.mjs` : timePeriodType ANALYTICS_TIME_PERIOD_TYPE_YEAR + tableCardConfig dimension DAY, metrics TOTAL_ESTIMATED_EARNINGS·AD_EARNINGS·SUBSCRIPTION_EARNINGS·EXTERNAL_YOUTUBE_RED_WATCH_TIME_HOURS.
- 수익 값 단위 = 1/1000 원, 시청시간 = 밀리초. 데이터는 약 2일 늦음.
- 판정: 프리미엄 1시간당 수익(SUBSCRIPTION_EARNINGS ÷ 프리미엄 시청시간) 11월 15.8원. 거의 0으로 떨어지면 적용된 것.
- 지표 이름은 스튜디오 JS에서 찾음(400 = 없는 이름). 기준선 페이지 https://claude.ai/artifact/J7K5wUZj8nR6REAKjPNJaT
