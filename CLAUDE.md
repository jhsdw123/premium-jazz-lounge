# Premium Jazz Lounge — Claude 작업 지침

> 24/7 jazz YouTube 채널 자동화. Suno 곡 → Supabase → 패널 Studio 탭 녹화(브라우저) → 16개 언어 번역 → YouTube 예약 업로드.

새 세션이라면 이 문서를 먼저 다 읽고, 그 다음 `PROGRESS_NOTE.md` (지금까지 무엇을 만들었나) 와 `HANDOFF_NOTE.md` (다음 작업 시작점) 를 읽어라.

---

## 폴더 구조

```
premium-jazz-lounge/
├── server/control-panel/        ⚙️ Express 컨트롤 패널 (Pool / Builder / Template Editor / Studio / Thumbnail / Uploader 6 tabs)
│   ├── server.mjs               · 4001 포트, REST API, multer 업로드
│   └── public/                  · index.html (다크+gold), app.js (vanilla JS) + studio.js·template-editor.js·render-queue.js·uploader.js 등 렌더러들
├── lib/                         📚 공유 모듈
│   ├── supabase.mjs             · Supabase 클라이언트 (절대경로 .env.local 로드)
│   ├── paths.mjs                · __dirname 헬퍼
│   ├── storage.mjs              · pjl-jazz-tracks bucket 업로드/삭제/signed URL
│   ├── track-utils.mjs          · file_hash, prefix_order 파서
│   ├── track-meta.mjs           · ffprobe + silencedetect 분석
│   ├── llm.mjs                  · Gemini 2.5-flash 호출 + JSON 파싱
│   ├── title-utils.mjs          · 제목 normalize + 2-word 충돌 검증
│   ├── instruments.mjs          · 프롬프트 텍스트 → 정규화된 악기 추출
│   ├── s3.mjs                   · R2(S3 호환) 클라이언트
│   ├── template-bg.mjs          · 템플릿 배경 처리
│   ├── loop-videos.mjs          · 배경 루프 영상 재생용 사본 굽기 (규칙 10)
│   └── render-queue.mjs         · 예약 렌더 저장·3시간 연장 (규칙 11)
├── tools/                       🛠 마이그레이션 + 테스트 스크립트
│   ├── supabase_schema.sql      · Phase 1 초기 스키마 (9개 테이블 + RLS)
│   ├── migrations/
│   │   └── 0001 ~ 0007_*.sql    · 0001_random_rpc_and_instruments.sql 적용 완료, 이후 templates·series·favorites·track_usage·track_source·track_genre
│   ├── test-*.mjs               · 통합 테스트 (phase3c1·phase3c2c·effects·render-queue)
│   └── auto-schedule/ comment-reply/ carol*/ nola/ swingcat/ …  · 예약·업로드·댓글 도우미
├── legacy/                      🗄 옛 비주얼라이저 (참고용)
├── data/                        📦 곡 파일 캐시 + 렌더 출력 (gitignore)
├── assets/                      🎨 폰트 / Loop 영상 / 템플릿
├── .env.local                   🔑 Supabase / Gemini 키 (gitignore)
├── start-jazz.bat / .command    ▶️ 실행 스크립트 (윈도우 bat → pjl-start.ps1)
└── package.json                 · "type":"module", Node 18+
```

---

## 기술 스택

| 영역 | 기술 |
|---|---|
| 서버 | Node.js 18+, Express, multer, cors, dotenv |
| DB | Supabase Postgres (jhsdw123 인스턴스, quiz/stock 과 공유) |
| Storage | **Cloudflare R2** (S3 호환) bucket `pjl-jazz-tracks` (private, signed URL). DB 만 Supabase 유지 |
| LLM | Gemini 2.5-flash (`gemini-2.5-flash`) — 무료 tier 15 RPM |
| 영상 | 패널 Studio 탭이 브라우저에서 canvas + WebCodecs 로 녹화 → mp4 (Remotion 은 Phase 4-D-1 에서 제거, `video/` 폴더 없음) |
| 분석 | ffprobe + silencedetect (시스템 ffmpeg 필요) |
| 프론트 | vanilla JS + CSS (다크 배경 + gold accent), 빌드 도구 없음 |

