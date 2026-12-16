// 1막 · 0초 · 훅 「달이 두 배로 떴다」 (l1–l14)
// 인천 바닷가 아파트 위의 두 배 달 → 6시간 뒤 지하 주차장에 바닷물 → 큰 질문 → 관측루페 인트로 → 렌즈 속 우주(지구–달)
// → 시계 되감기 → 실제 거리 384,400 km → 농구공·테니스공 7 m → 3.5 m → 192,000 km → '이 우주의 가정' → 지구 위 인천 링
import { C, TAU, rng, clamp, lerp, circleP, rrectP, polyP, fillP, shade, line, ring as ringL } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { lupeLens, lupePose } from '../kit/lupe.js';
import { FONT } from '../kit/ui.js';

// ── 이 막의 작은 부품(단색 면 + 그림자 한 단계)
const WIN = (() => { const R = rng(4004), a = []; for (let i = 0; i < 4096; i++) a.push(R()); return a; })();
// 아파트 한 동(옆에서 본 면 + 창문 격자). base = 땅 높이, n 층, fh 층 높이(px)
function apt(g, x, base, w, n, fh, o = {}) {
  const h = n * fh, top = base - h;
  shade(g, rrectP(x, top, w, h + 60, 3), o.col || '#333C84', o.colD || '#283070', 12, 0);
  fillP(g, rrectP(x - 6, top - 12, w + 12, 14, 4), o.cap || '#3D4894');
  const cols = Math.max(2, Math.floor((w - 16) / 30)), gap = (w - 16) / cols, s = (o.seed || 0) * 131, ww = Math.min(16, gap - 8);
  for (let f = 0; f < n; f++) for (let c = 0; c < cols; c++) { const on = WIN[(s + f * 17 + c * 5) % WIN.length] < (o.lit ?? .5); fillP(g, rrectP(x + 8 + c * gap + (gap - ww) / 2, top + f * fh + fh * .26, ww, fh * .48, 2), on ? C.sun : '#232A66'); }
}
// 물 면(바다색 단색 + 한 단계 밝은 물결 줄 + 크림 물가 줄). y = 물 높이, yb = 아래 끝
function water(g, x0, x1, y, yb, t, seed = 1) {
  if (yb <= y) return;
  fillP(g, rrectP(x0, y, x1 - x0, yb - y, 0), C.blueD);
  const R = rng(seed), L = x1 - x0, n = Math.min(90, Math.ceil(L / 70)), dep = Math.min(320, yb - y - 14);
  for (let i = 0; i < n; i++) { const ox = R() * L, oy = 10 + R() * Math.max(0, dep), w = 40 + R() * 70, sp = (R() < .5 ? -1 : 1) * (14 + R() * 22); if (dep < 6) continue; const x = x0 + ((((ox + t * sp) % L) + L) % L); fillP(g, rrectP(x, y + oy, w, 5, 3), C.blue); }
  fillP(g, rrectP(x0, y - 4, x1 - x0, 8, 4), C.cream);
}
function bball(g, x, y, r) {
  shade(g, circleP(x, y, r), '#F28C38', '#D2691F', r * .2, r * .2);
  g.save(); g.clip(circleP(x, y, r)); g.strokeStyle = '#6A2E14'; g.lineWidth = Math.max(1.5, r * .07);
  g.beginPath(); g.moveTo(x, y - r); g.lineTo(x, y + r); g.moveTo(x - r, y); g.lineTo(x + r, y); g.stroke();
  g.beginPath(); g.arc(x - r * 1.25, y, r * .95, -1, 1); g.stroke(); g.beginPath(); g.arc(x + r * 1.25, y, r * .95, Math.PI - 1, Math.PI + 1); g.stroke(); g.restore();
}
function tball(g, x, y, r, rot) {
  shade(g, circleP(x, y, r), '#CDEA55', '#A3C238', r * .2, r * .2);
  g.save(); g.clip(circleP(x, y, r)); g.translate(x, y); g.rotate(rot); g.strokeStyle = C.cream; g.lineWidth = Math.max(1.2, r * .16);
  g.beginPath(); g.arc(-r * 1.05, 0, r * .75, -1.1, 1.1); g.stroke(); g.beginPath(); g.arc(r * 1.05, 0, r * .75, Math.PI - 1.1, Math.PI + 1.1); g.stroke(); g.restore();
}

