# 관측루페 「지구와 우주」 부품 설명서 (Lemo `flat-space-explainer`, 캔버스 2D)

짙은 밤하늘색 바탕에 단색 면(그림자 한 단계)과 단단한 두 겹 링 빛으로 천체와 사람을 그린다. 한 화면 안은 실제 비율이고, 오른쪽 아래 계기판이 시야 폭과 흐른 시간을 읽는다. 렌즈 눈의 관측자 '루페'가 안내한다.
연출 문법은 `TREATMENT.md`. 편마다 이 폴더를 복사해 `film/act*.js`(막)와 `film/thumbs.js`(썸네일)만 새로 쓴다. kit/ 는 그 편 폴더 안에서 더하거나 고쳐 써도 된다.
지도는 Natural Earth(공개 도메인), 글꼴은 Pretendard·Jost·Black Han Sans(OFL), 소리는 합성과 mgaudio 의 VCSL(CC0) 샘플이다.

## 1. 파일과 규약
- `index.html` → `film/main.js`: timing.json·narration.json 을 읽고, acts.js 순서대로 `film/<막>.js` 의 `build(add, K, F)` 를 부른다.
  - 화면 계약: `window.render(t)`, `DUR`, `EV`(효과음 사건), `TEXTS`(화면 글자).
  - `?test=frames` 부품 시험(film/test.js), `?thumb=1..3` 썸네일.
- 막 파일:
  ```js
  import { C } from '../kit/flat.js';
  import * as B from '../kit/bodies.js';
  import * as G from '../kit/ground.js';
  import * as SC from '../kit/scale.js';
  export function build(add, K, F) {
    const { S, E, wd, ev, chapter, ident, clock, fact, myth, big, title, seg, eo, spr, roll, track } = K;
    add(S('l3') - .4, { bg: 'night', cam: {...}, fov: 1.3e7, draw(D, u, t) {...}, lupe: {...} }, { type: 'ring', at: [x, y] });
  }
  ```
- `add(t0, 숏, 넘김)`: t0 초부터 다음 숏의 t0 까지 이 숏을 그린다. 막끼리 시각이 겹치면 안 된다.
- **결정적 그리기:** 같은 t 면 같은 그림. `Math.random` 금지(`K.hash`, kit/flat.js `rng(seed)`). draw 안에서 무거운 계산을 되풀이하지 않는다(모듈 위에서 한 번).
- **스타일 규칙:** 그라데이션·흐림·외곽선·그림자 효과·반투명 금지. 물체 = 바탕색 + 그림자 한 단계(`shade`, `twoTone`). 빛나는 것 = 두 겹 링(`halo`). 해 노랑(C.sun)은 '여기를 봐'에만 쓰고 바탕으로 쓰지 않는다. 순검정·순흰색·회색 없음.

## 2. 시간
- `S('l12')`·`E('l12')`: 문장 l12 를 읽기 시작하는 초와 끝나는 초. `wd('l12', '달이')`: 그 낱말을 말하는 초(`wd(id, 낱말, true)` 는 끝).
- 숏 경계는 문장·낱말 시각에 맞춘다. 숏 하나는 4~8초.
- 숏 안의 시각 `u` = 숏 시작부터 센 초, `t` = 영상 전체 초. 열쇠는 u 로 적는다.
- 도우미: `track([[0, a], [3, b]])(u)`(넘침 없이 잇기, 수·배열), `seg(t, a, b)`, `eo`, `eio`, `ei`, `spr(t, t0)`(스프링, 넘침 한 번), `wob`, `env`, `roll(u, t0, d, 처음, 끝)`(숫자 굴리기).
- `ev(t, '이름', {...})`: 효과음 사건(§8).