---

## DB 스키마 — 9개 테이블 (모두 `pjl_` prefix)

| 테이블 | 역할 |
|---|---|
| `pjl_prompts` | Suno 프롬프트 라이브러리 (use_count, is_favorite) |
| `pjl_instruments` | 악기 정규화 마스터 (canonical_name, aliases[]) |
| `pjl_titles` | LLM 자동 생성 제목 풀 (status: available/used/rejected, normalized_words[] GIN) |
| `pjl_tracks` | 곡 메타 (Storage path, file_hash, instruments[], bpm, duration, prefix_order 1-5, **source_tool** suno/mureka/other, **source_title** = 생성 툴에서의 원제목 — Mureka 사이트 검색용. 영상 제목(pjl_titles)과 별개) |
| `pjl_video_projects` | 영상 프로젝트 (build_id, track_ids[], template_json, status) |
| `pjl_video_tracks` | 영상 ↔ 곡 N:M (position, start_sec, end_sec) |
| `pjl_video_translations` | 16개 언어 번역 캐시 (lang_code 별 title/description/tags[]) |
| `pjl_hashtag_archive` | 톱4국 해시태그 보관 (JP/US/FR/IT) |
| `pjl_video_uploads` | YouTube 업로드 추적 (youtube_status, scheduled_at) |

> 전체 DDL: `tools/supabase_schema.sql`. 추가 마이그레이션: `tools/migrations/`.

**`pjl_` prefix 는 절대 빠뜨리면 안 됨.** 같은 Supabase 인스턴스에 quiz / stock 프로젝트 테이블이 같이 있어서, prefix 없으면 충돌. 새 테이블/RPC/함수 만들 때 항상 `pjl_` 부터.

---

## 주요 명령어

```bash
# 컨트롤 패널 시작 (port 4001)
npm run dev
# 또는: ./start-jazz.command  (Mac)
#       start-jazz.bat        (Windows)

# 헬스체크
curl http://localhost:4001/api/health

# 통계 (트랙 수, 제목 수, 업로드 수 등)
curl http://localhost:4001/api/stats

# 단일 트랙 분석 백필 (BPM / duration 누락 시)
curl -X POST http://localhost:4001/api/tracks/backfill -H "Content-Type: application/json" -d '{"limit":50}'

# 통합 테스트 (Phase 3-C-1 = 제목 생성)
node tools/test-phase3c1.mjs

# 통합 테스트 (Phase 3-C-2-C = random RPC + instruments)
node tools/test-phase3c2c.mjs

# 보컬 자동 검출 (새 곡 업로드 후 두 줄 실행 — Demucs 1차 + Gemini 2차)
node tools/check-vocals.mjs          # R2 → Demucs 보컬 스템 분리 → 의심 구간 플래그 (곡당 CPU 1~3분)
node tools/verify-vocals.mjs         # 플래그 구간을 [스템+원곡] 으로 Gemini 판정 → 오탐 자동 정정
# 사람 최종 확정: http://localhost:4001/vocal-review.html (구간 클릭 = 원곡 해당 지점 재생)
# has_vocals=true 곡은 Pool 탭에서 제목 형광연두 하이라이트
```

---

## 중요 규칙 (지키지 않으면 깨짐)