export function build(add, K, F) {
  const { S, E, wd, ev, ident, clock, fact, big, seg, eo, spr, track } = K;
  F.setStops([30, 3000, 80000, 2000000, 20000000, 500000000]);

  // ── 시각(숏 경계는 문장 시각에서)
  const a1 = S('l1') - .4, a2 = S('l2') - .2, a3 = S('l3') - .3, a3b = S('l4') - .25, a4 = E('l4') - .2, a5 = S('l6') - .3;
  const ci = E('l6') + .3, a6 = ci + K.UI.IDENT_SEC + .55, a7 = S('l8') - .3, a8 = S('l9') - .3, a9 = S('l10') - .3;
  const a10 = S('l11') - .3, a11 = S('l12') - .3, a12 = S('l13') - .3, a13 = S('l14') - .3;

  // ── 인천 바닷가 아파트 단지(옆에서): 1층 = 24px = 3 m → 화면 폭 240 m
  const GY = 820, FH = 24, FOVC = 240, BLK = [[130, 210, 16, 3], [420, 240, 18, 7], [740, 210, 14, 11]];
  function complex(D, t, wl, o = {}) {
    const g = D.g;
    D.layer(.2, () => G.sky(g, 'night', { horizon: 1000 }));
    D.stars(41, 150);
    D.layer(.45, () => B.moon(g, ...(o.moonAt || [470, 230]), o.moonR || 150, { sun: [1, -.15], phase: .12 }));
    D.layer(.6, () => { fillP(g, rrectP(-3000, 712, 9000, 3000, 0), '#262E70'); const R = rng(8); for (let i = 0; i < 22; i++) fillP(g, rrectP(1150 + R() * 900, 724 + R() * 110, 30 + R() * 60, 4, 2), C.moonD); });
    D.layer(1, () => {
      fillP(g, rrectP(-3000, GY, 4240, 2400, 0), '#2A3274'); fillP(g, rrectP(-3000, GY, 4240, 10, 0), '#3D4894');
      for (const [x, w, n, s] of BLK) apt(g, x, GY, w, n, FH, { seed: s, lit: o.lit ?? .5 });
      for (const x of [70, 380, 680, 990]) G.tree(g, x, GY, 64, { col: '#2E9C80', colD: '#227A66', trunk: '#4A3F7A' });
      shade(g, rrectP(1150, GY - 34, 90, 2400, 6), '#6E6AA8', '#57538F', 8, 0);
      if (wl < GY) water(g, -3000, 1240, wl, GY + 6, t, 3);
      water(g, 1240, 6000, wl, 3400, t, 5);
    });
  }
  // ── 지하 주차장(단면): 96px = 1 m → 화면 폭 20 m
  const PG = 640, R0 = 760, R1 = 1260, FL = 880, SL = 1180, FOVP = 20;
  const rampY = (x) => PG + clamp((x - R0) / (R1 - R0)) * (FL - PG);
  const AIR = polyP([[R0, PG], [SL, PG], [SL, PG + 50], [2800, PG + 50], [2800, FL], [R1, FL]]);
  const SOIL = polyP([[-1600, PG], [R0, PG], [R1, FL], [2800, FL], [2800, 1900], [-1600, 1900]]);
  const wFront = track([[0, -900], [2.4, R0], [3.3, R1 + 40]]), wDepth = track([[0, 14], [9, 22]]);
  const wPool = (u) => lerp(FL, FL - 95, eo(seg(u, 3.0, 8.4)));
  function parking(D, t, o = {}) {
    const g = D.g, u = t - a3, front = wFront(u), d = wDepth(u), pool = wPool(u);
    D.layer(.2, () => G.sky(g, 'night', { horizon: 1000 }));
    D.stars(17, 140);
    D.layer(.3, () => B.moon(g, ...o.moonAt, 70, { sun: [1, -.15], phase: .12 }));
    D.layer(.45, () => { [[-260, 260, 26], [90, 240, 22], [420, 280, 28], [820, 250, 24], [1180, 290, 27], [1580, 250, 23], [1960, 270, 26]].forEach(([x, w, n], i) => apt(g, x, 1000, w, n, 22, { seed: 30 + i, lit: .2, col: '#262C6C', colD: '#20265E', cap: '#2C3374' })); });
    D.layer(1, () => {
      fillP(g, SOIL, '#262C6C'); fillP(g, AIR, C.deep);
      fillP(g, polyP([[R0, PG], [SL, PG], [SL, rampY(SL)]]), '#1F2560');
      for (const x of [1560, 2120]) fillP(g, rrectP(x, PG + 50, 44, FL - PG - 50, 0), '#2A3274');
      for (const x of [1400, 1840, 2300]) fillP(g, rrectP(x, PG + 50, 70, 8, 3), C.cream);
      // 세워 둔 차
      shade(g, rrectP(1660, 775, 410, 84, 26), C.lilac, C.lilacD, 0, -10); shade(g, rrectP(1745, 730, 230, 56, 22), C.lilacD, '#7C62CF', 0, -6);
      fillP(g, rrectP(1770, 742, 80, 34, 8), '#232A66'); fillP(g, rrectP(1870, 742, 80, 34, 8), '#232A66');
      for (const x of [1745, 1985]) { fillP(g, circleP(x, FL - 24, 24), C.ink); fillP(g, circleP(x, FL - 24, 9), C.mist); }
      shade(g, rrectP(SL, PG, 1700, 50, 0), '#3D4894', '#323C84', 0, -8);
      fillP(g, rrectP(-1600, PG, 2364, 10, 0), '#3D4894'); line(g, [[R0, PG + 3], [R1, FL + 3], [2800, FL + 3]], '#3D4894', 8);
      // 주민
      o.person?.(g, u, t);
      // 물: 길 위 얇은 물 → 경사로 → 주차장 바닥에 고인다
      if (pool < FL) { g.save(); g.clip(AIR); water(g, R0, 2800, pool, FL + 6, t, 9); g.restore(); }
      if (front > -1600) { const xe = Math.min(front, R0); fillP(g, rrectP(-1600, PG - d, xe + 1600, d + 10, 0), C.blueD); fillP(g, rrectP(-1600, PG - d - 2, xe + 1600, 5, 2), C.cream); fillP(g, circleP(xe, PG - d / 2, d / 2 + 1), C.blueD); }
      if (front > R0) {
        const xe = Math.min(front, R1 + 40), top = [], bot = [];
        for (let x = R0; x <= xe; x += 20) { top.push([x, rampY(x) - d * .8]); bot.push([x, rampY(x) + 3]); }
        top.push([xe, rampY(xe) - d * .8]); bot.push([xe, rampY(xe) + 3]);
        fillP(g, polyP([...top, ...bot.reverse()]), C.blueD); line(g, top, C.cream, 4);
      }
    });
  }
  // ── 우주(지구–달): 지구 반지름 24px → 화면 폭 약 51만 km
  const EX = 230, EY = 540, ER = 24, MR = ER * .273, MNEW = EX + ER * 60.3 / 2, MOLD = EX + ER * 60.3, FOVS = 1920 / ER * 6.371e6;
  function space(D, t, mx, o = {}) {
    const g = D.g;
    D.stars(o.seed ?? 3, 170);
    D.layer(1, () => {
      if (o.oldOrbit) B.orbit(g, EX, EY, MOLD - EX, MOLD - EX, 0, C.mist, { dash: [2, 12], w: 2.5 });
      if (o.newOrbit) B.orbit(g, EX, EY, MNEW - EX, MNEW - EX, 0, C.cream, { dash: [], w: 3, to: o.newOrbit });
      B.earth(g, EX, EY, ER, { lon: 127, lat: 25, sun: [1, -.2], phase: .5, clouds: false });
      B.moon(g, mx, EY, MR, { sun: [1, -.2], phase: .5, craters: false });
    });
    const m = D.at([mx, EY]); D.screen((gg) => { ringL(gg, m[0], m[1], 15, C.sun, 3); });
  }
  // ── 방(사람 크기): 화면 폭 9 m. 농구공 지름 24 cm, 테니스공 6.7 cm, 7 m / 3.5 m
  const FY = 566, PXM = 1920 / 9, BR = .12 * PXM, TR = .0335 * PXM, TB0 = EX + 7 * PXM, TB1 = EX + 3.5 * PXM, FOVR = 9, TAPEY = FY - 90;
  function room(D, t, bx, o = {}) {
    const g = D.g;
    D.layer(1, () => {
      fillP(g, rrectP(-3000, -2000, 8000, 2000 + FY, 0), C.n2);
      for (let x = -1000; x < 4000; x += 330) fillP(g, rrectP(x, -2000, 6, 2000 + FY, 0), '#283070');
      fillP(g, rrectP(-3000, FY - 16, 8000, 16, 0), C.n3);
      fillP(g, rrectP(-3000, FY, 8000, 2000, 0), C.sandD); for (const y of [FY + 44, FY + 120, FY + 230, FY + 380]) fillP(g, rrectP(-3000, y, 8000, 5, 0), '#C48A4E');
      G.windowFrame(g, 820, 110, 460, 250, (gg) => { fillP(gg, rrectP(820, 110, 460, 250, 0), C.night); const R = rng(77); for (let i = 0; i < 26; i++) fillP(gg, circleP(820 + R() * 460, 110 + R() * 250, 1.5 + R() * 1.5), R() < .6 ? C.mist : C.cream); B.moon(gg, 1150, 190, 34, { sun: [1, -.15], phase: .3 }); });
      o.child?.(g);
      bball(g, EX, FY - BR, BR);
      tball(g, bx, FY - TR, TR, -(TB0 - bx) / TR);
    });
    const p = D.at([bx, FY - TR]); D.screen((gg) => ringL(gg, p[0], p[1], 22, C.sun, 3));
  }

  // ── 흐른 시간
  clock(a1, '0초');

  // 1-1 (l1) 인천 바닷가: 두 배 달 얼굴에서 물러나 단지가 드러난다
  {
    const mC = [960 + (470 - 960) / .45, 540 + (230 - 540) / .45];
    add(a1, {
      bg: 'night', cam: { at: [[0, mC], [3.4, [950, 545]], [5.3, [960, 540]]], zoom: [[0, 3.0], [3.4, 1.06], [5.3, 1]] }, fov: [[0, FOVC / 3], [3.4, FOVC / 1.06], [5.3, FOVC]],
      draw(D, u, t) { complex(D, t, GY + 30); D.label([1195, GY - 34], 1, null, '인천 바닷가', { t0: 1.9, dx: 70, dy: -170 }); },
      lupe: { at: [[0, [2150, 420]], [1.4, [2150, 420]], [2.4, [1660, 420]]], size: 200, keys: { look: [[0, [-.9, -.5]]], wide: [[0, 0], [2.6, 0], [3.3, .5]] } },
    });
    ev(a1 + .3, 'appear');
  }

  // 1-2 (l2) 같은 하늘: 어제 크기 점선 원 위로 달이 두 배로 자란다
  const grow = wd('l2', '두'), ring2 = [1130, 975], lock2 = E('l2') - .75;
  add(a2, {
    bg: 'night', cam: { at: [[0, [960, 540]], [5.6, [975, 530]]], zoom: [[0, 1], [5.6, 1.03]] }, fov: FOVC,
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'night', { horizon: 1200 }));
      D.stars(52, 170);
      const r = 75 + 75 * spr(t, grow, 10, 6);
      D.layer(1, () => { B.moon(g, 760, 470, r, { sun: [1, -.15], phase: .12 }); ringL(g, 760, 470, 75, C.coral, 5, [12, 12]); });
      D.layer(.8, () => { apt(g, -60, 1400, 280, 20, 24, { seed: 41 }); apt(g, 330, 1400, 240, 19, 24, { seed: 42 }); apt(g, 980, 1400, 300, 20, 24, { seed: 43 }); apt(g, 1420, 1400, 260, 21, 24, { seed: 44 }); });
      D.ring(ring2, 0, 42, { t0: lock2 - a2 });
    },
    lupe: { at: [[0, [1580, 640]]], size: 220, keys: { look: [[0, [-.9, -.4]]], wide: [[0, .3], [grow - a2, .3], [grow - a2 + .3, .8]], blink: [grow - a2 + 1.2] } },
  });
  big(grow, E('l2') + .15, '2', '배', { x: 1330, y: 380, tag: '달의 지름' });
  ev(grow, 'hit', { kind: 'glock' }); ev(lock2, 'lock');

  // 1-3 (l3) 6시간 뒤: 지하 주차장 입구로 바닷물이 흘러든다
  clock(a3, '6시간 뒤');
  const resident = (pose) => (g, u, t) => {
    const x = track([[0, 300], [2.2, 470]])(u), walking = u < 2.2;
    G.person(g, x, PG, 163, walking ? 'walk' : pose(u), { top: '#9BD35A', low: C.ink, phase: t * 1.6, mood: 'worry', arms: walking ? undefined : pose.arms?.(u) });
  };
  const standLook = Object.assign(() => 'stand', { arms: (u) => [.15, track([[2.2, .15], [3.2, .7]])(u)] });
  add(a3, {
    bg: 'night', cam: { at: [[0, [600, 600]], [5.2, [1000, 640]]], zoom: [[0, 1.3], [5.2, 1]] }, fov: [[0, FOVP / 1.3], [5.2, FOVP]],
    draw(D, u, t) { parking(D, t, { moonAt: [1450, 170], person: resident(standLook) }); },
    lupe: { at: [[0, [330, 250]]], size: 200, keys: { look: [[0, [.6, .5]], [3, [.8, .7]]], zoom: [[0, 0], [2.4, 0], [2.8, .6]], wide: [[0, .2], [2.6, .7]] } },
  }, { type: 'ring', at: ring2, d: 1.2 });
  ev(a3 + 2.4, 'servo'); ev(a3 + 2.3, 'splash'); ev(a3 + 3.4, 'wave');

  // 1-3b (l4) 발목까지 찬 물: 비는 오지 않았다(맑은 하늘)
  const handUp = Object.assign(() => 'stand', { arms: (u) => [.15, track([[5.4, .7], [6.4, 1.25]])(u)] });
  add(a3b, {
    bg: 'night', cam: { at: [[0, [540, 505]], [4.2, [580, 515]]], zoom: [[0, 2.0], [4.2, 2.12]] }, fov: [[0, FOVP / 2], [4.2, FOVP / 2.12]],
    draw(D, u, t) { parking(D, t, { moonAt: [1300, 250], person: resident(handUp) }); D.label([660, PG - 10], 1, 'SEA WATER', '바닷물', { t0: .7, dx: 60, dy: -150, light: true }); },
    lupe: { at: [[0, [330, 250]]], size: 190, keys: { look: [[0, [.7, .6]]], zoom: [[0, .6]], wide: [[0, .5], [1.6, 1]] } },
  });
  ev(a3b + .3, 'wave');

  // 1-4 (l5) 단지 전체로 물러나기: 아파트 1층까지 바닷물
  const c4 = [520, 760], z4 = 1.7, out4 = [(560 - c4[0]) * z4 + 960, (GY - 6 - c4[1]) * z4 + 540];
  add(a4, {
    bg: 'night', cam: { at: [[0, c4], [3.6, [840, 600]]], zoom: [[0, z4], [3.6, 1.12]] }, fov: [[0, FOVC / z4], [3.6, FOVC / 1.12]],
    draw(D, u, t) { complex(D, t, lerp(GY + 30, GY - FH * 1.15, eo(seg(u, .3, 3.0)))); },
    lupe: { at: [[0, [1660, 320]]], size: 200, keys: { look: [[0, [-.9, -.4]], [2.0, [-.9, -.4]], [2.6, [-.3, .8]]], wide: [[0, .4], [2.4, 1]] } },
  }, { type: 'out', at: out4, d: 1.1 });
  ev(a4 + .4, 'rumble', { d: 1.5 });

  // 1-5 (l6) 큰 질문: 루페와 두 배 달
  const k5 = { look: [[0, [-.6, -.6]], [1.4, [-.6, -.6]], [2.2, [0, 0]]], wide: [[0, .3], [1.8, 1]], zoom: [[0, 0], [a6 - a5 - .55, 0], [a6 - a5 - .15, 1]] };
  add(a5, {
    bg: 'night', cam: { at: [[0, [1000, 500]], [7.6, [1005, 495]]], zoom: [[0, 1], [7.6, 1.025]] }, fov: FOVC,
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'night', { horizon: 1300 }));
      D.stars(23, 170);
      D.layer(.45, () => B.moon(g, 1150, 380, 175, { sun: [1, -.15], phase: .12 }));
      D.layer(.85, () => { apt(g, 20, 1330, 270, 16, 24, { seed: 51 }); apt(g, 380, 1330, 240, 17, 24, { seed: 52 }); apt(g, 1500, 1330, 300, 16, 24, { seed: 53 }); water(g, -2000, 4000, 1000, 2200, t, 6); });
    },
    lupe: { at: [[0, [1390, 650]]], size: 280, keys: k5 },
  });
  const qa = S('l6') - .1, qb = ci + .3;
  K.overlay((g, t) => {
    const a = K.env(t, qa, qb, .45, .3); if (a <= 0) return;
    g.font = `800 72px ${FONT.ko}`; const A = '서해안과 서울은 ', Bq = '얼마나 버틸까?', wa = g.measureText(A).width, wb = g.measureText(Bq).width, x0 = 960 - (wa + wb) / 2, y = 200;
    g.save(); g.beginPath(); g.rect(0, 108, 1920, 120); g.clip(); const dy = (1 - eo(a)) * 110; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    g.fillStyle = C.cream; g.fillText(A, x0, y + dy); g.fillStyle = C.sun; g.fillText(Bq, x0 + wa, y + dy); g.restore();
    K.note('question', A + Bq, [x0, y - 68, wa + wb, 86], a < 1);
  });
  ev(E('l6') - .6, 'silence', { d: .9 });
  ident(ci, { no: '#0004', verse: '지구와 우주' });
  ev(a6 - .55, 'servo');

  // 1-6 (l7) 렌즈 속으로 → 이 우주의 지구와 달(192,000 km)
  const u56 = a6 - a5, P5 = lupePose(u56, k5, a6), lens5 = lupeLens(1390, 650 + P5.dy * 280, 280, P5);
  add(a6, {
    bg: 'night', cam: { at: [[0, [600, 540]], [4.4, [600, 540]]], zoom: [[0, 1.55], [4.4, 1.5]] }, fov: [[0, FOVS / 1.55], [4.4, FOVS / 1.5]],
    draw(D, u, t) { space(D, t, MNEW, { seed: 3 }); D.label([MNEW, EY], 1, 'MOON', '달', { t0: 1.5, dx: 50, dy: -110 }); },
    lupe: { at: [[0, [300, 250]]], size: 180, keys: { look: [[0, [.7, .5]]], zoom: [[0, 1], [2.2, 1], [2.8, 0]] } },
  }, { type: 'lens', at: lens5, d: 1.2 });

  // 1-7 (l8) 시계 되감기: 6시간 뒤 → 0초, 달이 옮겨 오기 전 자리로
  const base = wd('l8', '시계를');
  ['5시간 뒤', '4시간 뒤', '3시간 뒤', '2시간 뒤', '1시간 뒤', '0초'].forEach((s, i) => clock(base + i * .28, s));
  const mv0 = Math.min(base + 1.2, a8 - 1.8) - a7, mv1 = mv0 + 1.0, mxT = track([[mv0, MNEW], [mv1, MOLD]]);
  add(a7, {
    bg: 'night', cam: { at: [[0, [600, 540]], [mv0 - .2, [600, 540]], [mv1 + .4, [960, 540]]], zoom: [[0, 1.5], [mv0 - .2, 1.56], [mv1 + .4, 1]] },
    fov: [[0, FOVS / 1.5], [mv0 - .2, FOVS / 1.56], [mv1 + .4, FOVS]],
    draw(D, u, t) {
      const mx = mxT(u);
      space(D, t, mx, { seed: 3 });
      if (u > mv0) D.layer(1, () => { if (mx - 12 > MNEW) line(D.g, [[MNEW, EY], [mx - 12, EY]], C.mist, 2.5, [2, 12]); ringL(D.g, MNEW, EY, 10, C.mist, 2.5, [3, 6]); });
      const rw = base - a7 - .1; if (u > rw && u < mv1 + .3) { const m = D.at([mx, EY]); D.screen((g) => { for (const k of [0, 1]) fillP(g, polyP([[m[0] - 46 + k * 22, m[1] - 62], [m[0] - 28 + k * 22, m[1] - 50], [m[0] - 46 + k * 22, m[1] - 38]]), C.cream); }); }
    },
    lupe: { at: [[0, [1640, 260]]], size: 190, keys: { look: [[0, [-.6, .5]], [mv0, [-.6, .5]], [mv1, [.1, .7]]], tilt: [[0, 0], [1.2, -8], [mv0, 8], [mv1 + .5, 0]] } },
  });
  ev(a7 + mv0, 'whoosh', { d: 1 });

  // 1-8 (l9) 실제 거리: 지구에서 달까지 줄자 384,400 km
  add(a8, {
    bg: 'night', cam: { at: [[0, [520, 540]], [2.6, [1240, 540]], [3.6, [1240, 540]], [5.3, [960, 540]]], zoom: [[0, 1.35], [2.6, 1.3], [3.6, 1.28], [5.3, 1]] },
    fov: [[0, FOVS / 1.35], [2.6, FOVS / 1.3], [3.6, FOVS / 1.28], [5.3, FOVS]],
    draw(D, u, t) {
      space(D, t, MOLD, { seed: 3 });
      const A = D.at([EX + ER + 6, 600]), Bp = D.at([MOLD - 8, 600]);
      D.screen((g) => { const b = SC.tape(g, A, Bp, seg(u, .4, 2.0), { text: '384,400 km', ticks: 30 }); if (b) K.note('tape', '384,400 km', b); });
      D.sight(D.lupeLens(), D.at([MOLD, EY]), 2.7, { dur: .7 });
    },
    lupe: { at: [[0, [1620, 250]]], size: 180, keys: { look: [[0, [-.6, .3]], [2.4, [0, .8]]], zoom: [[0, 0], [2.5, 0], [2.8, .5]] } },
  });
  fact(S('l9'), E('l9') + .3, 'NASA');
  ev(a8 + .4, 'tick'); ev(a8 + 2.7, 'sight', { n: 12, dur: .7 }); ev(a8 + 2.5, 'servo');

  // 1-9 (l10) 같은 모양 잇기: 지구 → 농구공. 7 m 밖의 테니스공
  const seven = wd('l10', '칠');
  add(a9, {
    bg: C.n2, cam: { at: [[0, [960, 540]], [1.0, [960, 540]], [6.6, [930, 500]]], zoom: [[0, 1], [1.0, 1], [6.6, .8]] }, fov: [[0, FOVR], [1.0, FOVR], [6.6, FOVR / .8]],
    draw(D, u, t) {
      const cx = track([[0, -180], [2.4, 90]])(u), walking = u < 2.4;
      room(D, t, TB0, { child: (g) => G.person(g, cx, FY, 266, walking ? 'walk' : 'stand', { body: 'child', top: C.mint, low: C.lilacD, phase: t * 1.8, mood: walking ? 'calm' : 'wow', arms: walking ? undefined : [.15, track([[2.4, .3], [3.0, 1.55]])(u)] }) });
      const A = D.at([EX + BR + 4, TAPEY]), Bp = D.at([TB0 - 4, TAPEY]), k = seg(u, seven - a9 - .9, seven - a9 + .3);
      D.screen((g) => { if (k > 0) { line(g, [D.at([EX, FY - 2 * BR]), A], C.mist, 2, [3, 8]); line(g, [D.at([TB0, FY - 2 * TR]), Bp], C.mist, 2, [3, 8]); } const b = SC.tape(g, A, Bp, k, { text: '7 m', ticks: 7 }); if (b) K.note('tape', '7 m', b); });
    },
    lupe: { at: [[0, [330, 230]]], size: 180, keys: { look: [[0, [.6, .6]], [3, [.9, .5]]], wide: [[0, .2], [seven - a9, .2], [seven - a9 + .4, .8]] } },
  });
  ev(seven + .2, 'pop');

  // 1-10 (l11) 테니스공이 3.5 m 자리로 굴러 온다
  const rollS = wd('l11', '어느') - .3, rollE = Math.max(rollS + 1.4, wd('l11', '삼') + .1), rs = rollS - a10, re = rollE - a10, dur10 = a11 - a10;
  const bxT = track([[rs, TB0], [re, TB1]]), cx0 = TB0 - 140, cx1 = TB1 - 60;
  add(a10, {
    bg: C.n2, cam: { at: [[0, [930, 500]], [rs, [1150, 510]], [re, [cx1, 500]], [re + .1, [cx1, 500]], [dur10, [960, 540]]], zoom: [[0, .8], [rs, 1.0], [re, 1.4], [re + .1, 1.4], [dur10, 1]] },
    fov: [[0, FOVR / .8], [rs, FOVR], [re, FOVR / 1.4], [re + .1, FOVR / 1.4], [dur10, FOVR]],
    draw(D, u, t) {
      const bx = bxT(u);
      room(D, t, bx, { child: (g) => G.person(g, 90, FY, 266, 'stand', { body: 'child', top: C.mint, low: C.lilacD, mood: u > re ? 'smile' : 'wow', arms: [.15, 1.55] }) });
      const A = D.at([EX + BR + 4, TAPEY]), Bp = D.at([bx - 4, TAPEY]), moving = u > rs && u < re + .15;
      D.screen((g) => { line(g, [D.at([EX, FY - 2 * BR]), A], C.mist, 2, [3, 8]); line(g, [D.at([bx, FY - 2 * TR]), Bp], C.mist, 2, [3, 8]); const txt = u <= rs ? '7 m' : moving ? null : '3.5 m'; const b = SC.tape(g, A, Bp, 1, { text: txt, ticks: Math.max(2, Math.round((bx - EX) / PXM)) }); if (b && txt) K.note('tape', txt, b); });
    },
    lupe: { at: [[0, [330, 230]]], size: 180, keys: { look: [[0, [.9, .5]], [rs, [.9, .5]], [re, [.2, .6]]], hop: [re + .05], smile: [[0, 0], [re, 0], [re + .3, .6]] } },
  });
  ev(rollS, 'whoosh', { d: rollE - rollS }); ev(rollE + .05, 'pop');

  // 1-11 (l12) 같은 모양 잇기: 테니스공 → 달. 새 궤도 192,000 km
  add(a11, {
    bg: 'night', cam: { at: [[0, [960, 540]], [4.8, [760, 540]]], zoom: [[0, 1], [4.8, .74]] }, fov: [[0, FOVS], [4.8, FOVS / .74]],
    draw(D, u, t) {
      space(D, t, MNEW, { seed: 3, oldOrbit: true, newOrbit: eo(seg(u, .3, 2.4)) });
      const A = D.at([EX + ER + 6, 600]), Bp = D.at([MNEW - 8, 600]);
      D.screen((g) => { const b = SC.tape(g, A, Bp, seg(u, .4, 1.7), { text: '192,000 km', ticks: 15 }); if (b) K.note('tape', '192,000 km', b); });
    },
    lupe: { at: [[0, [1610, 250]]], size: 180, keys: { look: [[0, [-.8, .4]]], wide: [[0, .6], [1.6, .2]] } },
  });
  ev(a11 + .25, 'appear');

  // 1-12 (l13) 이건 상상: '이 우주의 가정' 딱지. 루페가 지구를 보고 링을 잠근다
  const dur12 = a13 - a12, z12 = 1.66, ring12 = [(EX - 590) * z12 + 960, (EY - 540) * z12 + 540], lock12 = E('l13') - .9;
  add(a12, {
    bg: 'night', cam: { at: [[0, [590, 540]], [dur12, [590, 540]]], zoom: [[0, 1.6], [dur12, z12]] }, fov: [[0, FOVS / 1.6], [dur12, FOVS / z12]],
    draw(D, u, t) {
      space(D, t, MNEW, { seed: 3, oldOrbit: true, newOrbit: 1 });
      if (u < 2.2) { const A = D.at([EX + ER + 6, 600]), Bp = D.at([MNEW - 8, 600]); D.screen((g) => { const b = SC.tape(g, A, Bp, 1, { text: '192,000 km', ticks: 15 }); if (b) K.note('tape', '192,000 km', b); }); }
      D.sight(D.lupeLens(), D.at([EX, EY]), lock12 - a12 - .9, { dur: .7 });
      D.ring([EX, EY], 1, 62, { t0: lock12 - a12 });
    },
    lupe: { at: [[0, [1040, 330]]], size: 190, keys: { look: [[0, [.4, .4]], [2, [-.8, .5]]], point: [[0, null], [lock12 - a12 - .4, [ring12[0], ring12[1]]]], tilt: [[0, 0], [3, -6]] } },
  });
  ev(lock12 - .9, 'sight', { n: 12, dur: .7 }); ev(lock12, 'lock');
  K.overlay((g, t) => {
    const a = K.env(t, S('l13') - .1, E('l13') + .4, .35, .3); if (a <= 0) return;
    const txt = '이 우주의 가정'; g.save(); g.font = `800 32px ${FONT.ko}`; const w = g.measureText(txt).width + 64, x = 960 - w / 2, y = 52;
    g.beginPath(); g.rect(x - 4, y - 4, (w + 8) * eo(a * 1.3), 60); g.clip(); fillP(g, rrectP(x, y, w, 52, 26), C.lilac);
    g.fillStyle = C.night; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 960, y + 28); g.restore();
    K.note('assume', txt, [x, y, w, 52], a < 1);
  });

  // 1-13 (l14) 링으로 뛰어들어 지구: 루페가 인천을 찍는다(다음 막의 목적지)
  const EX2 = 900, EY2 = 560, ER2 = 300, inch = B.earthAt(EX2, EY2, ER2, { lon: 127, lat: 30 }, 126.63, 37.46), dur13 = 5.2;
  add(a13, {
    bg: 'night', cam: { at: [[0, [EX2, EY2]], [dur13, [EX2, EY2 - 12]]], zoom: [[0, 1], [dur13, 1.04]] }, fov: [[0, 1920 / ER2 * 6.371e6], [dur13, 1920 / ER2 * 6.371e6 / 1.04]],
    draw(D, u, t) {
      D.stars(5, 170);
      D.layer(1, () => B.earth(D.g, EX2, EY2, ER2, { lon: 127, lat: 30, sun: [1, -.2], phase: 1.25, lights: .85, cloudT: t }));
      D.sight(D.lupeLens(), D.at([inch[0], inch[1]]), 1.5, { dur: .7 });
      D.ring([inch[0], inch[1]], 1, 26, { t0: 2.2 });
    },
    lupe: { at: [[0, [1610, 380]]], size: 200, keys: { look: [[0, [-.4, .2]], [1.0, [-.9, .2]]], zoom: [[0, 0], [.9, 0], [1.3, 1]], point: [[0, null], [1.8, [inch[0], inch[1] + 0]]] } },
  }, { type: 'ring', at: ring12, d: 1.2 });
  ev(a13 + .9, 'servo'); ev(a13 + 1.5, 'sight', { n: 12, dur: .7 }); ev(a13 + 2.2, 'lock');
}
