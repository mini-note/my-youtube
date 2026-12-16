// 2막 · 1시간 뒤 · 여덟 배의 당김 (l15–l28)
// 노을의 인천 방파제 눈금(물이 빠르게 찬다) → 하늘의 큰 달에 링 → 물러나 우주의 지구: 달이 가까운 바다를 더 세게 당긴다(화살표 셋)
// → 바다 껍질이 부푼다 → '조석력' → 달이 다가오면 힘이 빠르게 커진다 → 거리 절반, 힘 ×2×2×2 → 8배(같은 비율 지구–달)
// → 해와 달의 힘 막대(지금 해 = 달의 절반 → 이 우주 달 8) → 위에서 본 궤도(달이 더 빨리 돈다) → 북극 위에서 본 지구: 인천이 두 부풂을 지나며 13시간 20분
// → 6시간 뒤 주차장 입구(낮은 눈높이) → 바닷가 시간 빨리 감기(점점 크게 흔들리는 바다)
import { C, TAU, rng, clamp, lerp, circleP, ellipseP, rrectP, polyP, fillP, shade, line, ring as ringL } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import { FONT } from '../kit/ui.js';

// ── 이 막의 작은 부품(단색 면 + 그림자 한 단계)
const CORAL_L = '#FF9C8F';                      // 연한 산호(해 막대)
const INCH = [126.63, 37.46];
const scr = (p, c, z) => [(p[0] - c[0]) * z + 960, (p[1] - c[1]) * z + 540];   // 세계 → 화면(시차 1)
const fovE = (r) => 1920 / r * 6.371e6;          // 지구 반지름 r px 일 때 화면 폭(m)
// 화살표: (x0,y0) → (x1,y1), 굵기 w
function arrow(g, x0, y0, x1, y1, w, col = C.coral, colD = C.coralD) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return;
  const hl = Math.min(L * .55, w * 2.1);
  g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.2], [L, 0], [L - hl, w * 1.2], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, -w * .28);
  g.restore();
}
// 바다 껍질(지구 둘레 물): k 0 = 고른 얇은 물, 1 = 달 쪽·반대쪽으로 부풂(실제보다 크게 그림)
const shellRx = (r, k) => r * (1.05 + .32 * k), shellRy = (r, k) => r * (1.05 - .035 * Math.min(k, 1.5));
function shell(g, x, y, r, k) { shade(g, ellipseP(x, y, shellRx(r, k), shellRy(r, k), 0), C.day3, C.day2, r * .03, r * .03); }
// 아파트 한 동(옆면 + 창문 격자)
const WIN = (() => { const R = rng(4242), a = []; for (let i = 0; i < 2048; i++) a.push(R()); return a; })();
function apt(g, x, base, w, n, fh, o = {}) {
  const h = n * fh, top = base - h;
  shade(g, rrectP(x, top, w, h + 40, 3), o.col || '#6E7FCB', o.colD || '#5B6AB8', 8, 0);
  fillP(g, rrectP(x - 4, top - 8, w + 8, 10, 3), o.cap || '#8494D8');
  const cols = Math.max(2, Math.floor((w - 10) / 20)), gap = (w - 10) / cols, s = (o.seed || 0) * 131, ww = Math.min(10, gap - 6);
  for (let f = 0; f < n; f++) for (let c = 0; c < cols; c++) { const on = WIN[(s + f * 17 + c * 5) % WIN.length] < (o.lit ?? .3); fillP(g, rrectP(x + 5 + c * gap + (gap - ww) / 2, top + f * fh + fh * .25, ww, fh * .5, 2), on ? C.sun : (o.win || '#4A579E')); }
}
// 화면 왼쪽 끝 '달 쪽' 표시(달은 화면 밖)
function moonward(K, g, k, y = 560) {
  if (k <= 0) return; const x = 64 - (1 - k) * 160;
  for (const j of [0, 1]) shade(g, polyP([[x + j * 34, y], [x + 30 + j * 34, y - 28], [x + 30 + j * 34, y + 28]]), C.cream, C.creamD, 0, -4);
  g.save(); g.font = `700 32px ${FONT.ko}`; g.fillStyle = C.cream; g.textBaseline = 'alphabetic'; g.fillText('달 쪽', x, y - 48); const w = g.measureText('달 쪽').width; g.restore();
  K.note('moonward', '달 쪽', [x, y - 80, w, 40], k < 1);
}

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, big, seg, eo, roll, track } = K;

  // ── 시각(숏 경계는 문장 시각에서)
  const a1 = S('l15') - .4, ch0 = S('l15') - .3, ch1 = S('l15') + 4.5;
  const aB = S('l17') + .25, aC = S('l18') - .3, aD = Math.max(aC + 4, wd('l19', '조석력') - .4), aE1 = S('l20') - .3, aE2 = S('l21') - .3;
  const aF = S('l22') - .3, aG1 = S('l23') - .3, aG2 = S('l24') - .3, aH1 = S('l25') - .3, aH2 = S('l26') - .3, aI = S('l27') - .3, aJ = S('l28') - .3, aEnd = S('l29') - .4;

  chapter(ch0, ch1, '2막', '1시간 뒤', '여덟 배의 당김');
  clock(ch0, '1시간 뒤');

  // ── 2-1·2-2 (l15–l16) 노을의 인천 방파제: 눈금을 타고 물이 빠르게 찬다 → 하늘의 큰 달에 링
  const MOONA = [560, 230], MOONR = 115, FOVA = 400, durA = aB - a1, lockA = E('l16') + .35, uL0 = ch1 - a1 + .05;
  const tiltA0 = Math.min(uL0 + 3.1, lockA - a1 - 1.3), tiltA1 = tiltA0 + 1.1;
  const lvA = track([[0, .38], [uL0 - .6, .40], [tiltA0 + .2, .62], [durA, .66]]);
  add(a1, {
    bg: 'dusk', light: true,
    cam: { at: [[0, [1470, 610]], [tiltA0, [1425, 618]], [tiltA1, [900, 400]], [durA, [890, 395]]], zoom: [[0, 1.75], [tiltA0, 1.65], [tiltA1, 1.0], [durA, 1.02]] },
    fov: [[0, FOVA / 1.75], [tiltA0, FOVA / 1.65], [tiltA1, FOVA], [durA, FOVA / 1.02]],
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'dusk', { horizon: 620 }));
      D.layer(.3, () => B.moon(g, ...MOONA, MOONR, { sun: [1, -.15], phase: .12 }));
      D.layer(1, () => G.coast(g, lvA(u), { horizon: 620 }));
      D.label([1590, 650], 1, null, '방파제 눈금', { t0: uL0, t1: tiltA0 + .15, dx: -110, dy: -150 });
      D.sight(D.lupeLens(), D.at(MOONA, .3), lockA - a1 - .8, { dur: .7 });
      D.ring(MOONA, .3, 140, { t0: lockA - a1 });
    },
    lupe: { at: [[0, [300, 600]]], size: 200, keys: { look: [[0, [.9, .2]], [tiltA0, [.9, .2]], [tiltA0 + .6, [.5, -.9]]], zoom: [[0, 0], [tiltA0 + .5, 0], [tiltA0 + .9, .7]], wide: [[0, .2], [uL0 + .6, .6]] } },
  });
  ev(a1 + uL0 + .2, 'wave'); ev(a1 + tiltA0 + .5, 'servo'); ev(lockA - .8, 'sight', { n: 12, dur: .7 }); ev(lockA, 'lock');

  // ── 우주의 지구(r 300, 한국이 보이는 쪽)
  const EX = 960, EY = 560, ER = 300, EO = { lon: 127, lat: 30 };
  const earthB = (g, t) => B.earth(g, EX, EY, ER, { ...EO, sun: [-.55, -.5], phase: .3, cloudT: t, mark: [{ lon: INCH[0], lat: INCH[1], col: C.sun, r: 6 }] });
  const inchB = B.earthAt(EX, EY, ER, EO, ...INCH);

  // 2-3 (l17) 물러나 우주로: 달은 지구 전체를 당기지만, 가까운 쪽을 더 세게
  const durB = aC - aB, camB0 = [960, 560];
  const fC = wd('l17', '전체') - aB, fN = wd('l17', '가까운') - aB, fF = Math.min(durB - 1.2, wd('l17', '세게') - aB + .3);
  const arrowsB = (g, u, k, len = 1) => {
    const near = eo(seg(u, fN, fN + .45)) * len, mid = eo(seg(u, fC, fC + .45)) * len, far = eo(seg(u, fF, fF + .45)) * len, nx = EX - shellRx(ER, k) - 10;
    if (mid > 0) arrow(g, EX, EY, EX - 170 * mid, EY, 26);
    if (near > 0) arrow(g, nx, EY, nx - 240 * near, EY, 30);
    if (far > 0) arrow(g, EX + shellRx(ER, k) + 10, EY, EX + shellRx(ER, k) + 10 - 115 * far, EY, 22);
  };
  add(aB, {
    bg: 'night',
    cam: { at: [[0, camB0], [durB, [935, 556]]], zoom: [[0, 1], [durB, 1.035]] }, fov: [[0, fovE(ER)], [durB, fovE(ER) / 1.035]],
    draw(D, u, t) {
      D.stars(8, 170);
      D.layer(1, () => { shell(D.g, EX, EY, ER, 0); earthB(D.g, t); arrowsB(D.g, u, 0); });
      D.screen((g) => moonward(K, g, eo(seg(u, 1.3, 1.9))));
    },
    lupe: { at: [[0, [1640, 250]]], size: 190, keys: { look: [[0, [-.9, .2]], [fN, [-.9, .5]]], wide: [[0, 0], [fN, 0], [fN + .4, .5]] } },
  }, { type: 'out', at: scr(inchB, camB0, 1), d: 1.2 });
  [fC, fN, fF].forEach((x) => ev(aB + x, 'tick'));

  // 2-4 (l18) 그 차이가 바닷물을 부풀린다(바다 껍질이 달 쪽과 반대쪽으로 길쭉해진다)
  const durC = aD - aC, kC0 = wd('l18', '차이가') - aC, kC1 = Math.max(kC0 + 1.2, wd('l18', '부풀립니다', true) - aC);
  const kCt = (u) => eo(seg(u, kC0, kC1));
  add(aC, {
    bg: 'night',
    cam: { at: [[0, [1090, 560]], [durC, [1050, 560]]], zoom: [[0, .8], [durC, .86]] }, fov: [[0, fovE(ER) / .8], [durC, fovE(ER) / .86]],
    draw(D, u, t) {
      D.stars(8, 170);
      const k = kCt(u);
      D.layer(1, () => { shell(D.g, EX, EY, ER, k); earthB(D.g, t); arrowsB(D.g, 99, k, .85); });
      D.screen((g) => moonward(K, g, 1));
    },
    lupe: { at: [[0, [1660, 300]]], size: 190, keys: { look: [[0, [-.7, .3]], [kC0 + .6, [-.95, .2]]], wide: [[0, .3], [kC1, .9]], blink: [kC1 + .5] } },
  });
  ev(aC + kC0 + .2, 'wave');

  // 2-5 (l19) 부푼 바다로 다가가 '조석력'
  const durD = aE1 - aD, pD = scr([560, 520], [690, 540], 1.47);
  add(aD, {
    bg: 'night',
    cam: { at: [[0, [690, 540]], [durD, [680, 535]]], zoom: [[0, 1.42], [durD, 1.52]] }, fov: [[0, fovE(ER) / 1.42], [durD, fovE(ER) / 1.52]],
    draw(D, u, t) {
      D.stars(14, 160);
      D.layer(1, () => { shell(D.g, EX, EY, ER, 1); earthB(D.g, t); const nx = EX - shellRx(ER, 1) - 10, k = .85 + .15 * eo(seg(u, 2.4, 2.9)); arrow(D.g, nx, EY, nx - 240 * k, EY, 30); });
      D.label([578, 468], 1, 'TIDAL FORCE', '조석력', { t0: .35, dx: -50, dy: -140 });
    },
    lupe: { at: [[0, [1600, 260]]], size: 190, keys: { look: [[0, [-.9, .5]]], point: [[0, null], [.9, pD]], smile: [[0, 0], [1.4, .4]] } },
  });
  ev(aD + .4, 'click');

  // 바다 껍질 '실제보다 크게 그림' 꼬리표(부푼 바다가 보이는 숏마다)
  const shellTagWins = [[aC + .5, aE1 - .05], [aF + .4, aG1 - .05], [S('l26') + .2, aI - .05]];
  K.overlay((g, t) => {
    for (const [ta, tb] of shellTagWins) {
      const a = K.env(t, ta, tb, .35, .3); if (a <= 0) continue;
      const txt = '부풂은 크게 그림'; g.save(); g.font = `700 26px ${FONT.ko}`; const w = g.measureText(txt).width + 44, x = 960 - w / 2, y = 44;
      g.beginPath(); g.rect(x - 4, y - 4, (w + 8) * eo(a * 1.3), 54); g.clip(); fillP(g, rrectP(x, y, w, 44, 22), C.n3);
      g.fillStyle = C.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 960, y + 23); g.restore();
      K.note('shelltag', txt, [x, y, w, 44], a < 1);
    }
  });

  // ── 2-6 (l20) 달이 가까워지면 힘이 빠르게 커진다: 같은 비율 지구–달, 달이 옛 자리에서 절반 거리로
  const SX = 300, SY = 560, SR = 24, SMR = SR * .273, SOLD = SX + SR * 60.3, SNEW = SX + SR * 30.15, durE1 = aE2 - aE1;
  const m0 = Math.max(.6, wd('l20', '달이') - aE1), m1 = Math.min(durE1 - .5, Math.max(m0 + 1.6, wd('l20', '가까워지면', true) - aE1 + .5));
  const mxT = track([[m0, SOLD], [m1, SNEW]]), camE0 = [1100, 560];
  add(aE1, {
    bg: 'night',
    cam: { at: [[0, camE0], [m0, camE0], [m1 + .3, [800, 560]], [durE1, [790, 560]]], zoom: [[0, 1], [durE1, 1.06]] }, fov: [[0, fovE(SR)], [durE1, fovE(SR) / 1.06]],
    draw(D, u, t) {
      const g = D.g, mx = mxT(u), f = Math.pow((SOLD - SX) / (mx - SX), 3);
      D.stars(3, 170);
      D.layer(1, () => {
        if (u > m0) ringL(g, SOLD, SY, 10, C.mist, 2.5, [3, 6]);
        shell(g, SX, SY, SR, .25 + .3 * f);
        B.earth(g, SX, SY, SR, { lon: 127, lat: 25, sun: [1, -.2], phase: .5, clouds: false });
        arrow(g, SX + SR * 1.4, SY, SX + SR * 1.4 + 26 * f, SY, 12);
        B.moon(g, mx, SY, SMR, { sun: [1, -.2], phase: .5, craters: false });
      });
      const m = D.at([mx, SY]); D.screen((gg) => ringL(gg, m[0], m[1], 15, C.cream, 3));
    },
    lupe: { at: [[0, [1650, 250]]], size: 180, keys: { look: [[0, [-.1, .7]], [m0, [-.1, .7]], [m1, [-.7, .6]]], wide: [[0, 0], [m1 - .4, 0], [m1, .8]] } },
  }, { type: 'out', at: scr([SX, SY], camE0, 1), d: 1.1 });
  ev(aE1 + m0, 'whoosh', { d: m1 - m0 });

  // ── 2-7 (l21) 미국 해양대기청: 거리의 세제곱에 반비례. 거리 기둥이 절반, 힘 기둥은 ×2 ×2 ×2
  const durE2 = aF - aE2, BASE = 760, CW = 170, XD = 600, XF = 1000, UH = 50;
  const dHalf = wd('l21', '거리의') - aE2, c3 = Math.min(durE2 - 2.6, wd('l21', '세제곱') - aE2 + .1), steps = [c3, c3 + .5, c3 + 1.0];
  add(aE2, {
    bg: 'night',
    cam: { at: [[0, [930, 575]], [durE2, [925, 565]]], zoom: [[0, 1.2], [durE2, 1.25]] },
    draw(D, u, t) {
      const g = D.g; D.stars(61, 140);
      const hd = lerp(400, 200, eo(seg(u, dHalf, dHalf + .6))); let n = 0; for (const s of steps) n += eo(seg(u, s, s + .3)); const hf = UH * Math.pow(2, n), kIn = eo(seg(u, .1, .7));
      D.layer(1, () => {
        fillP(g, rrectP(XD - 90, BASE, XF + CW - XD + 180, 8, 4), C.n3);
        if (u > dHalf) line(g, [[XD, BASE], [XD, BASE - 400], [XD + CW, BASE - 400], [XD + CW, BASE]], C.mist, 3, [6, 10]);
        shade(g, rrectP(XD, BASE - hd * kIn, CW, hd * kIn, 12), C.lilac, C.lilacD, 8, 0);
        shade(g, rrectP(XF, BASE - hf * kIn, CW, hf * kIn, 12), C.coral, C.coralD, 8, 0);
        for (let i = 1; i < Math.floor(hf / UH + .02); i++) fillP(g, rrectP(XF + 14, BASE - i * UH - 2, CW - 28, 4, 2), C.coralD);
      });
      D.screen((gg) => {
        gg.save(); gg.font = `700 40px ${FONT.ko}`; gg.fillStyle = C.cream; gg.textAlign = 'center'; gg.textBaseline = 'alphabetic';
        for (const [x, s] of [[XD + CW / 2, '거리'], [XF + CW / 2, '힘']]) { const p = D.at([x, BASE + 58]), w = gg.measureText(s).width; if (kIn > 0) { gg.fillText(s, p[0], p[1]); K.note('col', s, [p[0] - w / 2, p[1] - 36, w, 40], kIn < 1); } }
        gg.restore();
      });
    },
    lupe: { at: [[0, [1560, 400]]], size: 210, keys: { look: [[0, [-.9, .3]], [steps[0], [-.6, -.1]]], zoom: [[0, 0], [.5, 0], [.9, .6]], wide: [[0, 0], [steps[2], .2], [steps[2] + .3, .9]] } },
  });
  fact(S('l21'), E('l21'), 'NOAA');
  ev(aE2 + .5, 'servo'); ev(aE2 + dHalf, 'click'); steps.forEach((s) => ev(aE2 + s, 'tick'));
  ev(E('l21') + .05, 'silence', { d: .8 });

  // ── 2-8 (l22) 거리가 절반이면 8배: 같은 비율(지구 r 41, 달 r 11), 바다가 크게 부푼다
  const durF = aG1 - aF, FX = 380, FY = 600, FR = 41, FMX = FX + FR * 30.15, bT0 = wd('l22', '바닷물을'), rE = wd('l22', '여덟') + .15, rS = Math.min(rE - .6, bT0 + .5);
  const valF = (t) => roll(t, rS, rE - rS, 1, 8);
  add(aF, {
    bg: 'night',
    cam: { at: [[0, [760, 600]], [durF, [980, 590]]], zoom: [[0, 1.6], [durF, 1.0]] }, fov: [[0, fovE(FR) / 1.6], [durF, fovE(FR)]],
    draw(D, u, t) {
      const g = D.g; D.stars(19, 170);
      D.layer(1, () => {
        shell(g, FX, FY, FR, .4 + 1.9 * (valF(t) - 1) / 7);
        B.earth(g, FX, FY, FR, { lon: 127, lat: 25, sun: [1, -.2], phase: .5, clouds: false });
        B.moon(g, FMX, FY, FR * .273, { sun: [1, -.2], phase: .5 });
      });
      const m = D.at([FMX, FY]); D.screen((gg) => ringL(gg, m[0], m[1], D.size(FR * .273) + 12, C.cream, 3));
    },
    lupe: { at: [[0, [300, 250]]], size: 190, keys: { look: [[0, [.9, .6]], [rE - aF - .6, [.8, .1]]], wide: [[0, .2], [rE - aF - .1, .2], [rE - aF + .2, 1]] } },
  });
  big(bT0 - .1, aG1 - .05, '8', '배',{ x: 1000, y: 380, tag: '바닷물을 당기는 힘' });
  ev(rE - .1, 'hit', { kind: 'timp' });

  // ── 해와 달의 힘 막대(아이콘 + 막대). 지금 달 1, 해 0.5
  const BX0 = 560, ROWM = 430, ROWS = 610, BU = 300, BH = 64;
  function forceBars(D, u, t, moonLen, sunLen, o = {}) {
    const g = D.g; D.stars(27, 130);
    D.layer(1, () => {
      B.moon(g, 470, ROWM, 42, { sun: [1, -.2], phase: .2 }); B.sun(g, 470, ROWS, 40, { glow: .45 });
      if (moonLen > 2) { shade(g, rrectP(BX0, ROWM - BH / 2, moonLen, BH, BH / 2), C.cream, C.creamD, 0, -8); for (let i = 1; i * BU < moonLen - 20; i++) fillP(g, rrectP(BX0 + i * BU - 2, ROWM - BH / 2 + 12, 4, BH - 24, 2), C.creamD); }
      if (sunLen > 2) shade(g, rrectP(BX0, ROWS - BH / 2, sunLen, BH, BH / 2), CORAL_L, C.coral, 0, -8);
      if (o.half > 0) line(g, [[BX0 + BU * .5, ROWM - BH / 2 - 16], [BX0 + BU * .5, ROWS + BH / 2 + 16]], C.mist, 3, [6, 9]);
    });
  }
  // 2-9 (l23) 지금: 해가 당기는 힘은 달의 절반쯤
  const durG1 = aG2 - aG1, sG = wd('l23', '지금') - aG1;
  add(aG1, {
    bg: 'night',
    cam: { at: [[0, [850, 520]], [durG1, [865, 518]]], zoom: [[0, 1.15], [durG1, 1.19]] },
    draw(D, u, t) { forceBars(D, u, t, BU * eo(seg(u, .15, .8)), BU * .5 * eo(seg(u, Math.min(sG, 2.2), Math.min(sG, 2.2) + .7)), { half: seg(u, sG + .6, sG + .9) }); },
    lupe: { at: [[0, [1460, 560]]], size: 200, keys: { look: [[0, [-.9, -.2]], [sG, [-.9, .3]]], tilt: [[0, 0], [sG + .8, 7]] } },
  });
  ev(aG1 + .2, 'tick'); ev(aG1 + Math.min(sG, 2.2), 'tick');

  // 2-10 (l24) 이 우주: 달 막대가 여덟 칸까지 → 해의 16배
  const durG2 = aH1 - aG2, g0 = Math.max(.5, wd('l24', '이제') - aG2), g1 = Math.min(durG2 - 4.2, Math.max(g0 + 1.4, wd('l24', '열여섯') - aG2 + .2));
  const mlT = track([[g0, BU], [g1, BU * 8]]);
  add(aG2, {
    bg: 'night',
    cam: { at: [[0, [800, 520]], [g0, [820, 520]], [g1 + .2, [1720, 520]], [durG2, [1740, 522]]], zoom: [[0, 1.3], [g0, 1.28], [g1 + .2, .62], [durG2, .6]] },
    draw(D, u, t) { forceBars(D, u, t, mlT(u), BU * .5); D.label([BX0 + BU * 8 - 20, ROWM - BH / 2], 1, null, '달의 힘은 해의 16배', { t0: g1 - .1, dx: -40, dy: -110 }); },
    lupe: { at: [[0, [1150, 790]]], size: 170, keys: { look: [[0, [-.5, -.6]], [g0, [-.2, -.7]], [g1, [.6, -.7]]], wide: [[0, .2], [g1 - .2, .2], [g1 + .2, .9]] } },
  });
  ev(aG2 + g0, 'whoosh', { d: g1 - g0 }); ev(aG2 + g1, 'tick');

  // ── 2-11 (l25) 위에서 본 궤도: 새 궤도(절반)의 달이 옛 궤도의 달보다 2.8배 빨리 돈다
  const OX = 1000, OY = 520, ON = 220, OO = 440, OER = ON * 6371 / 192000, durH1 = aH2 - aH1, w0 = .34, lockH1 = durH1 - 1.3, FOVO = 1920 / ON * 1.92e8;
  const angO = (u, w) => Math.PI - w * u;
  add(aH1, {
    bg: 'night',
    cam: { at: [[0, [OX, OY]], [durH1, [OX, OY]]], zoom: [[0, 1.04], [durH1, 1.0]] }, fov: [[0, FOVO / 1.04], [durH1, FOVO]],
    draw(D, u, t) {
      const g = D.g; D.stars(44, 170);
      const an = angO(u, w0 * 2.83), ao = angO(u, w0);
      D.layer(1, () => {
        B.orbit(g, OX, OY, OO, OO, 0, C.mist, { dash: [2, 12], w: 2.5 });
        B.orbit(g, OX, OY, ON, ON, 0, C.cream, { dash: [], w: 3 });
        fillP(g, circleP(OX, OY, OER * 2.6), C.n3); B.earth(g, OX, OY, OER, { lon: 127, lat: 90, sun: [1, -.2], phase: .4, clouds: false, ice: false });
        B.marker(g, OX + Math.cos(ao) * OO, OY + Math.sin(ao) * OO, 5, C.mist);
        B.marker(g, OX + Math.cos(an) * ON, OY + Math.sin(an) * ON, 6, C.cream);
      });
      D.ring([OX, OY], 1, 30, { t0: lockH1 });
    },
    lupe: {
      at: [[0, [1660, 250]]], size: 180,
      keys: { look: [0, .6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2].map((uu) => { const a = angO(uu, w0 * 2.83), dx = OX + Math.cos(a) * ON - 1660, dy = OY + Math.sin(a) * ON - 250, l = Math.hypot(dx, dy); return [uu, [dx / l, dy / l]]; }).concat([[lockH1, [-.9, .4]]]) },
    },
  });
  ev(aH1 + lockH1, 'lock');

  // ── 2-12 (l26) 북극 위에서 본 지구: 인천이 두 부풂을 지나 다시 밀물까지 13시간 20분
  const HX = 620, HY = 560, HR = 270, durH2 = aI - aH2, lockH2 = durH2 - 1.4, camH2e = [720, 556], zH2e = 1.04;
  const lonT = track([[0, INCH[0] - 30], [lockH2 - .3, INCH[0] - 270]]);
  const inchH = B.earthAt(HX, HY, HR, { lon: INCH[0] - 270, lat: 90 }, ...INCH), ringI = scr(inchH, camH2e, zH2e);
  add(aH2, {
    bg: 'night',
    cam: { at: [[0, [700, 560]], [durH2, camH2e]], zoom: [[0, 1.0], [durH2, zH2e]] }, fov: [[0, fovE(HR)], [durH2, fovE(HR) / zH2e]],
    draw(D, u, t) {
      const g = D.g; D.stars(52, 160);
      D.layer(1, () => { shell(g, HX, HY, HR, 1); B.earth(g, HX, HY, HR, { lon: lonT(u), lat: 90, sun: [-.4, -.6], phase: .3, cloudT: t, mark: [{ lon: INCH[0], lat: INCH[1], col: C.sun, r: 8 }] }); });
      D.screen((gg) => moonward(K, gg, eo(seg(u, .9, 1.4))));
      D.ring(inchH, 1, 30, { t0: lockH2 });
    },
    lupe: { at: [[0, [1440, 720]]], size: 170, keys: { look: [[0, [-.9, -.3]]], point: [[0, null], [lockH2 - .3, ringI]], wide: [[0, .2], [lockH2, .6]] } },
  }, { type: 'ring', at: scr([OX, OY], [OX, OY], 1.0), d: 1.2 });
  big(wd('l26', '열두'), E('l26') + .05, '13', '시간 20분', { x: 1430, y: 450, size: 140, tag: '새 밀물 간격 (지금 12시간 25분)' });
  ev(aH2 + lockH2, 'lock');

  // ── 2-13 (l27) 6시간 뒤: 주차장 입구(낮은 눈높이), 물이 경사로를 타고 들어가고 주민 둘이 차를 빼러 간다
  clock(aI, '6시간 뒤');
  const GY = 820, durI = aJ - aI, FOVI = 24;
  const winI = (() => { const R = rng(907), a = []; for (let i = 0; i < 64; i++) a.push(R()); return a; })();
  const rampP = track([[0, .15], [durI, .95]]);
  add(aI, {
    bg: 'night',
    cam: { at: [[0, [620, 560]], [durI, [1000, 600]]], zoom: [[0, 1.3], [durI, 1.15]] }, fov: [[0, FOVI / 1.3], [durI, FOVI / 1.15]],
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'night', { horizon: 1100 }));
      D.stars(29, 120);
      D.layer(.3, () => B.moon(g, 1560, 170, 120, { sun: [1, -.15], phase: .12 }));
      D.layer(.5, () => { [[-500, 300, 900], [1700, 320, 950], [2150, 280, 820]].forEach(([x, w, h], i) => fillP(g, rrectP(x, 1180 - h, w, h + 200, 3), i % 2 ? '#262C6C' : '#232A66')); });
      D.layer(1, () => {
        fillP(g, rrectP(-2000, GY, 6000, 1400, 0), '#2A3274');
        // 아파트 한 동(아래 네 층) + 주차장 입구
        shade(g, rrectP(200, -520, 1300, GY + 520, 0), '#333C84', '#283070', 12, 0);
        for (let f = 0; f < 4; f++) for (let c = 0; c < 6; c++) { const y = 340 - f * 240 + 50, on = winI[f * 6 + c] < .45; fillP(g, rrectP(250 + c * 205, y, 120, 120, 6), on ? C.sun : '#232A66'); fillP(g, rrectP(250 + c * 205 + 57, y, 6, 120, 0), on ? C.sunD : '#283070'); }
        fillP(g, rrectP(200, 580, 1300, 16, 0), '#3D4894');
        fillP(g, rrectP(640, 600, 480, GY - 600, 0), C.deep);
        fillP(g, polyP([[640, GY], [1120, GY], [990, 690], [770, 690]]), '#1F2560');
        line(g, [[880, GY - 6], [880, 700]], C.n3, 4, [14, 14]);
        fillP(g, rrectP(830, 612, 100, 10, 5), C.cream);
        shade(g, rrectP(610, 560, 540, 40, 8), C.mint, C.mintD, 0, -6);
        const p = rampP(u), yw = lerp(GY, 694, p), xl = lerp(640, 770, (GY - yw) / 130), xr = lerp(1120, 990, (GY - yw) / 130);
        fillP(g, polyP([[640, GY], [1120, GY], [xr, yw], [xl, yw]]), C.blueD); line(g, [[xl, yw], [xr, yw]], C.cream, 4);
        // 세워 둔 차
        shade(g, rrectP(1250, GY - 112, 420, 86, 26), C.lilac, C.lilacD, 0, -10); shade(g, rrectP(1330, GY - 164, 240, 60, 22), C.lilacD, '#7C62CF', 0, -6);
        fillP(g, rrectP(1352, GY - 152, 92, 36, 8), '#232A66'); fillP(g, rrectP(1458, GY - 152, 92, 36, 8), '#232A66');
        for (const x of [1330, 1590]) { fillP(g, circleP(x, GY - 24, 26), C.ink); fillP(g, circleP(x, GY - 24, 10), C.mist); }
        // 주민 둘: 하나는 차 쪽으로 걸어오고, 하나는 차 뒤에서 다가와 손을 뻗는다
        const x1 = track([[0, 330], [3.8, 1190]])(u), w1 = u < 3.8;
        G.person(g, x1, GY + 8, 140, w1 ? 'walk' : 'stand', { top: '#9BD35A', low: C.ink, phase: t * 1.6, mood: 'worry', arms: w1 ? undefined : [.15, track([[3.8, .3], [4.4, 1.35]])(u)] });
        const x2 = track([[0, 1960], [2.6, 1730]])(u), w2 = u < 2.6;
        G.person(g, x2, GY + 8, 132, w2 ? 'walk' : 'stand', { top: '#7CC24A', low: C.lilacD, hair: '#3A2E5E', long: true, flip: true, phase: t * 1.5 + .3, mood: 'worry', arms: w2 ? undefined : [.2, track([[2.6, .3], [3.3, 1.2]])(u)] });
        // 발목까지 찬 물(바다색 면 + 밝은 물결 줄 + 크림 물가 줄)
        const wl = GY - 8 + Math.sin(t * 2.2) * 2; fillP(g, rrectP(-2000, wl, 6000, 1400, 0), C.blueD);
        const R = rng(31); for (let i = 0; i < 40; i++) { const x = -800 + ((R() * 3600 + t * (R() < .5 ? -30 : 30)) % 3600 + 3600) % 3600; fillP(g, rrectP(x, wl + 16 + R() * 220, 60 + R() * 80, 5, 3), C.blue); }
        fillP(g, rrectP(-2000, wl - 4, 6000, 8, 4), C.cream);
      });
    },
  }, { type: 'ring', at: ringI, d: 1.2 });
  ev(aI + .3, 'splash'); ev(aI + 2.4, 'wave');

  // ── 2-14 (l28) 이건 시작일 뿐: 바닷가 시간 빨리 감기, 바다가 점점 크게 오르내린다
  const durJ = aEnd - aJ, camJ0 = [560, 520], zJ0 = 1.5, FOVJ = 400;
  const slJ = (x) => 560 + (x - 300) * .2, APJ = [[330, 70, 9, 61], [420, 64, 12, 62], [505, 60, 8, 63]];
  const levJ = (u) => .575 - lerp(.12, .38, clamp(u / durJ)) * Math.cos(TAU * u / 3.0);
  add(aJ, {
    bg: 'day', light: true,
    cam: { at: [[0, camJ0], [durJ, [960, 560]]], zoom: [[0, zJ0], [durJ, 1.0]] }, fov: [[0, FOVJ / zJ0], [durJ, FOVJ]],
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'day', { horizon: 620 }));
      D.layer(.35, () => G.skyClouds(g, 12, 8, { drift: u * 420, y0: 40, h: 280 }));
      D.layer(1, () => {
        const r = G.coast(g, levJ(u), { horizon: 620 });
        for (const [x, w, n, s] of APJ) { const base = slJ(x + w); apt(g, x, base, w, n, 18, { seed: s }); if (r.water < base) { fillP(g, rrectP(x - 6, r.water, w + 12, base - r.water + 6, 0), C.blue); fillP(g, rrectP(x - 6, r.water - 4, w + 12, 8, 4), C.cream); } }
      });
    },
    lupe: { at: [[0, [1700, 240]]], size: 190, keys: { look: [[0, [-.6, .7]], [3, [-.3, .8]]], tilt: [[0, 0], [2.2, -10]], wide: [[0, .2], [1.5, .5]] } },
  }, { type: 'out', at: scr([440, 470], camJ0, zJ0), d: 1.1 });
  ev(aJ + 1.5, 'wave'); ev(aJ + 4.5, 'wave');
}