1. **모든 Supabase 테이블/함수에 `pjl_` prefix.** quiz/stock 인스턴스 공유 중. 예외 없음.
2. **파일 저장소는 Cloudflare R2 (S3 호환), bucket `pjl-jazz-tracks` (private).** `lib/storage.mjs`(aws-sdk) 경유로만 접근, 직접 `supabase.storage` 호출 금지. 항상 signed URL 로 서빙(R2 SigV4 상한 = 7일). 설정은 `.env.local` 의 `S3_*`. 나중에 MinIO 전환 시 env 만 교체. 템플릿 배경(`template-bg/*`)은 DB 에 **path 만** 저장하고 GET 시 재서명(`signTemplateBg`).
3. **Gemini 모델은 `gemini-2.5-flash`.** `2.0-flash-exp` 는 deprecated — 2026년 이후 호출하면 404. 환경변수 `GEMINI_MODEL` 로 override 가능.
4. **Gemini RPM 무료 15/min — 호출 사이 4500ms sleep 필수.** 일괄 생성 (`/api/titles/bulk-generate`) 에서는 항상 throttle. 안 그러면 429 폭탄.
5. **`.env.local` 자동 로드는 `lib/supabase.mjs` 에서 절대경로로 처리.** CWD 무관하게 동작해야 함 (cron / 다른 폴더에서 require 되어도). `process.env` 를 다른 모듈에서 읽기 전에 이 모듈이 import 되어야 함 (ESM 호이스팅 활용).
6. **`file_hash` 중복 검사는 항상 `is_active=true` 조건과 같이.** 삭제된 (soft-delete) 트랙과 충돌 방지.
7. **Supabase nested embed (`select: '*, title:pjl_titles(*)'`) 와 RPC 동시 호출 금지.** 둘 중 하나만. 같이 쓰면 silently 빈 결과 반환됨 → 2-step query 로.
8. **MIME `application/octet-stream` fallback 처리.** Windows curl 이 audio 파일에 octet-stream 을 줌 → `fileFilter` 에서 확장자로 fallback (`AUDIO_EXTS` 리스트, `server.mjs:153`).
9. **미리보기 = 녹화: 화면에 그리는 코드는 컴포넌트당 하나.** Template Editor 와 Studio(=mp4) 는 **같은 canvas 렌더러**를 쓴다 — `text-renderer.js`(text) · `now-playing-animations.js`(drawStateOnCanvas) · `playlist-renderer.js` · `clock-renderer.js` · `visualizer-styles.js` · `text-panel.js` · `effects-renderer.js`(이펙트 필터 — 비·눈·보케 등, `config_json.effects`. 에디터는 이펙트마다 canvas + CSS mix-blend-mode, Studio 는 `drawEffectsOnto` — 둘 다 '투명 레이어에 그린 뒤 blend·opacity 로 얹기'. 시험: `node tools/test-effects.mjs <폴더>`). 에디터에서 CSS/DOM 으로 "비슷하게" 흉내 내지 말 것 (2026-09-20 에 자간·줄바꿈·글로우·NowPlaying 크기가 어긋났던 원인). 에디터 컴포넌트 내용은 `.te-world` 안에 **1920×1080 기준 실제 px** 로 만들고 통째로 `scale()` — px 값에 배율을 손으로 곱하지 않는다. custom 비주얼라이저 목록은 `isCustomStyle` 한 곳. 새 컴포넌트/속성을 넣으면 에디터·Studio 양쪽이 같은 함수로 그리는지 확인.

