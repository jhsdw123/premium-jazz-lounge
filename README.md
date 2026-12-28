# 🎷 Premium Jazz Lounge — YouTube Jazz Channel Automation

24/7 재즈 YouTube 채널 자동화 파이프라인.
Suno 곡 → DB 적재 → 패널에서 영상 녹화 → 16개 언어 번역 → YouTube 예약 업로드.

## 구성

```
premium-jazz-lounge/
├── server/control-panel/  ⚙️ Express 컨트롤 패널 (Pool / Builder / Template Editor / Studio / Thumbnail / Uploader)
├── lib/                   📚 공유 모듈 (Supabase·R2 연결, 곡 분석, 루프 영상, 예약 렌더 등)
├── tools/                 🛠 Supabase 스키마·마이그레이션 + 업로드·예약·검사 도구
├── legacy/                🗄 옛 비주얼라이저 (참고용)
├── data/                  📦 곡 파일 캐시 + 렌더 출력 (gitignore)
└── assets/                🎨 폰트 / Loop 영상 / 템플릿
```

## 워크플로우 (3단계)

### 1. 음악 풀 매니저 (Pool Tab)
- Suno 곡 드래그 & 드롭 → Cloudflare R2 업로드 (곡 정보는 Supabase)
- LLM 자동 제목 할당 (reroll 가능)
- BPM, 길이, 악기, 보컬 유무 자동 분석
- 프롬프트별 / 길이별 / 사용여부별 / 날짜별 검색

### 2. 영상 빌더 (Builder Tab)
- Pool에서 13~15곡 선택 → 순서 정하기 (1~5번 prefix 고정, 나머지 셔플)
- 미리 저장한 템플릿 자동 적용 (Template Editor 탭에서 만듦)
- Studio 탭이 브라우저에서 녹화 → 30분 mp4. [📋 예약에 추가] → [▶ 예약 렌더링 시작] 으로 여러 편을 자는 동안 녹화(`Desktop\PJLLoopvideo\30분완성본` 에 저장) → 3시간으로 연장
- Thumbnail 탭에서 썸네일

### 3. YouTube 업로더 (Uploader Tab)
- 16개 언어 자동 번역 (Gemini)
- 일/미/프/이 톱4국 해시태그 자동 재사용
- 예약 업로드

## 로컬 실행

```bash
./start-jazz.command        # 맥 (윈도우는 start-jazz.bat → pjl-start.ps1)
  → localhost:4001 (Control Panel)
```

맥 처음 설치는 [`SETUP_MAC.md`](./SETUP_MAC.md).

## 자주 쓰는 도구 (`tools/`)

| 명령 | 하는 일 |
|---|---|
| `node tools/check-vocals.mjs` → `node tools/verify-vocals.mjs` | 새 곡 보컬 자동 검출(Demucs 1차 + Gemini 2차). 사람 확정은 http://localhost:4001/vocal-review.html |
| `node tools/auto-schedule/pjl-auto.mjs` | "재즈 예약 걸어줘" 때 쓰는 예약 도구 (패널 4001 켜져 있어야 함) |
| `node tools/comment-reply/server.mjs` | 댓글 답장 도우미 http://localhost:4030 |
| `tools/carol*/`, `tools/nola/`, `tools/swingcat/` | 특집 영상(캐럴·뉴올리언스·스윙 고양이) 업로드 스크립트 |
| `node tools/pnl-promo/add-pnl-link.mjs scan` | 기존 영상 설명란에 자매 채널 PNL 홍보 줄 넣기 |
| `node tools/test-effects.mjs <폴더>`, `node tools/test-render-queue.mjs <폴더>` | 이펙트·예약 렌더 시험 |

## DB / 인프라

- **Supabase Postgres**: 곡/제목/프로젝트/업로드 메타데이터 (DB 전용)
- **Cloudflare R2** (S3 호환): 곡 파일 + 템플릿 배경 (bucket: `pjl-jazz-tracks`, private/signed URL). 설정은 `.env.local` 의 `S3_*`
- **로컬 캐시**: `data/tracks/` (선택적 동기화)

자세한 내용은 [`tools/supabase_schema.sql`](./tools/supabase_schema.sql) 참고.

## 환경 변수

`.env.local` (gitignore 됨):

```
SUPABASE_URL=
SUPABASE_SERVICE_KEY=
GEMINI_API_KEY=
YOUTUBE_CLIENT_ID=
YOUTUBE_CLIENT_SECRET=
```

## 라이선스

개인 프로젝트 — 외부 사용 금지.
