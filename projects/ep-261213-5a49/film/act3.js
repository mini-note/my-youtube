// 3막 — 방패가 눌린 새벽 (l30~l48). 태양 구름이 해-지구 길을 건넌다(시계가 굴러간다) → 1859년 17시간 36분, 초속 2,000 km(서울~부산 1초 미만) →
// 지구에 링 → 자기권: 구름이 부딪혀 해 쪽 방패가 눌린다 → 새어 든 알갱이가 극으로 → 극 위 오로라 고리 → 띠가 남쪽으로 →
// 1859 동아시아 기록 → 서울 → 대기 단면(붉은 빛 200 km 위, 초록은 아래) → 물러나 멀리 서울에선 꼭대기만 보인다.
import { C, sparkle, line } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as SC from '../kit/scale.js';
import * as ST from '../kit/storm.js';

const D2R = Math.PI / 180, KX = Math.cos(37 * D2R);
const EARTH = (r) => 1920 / r * 6.371e6;
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
// 카메라(세계 점 at, 배율 z)가 세계 점 p 를 화면 어디에 두는가
const scr = (p, at, z) => [(p[0] - at[0]) * z + 960, (p[1] - at[1]) * z + 540];
function mapBox(lon0, lon1, lat0, lat1, sc, cLon, cLat, cx = 960, cy = 540) {
  const bx = cx - (cLon - lon0) * KX * sc, by = cy - (lat1 - cLat) * sc;
  return { box: [bx, by, (lon1 - lon0) * KX * sc, (lat1 - lat0) * sc], o: { lon0, lon1, lat0, lat1 }, at: (lon, lat) => [bx + (lon - lon0) * KX * sc, by + (lat1 - lat) * sc] };
}
const SEOUL = B.CITY.서울, BUSAN = B.CITY.부산, POLE = [-72, 80];
const SHINGU = [135.99, 33.72], LUAN = [114.65, 37.88];

// ── 해-지구 세계(2막과 같은 자리): zoom 1 에서 화면 폭 1.8e11 m. 해는 왼쪽, 지구는 1억 4,960만 km 오른쪽(점)
const FOV_SE = 1.8e11, AU = 1.496e11 * 1920 / FOV_SE, SUNP = [182, 560], EARTHP = [182 + AU, 560], SUNR = 6.96e8 * 1920 / FOV_SE;
// 태양 구름: 흐른 시간 h(시간)에 따라 앞면이 해 곁(2막 끝 자리)에서 지구 앞까지. 멀어질수록 퍼진다
const cmeR = (h) => 16 + 150 * h / 17.6;
const cmeFront = (h) => SUNP[0] + 36 + (AU - 46) * h / 17.6;
const cmeC = (h) => [cmeFront(h) - .7 * cmeR(h), SUNP[1]];

// ── 자기권 세계: 지구(밤쪽 오른쪽) + 자기장 점선, 해는 왼쪽
const MX = 1150, MY = 560, MR = 80, MV = { lon: 60, lat: 18 }, CMR = 430;
const fieldFront = (sq) => MR * 5.15 * (1 - .35 * sq);
const contactX = (sq) => MX - fieldFront(sq) - CMR * .62;