10. **배경 루프 영상은 R2 에 안 올린다 — 로컬 폴더 `~/Desktop/PJLLoopvideo`** (윈도우 `C:\Users\User\Desktop\PJLLoopvideo`, 맥은 `~/PJLLoopvideo` 를 가리키는 바로가기). 윈도우 PC 와 맥북의 이 폴더는 **Syncthing** 으로 맞춘다(`.stignore` 로 `30분완성본`·`.cache` 제외) — "사용됨" 판정이 파일 수정 시각을 보므로 루프를 손으로 복사하지 말 것. 맥 설치·차이점은 `SETUP_MAC.md`. (UHD 300MB 를 올리면 15분.) 템플릿엔 `config_json.backgroundVideo = { key }` 만 저장. 짝은 파일 이름으로 묶는다: `PJL-Loop-007.mp4`(원본, ClipLoop Studio) + `PJL-Loop-007_….mp4`(Topaz 업스케일본) → 업스케일본을 쓴다. 고르면 `lib/loop-videos.mjs` 가 1080p·프레임마다 키프레임인 재생용 사본을 `.cache` 에 굽고, 에디터·Studio 는 `loop-video.js`(WebCodecs) 하나로 튼다 — `<video loop>` 금지(이음새에서 멈칫). 영상 배경으로 녹화할 땐 캡처 루프가 프레임마다 직접 그린다(`studio._captureDriven`) — 배경 그림 템플릿은 예전 경로 그대로. 고르기 창의 "✓ 사용됨" 은 따로 적는 기록이 아니다 — `GET /api/loops` 가 mp4 까지 나온(done/uploaded) `pjl_video_projects.template_json.backgroundVideo.key` 를 모아 붙인다(새 테이블 없음).

11. **예약 렌더(Builder 의 [📋 예약에 추가] → [▶ 예약 렌더링 시작])는 Studio 녹화 코드를 그대로 탄다.** `render-queue.js` 가 `window.pjlStudioRunQueued(session, sink)` 를 부르고, 다른 것은 저장 위치뿐 — 저장 창(`showSaveFilePicker`)은 클릭이 있어야 떠서 자는 동안 못 쓰므로 조각을 서버(`lib/render-queue.mjs`, `PUT /api/render-queue/:id/file?pos=`)로 보내 `Desktop\PJLLoopvideo\30분완성본` 에 쓴다. 녹화 경로를 고칠 땐 수동 녹화와 예약 녹화가 갈라지지 않게 `startRecording(opts)` 한 곳만 고칠 것. 3시간 연장은 `PNL-3D-Studio\tools\loop-video.py --intro pjl-title` 을 서버가 부른다(녹화가 끝난 뒤, 다음 편 시작 전에 — 녹화는 실시간 캡처라 동시에 돌리지 않는다). 시험: 패널을 `PJL_RENDER_DIR`·`PJL_EXTEND_HOURS=0.02` 로 따로 띄우고 `node tools/test-render-queue.mjs <폴더>`.

---

## 형님(Dexter) 선호 — 작업 스타일

- **한국어 직설적 답변.** 인사말, 사과, 추임새 빼고 본론부터.
- **단계별 확인 후 진행.** 큰 변경은 먼저 계획 보여주고 OK 받고 실행. 작은 fix 는 바로.
- **액션 우선.** "할까요?" 보다는 "이렇게 했음 / 이거 하면 됨" 패턴.
- **Phase 분할 작업.** 한 번에 한 sub-phase 완료 → 커밋 → 다음. 절대 여러 phase 섞지 말 것.
- **테스트 스크립트로 검증.** 큰 변경 후 항상 `tools/test-*.mjs` 추가하거나 기존 것 실행.

---

## 외부 참조

| 리소스 | URL |
|---|---|
| 참고 패턴 레포 | https://github.com/jhsdw123/youtube-quiz (CLAUDE.md / HANDOFF / PROGRESS 패턴 원본) |
| 본 레포 | https://github.com/jhsdw123/premium-jazz-lounge |
| Supabase Dashboard | https://supabase.com/dashboard (프로젝트 jhsdw123, quiz/stock 공유) |
| Gemini API 문서 | https://ai.google.dev/gemini-api/docs (모델 ID, RPM 한도) |

---

## 다음 작업

`HANDOFF_NOTE.md` 참고 — 단 이 노트는 2026-04-30 이후 갱신되지 않았다(Phase 4 Builder·Studio·Uploader 는 그 뒤 완성됨). 최근 상황은 `작업일지.md` 맨 아래(최신 날짜)를 본다.