## 3. 숏과 카메라 (film/film.js 맨 위 설명이 원본)
```js
{ bg: 'night',                                   // night deep day dusk 또는 '#색'. 밝은 바탕이면 light: true (글자 밑에 판)
  cam: { at: [[0,[960,540]], [6,[1000,520]]],    // 화면 가운데에 올 세계 점(열쇠, u 초)
         zoom: [[0, 1], [6, 1.3]] },             // 확대 배율(로그로 잇는다: 1 → 100 도 고르게)
  fov: 1.274e7,                                  // 화면 폭이 실제 몇 m 인가(계기판). 줌과 함께 바뀌면 [[u, m], …]
  draw(D, u, t) { … },                           // 그리기 (아래 '그리기 판')
  after(D, u, t) { … },                          // 루페 위에 더 그릴 것(있으면)
  lupe: { at: [[0,[1500,700]]], size: 220, keys: {…} } }   // 루페(화면 좌표). keys 는 §6
```
- **세계 좌표:** zoom 1 에서 세계 1 = 화면 1px. 한 숏 안의 물체는 한 세계 좌표에 놓는다.
- **시차 층:** `D.layer(f, fn)` 의 f 가 카메라를 얼마나 따르는가다. 별 .18, 먼 것 .3~.45, 주인공 물체 .75~1, 루페 1(화면). 멀리 있는 하늘·산은 작은 f.
- **카메라 문법:**

  | 움직임 | 뜻 | 쓰는 곳 |
  |---|---|---|
  | 로그 줌으로 링·렌즈를 뚫고 들어가기 | 크기 한 단계 아래로 | 크기가 바뀔 때, 막이 바뀔 때 |
  | 아주 가까이에서 물러나기 | 누가, 어디인지 드러내기 | 훅, "이게 진짜 크기" |
  | 2~5% 천천히 밀기 | 주목, 읽는 시간 | 숫자·이름표를 읽을 때 |
  | 움직이는 것 따라가며 물러나기 | 이동, 걸리는 시간 | 빛이 가는 길, 날아가는 것 |
  | 화면 속 돋보기(SC.inset) | 너무 작은 것 | 궤도 높이, 작은 부분 |
  | 같은 모양 잇기 | 같은 것을 두 크기로 | 점 하나가 행성이 된다 |
  | 구름 띠 넘김 | 경계 넘기 | 하늘 ↔ 우주, 땅 ↔ 하늘 |

  - 주인공 물체는 결정적 순간에 화면 높이의 1/3 이상. 글자는 빈 1/3 에.
  - 같은 구도를 연달아 쓰지 않는다. 숏마다 카메라가 천천히라도 움직인다.
- **넘김(add 의 셋째 값):**
  - `{ type: 'cut' }` 기본. 막 카드 뒤나 같은 크기 단계 안에서만.
  - `{ type: 'ring', at: [x, y], d: 1.2 }`: 앞 숏의 화면 점 at(보통 `D.ring` 으로 잠근 링)으로 뛰어든다. 앞 세계가 커지며 밀려나고 새 숏이 링 안에서 자란다. **at 은 앞 숏이 그 링을 그린 화면 좌표와 같아야 한다**(앞 숏 카메라를 세계=화면으로 두면 계산이 쉽다).
  - `{ type: 'lens', at, d }`: 같은 꼴, 테가 렌즈(루페의 렌즈 속으로 → at 은 앞 숏 `D.lupeLens()`).
  - `{ type: 'out', at, d }`: 물러나기. 앞 세계가 새 숏 안의 점 at 으로 줄어든다(지구 → 태양계 같은).
  - `{ type: 'cloud', d: 1.1 }`: 구름 띠가 덮었다 걷힌다.
  - 넘김 효과음(dive, cloud)은 저절로 붙는다. 크로스페이드·검은 화면은 없다.

