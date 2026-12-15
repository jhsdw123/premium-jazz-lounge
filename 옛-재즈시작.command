#!/bin/bash
#
# 🎷 Premium Jazz Lounge — 더블클릭 실행기
# 서버를 켜고, 준비되면 브라우저를 자동으로 엽니다.
#

# Finder 더블클릭은 PATH가 최소라서 Homebrew node/npm 경로를 명시적으로 추가
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

PORT=4001
URL="http://localhost:${PORT}"

# 프로젝트 폴더 결정: 스크립트 옆에 package.json 있으면 그걸, 없으면 기본 경로
HERE="$(cd "$(dirname "$0")" && pwd)"
if [ -f "${HERE}/package.json" ]; then
  PROJECT="${HERE}"
else
  PROJECT="${HOME}/Desktop/Projects/2-youtube-content/premium-jazz-lounge"
fi

clear
echo "🎷  Premium Jazz Lounge"
echo "──────────────────────────────────────"

# 프로젝트 폴더 확인
if [ ! -d "${PROJECT}" ]; then
  echo "❌ 프로젝트 폴더를 찾을 수 없습니다:"
  echo "   ${PROJECT}"
  echo ""
  echo "   아무 키나 누르면 창이 닫힙니다."
  read -r -n 1 -s
  exit 1
fi
cd "${PROJECT}" || exit 1

# node/npm 확인
if ! command -v npm >/dev/null 2>&1; then
  echo "❌ node/npm 을 찾을 수 없습니다."
  echo "   터미널에서  brew install node  실행 후 다시 시도하세요."
  echo ""
  echo "   아무 키나 누르면 창이 닫힙니다."
  read -r -n 1 -s
  exit 1
fi

# 이미 서버가 떠 있으면 → 브라우저만 열고 종료
if curl -s -o /dev/null --max-time 2 "${URL}/api/health"; then
  echo "✅ 서버가 이미 실행 중입니다 → 브라우저를 엽니다."
  open "${URL}"
  exit 0
fi

echo "⏳ 서버 시작 중...  준비되면 브라우저가 자동으로 열립니다."
echo "   (이 창을 닫으면 서버가 꺼집니다.  수동 중지: Ctrl + C)"
echo ""

# 서버가 응답할 때까지 기다렸다가 브라우저 자동 오픈 (백그라운드)
(
  for _ in $(seq 1 60); do
    if curl -s -o /dev/null --max-time 2 "${URL}/api/health"; then
      open "${URL}"
      exit 0
    fi
    sleep 0.5
  done
) &

# 서버 실행 (포그라운드)
npm run dev

# 서버가 멈추면(에러/종료) 창이 바로 닫히지 않게 대기 — 로그를 읽을 수 있게
echo ""
echo "⏹  서버가 종료되었습니다.  아무 키나 누르면 창이 닫힙니다."
read -r -n 1 -s
