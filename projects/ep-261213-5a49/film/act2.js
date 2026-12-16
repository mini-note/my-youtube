// 2막 — 8분 20초 만의 빛 (l18~l29). 빛이 해-지구 거리를 건넌다 → 그 빛 속 X선이 낮쪽 전리층을 흔들어 단파 무선이 끊긴다 →
// 아침의 서울도 낮쪽 → 1859년 캐링턴의 관측 종이 → 같은 모양 잇기로 실제 해(처음 기록된 플레어) → 물러나 해-지구: 진짜 폭풍은 아직 해 곁.
import { C, sparkle, line } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as SC from '../kit/scale.js';
import * as ST from '../kit/storm.js';
import { lupeLens, lupePose } from '../kit/lupe.js';

const EARTH = (r) => 1920 / r * 6.371e6, SUN = (r) => 1920 / r * 6.96e8;
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
// 카메라(세계 점 at, 배율 z)가 세계 점 p 를 화면 어디에 두는가
const scr = (p, at, z) => [(p[0] - at[0]) * z + 960, (p[1] - at[1]) * z + 540];
const SEOUL = B.CITY.서울;

// ── 해-지구 세계: zoom 1 에서 화면 폭 1.8e11 m. 해(실제 크기)는 왼쪽, 지구는 1억 4,960만 km 오른쪽(점)
const FOV_SE = 1.8e11, AU = 1.496e11 * 1920 / FOV_SE, SUNP = [182, 560], EARTHP = [182 + AU, 560], SUNR = 6.96e8 * 1920 / FOV_SE;
const CMEP = [SUNP[0] + SUNR * 3.4, SUNP[1]];   // 8분 20초 뒤 태양 구름: 아직 해 곁(앞면이 해 지름 두세 배 거리)
// ── 지구 원판 세계: 오전 8시 서울(낮쪽, 해는 오른쪽 = 동쪽)
const EX = 840, EY = 560, ER = 400, V = { lon: 125, lat: 30 }, SUNV = [1, -.2], SA = Math.atan2(SUNV[1], SUNV[0]), PH = .7;
const BAND = ER * (1 + 400 / 6371);
// ── 1859 종이 세계: 종이 가운데(960, 560), 비친 해 원(1030, 560) 반지름 300. 원 지름 약 28 cm → 화면 폭 약 0.9 m
const DC = [1030, 560], DR = 300, FOV_P = .9;
const SPOTS = [[1080, 470, 9], [1102, 462, 6], [1118, 476, 7], [1066, 487, 5], [1095, 490, 5], [1132, 463, 4], [1050, 474, 4], [1112, 449, 4]];
const BLOBS = [[1090, 478, 16], [1124, 457, 12]];

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, seg, eo, spr } = K;

  // 막 카드(앞 막 문장이 끝나는 자리에서 열려 l18 을 덮는다)
  const ch0 = E('l17') - .25, ch1 = ch0 + 4.75;
  chapter(ch0, ch1, '2막', 'T+8분 20초', '8분 20초 만의 빛');

  // 빛 앞면: 카드가 걷힐 때 해를 떠나 '건넙니다'에 지구에 닿는다(빛은 늘 같은 빠르기 → 곧은 비례)
  const tDep = ch1 - .3, tArr = wd('l20', '건넙니다') + .25;
  const frontR = (t) => AU * (t - tDep) / (tArr - tDep);
  const secOf = (t) => 500 * seg(t, tDep, tArr);
  // 계기판 흐른 시간은 큰 숫자(secOf)와 같은 시계를 쓴다: 시뮬레이션 10초마다 글자를 바꾸고(소리 없이), 똑딱 소리는 2분마다
  const fmtS = (s) => (s < 60 ? `T+${s}초` : `T+${Math.floor(s / 60)}분${s % 60 ? ` ${s % 60}초` : ''}`);
  for (let s = 10; s <= 500; s += 10) K.OV.clocks.push({ t: tDep + (tArr - tDep) * s / 500, text: fmtS(s) });
  K.OV.clocks.sort((a, b) => a.t - b.t);
  [120, 240, 360, 500].forEach((s) => ev(tDep + (tArr - tDep) * s / 500, 'tick'));
  ev(tDep, 'whoosh', { d: 3 });

  // 큰 숫자 '8분 20초'(분·초 두 덩이를 굴린다. 숫자는 Jost, 단위는 Pretendard)
  const bigTime = (t0, t1, tag, x = 960, y = 290) => {
    ev(t0 + .05, 'pop');
    K.overlay((g, t) => {
      const a = K.env(t, t0, t1, .5, .3); if (a <= 0) return;
      const s = Math.round(secOf(t)), m = String(Math.floor(s / 60)), ss = String(s % 60), size = 150;
      g.font = `700 ${size}px "Jost"`; const w1 = g.measureText(m).width, w2 = g.measureText(ss).width;
      g.font = `700 ${size * .38}px "Pretendard"`; const wu = g.measureText('분').width + 18, gap = 36, Wd = w1 + wu + gap + w2 + wu, x0 = x - Wd / 2;
      K.UI.bigNumber(g, x0, y, m, '분', a, { align: 'left', tag });
      K.UI.bigNumber(g, x0 + w1 + wu + gap, y, ss, '초', a, { align: 'left' });
      K.note('big', `8분 20초 ${tag}`, [x0 - 20, y - size * 1.05, Wd + 40, size * 1.3], a < 1);
    });
  };

  // 해-지구 그림(빛 앞면, 빈 길, 해, 지구 점)
  const spaceSE = (D, t, o = {}) => {
    D.stars(41, 200);
    D.layer(1, (L) => {
      const g = D.g, z = L.z;
      line(g, [[SUNP[0] + SUNR * 3, SUNP[1]], [EARTHP[0] - 12 / z, EARTHP[1]]], C.n3, 3 / z, [3 / z, 14 / z]);
      if (o.front !== false && t > tDep) ST.lightFront(g, SUNP[0], SUNP[1], frontR(t), 0, 1 / z);
      B.sun(g, SUNP[0], SUNP[1], SUNR, { glow: 2.2 });
      if (o.cme) B.cme(g, CMEP[0], CMEP[1], SUNR * 2.2, 0, 5);
    });
    D.screen((g) => { const e = D.at(EARTHP); B.marker(g, e[0], e[1], 7, C.blue); });
  };

  // 1) l18~l19 — (카드 뒤에서 시작) 빛 앞면이 해를 떠난다. 따라가며 물러나고, 해→지구 줄자가 풀린다
  const a1 = S('l18') - .3, end1 = S('l20') - .3 - a1, uD = tDep - a1, tape1 = uD + 1.1;
  const z1 = [[0, 1.5], [uD, 1.45], [uD + 1.7, 1], [end1, .98]];
  add(a1, {
    bg: 'night', cam: { at: [[0, [600, 560]], [uD, [620, 560]], [uD + 1.7, [960, 560]], [end1, [985, 560]]], zoom: z1 }, fov: fovZ(FOV_SE, z1),
    draw(D, u, t) {
      spaceSE(D, t);
      D.screen((g) => {
        const A = D.at(SUNP), Bp = D.at(EARTHP);
        const b = SC.tape(g, [A[0], A[1] + 250], [Bp[0], Bp[1] + 250], seg(u, tape1, tape1 + 1), { text: '1억 4,960만 km', ticks: 10 });
        if (b) K.note('tape', '1억 4,960만 km', b);
      });
    },
    lupe: { at: [[0, [760, 280]]], size: 190, keys: { look: [[0, [.4, .5]], [uD, [.3, .6]], [uD + 3.5, [1, .5]]], blink: [uD + .6] } },
  });
  ev(a1 + tape1, 'tick');

  // 2) l20 — 지구 쪽 가까이: 빛 앞면이 지구 점에 닿는다. 큰 숫자가 8분 20초까지 굴러간다
  const a2 = S('l20') - .3, end2 = S('l21') - .3 - a2, z2 = [[0, 1.7], [end2, 1.77]];
  add(a2, {
    bg: 'night', cam: { at: [[0, [1330, 560]], [end2, [1385, 560]]], zoom: z2 }, fov: fovZ(FOV_SE, z2),
    draw(D, u, t) {
      spaceSE(D, t);
      D.screen((g) => { const e = D.at(EARTHP); ST.flash(g, e[0], e[1], 34, seg(t, tArr, tArr + .9)); });
    },
  });
  ev(tArr, 'hit', { kind: 'timp' });
  bigTime(S('l20') + .1, wd('l21', '일이죠') + .5, '빛이 오는 시간');

  // 3) l21 — 낮게 깔린 구도: 지구 곁 루페가 해를 돌아본다(번쩍임은 이미 8분 전의 일). 지구에 링이 잠긴다
  const a3 = S('l21') - .3, end3 = S('l22') - .3 - a3, z3 = [[0, 1], [end3, 1.05]], CAM3 = [1030, 440];
  const us3 = wd('l21', '우리가') - a3, uf3 = wd('l21', '번쩍임을') - a3 + .2, ring3 = wd('l21', '이미') - a3;
  const RING3 = scr(EARTHP, CAM3, 1.05);
  add(a3, {
    bg: 'night', cam: { at: [[0, [1000, 440]], [end3, CAM3]], zoom: z3 }, fov: fovZ(FOV_SE, z3),
    draw(D, u, t) {
      spaceSE(D, t);
      const sp = D.at(SUNP);
      D.screen((g) => ST.flash(g, sp[0], sp[1], 26, seg(u, uf3, uf3 + 1)));
      D.sight(D.lupeLens(), [sp[0] + 30, sp[1] - 12], us3, { dur: .9 });
      D.ring(EARTHP, 1, 30, { t0: ring3, tag: 'EARTH', text: '지구', dx: -1 });
    },
    lupe: { at: [[0, [1540, 300]]], size: 190, keys: { look: [[0, [-.3, .5]], [us3 - .4, [-1, .45]]], wide: [[uf3, 0], [uf3 + .3, .4]], tilt: [[ring3, 0], [ring3 + .4, -8]] } },
  });
  ev(a3 + us3, 'sight', { n: 12, dur: .9 }); ev(a3 + ring3 + .15, 'lock');

  // ── 지구 원판(낮쪽 오른쪽): 전리층 띠 + X선
  const earthW = (D, t, o = {}) => {
    D.stars(44, 170);
    D.layer(1, () => {
      const g = D.g;
      ST.ionosphere(g, EX, EY, ER, SA, { t, wob: o.wob ?? .15 });
      B.earth(g, EX, EY, ER, { ...V, sun: SUNV, phase: PH, clouds: 7, cloudT: t, lights: .5 });
      if (o.xk !== 0) ST.xrays(g, EX, EY, BAND, t, { n: o.n ?? 26, far: ER * 3.4 });
      o.on?.(g);
    });
  };

  // 4) l22 — 지구 링으로 뛰어들기 → 지구 원판. 해 쪽(오른쪽)에서 X선 줄기가 날아와 높은 하늘에서 멈춘다
  const a4 = S('l22') - .3, end4 = S('l23') - .3 - a4, z4 = [[0, 1], [end4, 1.04]], ux4 = wd('l22', '보이지') - a4;
  add(a4, {
    bg: 'night', cam: { at: [[0, [900, 540]], [end4, [935, 535]]], zoom: z4 }, fov: fovZ(EARTH(ER), z4),
    draw(D, u, t) {
      earthW(D, t);
      D.label([EX + ER * 1.9, EY - ER * .5], 1, 'X-RAY', 'X선', { t0: ux4, dx: 60, dy: -110 });
    },
    lupe: { at: [[0, [290, 270]]], size: 190, keys: { look: [[0, [.6, .4]], [ux4, [.9, .1]]], zoom: [[ux4 + .2, 0], [ux4 + .6, 1]] } },
  }, { type: 'ring', at: RING3, d: 1.2 });
  ev(a4 + ux4 + .2, 'servo');

  // 5) l23 — 낮쪽 가장자리로 밀기: 전리층 띠(실제 두께 60~400 km)가 X선에 떨린다
  const a5 = S('l23') - .3, end5 = S('l24') - .3 - a5, z5 = [[0, 1.04], [3.4, 2], [end5, 2.06]];
  const wob5a = wd('l23', '전리층') - a5, wob5b = wd('l23', '흔듭니다', true) - a5;
  add(a5, {
    bg: 'night', cam: { at: [[0, [935, 535]], [3.4, [1130, 490]], [end5, [1140, 488]]], zoom: z5 }, fov: fovZ(EARTH(ER), z5),
    draw(D, u, t) {
      earthW(D, t, { wob: .15 + .85 * eo(seg(u, wob5a, wob5b)), n: 18 });
      D.label([EX + Math.cos(SA) * ER * 1.035, EY + Math.sin(SA) * ER * 1.035], 1, 'IONOSPHERE', '전리층', { t0: wd('l23', '높은') - a5, dx: 90, dy: -210 });
    },
  });
  ev(wd('l23', '흔듭니다'), 'rumble', { d: 1.5 });

  // 6) l24 — 낮쪽 바다(태평양) 위: 배와 비행기 사이 단파 무선 물결이 끊긴다. 배에서 비행기 쪽으로 따라가기
  const a6 = S('l24') - .3, end6 = S('l25') - .3 - a6, z6 = [[0, 2.2], [end6, 2.4]];
  const SHIP = B.earthAt(EX, EY, ER, V, 140, 20), PLANE = B.earthAt(EX, EY, ER, V, 170, 45), cut6 = wd('l24', '끊기죠');
  const angSP = Math.atan2(PLANE[1] - SHIP[1], PLANE[0] - SHIP[0]);
  add(a6, {
    bg: 'night', cam: { at: [[0, [960, 640]], [end6, [1010, 520]]], zoom: z6 }, fov: fovZ(EARTH(ER), z6),
    draw(D, u, t) {
      const k = 1 - seg(t, cut6, cut6 + .9);
      earthW(D, t, { wob: 1, n: 16, on: (g) => { ST.radioArcs(g, SHIP[0], SHIP[1], 72, angSP, t, k); ST.radioArcs(g, PLANE[0], PLANE[1], 72, angSP + Math.PI, t, k); } });
      D.screen((g) => { for (const p of [SHIP, PLANE]) { const s = D.at(p); B.marker(g, s[0], s[1], 6, t > cut6 + .4 ? C.coral : C.cream); } });
      D.label(SHIP, 1, 'HF RADIO', '단파 무선', { t0: wd('l24', '배와') - a6 - .8, dx: 150, dy: 150 });
    },
  });
  [0, .2, .4].forEach((d) => ev(cut6 + d, 'click'));

  // 7) l25 — 물러나 서울 쪽: 아침의 서울도 낮쪽. 서울 링, 루페가 가리키고 렌즈를 내민다
  const a7 = S('l25') - .3, end7 = S('l26') - .3 - a7, z7 = [[0, 1.45], [end7, 1.52]], CAM7 = [[0, [880, 520]], [end7, [868, 515]]];
  const seoulW = B.earthAt(EX, EY, ER, V, ...SEOUL), ring7 = wd('l25', '서울도') - a7 - .2, RING7 = scr(seoulW, [874, 518], 1.49);
  const L7 = [1650, 330], LS7 = 200, a8 = S('l26') - .3;
  const keys7 = { look: [[0, [-.8, .3]]], point: [[0, null], [ring7 + .1, null], [ring7 + .45, RING7]], zoom: [[end7 - .9, 0], [end7 - .5, 1]] };
  const P7 = lupePose(end7, keys7, a8), LENS7 = lupeLens(L7[0], L7[1] + P7.dy * LS7, LS7, P7);
  add(a7, {
    bg: 'night', cam: { at: CAM7, zoom: z7 }, fov: fovZ(EARTH(ER), z7),
    draw(D, u, t) {
      earthW(D, t, { wob: .7, n: 14 });
      D.ring(seoulW, 1, 32, { t0: ring7, tag: 'SEOUL 08:08', text: '아침의 서울', dx: 1 });
    },
    lupe: { at: [[0, L7]], size: LS7, keys: keys7 },
  });
  ev(a7 + ring7 + .15, 'lock'); ev(a7 + end7 - .9, 'servo');

  // ── 1859 종이: 망원경이 비친 해를 그리던 종이. 연필이 흑점을 그려 나간다
  const spotK = (t) => seg(t, a8 + .4, S('l27') + 2.4);
  const pencilAt = (t) => { const n = SPOTS.length, f = spotK(t) * (n - 1), i = Math.min(n - 1, Math.floor(f)), j = Math.min(n - 1, i + 1), k = f - i; return [SPOTS[i][0] + (SPOTS[j][0] - SPOTS[i][0]) * k + Math.sin(t * 9) * 3, SPOTS[i][1] + (SPOTS[j][1] - SPOTS[i][1]) * k + Math.cos(t * 7) * 2]; };
  const paper = (D, t, blobK) => {
    D.layer(1, () => {
      const g = D.g;
      ST.paperSun(g, 960, 560, 1120, 780, DC[0], DC[1], DR);
      ST.spotGroup(g, SPOTS, true, spotK(t));
      BLOBS.forEach(([x, y, r], i) => ST.whiteBlob(g, x, y, r, blobK(i)));
      const p = pencilAt(t); ST.pencil(g, p[0] + 4, p[1] + 4, 360, -.62);
    });
  };

  // 8) l26 — 렌즈 속으로 → 1859년 9월 1일, 관측 종이. 4% 밀기
  clock(a8 + .1, null);
  const end8 = S('l27') - .3 - a8, z8 = [[0, 1], [end8, 1.04]], uc8 = wd('l26', '번쩍임을') - a8;
  add(a8, {
    bg: 'deep', light: true, cam: { at: [[0, [960, 560]], [end8, [975, 550]]], zoom: z8 }, fov: fovZ(FOV_P, z8),
    draw(D, u, t) {
      paper(D, t, () => 0);
      D.label([DC[0] - DR * .72, DC[1] - DR * .7], 1, '1859.9.1', '캐링턴의 관측', { t0: wd('l26', '천팔백') - a8, dx: -100, dy: -100 });
    },
    lupe: { at: [[0, [240, 300]]], size: 180, keys: { look: [[0, [.8, .4]]], wide: [[uc8, 0], [uc8 + .4, .6]] } },
  }, { type: 'lens', at: LENS7, d: 1.2 });
  fact(S('l26') + .2, E('l27') + .2, 'NOAA');

  // 9) l27 — 흑점 무리로 밀기: 연필 곁에서 하얀 빛 두 덩이가 번쩍
  const a9 = S('l27') - .3, end9 = S('l28') - .4 - a9, CAM9 = [1060, 505], Z9 = 1.75, z9 = [[0, 1.5], [end9, Z9]], uw9 = wd('l27', '하얀') - a9;
  const blobK9 = (u) => (i) => Math.min(1.15, spr(u, uw9 + i * .3, 12, 6));
  add(a9, {
    bg: 'deep', light: true, cam: { at: [[0, [1000, 540]], [end9, CAM9]], zoom: z9 }, fov: fovZ(FOV_P, z9),
    draw(D, u, t) {
      paper(D, t, blobK9(u));
      D.layer(1, () => { if (u > uw9 && u < uw9 + 1.2) sparkle(D.g, BLOBS[0][0] + 14, BLOBS[0][1] - 8, 34 * Math.sin(Math.PI * (u - uw9) / 1.2), C.sun); });
    },
  });
  ev(a9 + uw9, 'sparkle');

  // 10) l28 — 같은 모양 잇기: 종이 위 해 원 → 실제 해(같은 자리·같은 크기). 흰 빛 = 처음 기록된 플레어
  const a10 = a9 + end9, end10 = S('l29') - .3 - a10, z10 = [[0, 1], [end10, 1.03]];
  const SC10 = scr(DC, CAM9, Z9), R10 = DR * Z9;
  const SP10 = SPOTS.map(([x, y, s]) => [...scr([x, y], CAM9, Z9), s * Z9]), BL10 = BLOBS.map(([x, y, r]) => [...scr([x, y], CAM9, Z9), r * Z9]);
  add(a10, {
    bg: 'night', light: true, cam: { at: [[0, [960, 540]], [end10, [985, 525]]], zoom: z10 }, fov: fovZ(SUN(R10), z10),
    draw(D, u, t) {
      D.stars(13, 160);
      D.layer(1, () => {
        const g = D.g;
        B.sun(g, SC10[0], SC10[1], R10, { glow: .3 });
        ST.spotGroup(g, SP10, false);
        BL10.forEach(([x, y, r]) => ST.whiteBlob(g, x, y, r, 1 + .06 * Math.sin(t * 5)));
        ST.flash(g, BL10[0][0], BL10[0][1], 40, seg(u, .15, 1.1));
      });
      D.label([BL10[0][0], BL10[0][1] - 10], 1, 'FIRST FLARE', '처음 기록된 플레어', { t0: .5, dx: 150, dy: -190 });
    },
    lupe: { at: [[0, [1690, 260]]], size: 180, keys: { look: [[0, [-.9, .4]]], smile: [[.9, 0], [1.3, 1]] } },
  });
  ev(a10 + .4, 'chime');

  // 11) l29 — 물러나기: 해가 다시 점이 된다. 태양 구름은 아직 해 곁, 지구까지 길은 텅 비었다. 시선 → 링
  const a11 = S('l29') - .3, CAM11 = [[0, [260, 560]], [1.2, [272, 560]], [3.6, [900, 560]], [7, [925, 560]]], z11 = [[0, 4], [1.2, 3.8], [3.6, 1], [7, 1.02]];
  const OUT11 = scr(SUNP, [260, 560], 4), us11 = wd('l29', '진짜') - a11 - .25;
  add(a11, {
    bg: 'night', cam: { at: CAM11, zoom: z11 }, fov: fovZ(FOV_SE, z11),
    draw(D, u, t) {
      spaceSE(D, t, { front: false, cme: true });
      const c = D.at(CMEP);
      D.sight(D.lupeLens(), c, us11, { dur: .8 });
      D.ring(CMEP, 1, 30, { t0: us11 + .8, tag: 'CME', text: '진짜 폭풍은?' });
    },
    lupe: { at: [[0, [1120, 1300]], [1.3, [1120, 1300]], [2.3, [1120, 720]]], size: 210, keys: { look: [[0, [-.6, -.3]], [us11 - .3, [-1, -.2]]], wide: [[us11 + .8, 0], [us11 + 1.1, .5]] } },
  }, { type: 'out', at: OUT11, d: 1.2 });
  clock(S('l29'), 'T+8분 20초');
  ev(a11 + us11, 'sight', { n: 12, dur: .8 }); ev(a11 + us11 + .95, 'lock');
}