## 4. 그리기 판 D (draw(D, u, t) 의 D)
- `D.g`: 캔버스 2D. `D.layer(f, (L) => {...})` 안에서는 그 층의 세계 좌표로 그린다(L.z = 그 층 배율).
- `D.at([x, y], f)` 세계 점 → 화면 점, `D.size(r, f)` 세계 길이 → 화면 길이, `D.screen((g) => {...})` 화면 좌표로 그리기.
- `D.stars(seed, n=180, f=.18)`: 별밭(끝없이 이어진다, 반짝임은 천천히).
- `D.label([x, y], f, 'MOON', '달', { t0, t1, dx: 70, dy: -80 })`: 이름표(작은 영문 꼬리표 + 크림색 한 줄 + 지시선). t0(u 초)부터 닦여 들어오고 t1 에 나간다. dx·dy 로 붙는 쪽을 정한다(음수면 왼쪽·위). 꼬리표는 영문 대문자 짧게(없어도 된다: null).
- `D.ring([x, y], f, r, { t0, tag, text, dx: 1|-1 })`: 다음 목적지 링(해 노랑 원 + 점선 바깥 링, 스프링으로 잠김). 돌려주는 값 = 링의 화면 좌표(다음 숏 넘김의 at). 잠기는 순간 `ev(t, 'lock')`.
- `D.sight(A, B, t0, { dur: .7, col })`: 시선 점선(화면 좌표 A → B, 점이 하나씩 튀어나와 흐른다). A 는 보통 `D.lupeLens()`. 시작에 `ev(t, 'sight', { n: 12, dur: .7 })`.
- `D.lupeLens()`: 이 숏 루페 렌즈의 화면 좌표.

## 5. 부품
### 천체 (kit/bodies.js) — 모두 (g, x, y, r, o), 빛은 `o.sun = [x, y]` 방향(빛이 오는 쪽), `o.phase` 0 보름 ~ 1 반달 ~ 1.8 그믐
- `B.earth(g, x, y, r, { lon: 127, lat: 25, sun, phase, clouds: seed|false, cloudT: t, ice, lights: 0..1, mark: [{lon, lat, col, r}] })`: 실제 대륙(Natural Earth). lon·lat 은 원판 가운데 경위도(한국을 보이려면 lon 127, lat 25~35). `cloudT: t` 로 구름이 흐른다. lights 는 밤쪽 도시 불빛. 돌려주는 값의 `at(lon, lat)` 으로 지구 위 점의 화면 자리.
- `B.earthAt(x, y, r, { lon, lat }, 경도, 위도)` → [화면 x, y, 보임(>0)]: 지구 위 한 점(링·이름표 자리).
- `B.koreaMap(g, [x, y, w, h], { lon0, lon1, lat1 })` → { at(lon, lat) }: 한반도 지도(평면). `B.CITY.서울` 처럼 도시 경위도(서울 인천 부산 대구 광주 대전 제주 강릉 평양).
- `B.moon(g, x, y, r, { sun, phase, craters })`, `B.sun(g, x, y, r, { glow })`, `B.planet(g, x, y, r, 'mars'|'venus'|'jupiter'|'saturn'|'neptune'|'mercury'|'rock', { sun, phase })`.
- `B.galaxy(g, x, y, R, { tilt, sq, seed })`, `B.orbit(g, x, y, rx, ry, rot, col, { from, to, dash })`, `B.asteroid(g, x, y, r, seed)`, `B.blackHole(g, x, y, r, u)`, `B.comet(g, x, y, r, [dx, dy])`, `B.satellite(g, x, y, s, rot)`, `B.marker(g, x, y, r, col)`(너무 작은 것).
- **태양 활동·우주 날씨:** `B.flare(g, x, y, r, u, k, ang)`(해 가장자리 고리 불꽃, 해와 같은 x·y·r), `B.cme(g, x, y, r, ang, seed)`(퍼져 나가는 플라스마 구름: 위치를 track 으로 옮기고 r 을 키운다), `B.magnetosphere(g, x, y, r, 해쪽방향(라디안), squeeze 0..1, { t })`(지구 둘레 자기장 점선, 폭풍이면 해 쪽이 눌린다), `B.aurora(g, x0, x1, 아랫단y, 높이, t, 'red'|'green'|'mix', k)`(오로라 커튼: 하늘 층에, 산·도시보다 먼저 그린다).
- **실제 비율 참고:** 지구 반지름 6,371 km, 달 1,737 km(지구의 0.273), 지구-달 384,400 km(지구 반지름의 60.3배), 해 반지름 696,000 km(지구의 109배), 지구-해 1억 4,960만 km. 화면 폭 1920px 에 지구 반지름 r px 이면 fov = 1920 / r × 6.371e6 m.

