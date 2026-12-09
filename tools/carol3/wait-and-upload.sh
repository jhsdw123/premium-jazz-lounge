#!/bin/zsh
# 본편 렌더가 끝나(run.log 에 final + 완성본 파일) 기다렸다가 업로드 → 제목·썸네일·예약까지
LOG=~/Desktop/Premium-jazz-lounge/carol3-spin/full/run.log
FILE=~/Desktop/"캐럴 재즈 3편 - 완성본.mp4"
cd ~/Desktop/Premium-jazz-lounge/premium-jazz-lounge
while ! grep -q "^.* final .*완성본" "$LOG" 2>/dev/null; do sleep 60; done
sleep 30
echo "$(date) 렌더 끝 확인 → 업로드 시작 ($(du -h "$FILE" | cut -f1))"
node tools/carol3/carol3-upload.mjs upload
echo "$(date) 업로드 스크립트 종료"
