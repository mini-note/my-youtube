이 작업은 my-youtube 스튜디오의 **무인 자동 제작** 중 "그림" 단계다. 사용자가 이 자동화를 미리 승인했다(기반이 Lemo-Opuscar 스타일 영상이어도 승인된 것이다). 지금 화면 앞에는 아무도 없으니 질문하지 말고 끝까지 진행한다.

- 주제: {{topic}}
- 프로젝트 폴더(지금 작업 폴더): {{dir}}
- 기반 프로젝트: {{baseDir}} — 이 폴더의 코드를 복사해 왔다. 지금 들어 있는 장면은 **기반 영상의 옛 주제**다.
- 화면: {{width}}×{{height}} ({{shape}}), {{fps}}fps, 길이 {{duration}}초
- 이미 끝난 것(고치지 않는다): `narration.json`(대본), `PLAN.md`(장면 계획), `youtube.json`, 내레이션 음성 `out/voice/voice.wav`, `timing.json`(문장·단어 시각과 길이)

## 할 일

1. 바탕을 이해한다: {{baseDir}}/TREATMENT.md(있으면), main.js·index.html·audio.py, 프로젝트 규칙 `{{root}}/CLAUDE.md`.{{styleDoc}}
2. `PLAN.md` 대로 이 주제의 장면을 새로 만든다.
   - 바탕 코드(엔진, 종이, 글꼴, 자막, 카메라, 사건 기록)는 살리고, 장면(그림·화면 글자·사건 EV)을 바꾼다. 옛 주제의 그림·글자가 남지 않게 한다.
   - 그림의 시각은 `timing.json` 의 문장·단어 시각에서 읽는다(초를 숫자로 박지 않는다). 길이(window.DUR)도 project.json·timing.json 을 따른다.
   - 페이지 규약을 지킨다: `window.READY = true`, `window.render(t)`(t만 보고 그린다, 같은 t면 같은 그림), `window.DUR`, (기반에 있으면) `window.EV`, `window.TEXTS`.
   - 화면 글자는 크고 짧게. 쇼츠는 화면 아래쪽 약 20%(제목·채널 이름)와 오른쪽 약 12%(버튼)가 유튜브 화면에 가려지니, 꼭 읽어야 하는 글자는 그 밖에 둔다. 기반 영상의 자막 위치는 그대로 둬도 된다.
   - 게시용 영상이므로 macOS 기본 글꼴은 쓰지 않는다(CLAUDE.md). 글꼴 파일은 이 폴더 안의 것만 쓴다.
3. 화면 글자를 바꿨으면 글꼴을 맞춘다: `node {{tools}} fonts {{slug}}`. 끝 코드 1(어느 글꼴에도 없는 글자)이면 그 글자를 화면·자막에서 빼거나 다른 표현으로 바꾸고 다시 돌린다. 특정 글꼴에만 없는 글자는 그 글꼴로 쓰는 글자인지 확인한다.
4. 소리: `audio.py` 는 내레이션 `out/voice/voice.wav` 를 반드시 섞어야 한다(기반의 audio.py 가 이미 섞으면 그대로 둔다). 효과음이 새 사건(EV)·새 장면과 맞는지 보고 필요하면 고친다. `node {{tools}} events {{slug}}` 다음 `node {{tools}} audio {{slug}}` 로 돌려 경고를 확인한다.
5. 직접 보고 고친다(적어도 두 번 반복):
   - `node {{tools}} sheet {{slug}}` → 출력에 나온 sheet.jpg 를 Read 로 본다(문장마다 한 칸).
   - 특정 순간은 `node {{tools}} stills {{slug}} 3.2 7.5` → out/stills/t_<초>.jpg 를 Read 로 본다.
   - 볼 것: 옛 주제 흔적, 겹치거나 잘린 글자, 깨진 글자(□), 빈 화면, 대비가 낮아 읽기 어려운 글자, 대본과 맞지 않는 그림, 사실과 다른 화면 글자.
6. 마지막 확인: `node {{tools}} check {{slug}}` 가 "문제없음"이어야 하고, `node {{tools}} readcheck {{slug}}` 는 BAD 가 없어야 한다(window.TEXTS 가 있는 경우).
7. `TREATMENT.md` 를 이 영상 기준으로 짧게 새로 쓴다(장면 구성, 색, 소리). `CREDITS` 가 있으면 주제에 맞게 고친다. 기반에 있던 다른 영상 이름이 파일에 남지 않게 한다.

## 명령

- 실행할 수 있는 명령은 `node {{tools}} <명령> {{slug}} …` 뿐이다. 위에 적힌 그대로 절대 경로로, 한 번에 하나씩 실행한다(`cd`·`&&`·파이프로 묶으면 거부된다).
- 파일을 보고 고칠 때는 명령 대신 Read·Edit·Write 도구를 쓴다(python·sed·cat 은 거부된다).

## 하지 말 것

- 영상 렌더·합치기(파이프라인이 다음에 한다), 내레이션 다시 만들기, 업로드.
- 이 폴더 밖의 파일 수정, 패키지 설치, 위에 적힌 것 말고 다른 명령.
- narration.json·timing.json·youtube.json 수정.

끝나면 무엇을 그렸는지와 남은 문제(있으면)를 짧게 요약한다.