### 사람 크기 (kit/ground.js) — 세계 좌표, zoom 1 = 화면 그대로
- `G.sky(g, 'day'|'dusk'|'dawn'|'night', { horizon: 700 })`: 하늘(계단 띠). 먼 층(f .2)에 그린다.
- `G.skyClouds(g, seed, n, { drift: t * 14 })`: 하늘 구름 알약.
- `G.seoul(g, { y: 760, night, lights: 1, tower: 1180, spire: 1640 })`: 서울(능선·남산 탑·높은 탑·아파트 창문·한강·다리). night 이면 창문 불빛, `lights` 0..1 로 켜진 창문 비율(정전 연출: track 으로 줄인다).
- `G.coast(g, level 0..1, { horizon: 620, hi: 560, lo: 760 })`: 비탈진 갯벌 바닷가. level 이 바뀌면 물가가 옆으로 움직인다. 방파제 눈금.
- `G.hills(g, y, col, colD, seed)`, `G.tree(g, x, y, h)`, `G.windowFrame(g, x, y, w, h, (g) => {바깥})`(방 안에서 창밖 보기).
- `G.person(g, x, y, h, pose, { body: 'adult'|'child', top, low, hair, long, flip, phase, mood })`: 평면 사람(발끝 x, y, 키 h). 머리와 몸통은 목으로 이어진다. 'walk' 는 두 팔이 서로 반대로, 같은 쪽 다리와도 반대로 흔든다(먼 팔은 몸 뒤). `phase` 를 시간에 따라 올린다.
  - `arms: [뒤 팔, 앞 팔]`(각도, 라디안)로 포즈의 팔만 바꾼다. 누운 사람·안은 사람처럼 g.rotate 로 돌린 사람은 팔 끝이 바닥 밑이나 다른 사람 몸을 뚫고 나가지 않는지 스틸로 본다. 아이를 안을 때는 아이를 그린 뒤 앞 팔을 아이 등 위에 굽혀 그린다(#0003 2막 `hugArm` 참고). 'hold' 포즈를 눕히면 앞 팔이 천장으로 곧게 선다.
  - pose: `stand up point walk sit wave hold`. walk 는 `phase: t * 1.6` 으로 걷는다(자리 이동은 x 를 track 으로).
  - mood: `calm wow worry smile`(입 모양). 편마다 옷 색을 바꾼다.
  - `ear: 0..1`(뒤 팔을 굽혀 손을 귀에 댄다, 걷기와 함께 쓸 수 있다), `back: true`(뒷모습, 얼굴 없음: 창밖을 볼 때).

### 크기·거리 도구 (kit/scale.js) — 화면 좌표(`D.screen` 안에서, 또는 D 의 도우미로)
- `SC.tape(g, A, B, k, { text, ticks })`: 줄자(k 0..1 로 풀린다).
- `SC.inset(g, sx, sy, x, y, r, k, (g, s) => {...})`: 돋보기(화면 속 화면). 안쪽은 (0,0) 가운데.
- `SC.bars(g, x, y, w, [{ name, v, col }], k)`: 크기 비교 막대.

### 이 편의 부품 (kit/sky-seoul.js) — #0005 「떠오르는 서울」, 맨 위 설명이 원본
`import * as X from '../kit/sky-seoul.js'`. 물건은 (g, x 가운데, y 바닥, s 폭, o). 쓰는 본보기는 `film/act1.js`.
- `X.slab(g, x, y, w, { night, lights })`: 떠 있는 서울(y = 윗면 높이). `X.field(g, { y })` 들판, `X.withHole(g, x, y, w, () => slab…)` 땅의 구멍에서 솟는 서울.
- `X.ruler(g, { x, y0, ppk, max })`(ppk = 1km 픽셀), `X.yOf(km, { y0, ppk })`, `X.level(g, x0, x1, y)` 점선, `X.mountain(g, cx, y0, 높이px, 폭px, { kind: 'everest'|'halla'|'andes' })`, `X.houses`, `X.skyBands(g, { y0, ppk })`·`X.skyAt(km)` 높이별 하늘색, `X.cloudSea`, `X.puff`.
- `X.room(g, { pal: 'cold'|'day'|'dusk'|'night', pot: 'frozen'|'boil'|'plain'|null, frost: 0..1, inside(g, win), people(g), onTable(g), t })`: 지우네 거실. 자리는 `X.ROOM`(창·식탁·냄비·의자·사진). 9km 창밖은 `X.out9(g, win, t, dx)`. l1 카메라: at [960,540]→[900,470], zoom 1→1.2.
- `X.pot`(state), `X.potTop`, `X.bowlTop`, `X.chop`, `X.steam`, `X.burner`(돌려주는 y 에 냄비), `X.bag`(puff), `X.cup`(level, boil), `X.plane`·`X.heli`(y = 몸통 가운데), `X.bus`, `X.frost`·`X.fern`·`X.crystal` 성에, `X.cliff`·`X.road`·`X.cityRow`·`X.apt` 땅 끝과 건물.
- `kit/ramen.js`(4막): `fam(g, 'jiwoo'|'mom'|'dad', x, y, h, pose, { arms: [뒤, 앞] })` 겉옷 입은 지우네(팔은 각도 또는 손이 닿을 점), `cutPot` 냄비 단면, `tempBoard` 판 온도계(돌려주는 값 = 온도 → y), `brick` 꼿꼿한 면, `flames`, `bottle`. 거실에서 어른 키 620·아이 440, 앉으면 y = 850 + 70 × h/180(아이는 52).
- `kit/wind.js`(5막, 맨 위 설명이 원본): `gust` 달리는 바람 줄(k 0..1 로 세기), `beltEarth` 지구를 감는 제트기류(뒤쪽 → `B.earth` → 앞쪽), `flatMap(lon0, lat0, 위도 1도 px)` 한국·일본 평면 지도(`at`, `fill(g, 색)`), `sky9` 9km 하늘, `top` 위에서 본 떠 있는 서울, `mask` 산소마스크, `jet` 위에서 본 여객기, `bendTree` 휘는 나무.

### 루페 (kit/lupe.js) — §6

## 6. 루페
- 산호색 달걀꼴 몸, 렌즈 눈, 민트 귀 지느러미. 말하지 않는다. 숏의 `lupe: { at, size, keys }` 로 둔다(화면 좌표, 크기 180~280).
- **keys(열쇠는 u 초):** `look: [[0,[x,y]], …]`(-1..1), `smile`, `wide`(놀람), `zoom`(렌즈 통이 나옴 = 확대해 봄), `point: [[u, [화면x, 화면y]] | null]`(오른팔로 가리킴), `armL`/`armR`(라디안), `hop: [u, …]`(깡충), `blink: [u, …]`(더 깜박임), `tilt`, `blush`.
  - 깜박임과 둥실은 저절로. `zoom` 할 때 `ev(t, 'servo')`, `hop` 에 `ev(t, 'pop')`.
- 자리: 화면 오른쪽 아래(계기판)와 왼쪽 아래(자막)를 피한다. 보통 오른쪽 가운데나 왼쪽 위·가운데.
- 루페가 보는 곳으로 카메라가 간다(루페가 먼저 보고, 시선 점선을 쏘고, 링이 잠기고, 뛰어든다).
- 썸네일의 '큰 얼굴'은 놀란 루페: `lupe(g, x, y, 700, { wide: 1, look: [...] })`.

## 7. 화면 글자 (film/core.js, 화면 좌표·전체 초) — 자막은 엔진이 narration.json 으로 그린다(왼쪽 아래)
- `chapter(t0, t1, '2막', '1시간 뒤', '바다가 조용해진다')`: 막 카드(원이 열리며 화면 전체, 4.5초쯤: 열리고 닫히는 시간은 읽는 시간에서 빠진다). 아래 장면 컷은 카드 뒤에 숨긴다. 첫 막은 훅 뒤에.
- `clock(t, '1시간 뒤')`: 계기판 '흐른 시간'(다음 clock 까지). 시간 글은 한글로만('7분 50초 뒤', '하루 뒤', 그 전은 '10초 전'), 'T+' 기호는 쓰지 않는다. `clock(t, null)` 로 감춘다. 계기판은 언제나 밤색 판 위에 그려진다(밝은 그림이 지나가도 읽힌다). 시간 사다리가 없는 편은 크기 이름('지구 크기')을 써도 된다.
- `ident(t0, { no: '#0007', verse: '지구와 우주' })`: 채널 「관측루페」 인트로(1.7초, 루페가 튀어 올라 눈을 뜨고 '관측루페' 글자가 선다). 첫 막의 훅 바로 뒤에 한 번.
- `big(t0, t1, '1/3', '남짓', { x, y, tag: '물 높이 차이', size })`: 큰 숫자 하나(굴리려면 value 에 `(t) => …`). 한 화면에 하나.
- `fact(t0, t1, 'NASA')`: 「실제 과학」 딱지(왼쪽 위). 실제 사실을 말하는 동안에만.
- `myth(t0, t1, '달이 없으면 바다가 쏟아진다?', strikeAt)`: 흔한 오해(위 가운데) → strikeAt 에 줄이 그어진다.
- `title(t0, t1, '제목', '한 줄')`: 끝 제목. 한 줄은 `관측루페 #번호`.
- `overlay((g, t) => {...})`: 그 밖의 화면 덧그림. 글자를 그리면 `K.note(id, 글, [x, y, w, h])` 로 알린다.
- 읽는 시간(readcheck 기준): 글자 수 / 5 + 1초쯤, 들어오고 나가는 0.7초는 빼고 센다. 이름표·숫자는 1.8초 넘게, 오해 문장은 5초, 끝 제목은 6.5초 넘게 보이게 한다. 내레이션을 그대로 옮기지 않는다. 계기판 `fov` 는 숏마다 맞게.
- 밝은 바탕(day, dusk, 구름)에서는 숏에 `light: true` 를 준다(자막·이름표·큰 숫자가 밤색 판/글자로 바뀐다).

## 8. 효과음 사건 (`ev(t, 이름, {...})` → kit/sfx.py)
- **루페·장치:** `blink servo(up) click lock pop tick sight(n, dur) ring`.
- **장면:** `whoosh(d) dive(d) cloud vanish appear sparkle chime bell strike`(dive·cloud 는 넘김에 저절로, chapter·ident·big·myth·clock 도 저절로).
- **자연:** `boom rumble(d) wave splash wind(d) thunder heartbeat`.
- **강조:** `hit(kind: timp|glock|harp)`.
- **무음:** `silence(d)` 동안 음악과 배경을 끈다. 한 편에 두세 번, 결정적 순간 앞에만.

## 9. 음악 (score.json, kit/score.py)
- `sections`: `{from:'l1', to:'l9', mood}`. mood 는 `open space wonder earth bright calm tension danger sad hope ending silence` 가운데 하나다.
  - open 첫 훅 · space 우주(패드, 드문 글로켄) · wonder 크기에 놀람(하프 분산화음) · earth 지구·사람 크기(마림바 걷기 + 피치카토) · bright 신나는 발견 · calm 쉬어 가기 · tension 위험이 다가옴 · danger 큰 사건 직전 · sad 잃는 것 · hope 다시 일어섬 · ending 끝.
- `ambience`: `{from, to, kind}`. kind 는 `space wind sea city night rain quiet none` 가운데 하나다.
- 크기·시간 단계마다 앞에 서는 악기가 바뀐다. 음형과 조는 편(폴더 이름)마다 저절로 달라진다.

## 10. 썸네일 (film/thumbs.js)
- `F.renderSpec(숏, u, (g) => {...})` 로 장면을 그리고 g 위에 글자를 올린다(자막·계기판 없이).
- 글자는 `TK.title tag badge ring arrow split punch`(kit/thumbkit.js). 큰 얼굴은 놀란 루페. 반반 비교는 `TK.split`.
- 규칙: `studio/auto/thumbnail-guide.md`.

## 11. 확인
- `check` → `sheet --act <막>` → `stills <초>…` 로 직접 본다.
- **볼 것:** 글자가 물체·루페·계기판과 겹치지 않는가, 밝은 바탕에서 읽히는가(light), 링 넘김 at 이 링 자리와 맞는가(뛰어들 때 엉뚱한 곳으로 가지 않는가), 한 화면 안의 비율과 fov 가 맞는가, 같은 구도가 이어지지 않는가, 빈 화면이 없는가.