// ── 대기 단면 세계: 1 km = 1.6 px(zoom 1 에서 화면 폭 1,200 km). 지구 반지름 실제 비율, 커튼은 둥근 땅의 꼭대기(900, 960)
const PK = 1.6, FOV_X = 1.2e6, RX = 6371 * PK, CUR = [900, 960], GC = [900, 960 + RX];
const THS = 1900 / 6371,SEOUL_X = [GC[0] + RX * Math.sin(THS), GC[1] - RX * Math.cos(THS)];   // 커튼에서 1,700 km 떨어진 서울
const TAN_END = [CUR[0] - 140, SEOUL_X[1] - (SEOUL_X[0] - CUR[0] + 140) * Math.tan(THS)];        // 서울의 지평선(접선): 커튼 자리에서 약 290 km 높이

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, seg, eo, spr, track, env, note, overlay, UI } = K;

  // 막 카드(앞 막 문장이 끝나는 자리에서 열려 l30 을 덮는다)
  const ch0 = E('l29') - .7, ch1 = ch0 + 5.35;
  chapter(ch0, ch1, '3막', 'T+17시간 36분', '방패가 눌린 새벽');

  // 흐른 시간(이 이야기의 가정, 1859년과 같은 17시간 36분): 카드가 걷히면 T+1시간에서 굴러 '닿습니다'에 도착
  const hit = wd('l36', '닿습니다');
  const storyH = track([[ch1 - .3, 1], [S('l32'), 6], [E('l32'), 11.5], [E('l33'), 13.5], [S('l35'), 15], [E('l35'), 17], [hit, 17.6]]);
  { let last = ''; for (let t = ch1 - .2; t < E('l35'); t += 2.6) { const s = `T+${Math.floor(storyH(t))}시간`; if (s !== last) { clock(t, s); last = s; } } }
  clock(hit, 'T+17시간 36분');

  // 큰 숫자 두 덩이('17시간 36분'). 숫자는 Jost, 단위는 Pretendard
  const bigPair = (t0, t1, parts, tag, x = 960, y = 270) => {
    ev(t0 + .05, 'pop');
    overlay((g, t) => {
      const a = env(t, t0, t1, .5, .3); if (a <= 0) return;
      const size = 150; g.font = `700 ${size}px "Jost"`; const nw = parts.map((p) => g.measureText(p[0]).width);
      g.font = `700 ${size * .38}px "Pretendard"`; const uw = parts.map((p) => g.measureText(p[1]).width + 18);
      const gap = 36, Wd = nw.reduce((s, v, i) => s + v + uw[i], 0) + gap * (parts.length - 1); let x0 = x - Wd / 2; const X0 = x0;
      parts.forEach((p, i) => { UI.bigNumber(g, x0, y, p[0], p[1], a, i ? { align: 'left' } : { align: 'left', tag }); x0 += nw[i] + uw[i] + gap; });
      note('big', `${parts.map((p) => p.join('')).join(' ')} ${tag}`, [X0 - 20, y - size * 1.05, Wd + 40, size * 1.3], a < 1);
    });
  };

  // 해-지구 그림: 빈 길(점선), 해, 태양 구름, 지구 점
  const spaceSE = (D, t, o = {}) => {
    D.stars(41, 200);
    const h = storyH(t), [cx, cy] = cmeC(h), r = cmeR(h);
    D.layer(1, (L) => {
      const g = D.g, z = L.z;
      line(g, [[SUNP[0] + SUNR * 3, SUNP[1]], [EARTHP[0] - 12 / z, EARTHP[1]]], C.n3, 3 / z, [3 / z, 14 / z]);
      B.sun(g, SUNP[0], SUNP[1], SUNR, { glow: 2.2 });
      if (o.trail) ST.speedTrail(g, cx, cy, r, 0, r * 2.4, t, o.trail);
      B.cme(g, cx, cy, r, 0, 5);
    });
    D.screen((g) => { const e = D.at(EARTHP); B.marker(g, e[0], e[1], 7, C.blue); });
    return { h, c: [cx, cy], r };
  };

  // 1) l30~l31 — (카드 뒤에서 시작) 해-지구 전체: 구름이 길의 1/3 까지. 보통은 1~3일
  const a1 = S('l30') - .4, end1 = S('l32') + .3 - a1, z1 = [[0, 1], [end1, 1.03]], uU1 = Math.min(wd('l31', '하루에서') - a1 - .4, ch1 - a1 - .1);
  add(a1, {
    bg: 'night', cam: { at: [[0, [960, 560]], [end1, [1000, 555]]], zoom: z1 }, fov: fovZ(FOV_SE, z1),
    draw(D, u, t) {
      spaceSE(D, t);
      D.label(EARTHP, 1, 'USUAL', '보통 1~3일', { t0: uU1, dx: -170, dy: -170 });
    },
    lupe: { at: [[0, [700, 250]]], size: 190, keys: { look: [[0, [-.6, .6]], [uU1, [-.2, .8]], [uU1 + 1, [.9, .4]]], blink: [uU1 + 1.6] } },
  });
  ev(ch1 - .6, 'wind', { d: 4 });
  fact(S('l31') + .1, E('l33') + .1, 'NOAA');

  // 2) l32 — 구름 가까이 따라가기: 길의 2/3. 1859년의 구름은 17시간 36분
  const a2 = S('l32') + .3, end2 = S('l33') - .3 - a2, z2 = [[0, 1.6], [end2, 1.68]], uW2 = wd('l32', '열일곱') - a2;
  add(a2, {
    bg: 'night', cam: { at: [[0, [cmeC(storyH(a2))[0] + 120, 560]], [end2, [cmeC(storyH(a2 + end2))[0] + 120, 548]]], zoom: z2 }, fov: fovZ(FOV_SE, z2),
    draw(D, u, t) { spaceSE(D, t); },
    lupe: { at: [[0, [1660, 330]]], size: 190, keys: { look: [[0, [-1, .4]]], wide: [[uW2, 0], [uW2 + .35, .5]] } },
  });
  bigPair(Math.min(wd('l32', '열일곱') - .1, wd('l32', '구름은')), E('l32') + 1.0,[['17', '시간'], ['36', '분']], '1859년 도착 시간');

  // 3) l33 — 구름 바로 곁: 뒤로 속도 꼬리. 초속 2,000 km 넘게
  const a3 = S('l33') - .3, end3 = S('l34') - .3 - a3, z3 = [[0, 2.6], [end3, 2.75]];
  const c3a = cmeC(storyH(a3)), c3b = cmeC(storyH(a3 + end3)), uS3 = wd('l33', '초속') - a3;
  add(a3, {
    bg: 'night', cam: { at: [[0, [c3a[0] - 190 / 2.6, 560]], [end3, [c3b[0] - 190 / 2.75, 552]]], zoom: z3 }, fov: fovZ(FOV_SE, z3),
    draw(D, u, t) {
      const s = spaceSE(D, t, { trail: Math.min(1, .3 + seg(u, 0, 1.2)) });
      D.label([s.c[0] + s.r * .45, s.c[1] - s.r * .55], 1, 'SPEED', '초속 2,000km 넘게', { t0: uS3, dx: 70, dy: -150 });
    },
  });
  ev(a3 + .3, 'whoosh', { d: 1 });

  // 4) l34 — 크기 비유: 한반도 지도. 서울→부산 줄자가 눈 깜짝할 새(0.16초) 풀린다
  const a4 = S('l34') - .3, end4 = S('l35') - .3 - a4, z4 = [[0, 1], [end4, 1.02]];
  const M4 = mapBox(117, 139, 30, 43, 1920 * 111.2e3 / FOV_X, 128.0, 36.4), seoul4 = M4.at(...SEOUL), busan4 = M4.at(...BUSAN);
  const uT4 = Math.max(.5, wd('l34', '부산까지') - a4 - .1), ang4 = Math.atan2(busan4[1] - seoul4[1], busan4[0] - seoul4[0]);
  add(a4, {
    bg: 'night', light: true, cam: { at: [[0, [960, 540]], [end4, [975, 545]]], zoom: z4 }, fov: fovZ(FOV_X, z4),
    draw(D, u, t) {
      const k = seg(u, uT4, uT4 + .16);
      D.layer(1, () => { B.koreaMap(D.g, M4.box, M4.o); B.marker(D.g, ...seoul4, 6, C.cream); B.marker(D.g, ...busan4, 6, C.sun); });
      D.screen((g) => {
        const A = D.at(seoul4), Bp = D.at(busan4); SC.tape(g, A, Bp, k, { ticks: 10 });
        if (k > 0 && k < 1) B.cme(g, A[0] + (Bp[0] - A[0]) * eo(k), A[1] + (Bp[1] - A[1]) * eo(k), 30, ang4, 4);
      });
      D.label(busan4, 1, null, '1초도 안 걸림', { t0: uT4 + .25, dx: 90, dy: -70 });
    },
    lupe: { at: [[0, [1660, 280]]], size: 180, keys: { look: [[0, [-.8, .4]], [uT4, [-.6, .7]]], blink: [uT4 + .2], wide: [[uT4, 0], [uT4 + .2, .6]] } },
  });
  ev(a4 + uT4, 'whoosh', { d: .3 });

  // 5) l35 — 다시 해-지구, 지구 바로 앞: 구름이 지구를 덮을 듯 다가온다. 지구에 링, 숨죽임
  const a5 = S('l35') + .3, end5 = S('l36') - .3 - a5, z5 = [[0, 1.75], [end5, 1.9]], CAM5 = [1470, 555];
  const uR5 = Math.min(2.2, wd('l35', '왔다고') - a5), RING5 = scr(EARTHP, CAM5, 1.9);
  add(a5, {
    bg: 'night', cam: { at: [[0, [1420, 560]], [end5, CAM5]], zoom: z5 }, fov: fovZ(FOV_SE, z5),
    draw(D, u, t) {
      spaceSE(D, t);
      D.ring(EARTHP, 1, 40, { t0: uR5, tag: 'EARTH', text: '지구', dx: 1 });
    },
    lupe: { at: [[0, [380, 300]]], size: 200, keys: { look: [[0, [.9, .3]]], armL: [[0, .35], [1.4, .05]], armR: [[0, .35], [1.4, .05]], wide: [[uR5, 0], [uR5 + .4, .3]] } },
  });
  ev(a5 + uR5 + .15, 'lock'); ev(E('l35') + .05, 'silence', { d: 1.5 });

  // ── 자기권 그림(6~9): 자기장 점선, 지구(밤쪽 오른쪽), 왼쪽에서 밀려오는 태양 구름
  const sqT = track([[hit, 0], [hit + 1.5, .18], [wd('l38', '부딪히자'), .22], [wd('l38', '눌립니다', true), .85]]);
  const tIn = S('l36') - .3;
  const cloudX = (t) => (t < hit ? -560 + (contactX(0) + 560) * seg(t, tIn, hit) : contactX(sqT(t)));
  const magW = (D, t, o = {}) => {
    D.stars(46, 180);
    const sq = sqT(t), cx = cloudX(t);
    D.layer(1, () => {
      const g = D.g;
      B.magnetosphere(g, MX, MY, MR, Math.PI, sq, { t, w: 3.5 });
      B.earth(g, MX, MY, MR, { ...MV, sun: [-1, 0], phase: 1, lights: 1, clouds: 5, cloudT: t });
      o.on?.(g, sq);
      B.cme(g, cx, MY, CMR, 0, 7);
      ST.flash(g, MX - fieldFront(0), MY, 70, seg(t, hit, hit + .9));
    });
  };

  // 6) l36 — 링으로 뛰어들기 → 자기권. 왼쪽에서 구름 앞면이 들어와 '닿습니다'에 부딪힌다
  const a6 = S('l36') - .3, end6 = S('l37') - .3 - a6, z6 = [[0, 1], [end6, 1.04]];
  add(a6, {
    bg: 'night', cam: { at: [[0, [960, 560]], [end6, [990, 560]]], zoom: z6 }, fov: fovZ(EARTH(MR), z6),
    draw(D, u, t) {
      magW(D, t);
      D.label([MX + MR * .7, MY - MR * .5], 1, '01:36', '다음 날 새벽', { t0: Math.max(1.3, wd('l36', '새벽') - a6), dx: 110, dy: -150 });
    },
  }, { type: 'ring', at: RING5, d: 1.2 });
  ev(hit, 'boom'); ev(hit + .1, 'rumble', { d: 3 });

  // 7) l37 — 지구 둘레 자기장 방패 전체(조금 물러나기). 루페가 점선을 본다
  const a7 = S('l37') - .3, end7 = S('l38') - .3 - a7, z7 = [[0, 1.42], [end7, 1.38]], uL7 = wd('l37', '자기장') - a7;
  add(a7, {
    bg: 'night', cam: { at: [[0, [1060, 540]], [end7, [1060, 548]]], zoom: z7 }, fov: fovZ(EARTH(MR), z7),
    draw(D, u, t) {
      magW(D, t);
      D.label([MX - 60, MY - 250], 1, 'MAGNETOSPHERE', '자기장 방패', { t0: Math.min(uL7, .5), dx: 90, dy: -60 });
    },
    lupe: { at: [[0, [1660, 540]]], size: 200, keys: { look: [[0, [-.8, -.4]], [uL7, [-1, -.6]]], zoom: [[uL7 + .2, 0], [uL7 + .6, 1]] } },
  });
  ev(a7 + uL7 + .2, 'servo');

  // 8) l38 — 해 쪽 면으로 밀기: 부딪힌 구름이 방패를 안쪽으로 누른다
  const a8 = S('l38') - .3, end8 = S('l39') - .3 - a8, z8 = [[0, 1.75], [end8, 1.82]], uB8 = wd('l38', '부딪히자') - a8;
  add(a8, {
    bg: 'night', cam: { at: [[0, [870, 560]], [end8, [845, 560]]], zoom: z8 }, fov: fovZ(EARTH(MR), z8),
    draw(D, u, t) { magW(D, t); },
    lupe: { at: [[0, [1660, 250]]], size: 180, keys: { look: [[0, [-.8, .4]]], wide: [[uB8, 0], [uB8 + .3, 1]] } },
  });
  ev(wd('l38', '눌립니다'), 'rumble', { d: 2 });

  // 9) l39 — 새어 든 알갱이가 자기장을 따라 두 극으로 흘러 든다. 북극에 링
  const a9 = S('l39') - .3, end9 = S('l40') - .3 - a9, z9 = [[0, 1.6], [end9, 1.75]], CAM9 = [1150, 475];
  const NP = B.earthAt(MX, MY, MR, MV, 0, 90), uR9 = wd('l39', '극지방') - a9, RING9 = scr(NP, CAM9, 1.75);
  add(a9, {
    bg: 'night', cam: { at: [[0, [880, 560]], [end9, CAM9]], zoom: z9 }, fov: fovZ(EARTH(MR), z9),
    draw(D, u, t) {
      magW(D, t, { on: (g, sq) => ST.leak(g, MX, MY, MR, Math.PI, t, eo(seg(u, .3, 2.2)), { front: fieldFront(sq), back: MR * 7 }) });
      D.ring(NP, 1, 30, { t0: uR9 });
    },
    lupe: { at: [[0, [1680, 240]]], size: 180, keys: { look: [[0, [-.9, .3]], [uR9 - .3, [-1, .4]]], zoom: [[uR9, 0], [uR9 + .4, 1]] } },
  });
  ev(a9 + uR9 + .15, 'lock'); ev(a9 + uR9, 'servo');

  // 10) l40 — 북극 링으로 뛰어들기 → 극 위에서 본 지구: 극을 두른 오로라 고리(초록 안쪽, 붉은 바깥)
  const a10 = S('l40') - .3, end10 = S('l41') - .3 - a10, EX10 = 960, EY10 = 560, ER10 = 400, V10 = { lon: -90, lat: 68 }, z10 = [[0, 1], [end10, 1.07]];
  const uA10 = wd('l40', '오로라') - a10, uS10 = wd('l40', '빛나는') - a10, edge10 = ST.bandEdge(EX10, EY10, ER10, V10, POLE, 30, 1);
  const SP10 = [0, 1, 2, 3, 4, 5, 6].map((i) => { const [lo, la] = ST.fromPole(POLE, 19 + (i % 3) * 3, i * .9 + .3); return B.earthAt(EX10, EY10, ER10, V10, lo, la); }).filter((p) => p[2] > .1);
  add(a10, {
    bg: 'night', cam: { at: [[0, [960, 560]], [end10, [965, 530]]], zoom: z10 }, fov: fovZ(EARTH(ER10), z10),
    draw(D, u, t) {
      D.stars(52, 180);
      D.layer(1, () => {
        const g = D.g;
        B.earth(g, EX10, EY10, ER10, { ...V10, sun: [-1, -.3], phase: 1.3, lights: .7, clouds: 8, cloudT: t });
        ST.auroraBand(g, EX10, EY10, ER10, V10, { pole: POLE, d0: 18, d1: 30, t, col: 'red' });
        ST.auroraBand(g, EX10, EY10, ER10, V10, { pole: POLE, d0: 13, d1: 22, t, col: 'green' });
        SP10.forEach(([x, y], i) => { const p = u - uS10 - i * .22; if (p > 0 && p < 1) sparkle(g, x, y, 22 * Math.sin(Math.PI * p), C.cream); });
      });
      D.label(edge10, 1, 'AURORA', '오로라', { t0: 1.3, dx: 260, dy: -60 });
    },
    lupe: { at: [[0, [1690, 660]]], size: 190, keys: { look: [[0, [-.9, .5]]], zoom: [[uA10, 0], [uA10 + .4, 1]], smile: [[uA10 + .6, 0], [uA10 + 1, .7]] } },
  }, { type: 'ring', at: RING9, d: 1.2 });
  ev(a10 + uS10, 'sparkle');

  // 11) l41 — 비스듬히 본 북반구: 폭풍이 세지며 오로라 띠가 남쪽(한반도 쪽)으로 내려온다. 남쪽으로 따라가기
  const a11 = S('l41') - .3, end11 = S('l42') - .3 - a11, EX11 = 960, EY11 = 700, ER11 = 520, V11 = { lon: 112, lat: 52 };
  const z11 = [[0, 1.25], [end11, 1.12]], CAM11 = [960, 600];
  const uK0 = wd('l41', '셀수록') - a11, uK1 = wd('l41', '내려옵니다', true) - a11, seoul11 = B.earthAt(EX11, EY11, ER11, V11, ...SEOUL);
  const EA11 = B.earthAt(EX11, EY11, ER11, V11, 127, 36), uR11 = end11 - 1.1, RING11 = scr(EA11, CAM11, 1.12);
  add(a11, {
    bg: 'night', cam: { at: [[0, [960, 330]], [end11, CAM11]], zoom: z11 }, fov: fovZ(EARTH(ER11), z11),
    draw(D, u, t) {
      D.stars(53, 180);
      const k = eo(seg(u, uK0, uK1));
      D.layer(1, () => {
        const g = D.g;
        B.earth(g, EX11, EY11, ER11, { ...V11, sun: [-1, -.2], phase: 1.4, lights: .8, clouds: 9, cloudT: t });
        ST.auroraBand(g, EX11, EY11, ER11, V11, { pole: POLE, d0: 18 + 8 * k, d1: 30 + 24 * k, t, col: 'red' });
        ST.auroraBand(g, EX11, EY11, ER11, V11, { pole: POLE, d0: 13 + 5 * k, d1: 22 + 14 * k, t, col: 'green' });
        B.marker(g, seoul11[0], seoul11[1], 5, C.cream);
      });
      D.ring(EA11, 1, 46, { t0: uR11 });
    },
    lupe: { at: [[0, [1660, 260]]], size: 180, keys: { look: [[0, [-.4, -.2]], [uK0, [-.4, .2]], [uK1, [-.5, .9]]] } },
  });
  ev(a11 + .5, 'wind', { d: 3 }); ev(a11 + uR11 + .15, 'lock');

  // ── 동아시아 가까이(12~14): 큰 지구 원판, 위쪽에 내려온 띠(초록은 북쪽, 붉은 가장자리는 더 남쪽)
  const GX = 1010, GY = 740, GR = 900, GV = { lon: 128, lat: 38 };
  const shingu = B.earthAt(GX, GY, GR, GV, ...SHINGU), luan = B.earthAt(GX, GY, GR, GV, ...LUAN), seoulG = B.earthAt(GX, GY, GR, GV, ...SEOUL);
  const redEdge = B.earthAt(GX, GY, GR, GV, ...ST.fromPole(POLE, 53.5, bearing(POLE, SEOUL)));
  const asia = (D, t, o = {}) => {
    D.stars(54, 170);
    D.layer(1, () => {
      const g = D.g;
      B.earth(g, GX, GY, GR, { ...GV, sun: [-1, -.1], phase: 1.5, lights: 0, clouds: false });
      ST.auroraBand(g, GX, GY, GR, GV, { pole: POLE, d0: 26, d1: 54, t, col: 'red', n: 220 });
      ST.auroraBand(g, GX, GY, GR, GV, { pole: POLE, d0: 18, d1: 36, t, col: 'green', n: 220 });
      o.on?.(g);
    });
  };

  // 12) l42 — 링으로 뛰어들기 → 동아시아: 1859년 일본(신구)·중국(롼청)의 붉은 하늘 기록
  const a12 = S('l42') - .3, end12 = S('l43') - .3 - a12, z12 = [[0, 1], [end12, 1.03]];
  const uJ12 = wd('l42', '일본') - a12, uC12 = wd('l42', '중국') - a12;
  add(a12, {
    bg: 'night', cam: { at: [[0, [960, 560]], [end12, [975, 580]]], zoom: z12 }, fov: fovZ(EARTH(GR), z12),
    draw(D, u, t) {
      asia(D, t, { on: (g) => { for (const [p, u0] of [[shingu, uJ12], [luan, uC12]]) { const s = Math.min(1, spr(u, u0)); if (s > 0) B.marker(g, p[0], p[1], 8 * s, C.coral); } } });
      D.label(shingu, 1, '1859', '옛 기록 속 붉은 하늘', { t0: Math.min(uJ12, 1.4), dx: 90, dy: -130 });
    },
    lupe: { at: [[0, [1690, 640]]], size: 190, keys: { look: [[0, [-.7, .2]]], point: [[0, null], [uC12, null], [uC12 + .4, scr(luan, [970, 575], 1.02)]] } },
  }, { type: 'ring', at: RING11, d: 1.2 });
  fact(S('l42') + .2, E('l42') + .3, '학술지 PASJ');
  ev(a12 + uJ12, 'tick'); ev(a12 + uC12, 'tick');

  // 13) l43 — 서울로 밀기: 서울 하늘에도
  const a13 = S('l43') - .3, end13 = S('l44') - .3 - a13, z13 = [[0, 1.08], [end13, 1.6]], uR13 = wd('l43', '서울') - a13;
  add(a13, {
    bg: 'night', cam: { at: [[0, [985, 600]], [end13, [995, 740]]], zoom: z13 }, fov: fovZ(EARTH(GR), z13),
    draw(D, u, t) {
      asia(D, t, { on: (g) => { B.marker(g, shingu[0], shingu[1], 8, C.coral); B.marker(g, luan[0], luan[1], 8, C.coral); } });
      D.ring(seoulG, 1, 34, { t0: uR13, tag: 'SEOUL', text: '서울 하늘에도', dx: 1 });
    },
    lupe: { at: [[0, [1700, 650]]], size: 190, keys: { look: [[0, [-.8, .5]]], hop: [uR13 + .5], smile: [[uR13 + .4, 0], [uR13 + .8, .8]] } },
  });
  ev(a13 + uR13 + .15, 'lock'); ev(a13 + uR13 + .5, 'pop');

  // 14) l44 — 서울에서 북쪽 하늘로 올라가기: 초록 띠는 멀리, 붉은 가장자리가 더 남쪽까지
  const a14 = S('l44') - .3, end14 = S('l45') - .1 - a14, z14 = [[0, 1.6], [end14, 1.5]], uL14 = wd('l44', '붉은색') - a14;
  add(a14, {
    bg: 'night', cam: { at: [[0, [995, 740]], [end14, [985, 560]]], zoom: z14 }, fov: fovZ(EARTH(GR), z14),
    draw(D, u, t) {
      asia(D, t, { on: (g) => B.marker(g, seoulG[0], seoulG[1], 5, C.cream) });
      D.label(redEdge, 1, 'RED', '붉은 가장자리', { t0: uL14 - .3, dx: 110, dy: -90 });
    },
    lupe: { at: [[0, [1700, 680]]], size: 190, keys: { look: [[0, [-.6, .2]], [1.5, [-.8, -.6]]], tilt: [[uL14, 0], [uL14 + .4, -10]] } },
  });

  // ── 대기 단면(15~17): 둥근 땅(실제 곡률) 위 오로라 커튼, 왼쪽에 높이 자
  const cross = (D, u, t, o = {}) => {
    D.stars(51, 210);
    D.layer(1, () => {
      const g = D.g;
      ST.curtain(g, CUR[0], CUR[1], 0, PK, t, { w: 640, kg: o.kg || 0 });
      ST.globeSide(g, GC[0], GC[1], RX, 18);
      o.on?.(g);
    });
    if (o.ruler !== false) D.screen((g) => { const A = D.at([CUR[0] - 520, CUR[1]]); const b = ST.altRuler(g, A[0], A[1], PK * D.cam.zoom, o.rk ?? 1, { hi: o.hi, top: o.top }); if (b) note('ruler', `0~${o.top ?? 400} km`, b, (o.rk ?? 1) < 1); });
  };

  // 15) l45~l46 — 구름 넘김 → 옆에서 본 오로라: 땅에서 위로 따라 올라가며 높이 자. 붉은 빛은 200 km 보다 높은 곳
  const a15 = S('l45') - .1, end15 = S('l47') - .5 - a15, z15 = [[0, 1.35], [2.4, 1.3], [end15 - 1.5, 1], [end15, .98]];
  const uO15 = wd('l46', '붉은') - a15;
  add(a15, {
    bg: 'night', cam: { at: [[0, [900, 860]], [2.4, [905, 840]], [end15 - 1.5, [930, 600]], [end15, [935, 595]]], zoom: z15 }, fov: fovZ(FOV_X, z15),
    draw(D, u, t) {
      cross(D, u, t, { rk: seg(u, 1.1, 2.6), hi: u > uO15 ? 200 : undefined });
      D.label([1120, CUR[1] - PK * 285], 1, 'OXYGEN', '붉은 빛 · 200km 위', { t0: uO15, dx: 120, dy: -80 });
    },
    lupe: { at: [[0, [1690, 640]]], size: 170, keys: { look: [[0, [-.6, -.2]], [2.4, [-.6, -.9]]], wide: [[0, 0], [1.2, .5]] } },
  }, { type: 'cloud', d: 1.1 });
  fact(S('l46') + .2, E('l47') + .2, 'NOAA');
  ev(wd('l46', '산소가'), 'chime');

  // 16) l47 — 아래쪽(초록 띠)으로 밀기: 초록 빛은 더 낮은 곳
  const a16 = S('l47') - .5, end16 = S('l48') - .3 - a16, z16 = [[0, 1.28], [end16, 1.33]], uG16 = wd('l47', '초록') - a16;
  add(a16, {
    bg: 'night', cam: { at: [[0, [940, 700]], [end16, [960, 720]]], zoom: z16 }, fov: fovZ(FOV_X, z16),
    draw(D, u, t) {
      cross(D, u, t, { kg: eo(seg(u, uG16, uG16 + .9)), hi: 100, top: 300 });
      D.label([1180, CUR[1] - PK * 140], 1, null, '초록 빛 · 더 낮은 곳', { t0: .3, dx: 130, dy: 80 });
    },
  });

  // 17) l48 — 물러나기: 1,900 km 떨어진 서울. 서울의 지평선(접선) 위로는 붉은 꼭대기만 올라온다
  const a17 = S('l48') - .3, z17 = [[0, 1.33], [2.2, .43], [6, .42]], uS17 = Math.max(2.4, wd('l48', '높이') - a17 - .3);
  add(a17, {
    bg: 'night', cam: { at: [[0, [960, 720]], [2.2, [2480, 915]], [6, [2510, 920]]], zoom: z17 }, fov: fovZ(FOV_X, z17),
    draw(D, u, t) {
      cross(D, u, t, {
        ruler: u < 1.2, on: (g) => {
          const z = D.cam.zoom, k = seg(u, 1.6, 2.6);
          if (k > 0) line(g, [SEOUL_X, [SEOUL_X[0] + (TAN_END[0] - SEOUL_X[0]) * k, SEOUL_X[1] + (TAN_END[1] - SEOUL_X[1]) * k]], C.mist, 4 / z, [10 / z, 12 / z]);
        },
      });
      const sp = D.at(SEOUL_X), top = D.at([CUR[0] + 60, CUR[1] - PK * 330]);
      D.screen((g) => B.marker(g, sp[0], sp[1], 7, C.cream));
      D.sight([sp[0] - 10, sp[1] - 12], top, uS17, { dur: .9 });
      D.label(SEOUL_X, 1, '', '서울', { t0: 1.0, dx: 50, dy: -150 });
    },
    lupe: { at: [[0, [1700, 290]]], size: 180, keys: { look: [[0, [-.6, .3]], [uS17, [-1, .2]]], point: [[0, null], [uS17 + .3, null], [uS17 + .7, [309, 335]]] } },
  });
  ev(a17 + uS17, 'sight', { n: 12, dur: .9 });
}

// 극(pole)에서 점(p)으로 가는 방위(라디안, ST.fromPole 과 같은 기준)
function bearing(pole, p) {
  const p1 = pole[1] * D2R, p2 = p[1] * D2R, dl = (p[0] - pole[0]) * D2R;
  return Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl));
}
