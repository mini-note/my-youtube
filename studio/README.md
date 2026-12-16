# my-youtube 웹 스튜디오

코드로 그리는 영상을 한 화면에서 미리 보고, 스틸·렌더·소리·합치기까지 하는 로컬 웹 앱. 외부 npm 패키지는 쓰지 않는다.

```sh
npm run studio            # 서버를 켜고 브라우저를 연다
node studio/server.mjs    # 브라우저 없이 서버만
```

http://127.0.0.1:5173 · 끝낼 때 터미널에서 Ctrl-C.

## 화면

- **프로젝트**: 왼쪽에서 고르거나 새로 만든다(가로 16:9, 쇼츠 9:16, 정사각 1:1).
  - 미리보기: 타임라인을 끌거나 재생한다. 프레임 단위로 볼 수 있고, `out/audio.wav`가 있으면 소리도 같이 나온다.
  - 페이지를 고치면 미리보기가 저절로 다시 불러온다.
  - 키보드: Space 재생·멈춤, ←/→ 한 프레임, Shift+←/→ 1초, Home/End 처음·끝.
- **작업**:
  1. 스틸 뽑기: 시점을 쉼표로 적는다. 비우면 6장을 뽑는다.
  2. 효과음·음악: `audio.py`를 mgaudio로 실행한다.
  3. 영상 렌더: 프레임마다 찍는다.
  4. 합치기: −14 LUFS로 맞춰 `out/final.mp4`를 만든다.

  ②→③→④는 한 번에 실행할 수도 있다. 작업은 한 번에 하나만 돌고, 로그를 실시간으로 볼 수 있으며 중간에 취소할 수 있다.
  5. YouTube 업로드: 최종본을 비공개·일부 공개·예약 공개로 올린다(공개 전환은 YouTube Studio 에서). 제목·설명·태그는 `youtube.json`.

  오른쪽 위 [삭제]는 프로젝트 폴더를 macOS 휴지통으로 옮긴다.
- **자동화**: 주제를 대기열에 넣으면 사람 없이 쇼츠 1편을 만들어 비공개로 올린다(아래 "자동 제작").
- **스타일**:
  - Lemo-Opuscar 99종과 mg-styles 15종을 찾아본다. 문서(`STYLE.md`, 프롬프트)는 원래 자리에서 읽기만 한다.
  - 스타일을 프로젝트에 지정하고, Claude Code에 붙여 넣을 요청문을 복사할 수 있다.
  - mg 데모는 실시간 미리보기가 된다. 단, 글꼴을 받아야 제대로 돈다.

## 프로젝트 폴더 (`projects/<이름>/`)

| 파일 | 하는 일 |
|---|---|
| `index.html` | 영상 페이지. `window.READY`, `window.render(t)`, `window.DUR` 규약을 따른다. 경로는 상대 경로로 쓴다 |
| `project.json` | 제목, 크기, fps, 길이, 그레인, 스타일, 메모 |
| `cues.json` | 그림과 소리가 함께 읽는 타이밍(초) |
| `audio.py` | mgaudio 스크립트. `out/audio.wav`를 만든다 |
| `out/` | `stills/`, `video.mp4`, `audio.wav`, `final.mp4`, `last-<작업>.log` |

새 프로젝트는 `studio/template/`에서 복사한다.

## 구조

| 포트 | 역할 |
|---|---|
| 5173 | 스튜디오 화면과 제어 API. 쓰기 요청은 이 화면에서 온 JSON만 받는다(Origin 검사) |
| 5174 | `projects/` 읽기 전용. `/core/`, `/node_modules/`, `/styles/`는 `~/lemo-opuscar`에서 보낸다(Lemo 페이지 호환) |
| 5175 | `refs/mg-styles-15` 읽기 전용(데모 미리보기) |

- 세 포트 모두 127.0.0.1에만 열리고, Host 헤더를 검사한다.
- 영상 페이지는 `/core/lib.js` 같은 루트 기준 경로를 쓰므로 콘텐츠마다 출처를 나눴다.
- 각 콘텐츠 서버의 `/_player.html`이 같은 출처에서 영상 페이지를 열고, 스튜디오 화면과 `postMessage`로 시간을 주고받는다.
- 렌더·소리·합치기는 Lemo core 도구와 mgaudio venv를 하위 프로세스로 실행한다. 경로는 `LEMO_LIB` 환경 변수로 바꿀 수 있다.

## 자동 제작 (`studio/auto.mjs`)

주제 하나가 아래 단계를 차례로 지난다. 단계마다 `auto/queue.json`에 기록해서, 멈추면 그 단계부터 다시 한다.

| 단계 | 하는 일 | 멈추는 경우 |
|---|---|---|
| 준비 | 기반 프로젝트(설정)를 `projects/ep-<날짜>-<4자>/`로 복사. 결과물·옛 대본은 빼고 | |
| 대본 (Claude) | `narration.json`, `youtube.json`, `PLAN.md` | 설정이 "대본 확인"이면 승인을 기다린다 |
| 내레이션 | CosyVoice → WhisperX. 받아쓰기 98% 미만 문장은 seed 를 바꿔 2번까지 다시 읽히고 가장 잘 들린 것을 고른다(`out/voice/takes/`) | 90% 미만 |
| 그림 (Claude) | `PLAN.md`대로 장면을 새로 그린다. 끝나면 파이프라인이 check → fonts → readcheck | 글꼴에 없는 글자, 읽는 시간 부족 |
| 소리·렌더·합치기 | 스튜디오의 효과음·음악 → 영상 렌더 → 합치기 | |
| 자동 점검 | 크기·길이·소리·음량(−14 LUFS)·검은 화면·내레이션 섞기 | 하나라도 어긋나면 |
| AI 검토 (Claude) | 문장마다 한 칸씩 모은 그림을 보고 판정(JSON) | 문제가 있으면 |
| YouTube 업로드 | 비공개(또는 예약 공개)로 올리고 `out/upload.json`에 기록 | 연결이 없거나 "올리지 않음"이면 완성본만 |

- 멈춘 주제는 자동화 탭에서 [그래도 계속](그 문제를 받아들이고 다음 단계로), [그림부터 다시], [다시 시도]를 고른다.
- Claude 단계는 `claude -p`(헤드리스)로 돈다. 프롬프트는 `studio/auto/prompts/*.md`(고쳐 써도 된다).
  - 작업 폴더(그 프로젝트) 안만 고칠 수 있고, 읽기는 기반 프로젝트·CLAUDE.md·Lemo 라이브러리 등 정해 둔 곳만. `.secrets/`, `voice/`는 못 읽는다.
  - 명령은 `node studio/auto/tools.mjs …`만 된다(대본 단계는 명령 없이 웹 검색만). 사용자 설정·MCP 연결·스킬은 싣지 않는다.
  - 단계마다 한도(달러 환산)와 시간 제한이 있다(설정 → 고급).
- `studio/auto/tools.mjs`: stills, sheet(--act), thumbs, check, readcheck, events, audio, fonts, glyphs. 사람도 쓸 수 있다.
- 예약: 설정에서 켜면 `~/Library/LaunchAgents/com.my-youtube.auto.plist`를 등록한다. 그 시각에 `studio/auto/cli.mjs scheduled`가 스튜디오 서버를 (꺼져 있으면) 켜고 1편을 시작한다. 하루 최대 편수까지 이어서 만든다. 로그는 `auto/logs/`.
- 만드는 동안은 `caffeinate`로 맥이 잠들지 않게 한다.

### IFVERSE 10분 영상 (우주를 고른 주제)
주제를 넣을 때 우주(`verse`)를 고르면 10분 가로 영상(1920×1080, 24fps)으로 만든다.
- **우주 목록:** `studio/auto/verses.json`(우주 → Lemo 스타일 → 기반 프로젝트). `ready: true` 인 우주만 받는다. 기반 폴더에는 부품 설명 `KIT.md` 와 연출 문법 `TREATMENT.md` 가 있다.
- **대본** (`prompts/script-long.md`): `narration.json`(90~115문장), `acts.json`(막 5~7개), `PLAN.md`, `FACTS.md`, `score.json`(음악 분위기), `youtube.json`. 드라마 다섯 요소(원하는 것·대가·맞서는 인물과 대립·반전·마지막 선택)를 지킨다.
- **그림:** 막마다 Claude 를 한 번씩 부른다(`prompts/visual-act.md`). 막이 끝날 때마다 check 를 돈다. 멈추면 그 막부터 이어서 한다(`actsDone`). 그다음 썸네일 시안 셋(`prompts/thumbs.md`, `tools.mjs thumbs`)을 만들고 효과음 시각(events)을 뽑는다.
- **AI 검토** (`prompts/review-long.md`): 막마다 한 장씩 모은 그림을 보고 썸네일 하나를 고른다 → `out/thumbnail.png`.
- **올리기:** 영상을 올린 뒤 `thumbnails.set` 으로 썸네일을 넣는다(채널 인증이 없으면 기록만 남긴다). 설명에는 acts.json 의 막 제목으로 챕터를 붙인다. `keepFiles` 가 false 면 올린 뒤 큰 중간 파일을 지운다.
- **멈춤:** 대본 승인 때 `stopAfter`(예: `"voice"`)를 주면 그 단계가 끝난 뒤 사람 확인으로 멈춘다.
- **관련 파일:** 썸네일·제목 규칙 `studio/auto/thumbnail-guide.md`, 주제 후보 `studio/auto/topic-bank.md`.

## YouTube 연결 (`studio/youtube.mjs`)

- Google Cloud 의 "데스크톱 앱" OAuth 클라이언트 JSON 을 자동화 탭에서 넣고 [Google 계정으로 연결]. 브라우저에서 로그인하면 임시 로컬 서버(127.0.0.1, 빈 포트)가 응답을 받는다(PKCE).
- 권한: `youtube.upload`, `youtube.readonly`. 로그인 정보는 `.secrets/youtube/`(권한 600)에만 둔다.
- 이어 올리기(8 MiB 조각, 끊기면 받은 데부터 다시). 같은 최종본(sha256)은 두 번 올리지 않는다(“다시 올리기”로만).
- 동의 화면은 "프로덕션"으로 게시했다(2026-12-06, 앱 이름 `mini-note-video`). 브랜딩의 홈페이지·개인정보처리방침·약관은 `site/`를 GitHub Pages(https://mini-note.github.io/)에 올린 것이다. 앱 이름에는 YouTube·YT 같은 말을 넣지 않는다(YouTube 브랜드 규정).
  - 검증(verification)은 받지 않아 로그인할 때 "Google에서 확인하지 않은 앱" 화면이 나온다 → [고급] → [mini-note-video(으)로 이동].
  - "테스트" 상태로 두면 "테스트 사용자"에 본인 계정을 넣어야 하고 7일마다 다시 연결해야 한다.
- 연결이 끊긴 채로 자동 제작이 끝나면 "완성(올리기 대기)"으로 남는다. 다시 연결한 뒤 [올리기].
